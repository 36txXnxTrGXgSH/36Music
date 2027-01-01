package com.music36.app.data

import android.content.Context
import android.database.Cursor
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.provider.DocumentsContract
import android.util.Log
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.coroutines.yield
import java.io.File
import java.security.MessageDigest

/** Ce que l'écran affiche pendant qu'on parcourt les dossiers. */
data class EtatAnalyse(
    val enCours: Boolean = false,
    val dossierCourant: String = "",
    val fichiersVus: Int = 0,
    val fichiersLus: Int = 0,
    val total: Int = 0,
    val termineeLe: Long = 0,
    val ajoutees: Int = 0,
    val retirees: Int = 0,
    /** Fichiers gardés malgré des métadonnées illisibles — utile pour comprendre un souci. */
    val illisibles: Int = 0,
    /** Playlists `.m3u` découvertes pendant cette analyse. */
    val playlistsAjoutees: Int = 0,
    /** Playlists dont le fichier avait changé et qu'on a relues. */
    val playlistsMisesAJour: Int = 0,
    /** Playlists retirées parce que leur fichier a disparu de l'appareil. */
    val playlistsRetirees: Int = 0,
    /** Dossiers qui n'ont pas répondu : ce qu'ils contenaient est gardé tel quel. */
    val inaccessibles: List<String> = emptyList(),
    /** Titres retirés parce qu'ils sont plus courts que la durée minimale choisie. */
    val ecartees: Int = 0,
    val erreur: String? = null
)

/**
 * Ce qu'une analyse a changé, en une phrase par ligne.
 *
 * ⚠️ « Aucune modification » est une réponse à part entière : sans elle, une analyse qui ne
 * trouve rien ressemble à une analyse qui n'a pas eu lieu — c'est exactement ce qui a été
 * signalé sur la 4.5.
 */
fun resumeAnalyse(etat: EtatAnalyse): String {
    if (etat.erreur != null) return "Analyse interrompue : ${etat.erreur}"
    val lignes = buildList {
        if (etat.ajoutees > 0) add("${etat.ajoutees} titre${pluriel(etat.ajoutees)} ajouté${pluriel(etat.ajoutees)}")
        if (etat.retirees > 0) {
            add("${etat.retirees} titre${pluriel(etat.retirees)} retiré${pluriel(etat.retirees)} (fichiers disparus)")
        }
        if (etat.ecartees > 0) {
            add("${etat.ecartees} titre${pluriel(etat.ecartees)} écarté${pluriel(etat.ecartees)} (durée minimale)")
        }
        if (etat.playlistsAjoutees > 0) {
            add("${etat.playlistsAjoutees} playlist${pluriel(etat.playlistsAjoutees)} importée${pluriel(etat.playlistsAjoutees)}")
        }
        if (etat.playlistsMisesAJour > 0) {
            add("${etat.playlistsMisesAJour} playlist${pluriel(etat.playlistsMisesAJour)} mise${pluriel(etat.playlistsMisesAJour)} à jour")
        }
        if (etat.playlistsRetirees > 0) {
            add("${etat.playlistsRetirees} playlist${pluriel(etat.playlistsRetirees)} retirée${pluriel(etat.playlistsRetirees)} (fichier supprimé)")
        }
        if (etat.illisibles > 0) {
            add("${etat.illisibles} fichier${pluriel(etat.illisibles)} gardé${pluriel(etat.illisibles)} malgré des étiquettes illisibles")
        }
        if (etat.inaccessibles.isNotEmpty()) {
            add("Dossier inaccessible, titres gardés : ${etat.inaccessibles.joinToString(", ")}")
        }
    }
    return if (lignes.isEmpty()) "Aucune modification" else lignes.joinToString("\n")
}

/**
 * Parcourt les dossiers choisis par l'utilisateur et remplit la bibliothèque.
 *
 * Tout passe par SAF (`DocumentsContract`), jamais par `MediaStore` : c'est ce qui permet de
 * n'analyser **que** les dossiers désignés, de fonctionner sur une carte SD, et de ne demander
 * aucune permission de stockage. Rien n'est analysé tant que l'utilisateur n'a pas choisi un
 * premier dossier.
 */
