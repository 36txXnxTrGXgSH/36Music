package com.music36.app.lecture.platine

import android.content.Context
import android.net.Uri
import android.util.Log
import com.music36.app.analyse.Decodage
import kotlin.math.roundToInt

/**
 * Le son décodé autour de l'aiguille : une vingtaine de secondes, en stéréo.
 *
 * Un seul fil écrit, un seul lit. Les plus vieilles trames s'effacent quand la place manque.
 */
internal class Bande(val frequence: Int, debut: Long, private val capacite: Int = CAPACITE) {
    init { require(Integer.bitCount(capacite) == 1) { "capacité : puissance de deux" } }

    private val son = ShortArray(capacite * 2)
    private val masque = capacite - 1L
    private val origine = debut
    /** La première trame qui n'est pas encore là. */
    @Volatile var fin = debut
        private set
    /** La plus ancienne encore là, avec une marge : celle qui s'écrase en ce moment ne se lit plus. */
    val premiere: Long get() = maxOf(origine, fin - capacite + MARGE)

    fun ajouter(gauche: Float, droite: Float) {
        val i = ((fin and masque) * 2).toInt()
        son[i] = (gauche * 32_767f).coerceIn(-32_768f, 32_767f).toInt().toShort()
        son[i + 1] = (droite * 32_767f).coerceIn(-32_768f, 32_767f).toInt().toShort()
        fin++
    }

    /** Un échantillon du [canal] 0 ou 1 ; du silence là où il n'y a rien. */
    fun lire(trame: Long, canal: Int): Float =
        if (trame < premiere || trame >= fin) 0f
        else son[((trame and masque) * 2).toInt() + canal] * (1f / 32_768f)

    companion object {
        /** 23,8 s à 44,1 kHz : quatre mégaoctets. */
        const val CAPACITE = 1 shl 20
        private const val MARGE = 8_192
    }
}

/**
 * Garde la [bande] autour de l'aiguille, sur son propre fil : ce qui précède pour tirer le disque en
 * arrière, un peu d'avance pour le pousser.
 *
 * C'est une seconde ouverture du fichier, en lecture seule. Elle avance au pas de la musique et dort le
 * reste du temps.
 */
internal class Rouleau(private val contexte: Context, private val uri: Uri) {
    @Volatile var bande: Bande? = null
        private set
    /** Où en est le disque, en secondes. */
    @Volatile var aiguille = 0.0
    @Volatile private var ferme = false
    /** Le fichier ne se lit pas, ou pas ici : le disque tournera sans bruit. */
    @Volatile var illisible = false
        private set
    private val fil = Thread(::derouler, "36Music-bande").apply { isDaemon = true }

    fun demarrer(position: Double) {
        aiguille = position
        fil.start()
    }

    fun fermer() {
        ferme = true
        fil.interrupt()
    }

    private fun derouler() {
        var recul = 3.0
        var echecs = 0
        while (!ferme) {
            val neuve = arrayOfNulls<Bande>(1)
            try {
                val entier = lire(maxOf(0.0, aiguille - recul), neuve)
                if (!entier && !ferme && !aRefaire(neuve[0]) && (neuve[0] == null || ++echecs > 3)) {
                    illisible = true
                    return
                }
            } catch (e: InterruptedException) {
                return
            } catch (e: Exception) {
                if (!ferme) Log.w(JOURNAL, "Le disque ne se lit pas", e)
                illisible = true
                return
            }
            // Tout est décodé jusqu'à la fin du titre : on attend que le disque sorte de la bande.
            try {
                while (!ferme && !aRefaire(neuve[0])) Thread.sleep(40)
            } catch (e: InterruptedException) {
                return
            }
            // On remonte le titre : reprendre assez loin pour ne pas recommencer tout de suite.
            recul = if (neuve[0]?.let { aiguille * it.frequence < it.premiere + it.frequence * BORD } == true) 14.0 else 3.0
        }
    }

    /** L'aiguille est sortie de la bande, ou va en sortir par le début. */
    private fun aRefaire(b: Bande?): Boolean {
        b ?: return false
        val ici = (aiguille * b.frequence).toLong()
        val bord = (BORD * b.frequence).toLong()
        return (b.premiere > 0 && ici < b.premiere + bord) || ici > b.fin + 4 * bord
    }

    private fun lire(depuis: Double, neuve: Array<Bande?>): Boolean {
        var canaux = 1
        var groupe = 1
        var departUs = 0L
        var gauche = 0f
        var droite = 0f
        var dans = 0
        return Decodage.decoder(
            contexte, uri, actif = { !ferme && !aRefaire(neuve[0]) },
            depuisUs = (depuis * 1e6).toLong(), auDepart = { departUs = it },
            ouvrir = { f, c ->
                canaux = c
                // Au-delà de 48 kHz, l'oreille n'y gagne rien et la bande serait quatre fois plus courte.
                groupe = (f / 48_000f).roundToInt().coerceAtLeast(1)
                val rendue = f / groupe
                neuve[0] = Bande(rendue, departUs * rendue / 1_000_000)
            },
            recevoir = { valeurs, trames ->
                val b = neuve[0]!!
                var i = 0
                for (t in 0 until trames) {
                    gauche += valeurs[i]
                    droite += valeurs[if (canaux > 1) i + 1 else i]
                    i += canaux
                    if (++dans == groupe) {
                        b.ajouter(gauche / groupe, droite / groupe)
                        gauche = 0f
                        droite = 0f
                        dans = 0
                    }
                }
                // L'ancienne reste lue tant que la neuve n'a pas atteint l'aiguille.
                if (bande !== b && (bande == null || b.fin > aiguille * b.frequence + b.frequence / 2)) bande = b
                while (!ferme && b.fin > (aiguille + AVANCE) * b.frequence && !aRefaire(b)) Thread.sleep(40)
            }
        )
    }

    private companion object {
        const val JOURNAL = "36Music/Platine"
        /** Ce que l'on garde d'avance : de quoi lancer le disque à la main. */
        const val AVANCE = 7.0
        /** À moins de tant de secondes du début de la bande, on en prépare une autre. */
        const val BORD = 2.0
    }
}
