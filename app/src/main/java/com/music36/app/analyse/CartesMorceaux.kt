package com.music36.app.analyse

import android.content.Context
import android.net.Uri
import android.os.Process
import android.util.Log
import com.music36.app.data.Piste
import java.io.File
import java.security.MessageDigest
import java.util.concurrent.Executors
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.asCoroutineDispatcher
import kotlinx.coroutines.isActive
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

/**
 * Les cartes des morceaux, gardées d'une fois sur l'autre.
 *
 * ⚠️ Rien n'est calculé d'avance : un titre n'est écouté que si la barre en forme d'onde, le volume
 * égalisé ou un jeu en a besoin. Analyser des milliers de titres viderait la batterie pour rien.
 *
 * ⚠️ Rangées dans le **cache** et non dans la base : elles se recalculent, et elles gonfleraient la
 * sauvegarde d'Android, limitée à 25 Mo, au point d'en faire sortir les playlists.
 */
class CartesMorceaux(private val contexte: Context) {
    private val dossier = File(contexte.cacheDir, "cartes")

    // Un seul fil, moins prioritaire que la lecture et l'écran. ⚠️ Pas plus bas : à partir de
    // THREAD_PRIORITY_BACKGROUND, Android enferme le fil sur les petits cœurs, et l'analyse d'un
    // titre passe de deux secondes à trente.
    private val fil = Executors.newSingleThreadExecutor { tache ->
        Thread({
            runCatching { Process.setThreadPriority(Process.THREAD_PRIORITY_DEFAULT + 4) }
            tache.run()
        }, "36Music-analyse").apply { isDaemon = true }
    }.asCoroutineDispatcher()

    private val verrou = Mutex()
    private val recentes = object : LinkedHashMap<String, CarteMorceau>(8, 0.75f, true) {
        override fun removeEldestEntry(ancienne: Map.Entry<String, CarteMorceau>) = size > 6
    }
    private val illisibles = HashSet<String>()

    /** La carte si elle est déjà en mémoire, sans rien lancer. */
    fun enMemoire(piste: Piste): CarteMorceau? = synchronized(recentes) { recentes[cleDe(piste)] }

    /**
     * La carte de ce titre, calculée au besoin. `null` si le fichier ne se lit pas, s'il est muet,
     * ou s'il dépasse [DUREE_MAX].
     */
    suspend fun obtenir(piste: Piste): CarteMorceau? {
        enMemoire(piste)?.let { return it }
        if (piste.duree > DUREE_MAX) return null
        val cle = cleDe(piste)
        return withContext(fil) {
            verrou.withLock {
                enMemoire(piste)?.let { return@withLock it }
                if (cle in illisibles) return@withLock null
                val fichier = File(dossier, cle)
                val carte = fichier.takeIf { it.exists() }
                    ?.let { f -> runCatching { CarteMorceau.lire(f.inputStream()) }.getOrNull() }
                    ?: calculer(piste) { isActive }?.also { enregistrer(fichier, it) }
                // Une annulation n'est pas un échec : on recommencera. Un fichier hors d'atteinte non plus :
                // la carte mémoire reviendra peut-être.
                if (carte == null && isActive && accessible(piste)) illisibles.add(cle)
                if (carte != null) synchronized(recentes) { recentes[cle] = carte }
                carte
            }
        }
    }

    private fun accessible(piste: Piste): Boolean = runCatching {
        contexte.contentResolver.openFileDescriptor(Uri.parse(piste.uri), "r")?.use { true }
    }.getOrNull() == true

    private fun calculer(piste: Piste, actif: () -> Boolean): CarteMorceau? {
        val debut = System.nanoTime()
        var analyseur: AnalyseurSon? = null
        return try {
            val entier = Decodage.decoder(
                contexte, Uri.parse(piste.uri), actif,
                ouvrir = { frequence, canaux -> analyseur = AnalyseurSon(frequence, canaux) },
                recevoir = { valeurs, trames -> analyseur?.ajouter(valeurs, trames) }
            )
            if (!entier) null else analyseur?.terminer(Style.deLEtiquette(piste.genre))?.also {
                Log.i(
                    TAG, "Morceau écouté en ${(System.nanoTime() - debut) / 1_000_000} ms " +
                        "(${it.dureeMs / 1_000} s de musique, ${it.lufs} LUFS, ${it.bpm} bpm, " +
                        "${it.attaques.size} attaques, ${it.evenements.size} événements, ${it.style})"
                )
            }
        } catch (annulee: CancellationException) {
            throw annulee
        } catch (erreur: Exception) {
            Log.w(TAG, "Analyse impossible", erreur)
            null
        }
    }

    private fun enregistrer(fichier: File, carte: CarteMorceau) {
        runCatching {
            dossier.mkdirs()
            // Écrit à côté puis renommé : une coupure ne laisse jamais une moitié de carte.
            val brouillon = File(dossier, fichier.name + ".tmp")
            carte.ecrire(brouillon.outputStream())
            brouillon.renameTo(fichier)
            val toutes = dossier.listFiles().orEmpty()
            if (toutes.size > CARTES_MAX) {
                toutes.sortedBy { it.lastModified() }.take(CARTES_MAX / 10).forEach { it.delete() }
            }
        }.onFailure { Log.w(TAG, "Carte non gardée", it) }
    }

    /** Un fichier remplacé change de taille ou de date : son ancienne carte ne sert plus. */
    private fun cleDe(piste: Piste): String = MessageDigest.getInstance("SHA-1")
        .digest("${piste.uri}|${piste.taille}|${piste.dateFichier}".toByteArray())
        .joinToString("") { "%02x".format(it) }

    companion object {
        private const val TAG = "36Music/Analyse"
        const val DUREE_MAX = 20 * 60_000L
        private const val CARTES_MAX = 1_500
    }
}