class Analyseur(
    private val contexte: Context,
    private val base: BaseMusique
) {
    private val _etat = MutableStateFlow(EtatAnalyse())
    val etat: StateFlow<EtatAnalyse> = _etat.asStateFlow()

    private val verrou = Mutex()

    /** Compté pendant l'analyse, depuis plusieurs fils : d'où l'entier atomique. */
    private val illisibles = java.util.concurrent.atomic.AtomicInteger(0)

    /** Dossier de cache des pochettes extraites des fichiers. */
    private val dossierPochettes: File by lazy {
        File(contexte.cacheDir, "pochettes").apply { mkdirs() }
    }

    /**
     * Analyse toutes les racines actives.
     *
     * Les fichiers déjà connus dont ni la taille ni la date n'ont bougé ne sont pas relus : une
     * réanalyse d'une grande bibliothèque coûte alors une simple énumération.
     */
    suspend fun analyser(reglages: EtatReglages, complet: Boolean = false) = verrou.withLock {
        // Tout le parcours vit sur le fil d'entrées-sorties : appelée depuis l'écran, cette
        // fonction bloquerait sinon l'interface le temps d'énumérer des milliers de fichiers.
        withContext(Dispatchers.IO) { analyserVraiment(reglages, complet) }
    }

    private suspend fun analyserVraiment(reglages: EtatReglages, complet: Boolean) {
        val debut = System.currentTimeMillis()
        illisibles.set(0)
        _etat.value = EtatAnalyse(enCours = true)
        try {
            base.pistes().supprimerSansRacine()
            val racines = base.racines().toutesMaintenant().filter { it.active }
            if (racines.isEmpty()) {
                _etat.value = EtatAnalyse(termineeLe = System.currentTimeMillis())
                return
            }

            var ajoutees = 0
            var retirees = 0
            var ecartees = 0
            val courts = lireLesCourts()
            // ⚠️ Android vide le cache quand la place manque, et une base restaurée sur un téléphone neuf
            // cite des pochettes qu'il n'a pas : sans ce contrôle, elles ne revenaient jamais.
            dossierPochettes.mkdirs()
            pochettesEnCache = dossierPochettes.list().orEmpty().toHashSet()
            val playlistsTrouvees = mutableListOf<FichierTrouve>()
            val inaccessibles = mutableListOf<String>()

            for (racine in racines) {
                if (!autorisationValide(racine.uri)) {
                    Log.w(TAG, "Autorisation perdue sur ${racine.uri}")
                    inaccessibles += racine.nom
                    continue
                }
                val trouves = mutableListOf<FichierTrouve>()
                val imagesDeDossier = mutableMapOf<String, Uri>()
                val muets = mutableMapOf<String, String>()
                parcourir(
                    racineUri = Uri.parse(racine.uri),
                    documentId = DocumentsContract.getTreeDocumentId(Uri.parse(racine.uri)),
                    chemin = racine.nom,
                    ignorerCaches = reglages.ignorerFichiersCaches,
                    audio = trouves,
                    playlists = playlistsTrouvees,
                    images = imagesDeDossier,
                    muets = muets
                )
                inaccessibles += muets.values

                val connues = base.pistes().empreintes(racine.uri).associateBy { it.uri }
                val minimum = reglages.dureeMinimale * 1000L
                val aLire = trouves.filter { f ->
                    val uri = f.uri.toString()
                    val connue = connues[uri]
                    complet || if (connue == null) {
                        // Déjà mesuré, et trop court : inutile de le rouvrir à chaque lancement.
                        val court = courts[uri]
                        court == null || court.taille != f.taille || court.date != f.dateModif || court.duree >= minimum
                    } else {
                        connue.dateFichier != f.dateModif || connue.taille != f.taille || pochettePerdue(connue)
                    }
                }
                _etat.value = _etat.value.copy(total = _etat.value.total + aLire.size)

                ajoutees += lireEnParallele(aLire, racine, connues, minimum, reglages, imagesDeDossier, courts)

                val trouvees = trouves.mapTo(HashSet()) { it.uri.toString() }
                // La durée minimale vaut aussi pour les titres déjà là : ils restaient pour toujours.
                val tropCourts = connues.values.filter { it.uri in trouvees && it.duree in 1 until minimum }
                tropCourts.forEach { courts[it.uri] = Court(it.taille, it.dateFichier, it.duree) }
                tropCourts.map { it.uri }.chunked(400).forEach { base.pistes().supprimer(it) }
                ecartees += tropCourts.size

                // ⚠️ Un dossier qui n'a pas répondu n'est pas un dossier vide : carte SD retirée ou pas
                // encore montée. Ses titres restent, avec leur date d'ajout.
                val disparues = (connues.keys - trouvees)
                    .filterNot { uri ->
                        muets.isNotEmpty() && runCatching {
                            val id = DocumentsContract.getDocumentId(Uri.parse(uri))
                            muets.keys.any { estSous(id, it) }
                        }.getOrDefault(true)
                    }
                if (disparues.isNotEmpty()) {
                    disparues.chunked(400).forEach { base.pistes().supprimer(it) }
                    retirees += disparues.size
                }
            }

            if (courts.isNotEmpty()) garderLesCourts(courts)
            // Un dossier retiré pendant qu'on le lisait : ses derniers titres viennent d'arriver après lui.
            base.pistes().supprimerSansRacine()
            // Avant les playlists : elles doivent retrouver leurs titres sous leur nouvelle adresse.
            base.suivreLesFichiers()

            // ⚠️ Appelé même sans playlist trouvée : c'est aussi là que sont retirées celles
            // dont le fichier a disparu, et zéro fichier trouvé peut vouloir dire qu'on les a
            // toutes supprimées depuis le téléphone.
            val bilanPlaylists = if (reglages.importerM3u) {
                importerPlaylists(playlistsTrouvees, reglages)
            } else {
                BilanPlaylists()
            }

            _etat.value = EtatAnalyse(
                enCours = false,
                termineeLe = System.currentTimeMillis(),
                ajoutees = ajoutees,
                retirees = retirees,
                illisibles = illisibles.get(),
                playlistsAjoutees = bilanPlaylists.ajoutees,
                playlistsMisesAJour = bilanPlaylists.misesAJour,
                playlistsRetirees = bilanPlaylists.retirees,
                inaccessibles = inaccessibles,
                ecartees = ecartees,
                fichiersLus = _etat.value.fichiersLus,
                fichiersVus = _etat.value.fichiersVus
            )
            if (inaccessibles.isEmpty()) purgerLesPochettes()
            Log.i(TAG, "Analyse terminée en ${System.currentTimeMillis() - debut} ms")
        } catch (e: Exception) {
            Log.e(TAG, "Analyse interrompue", e)
            _etat.value = EtatAnalyse(enCours = false, erreur = e.message ?: "Erreur inconnue")
        }
    }

    /** Un fichier repéré pendant le parcours, avant toute lecture de métadonnées. */
    private data class FichierTrouve(
        val uri: Uri,
        val nom: String,
        val chemin: String,
        val taille: Long,
        val dateModif: Long,
        val mime: String
    )

    private suspend fun parcourir(
        racineUri: Uri,
        documentId: String,
        chemin: String,
        ignorerCaches: Boolean,
        audio: MutableList<FichierTrouve>,
        playlists: MutableList<FichierTrouve>,
        images: MutableMap<String, Uri>,
        /** Les dossiers qui n'ont pas répondu : leur identifiant, et leur chemin lisible. */
        muets: MutableMap<String, String>,
        profondeur: Int = 0
    ): Unit = withContext(Dispatchers.IO) {
        if (profondeur > PROFONDEUR_MAX) return@withContext
        yield()
        _etat.value = _etat.value.copy(dossierCourant = chemin)

        val enfants = DocumentsContract.buildChildDocumentsUriUsingTree(racineUri, documentId)
        val sousDossiers = mutableListOf<Pair<String, String>>()
        var curseur: Cursor? = null
        try {
            curseur = contexte.contentResolver.query(
                enfants,
                arrayOf(
                    DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME,
                    DocumentsContract.Document.COLUMN_MIME_TYPE,
                    DocumentsContract.Document.COLUMN_SIZE,
                    DocumentsContract.Document.COLUMN_LAST_MODIFIED
                ),
                null, null, null
            )
        } catch (e: Exception) {
            Log.w(TAG, "Dossier illisible : $chemin", e)
        }

        if (curseur == null) muets[documentId] = chemin
        curseur?.use { c ->
            while (c.moveToNext()) {
                val id = c.getString(0) ?: continue
                val nom = c.getString(1) ?: continue
                val mime = c.getString(2) ?: ""
                val taille = if (c.isNull(3)) 0L else c.getLong(3)
                val dateModif = if (c.isNull(4)) 0L else c.getLong(4)

                if (ignorerCaches && nom.startsWith(".")) continue

                if (mime == DocumentsContract.Document.MIME_TYPE_DIR) {
                    sousDossiers += id to nom
                    continue
                }

                val uri = DocumentsContract.buildDocumentUriUsingTree(racineUri, id)
                when {
                    estAudio(nom, mime) -> {
                        audio += FichierTrouve(uri, nom, chemin, taille, dateModif, mime)
                        _etat.value = _etat.value.copy(fichiersVus = _etat.value.fichiersVus + 1)
                    }

                    // Un `.pls` n'est pas du M3U : importé, il finissait réécrit dans un format que plus
                    // aucun lecteur n'y attendait.
                    nom.substringAfterLast('.', "").lowercase() in EXTENSIONS_M3U ->
                        playlists += FichierTrouve(uri, nom, chemin, taille, dateModif, mime)

                    estImage(nom, mime) -> {
                        // Une image nommée « cover », « folder » ou « front » l'emporte ; sinon on
                        // retient la première venue, faute de mieux.
                        val prioritaire = nom.substringBeforeLast('.').lowercase() in NOMS_POCHETTE
                        if (prioritaire || chemin !in images) images[chemin] = uri
                    }
                }
            }
        }

        // Les sous-dossiers sont visités après avoir refermé le curseur : garder plusieurs
        // curseurs SAF ouverts d'un coup finit par épuiser le fournisseur de documents.
        for ((id, nom) in sousDossiers) {
            parcourir(
                racineUri, id, "$chemin/$nom", ignorerCaches, audio, playlists, images, muets,
                profondeur + 1
            )
        }
    }

    private suspend fun lireEnParallele(
        fichiers: List<FichierTrouve>,
        racine: Racine,
        connues: Map<String, Empreinte>,
        minimum: Long,
        reglages: EtatReglages,
        images: Map<String, Uri>,
        courts: MutableMap<String, Court>
    ): Int = coroutineScope {
        var ajoutees = 0
        val enAttente = mutableListOf<Piste>()
        // ⚠️ Rangées au fur et à mesure : la première analyse d'une grande bibliothèque dure des minutes,
        // et si Android fermait l'application avant la fin, tout était à refaire.
        suspend fun ranger() {
            base.pistes().inserer(enAttente)
            ajoutees += enAttente.count { connues[it.uri] == null }
            enAttente.clear()
        }
        // Quatre lectures de front : au-delà, les décodeurs matériels se marchent dessus et le
        // gain disparaît.
        for (paquet in fichiers.chunked(LOT)) {
            val pistes = paquet.map { fichier ->
                async(Dispatchers.IO) {
                    val piste = runCatching {
                        lireMetadonnees(
                            fichier, racine, connues[fichier.uri.toString()], reglages,
                            images[fichier.chemin]
                        )
                    }.getOrElse {
                        // ⚠️ Un fichier dont les étiquettes sont illisibles reste un fichier
                        // audio : l'écarter le ferait **disparaître** de la bibliothèque alors
                        // qu'ExoPlayer le lit peut-être très bien. On le garde, nommé d'après
                        // son fichier, et on compte l'échec pour pouvoir le dire.
                        Log.w(TAG, "Métadonnées illisibles : ${fichier.nom}", it)
                        illisibles.incrementAndGet()
                        sansMetadonnees(fichier, racine, connues[fichier.uri.toString()])
                    }
                    _etat.update { it.copy(fichiersLus = it.fichiersLus + 1) }
                    piste
                }
            }.awaitAll().filterNotNull()
            // Une durée inconnue (0) n'est pas une durée courte : ne pas la filtrer.
            val (trop, bonnes) = pistes.partition { it.duree in 1 until minimum }
            trop.forEach { courts[it.uri] = Court(it.taille, it.dateFichier, it.duree) }
            enAttente += bonnes
            if (enAttente.size >= RANGEMENT) ranger()
            yield()
        }
        if (enAttente.isNotEmpty()) ranger()
        ajoutees
    }

    /** Un titre plus court que la durée minimale : mesuré une fois, pas à chaque lancement. */
    private class Court(val taille: Long, val date: Long, val duree: Long)

    private val memoireDesCourts get() = File(contexte.cacheDir, "titres-courts.txt")

    private fun lireLesCourts(): MutableMap<String, Court> = runCatching {
        memoireDesCourts.readLines().map { it.split('\t') }
            .associateTo(mutableMapOf()) { (uri, taille, date, duree) ->
                uri to Court(taille.toLong(), date.toLong(), duree.toLong())
            }
    }.getOrElse { mutableMapOf() }

    private fun garderLesCourts(courts: Map<String, Court>) {
        runCatching {
            memoireDesCourts.writeText(
                courts.entries.joinToString("\n") { (uri, c) -> "$uri\t${c.taille}\t${c.date}\t${c.duree}" }
            )
        }
    }

    private var pochettesEnCache: Set<String> = emptySet()

    private fun pochettePerdue(connue: Empreinte): Boolean =
        connue.pochette?.startsWith("file:") == true &&
            connue.pochette.substringAfterLast('/') !in pochettesEnCache

    /** Les pochettes que plus aucun titre ne montre : album corrigé, jaquette changée, titre effacé. */
    private suspend fun purgerLesPochettes() {
        val utiles = base.pistes().toutesMaintenant()
            .mapNotNullTo(HashSet()) { it.pochette?.substringAfterLast('/') }
        dossierPochettes.listFiles()?.filter { it.name !in utiles }?.forEach { it.delete() }
    }

    private fun lireMetadonnees(
        fichier: FichierTrouve,
        racine: Racine,
        connue: Empreinte?,
        reglages: EtatReglages,
        imageDuDossier: Uri?
    ): Piste {
        val lecteur = MediaMetadataRetriever()
        var titre = ""
        var artiste = ""
        var album = ""
        var artisteAlbum = ""
        var genre = ""
        var annee = 0
        var numero = 0
        var disque = 0
        var duree = 0L
        var debit = 0
        var echantillonnage = 0
        var bits = 0
        var canaux = 0
        var pochette: String? = null

        try {
            lecteur.setDataSource(contexte, fichier.uri)
            // ⚠️ Bornée : au-delà de 2 Mo, une ligne ne se relit plus de la base, et une seule étiquette
            // démesurée vidait toute la bibliothèque.
            fun cle(k: Int) = runCatching { lecteur.extractMetadata(k) }.getOrNull()
                ?.trim()?.take(ETIQUETTE_MAXIMALE)?.let(::reparerAccents).orEmpty()

            titre = cle(MediaMetadataRetriever.METADATA_KEY_TITLE)
            artiste = cle(MediaMetadataRetriever.METADATA_KEY_ARTIST)
            album = cle(MediaMetadataRetriever.METADATA_KEY_ALBUM)
            artisteAlbum = cle(MediaMetadataRetriever.METADATA_KEY_ALBUMARTIST)
            genre = cle(MediaMetadataRetriever.METADATA_KEY_GENRE)
            annee = analyserAnnee(
                cle(MediaMetadataRetriever.METADATA_KEY_YEAR),
                cle(MediaMetadataRetriever.METADATA_KEY_DATE)
            )
            numero = premierNombre(cle(MediaMetadataRetriever.METADATA_KEY_CD_TRACK_NUMBER))
            disque = premierNombre(cle(MediaMetadataRetriever.METADATA_KEY_DISC_NUMBER))
            duree = cle(MediaMetadataRetriever.METADATA_KEY_DURATION).toLongOrNull() ?: 0L
            debit = (cle(MediaMetadataRetriever.METADATA_KEY_BITRATE).toIntOrNull() ?: 0) / 1000

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                echantillonnage = cle(MediaMetadataRetriever.METADATA_KEY_SAMPLERATE).toIntOrNull() ?: 0
                bits = cle(MediaMetadataRetriever.METADATA_KEY_BITS_PER_SAMPLE).toIntOrNull() ?: 0
            }

            pochette = extrairePochette(lecteur, fichier, album.ifBlank { fichier.chemin })
                ?: imageDuDossier?.toString()
        } finally {
            runCatching { lecteur.release() }
        }

        val extension = fichier.nom.substringAfterLast('.', "").lowercase()

        // ⚠️ Un `.m4a` peut être de l'AAC **ou** de l'ALAC — deux formats que tout oppose, l'un
        // avec perte, l'autre sans. L'extension ne suffit donc pas : sur ces conteneurs, on ouvre
        // le fichier pour lire le vrai codec, même quand l'analyse approfondie est éteinte.
        // Sans cela, un ALAC s'annonce « AAC », perd son badge Hi-Res et affiche un débit qui ne
        // veut rien dire.
        val conteneurAmbigu = extension in EXTENSIONS_AMBIGUES
        var codec = ""
        if (conteneurAmbigu || (reglages.analyseApprofondie && (echantillonnage == 0 || canaux == 0))) {
            val format = lireFormat(fichier.uri)
            if (echantillonnage == 0) echantillonnage = format.echantillonnage
            if (canaux == 0) canaux = format.canaux
            if (bits == 0) bits = format.bits
            if (debit == 0) debit = format.debit
            // ⚠️ L'extracteur d'Android décode lui-même les FLAC et les annonce « audio/raw ».
            codec = nomDuCodec(format.mime).takeUnless { it == "PCM" && extension in FORMATS }
                .orEmpty()
        }
        // ⚠️ Le conteneur a le dernier mot sur les `.m4a`. `MediaExtractor` échoue sur l'ALAC là
        // où l'appareil n'a pas le décodeur — et il en existe beaucoup : il rend alors « AAC »,
        // avec un débit de fichier sans perte. Le code à quatre lettres de `stsd`, lui, ne dépend
        // d'aucun décodeur installé.
        if (extension in EXTENSIONS_MP4) {
            val reel = Mp4.nomDuCode(codeMp4(fichier.uri))
            if (reel.isNotBlank()) codec = reel
        }
        return Piste(
            uri = fichier.uri.toString(),
            racine = racine.uri,
            dossier = fichier.chemin,
            nomFichier = fichier.nom,
            titre = titre.ifBlank { fichier.nom.substringBeforeLast('.') },
            artiste = artiste,
            album = album.ifBlank { fichier.chemin.substringAfterLast('/') },
            artisteAlbum = artisteAlbum,
            genre = genre,
            annee = annee,
            numeroPiste = numero,
            disque = disque,
            duree = duree,
            taille = fichier.taille,
            dateFichier = fichier.dateModif,
            dateAjout = connue?.dateAjout ?: System.currentTimeMillis(),
            format = codec.ifBlank { FORMATS[extension] ?: extension.uppercase() },
            debit = debit,
            echantillonnage = echantillonnage,
            bits = bits,
            canaux = canaux,
            pochette = pochette
        )
    }

    /**
     * La piste qu'on garde quand les métadonnées refusent de se lire.
     *
     * Tout vient alors du nom du fichier et du dossier : c'est pauvre, mais le morceau reste
     * visible, jouable, et classable dans ses favoris.
     */
    private fun sansMetadonnees(
        fichier: FichierTrouve,
        racine: Racine,
        connue: Empreinte?
    ): Piste {
        val extension = fichier.nom.substringAfterLast('.', "").lowercase()
        return Piste(
            uri = fichier.uri.toString(),
            racine = racine.uri,
            dossier = fichier.chemin,
            nomFichier = fichier.nom,
            titre = fichier.nom.substringBeforeLast('.'),
            artiste = "",
            album = fichier.chemin.substringAfterLast('/'),
            artisteAlbum = "",
            genre = "",
            annee = 0,
            numeroPiste = 0,
            disque = 0,
            duree = 0,
            taille = fichier.taille,
            dateFichier = fichier.dateModif,
            dateAjout = connue?.dateAjout ?: System.currentTimeMillis(),
            format = FORMATS[extension] ?: extension.uppercase(),
            debit = 0,
            echantillonnage = 0,
            bits = 0,
            canaux = 0,
            pochette = null
        )
    }

    private data class FormatAudio(
        val echantillonnage: Int = 0,
        val canaux: Int = 0,
        val bits: Int = 0,
        val debit: Int = 0,
        /** Type MIME de la piste audio : `audio/alac`, `audio/mp4a-latm`… */
        val mime: String = ""
    )

    /**
     * Rend son vrai nom au sans-perte que les versions antérieures ont étiqueté « AAC ».
     *
     * L'analyse est incrémentale : un fichier dont ni la taille ni la date n'ont bougé n'est
     * jamais relu, et une correction de détection ne l'atteindrait donc qu'à la prochaine analyse
     * complète. On ne rouvre ici que les fichiers manifestement mal étiquetés — voir
     * [estUnAacInvraisemblable] — ce qui, sur une bibliothèque ordinaire, n'en fait aucun.
     */
    suspend fun corrigerCodecsMp4() = withContext(Dispatchers.IO) {
        val toutes = base.pistes().toutesMaintenant()
        // Les FLAC que les versions d'avant la 6.0 rangeaient sous « PCM ». Rien à relire.
        val renommees = toutes.mapNotNull { piste ->
            val vrai = FORMATS[piste.nomFichier.substringAfterLast('.', "").lowercase()]
            if (piste.format == "PCM" && vrai != null) piste.copy(format = vrai) else null
        }
        if (renommees.isNotEmpty()) base.pistes().inserer(renommees)
        val suspectes = toutes
            .filter { estUnAacInvraisemblable(it.format, it.nomFichier, it.debit) }
        if (suspectes.isEmpty()) return@withContext
        val corrigees = suspectes.mapNotNull { piste ->
            val reel = Mp4.nomDuCode(codeMp4(Uri.parse(piste.uri)))
            if (reel.isBlank() || reel == piste.format) null else piste.copy(format = reel)
        }
        if (corrigees.isNotEmpty()) {
            base.pistes().inserer(corrigees)
            Log.i(TAG, "Codec corrigé pour ${corrigees.size} fichier(s) MP4")
        }
    }

    /** Le code à quatre lettres du flux audio, lu dans le conteneur MP4. */
    private fun codeMp4(uri: Uri): String? = runCatching {
        contexte.contentResolver.openInputStream(uri)?.use { Mp4.codecAudio(it) }
    }.getOrNull()

    private fun lireFormat(uri: Uri): FormatAudio {
        val extracteur = MediaExtractor()
        return try {
            extracteur.setDataSource(contexte, uri, null)
            for (i in 0 until extracteur.trackCount) {
                val format = extracteur.getTrackFormat(i)
                val mime = format.getString(MediaFormat.KEY_MIME).orEmpty()
                if (!mime.startsWith("audio/")) continue
                FormatAudio(
                    echantillonnage = format.entier(MediaFormat.KEY_SAMPLE_RATE),
                    canaux = format.entier(MediaFormat.KEY_CHANNEL_COUNT),
                    bits = bitsDepuisEncodage(format),
                    debit = format.entier(MediaFormat.KEY_BIT_RATE) / 1000,
                    mime = mime
                ).let { return it }
            }
            FormatAudio()
        } catch (e: Exception) {
            FormatAudio()
        } finally {
            runCatching { extracteur.release() }
        }
    }

    private fun MediaFormat.entier(cle: String): Int =
        if (containsKey(cle)) runCatching { getInteger(cle) }.getOrDefault(0) else 0

    private fun bitsDepuisEncodage(format: MediaFormat): Int {
        if (format.containsKey("bits-per-sample")) {
            return runCatching { format.getInteger("bits-per-sample") }.getOrDefault(0)
        }
        if (!format.containsKey(MediaFormat.KEY_PCM_ENCODING)) return 0
        return when (runCatching { format.getInteger(MediaFormat.KEY_PCM_ENCODING) }.getOrNull()) {
            android.media.AudioFormat.ENCODING_PCM_8BIT -> 8
            android.media.AudioFormat.ENCODING_PCM_16BIT -> 16
            android.media.AudioFormat.ENCODING_PCM_24BIT_PACKED -> 24
            android.media.AudioFormat.ENCODING_PCM_32BIT -> 32
            android.media.AudioFormat.ENCODING_PCM_FLOAT -> 32
            else -> 0
        }
    }

    /**
     * Pochette : d'abord l'image embarquée, sinon un `cover.jpg` posé à côté du fichier.
     *
     * Les images embarquées sont réduites et mises en cache une seule fois par album — sans quoi
     * un album de vingt pistes stockerait vingt fois la même jaquette.
     */
    private fun extrairePochette(
        lecteur: MediaMetadataRetriever,
        fichier: FichierTrouve,
        cleAlbum: String
    ): String? {
        val octets = runCatching { lecteur.embeddedPicture }.getOrNull()
        if (octets != null && octets.isNotEmpty()) {
            val nom = empreinte(fichier.chemin + '|' + cleAlbum + '|' + octets.size) + ".jpg"
            val cible = File(dossierPochettes, nom)
            // ⚠️ Mémoire pleine, la vignette ne s'écrit pas : on retient quand même son adresse, et le prochain
            // lancement la refera. Retenir « pas de pochette » la perdait pour de bon.
            if (cible.exists() || runCatching { ecrireVignette(octets, cible) }.isSuccess) {
                return Uri.fromFile(cible).toString()
            }
        }
        return null
    }

    /** Échoue si l'image ne se lit pas ; une écriture ratée, elle, se retentera. */
    private fun ecrireVignette(octets: ByteArray, cible: File) {
        val mesure = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(octets, 0, octets.size, mesure)
        var echelle = 1
        while (mesure.outWidth / echelle > POCHETTE_MAX || mesure.outHeight / echelle > POCHETTE_MAX) {
            echelle *= 2
        }
        val options = BitmapFactory.Options().apply { inSampleSize = echelle }
        val image = BitmapFactory.decodeByteArray(octets, 0, octets.size, options)
            ?: throw IllegalStateException("pochette indécodable")
        // Écrite à côté puis renommée : coupée en route, une moitié d'image resservait pour toujours.
        val brouillon = File(cible.path + ".${Thread.currentThread().id}.tmp")
        val entiere = runCatching {
            brouillon.outputStream().use { image.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        }.getOrDefault(false)
        image.recycle()
        if (!entiere || !brouillon.renameTo(cible)) brouillon.delete()
    }

    /** Reprend les `.m3u` trouvés dans les dossiers analysés et en fait de vraies playlists. */
    /** Ce que l'import des `.m3u` a changé. */
    private data class BilanPlaylists(
        val ajoutees: Int = 0,
        val misesAJour: Int = 0,
        val retirees: Int = 0
    )

    private suspend fun importerPlaylists(
        fichiers: List<FichierTrouve>,
        reglages: EtatReglages
    ): BilanPlaylists {
        val pistes = base.pistes().toutesMaintenant()
        val parNom = M3u.index(pistes)
        val dateAjouts = pistes.associate { it.uri to it.dateAjout }
        // ⚠️ Ce que l'application a elle-même exporté n'est pas réimporté : ce sont des copies
        // de playlists déjà présentes, et les relire les ferait toutes apparaître en double.
        val exportes = dossiersExportesDe(reglages).mapNotNull { dossier ->
            runCatching { DocumentsContract.getTreeDocumentId(Uri.parse(dossier)) }.getOrNull()
        }
        var ajoutees = 0
        var misesAJour = 0
        // ⚠️ Reconnues par leur **document**, pas par leur URI : le même fichier vu depuis deux
        // dossiers surveillés imbriqués donne deux URI différentes, et la playlist entrait alors
        // une seconde fois.
        // ⚠️ **Mutable, et tenue à jour au fil de l'import.** Deux dossiers surveillés imbriqués
        // font rencontrer le même fichier deux fois dans une seule analyse : avec une carte figée
        // au départ, la playlist créée à la première rencontre était inconnue à la seconde, et
        // une deuxième ligne naissait pour le même fichier.
        val parFichier = base.playlists().toutesMaintenant()
            .filter { it.source != null }
            .associateByTo(mutableMapOf()) { cleDeFichier(it.source!!) }
        // Un même fichier atteint par deux dossiers surveillés n'est lu qu'une fois.
        for (fichier in fichiers.distinctBy { cleDeFichier(it.uri.toString()) }) {
            // ⚠️ Sauf s'il porte une playlist : recréée sous le nom d'une playlist supprimée, elle ne suivait
            // plus son fichier.
            if (cleDeFichier(fichier.uri.toString()) !in parFichier && exportes.any { dossier ->
                    runCatching {
                        contient(dossier, DocumentsContract.getDocumentId(fichier.uri))
                    }.getOrDefault(false)
                }
            ) {
                continue
            }
            runCatching {
                verrouPlaylists.withLock {
                    when (importer(fichier, parNom, dateAjouts, parFichier, reglages.repercuterM3u)) {
                        true -> ajoutees++
                        false -> misesAJour++
                        null -> Unit
                    }
                }
            }.onFailure { Log.w(TAG, "Playlist ignorée : ${fichier.nom}", it) }
        }
        return BilanPlaylists(ajoutees, misesAJour, retirerLesPlaylistsDisparues(fichiers))
    }

    /**
     * Lit un fichier et met sa playlist à jour : `true` si elle vient de naître, `false` si elle a
     * changé, `null` s'il n'y avait rien à faire.
     *
     * ⚠️ **On ne relit le fichier que s'il a changé.** Auparavant, chaque analyse remplaçait le contenu
     * de la playlist par celui du fichier : un titre retiré dans l'application revenait au scan suivant,
     * en silence. L'empreinte retient aussi combien de titres manquaient : copiés après leur playlist,
     * ils n'y entraient jamais.
     */
    private suspend fun importer(
        fichier: FichierTrouve,
        parNom: Map<String, List<Piste>>,
        dateAjouts: Map<String, Long>,
        parFichier: MutableMap<String, Playlist>,
        repercuter: Boolean
    ): Boolean? {
        val playlists = base.playlists()
        val source = fichier.uri.toString()
        val cle = cleDeFichier(source)
        // Relue maintenant : elle a pu changer depuis le début de l'analyse.
        val existante = parFichier[cle]?.let { playlists.parId(it.id) }
        if (existante?.source != null && existante.source != source) {
            val ancienne = Uri.parse(existante.source)
            val resolveur = contexte.contentResolver
            // L'ancienne adresse ne répond plus (dossier retiré), ou n'est qu'une adresse isolée, dont le
            // droit d'écrire se perd au premier changement de nom : la playlist passe par le dossier.
            if (!resolveur.repond(ancienne) ||
                (!DocumentsContract.isTreeUri(ancienne) && resolveur.peutEcrire(fichier.uri))
            ) {
                playlists.marquerSource(existante.id, source, existante.empreinte)
            }
        }
        // Une réécriture a été coupée : c'est la base qui a raison, et le ménage refera le fichier.
        if (existante != null && copieAvantEcriture(contexte, existante.id).exists()) return null

        // Un titre rangé ailleurs depuis l'ordinateur a changé d'adresse : le fichier désigne toujours son nom,
        // mais le lien en base était mort, et il quittait la playlist à l'écran.
        fun nomDe(adresse: String) = nomDeFichierLisible(cleDeFichier(adresse)).lowercase()
        val avant = existante?.let { playlists.liens(it.id).sortedBy { l -> l.position }.map { l -> l.uri } }.orEmpty()
        val egares = avant.filterTo(HashSet()) { it !in dateAjouts && nomDe(it) in parNom }

        val etat = "${fichier.taille}:${fichier.dateModif}"
        if (existante?.empreinte == "$etat?0" && egares.isEmpty()) return null
        val contenu = contexte.contentResolver.lirePlaylist(fichier.uri) ?: return null
        val entrees = M3u.lire(contenu, parNom, fichier.chemin)
        val uris = entrees.mapNotNull { it.uri }
        if (uris.isEmpty()) return null
        val empreinte = "$etat?${M3u.manquantes(entrees)}"
        if (existante?.empreinte == empreinte && egares.isEmpty()) return null

        // Le fichier n'a pas bougé, la bibliothèque si : seuls les titres arrivés depuis entrent.
        if (existante != null && existante.empreinte?.substringBefore('?') == etat) {
            // ⚠️ La 7.1 ne retenait pas ce qui manquait. Là où le fichier ne pouvait pas suivre la playlist, un
            // titre absent a aussi pu être retiré exprès : dans le doute, il ne revient pas.
            val sur = '?' in existante.empreinte || (repercuter && contexte.contentResolver.peutEcrire(fichier.uri))
            val nouveaux = uris.filterTo(HashSet()) {
                (dateAjouts[it] ?: 0) > existante.dateCreation && (sur || egares.any { e -> nomDe(e) == nomDe(it) })
            }
            val revenus = nouveaux.filter { it !in avant }.mapTo(HashSet(), ::nomDe)
            val complete = M3u.completer(avant, uris, nouveaux).filterNot { it in egares && nomDe(it) in revenus }
            if (complete != avant) playlists.remplacerContenu(existante.id, complete)
            playlists.marquerEmpreinte(existante.id, empreinte)
            return if (complete != avant) false else null
        }

        val id = existante?.id ?: playlists.creer(
            Playlist(
                nom = fichier.nom.substringBeforeLast('.'),
                dateCreation = System.currentTimeMillis(),
                source = source
            )
        )
        playlists.remplacerContenu(id, uris)
        playlists.marquerEmpreinte(id, empreinte)
        // Connue pour la suite de cette analyse, même si elle vient d'être créée.
        playlists.parId(id)?.let { parFichier[cle] = it }
        return existante == null
    }

    /**
     * Retire les playlists dont le fichier `.m3u` n'existe plus sur l'appareil.
     *
     * ⚠️ Deux conditions, et la seconde est indispensable : le fichier doit être **absent de
     * l'analyse** et **illisible alors que son support répond** (voir [aDisparu]). Sans la seconde, une playlist rangée dans un dossier qu'on
     * ne surveille plus — donc jamais parcourue — disparaîtrait de l'application alors que son
     * fichier est toujours là. Les playlists créées dans l'application n'ont pas de source :
     * elles ne sont jamais concernées.
     */
    private suspend fun retirerLesPlaylistsDisparues(trouvees: List<FichierTrouve>): Int {
        // Des documents, pas des adresses : le même fichier en a plusieurs.
        val sourcesVues = trouvees.mapTo(HashSet()) { cleDeFichier(it.uri.toString()) }
        var retirees = 0
        base.playlists().toutesMaintenant()
            .filter { it.source != null && cleDeFichier(it.source) !in sourcesVues }
            .forEach { playlist ->
                val source = playlist.source ?: return@forEach
                if (!contexte.contentResolver.aDisparu(Uri.parse(source))) return@forEach
                // Créée ou déplacée pendant qu'on regardait : ce n'est plus la même.
                val partie = verrouPlaylists.withLock {
                    (base.playlists().parId(playlist.id)?.source == source).also {
                        if (it) base.playlists().effacer(playlist.id)
                    }
                }
                if (!partie) return@forEach
                retirees++
                Log.i(TAG, "Playlist retirée, fichier disparu : ${playlist.nom}")
            }
        return retirees
    }

    private fun autorisationValide(uri: String): Boolean =
        contexte.contentResolver.persistedUriPermissions.any {
            it.uri.toString() == uri && it.isReadPermission
        }

    companion object {
        private const val TAG = "36Music/Analyse"
        private const val PROFONDEUR_MAX = 24
        private const val LOT = 4
        private const val RANGEMENT = 400
        private const val ETIQUETTE_MAXIMALE = 500
        private const val POCHETTE_MAX = 720

        /** Extensions acceptées, au-delà de ce que le type MIME du fournisseur annonce. */
        val EXTENSIONS_AUDIO = setOf(
            "mp3", "m4a", "m4b", "m4r", "mp4", "aac", "flac", "wav", "wave", "ogg", "oga",
            "opus", "aif", "aiff", "aifc", "alac", "ape", "wma", "asf", "wmv", "mkv", "mka",
            "webm", "amr", "awb", "3gp", "3gpp", "dsf", "dff", "wv", "mpc", "ac3", "eac3",
            "tta", "ra", "mid", "midi", "xmf", "ota", "imy", "mp2", "mpga", "caf", "au", "snd"
        )
        /** Ce qui n'est pas de la musique, même annoncé comme de l'audio. */
        val EXTENSIONS_PLAYLIST = setOf("m3u", "m3u8", "pls")
        val EXTENSIONS_M3U = setOf("m3u", "m3u8")

        /** Conteneurs qui peuvent abriter plusieurs codecs : leur extension ne dit rien. */
        /**
         * Au-delà de ce débit, un fichier annoncé « AAC » ne l'est pas.
         *
         * L'AAC plafonne en pratique vers 320 kbit/s et son format n'en autorise pas beaucoup
         * plus ; un `.m4a` à 1 100 kbit/s est du sans-perte qu'un décodeur absent a fait passer
         * pour de l'AAC.
         */
        const val DEBIT_AAC_MAXIMUM = 600

        /** Conteneurs de la famille MP4, dont le vrai codec se lit dans la boîte `stsd`. */
        val EXTENSIONS_MP4 = setOf("m4a", "m4b", "m4r", "mp4", "alac", "m4v", "mov")

        val EXTENSIONS_AMBIGUES = setOf(
            "m4a", "m4b", "m4r", "mp4", "mka", "mkv", "webm", "ogg", "oga", "caf", "asf", "wma"
        )

        /** Le nom courant d'un codec, à partir du type MIME de la piste audio. */
        fun nomDuCodec(mime: String): String = when {
            mime.isBlank() -> ""
            mime == "audio/alac" -> "ALAC"
            mime == "audio/mp4a-latm" || mime == "audio/aac" -> "AAC"
            mime == "audio/flac" -> "FLAC"
            mime == "audio/mpeg" || mime == "audio/mpeg-L2" -> "MP3"
            mime == "audio/opus" -> "Opus"
            mime == "audio/vorbis" -> "Vorbis"
            mime == "audio/raw" || mime.startsWith("audio/pcm") -> "PCM"
            mime == "audio/ac3" -> "AC3"
            mime == "audio/eac3" -> "E-AC3"
            mime == "audio/amr-nb" -> "AMR"
            mime == "audio/amr-wb" -> "AMR-WB"
            mime == "audio/x-ms-wma" -> "WMA"
            else -> mime.substringAfter('/').uppercase()
        }
        val EXTENSIONS_IMAGE = setOf("jpg", "jpeg", "png", "webp", "bmp")

        /** Noms de fichiers que les logiciels de gravure posent à côté des pistes. */
        val NOMS_POCHETTE = setOf(
            "cover", "folder", "front", "albumart", "album", "pochette", "artwork", "thumb"
        )

        /** Nom lisible du format, à partir de l'extension. */
        val FORMATS = mapOf(
            "mp3" to "MP3", "m4a" to "AAC", "m4b" to "AAC", "mp4" to "AAC", "aac" to "AAC",
            "flac" to "FLAC", "wav" to "WAV", "wave" to "WAV", "ogg" to "Vorbis",
            "oga" to "Vorbis", "opus" to "Opus", "aif" to "AIFF", "aiff" to "AIFF",
            "alac" to "ALAC", "ape" to "APE", "wma" to "WMA", "wv" to "WavPack",
            "dsf" to "DSD", "dff" to "DSD", "mka" to "Matroska", "mkv" to "Matroska",
            "webm" to "WebM", "ac3" to "AC3", "eac3" to "E-AC3", "amr" to "AMR",
            "mid" to "MIDI", "midi" to "MIDI", "mpc" to "Musepack", "tta" to "TTA"
        )

        /**
         * Types MIME des listes de lecture.
         *
         * ⚠️ `audio/x-mpegurl` **commence par `audio/`**. C'est par là qu'un `.m3u8` entrait dans
         * la bibliothèque : il ne portait aucune musique, mais son nom suffisait à faire basculer
         * ExoPlayer sur HLS, dont le module n'est pas embarqué. Comme le lecteur fabrique toutes
         * ses sources dès la pose de la file, ce seul élément la faisait refuser **entière** —
         * et « Toutes les chansons » était la seule vue qui n'écartait rien.
         */
        val MIMES_PLAYLIST = setOf(
            "audio/x-mpegurl", "audio/mpegurl", "application/x-mpegurl",
            "application/vnd.apple.mpegurl", "audio/x-scpls", "application/pls+xml"
        )

        fun estAudio(nom: String, mime: String): Boolean {
            val extension = nom.substringAfterLast('.', "").lowercase()
            // Les listes de lecture se reconnaissent avant tout le reste, sans quoi leur type
            // MIME les ferait passer pour de l'audio.
            if (extension in EXTENSIONS_PLAYLIST || mime.lowercase() in MIMES_PLAYLIST) return false
            if (extension in EXTENSIONS_AUDIO) return true
            return mime.startsWith("audio/") || mime == "application/ogg" ||
                mime == "application/x-ogg"
        }

        fun estImage(nom: String, mime: String): Boolean =
            nom.substringAfterLast('.', "").lowercase() in EXTENSIONS_IMAGE ||
                mime.startsWith("image/")

        fun analyserAnnee(vararg valeurs: String): Int {
            for (valeur in valeurs) {
                // ⚠️ L'origine des temps d'un MP4 : ce que rend Android quand le fichier ne dit rien.
                if (valeur.startsWith("19040101")) continue
                val trouve = Regex("(19|20)\\d{2}").find(valeur)?.value?.toIntOrNull()
                if (trouve != null) return trouve
            }
            return 0
        }

        /** « 3/12 » comme « 3 » donnent 3 ; tout le reste donne 0. */
        fun premierNombre(valeur: String): Int =
            Regex("\\d+").find(valeur)?.value?.toIntOrNull() ?: 0

        fun empreinte(texte: String): String =
            MessageDigest.getInstance("MD5").digest(texte.toByteArray())
                .joinToString("") { "%02x".format(it) }
    }
}

/**
 * Ce fichier annoncé « AAC » peut-il vraiment l'être ?
 *
 * Sert de filtre à [Analyseur.corrigerCodecsMp4] : on ne rouvre que les fichiers dont l'étiquette
 * est contredite par leur propre débit, et jamais toute la bibliothèque.
 */
fun estUnAacInvraisemblable(format: String, nomFichier: String, debit: Int): Boolean =
    format.equals("AAC", ignoreCase = true) &&
        nomFichier.substringAfterLast('.', "").lowercase() in Analyseur.EXTENSIONS_MP4 &&
        debit > Analyseur.DEBIT_AAC_MAXIMUM

/**
 * Android prend parfois une étiquette très courte pour du texte de Windows, alors qu'elle est en UTF-8 :
 * « Île » devient « ÃŽle ». On refait le chemin à l'envers ; un texte juste n'y survit pas, et reste tel quel.
 */
internal fun reparerAccents(texte: String): String {
    if (texte.all { it.code < 0x80 }) return texte
    val octets = ByteArray(texte.length)
    texte.forEachIndexed { i, c ->
        octets[i] = when {
            c.code < 0x100 -> c.code.toByte()
            else -> c.toString().toByteArray(WINDOWS).single().also { if (it == '?'.code.toByte()) return texte }
        }
    }
    return runCatching { Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(octets)).toString() }.getOrDefault(texte)
}

private val WINDOWS = charset("windows-1252")
