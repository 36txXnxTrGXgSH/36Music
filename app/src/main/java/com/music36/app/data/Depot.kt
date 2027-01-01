package com.music36.app.data

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.DocumentsContract
import androidx.documentfile.provider.DocumentFile
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import android.util.Log
import androidx.core.content.FileProvider
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.Flow
import com.music36.app.data.contient
import com.music36.app.data.avecDossierExporte
import java.io.File
import java.io.IOException

/**
 * Le point d'entrée unique sur la bibliothèque : tout l'écran lit ces flux, personne n'interroge
 * la base directement.
 *
 * Les regroupements (artistes, albums, genres, dossiers) sont recalculés en mémoire depuis la
 * liste complète des pistes plutôt que par des requêtes SQL dédiées. Pour quelques milliers de
 * titres c'est instantané, et cela garantit que les sept onglets voient exactement la même chose.
 */
class Depot(
    private val contexte: Context,
    val base: BaseMusique,
    val reglages: Reglages,
    private val portee: CoroutineScope
) {
    val analyseur = Analyseur(contexte, base)

    init {
        purgerLesListesDeLecture()
        // Elle ouvre des fichiers : elle n'a rien à faire sur le fil qui dessine.
        portee.launch(Dispatchers.IO) { analyseur.corrigerCodecsMp4() }
    }

    /**
     * Retire de la bibliothèque les listes de lecture qu'une version antérieure y avait rangées.
     *
     * Un `.m3u8` annonce `audio/x-mpegurl` : il passait pour de l'audio. Il ne portait aucune
     * musique, mais son nom suffisait à faire basculer ExoPlayer sur HLS — module absent — et,
     * comme le lecteur fabrique toutes ses sources dès la pose de la file, la file entière était
     * refusée. Le scanner ne les accepte plus ; celles déjà en base partent d'elles-mêmes, sans
     * imposer une réanalyse complète de la bibliothèque.
     */
    private fun purgerLesListesDeLecture() {
        // ⚠️ Hors du fil principal : la portée de l'application est sur `Main.immediate`, et
        // filtrer plusieurs milliers de pistes au démarrage y gelait l'affichage.
        portee.launch(Dispatchers.Default) {
            val indesirables = base.pistes().toutesMaintenant()
                .filter {
                    it.nomFichier.substringAfterLast('.', "").lowercase() in
                        Analyseur.EXTENSIONS_PLAYLIST
                }
                .map { it.uri }
            if (indesirables.isNotEmpty()) base.pistes().supprimer(indesirables)
        }
    }

    /**
     * Un flux de base qui ne renverse pas la portée de l'application quand il échoue.
     *
     * ⚠️ Room lève quand sa base se referme sous lui. En production cela n'arrive pas — la base
     * vit aussi longtemps que le processus — mais l'exception partait alors dans la portée
     * partagée par toute l'application, et rien ne garantit qu'un flux ait plus de droit qu'un
     * autre d'emporter les seize autres avec lui. On journalise et on s'arrête, sans bruit.
     */
    private fun <T> Flow<T>.sansFaireTomberLApplication(quoi: String): Flow<T> =
        catch { erreur -> Log.w("36Music/Depot", "Flux « $quoi » interrompu", erreur) }

    val etatReglages: StateFlow<EtatReglages> =
        reglages.flux.stateIn(portee, SharingStarted.Eagerly, EtatReglages())

    val pistes: StateFlow<List<Piste>> =
        base.pistes().toutes().sansFaireTomberLApplication("pistes")
            .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val racines: StateFlow<List<Racine>> =
        base.racines().toutes().sansFaireTomberLApplication("racines")
            .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val favoris: StateFlow<Set<String>> = base.favoris().uris()
        .map { it.toSet() }
        .sansFaireTomberLApplication("favoris")
        .stateIn(portee, SharingStarted.Eagerly, emptySet())

    val statistiques: StateFlow<Map<String, Statistique>> = base.statistiques().toutes()
        .map { liste -> liste.associateBy { it.uri } }
        .sansFaireTomberLApplication("statistiques")
        .stateIn(portee, SharingStarted.Eagerly, emptyMap())

    // Les regroupements sont calculés hors du fil principal : sur une bibliothèque de plusieurs
    // milliers de titres, les faire au fil de l'affichage se verrait.
    private val playlistsEcrites: Flow<Pair<List<PlaylistGarnie>, List<Piste>>> = combine(
        base.playlists().toutes(),
        base.playlists().tousLesLiens(),
        base.pistes().toutes()
    ) { playlists, liens, pistes ->
        val parUri = pistes.associateBy { it.uri }
        val parPlaylist = liens.groupBy { it.playlistId }
        playlists.map { playlist ->
            PlaylistGarnie(
                playlist = playlist,
                pistes = parPlaylist[playlist.id].orEmpty()
                    .sortedBy { it.position }
                    .mapNotNull { parUri[it.uri] }
            )
        } to pistes
    }

    /** Les notes posées, de 1 à 5, par URI de fichier. */
    val notes: StateFlow<Map<String, Int>> = base.notes().toutes()
        .map { liste -> liste.associate { it.uri to it.note } }
        .sansFaireTomberLApplication("notes")
        .stateIn(portee, SharingStarted.Eagerly, emptyMap())

    /**
     * Toutes les playlists, garnies. Les intelligentes sont **calculées** ici : elles suivent
     * donc les écoutes, les favoris et les notes sans que personne ne les rafraîchisse.
     */
    val playlists: StateFlow<List<PlaylistGarnie>> = combine(
        playlistsEcrites, statistiques, favoris, notes
    ) { (ecrites, pistes), statistiques, favoris, notes ->
        if (ecrites.none { it.playlist.intelligente }) return@combine ecrites
        val contexte = ContexteRegles(statistiques, favoris, notes)
        ecrites.map { garnie ->
            if (!garnie.playlist.intelligente) garnie
            else garnie.copy(
                pistes = ReglesIntelligentes.depuis(garnie.playlist.regles)
                    ?.evaluer(pistes, contexte).orEmpty()
            )
        }
    }.flowOn(Dispatchers.Default).sansFaireTomberLApplication("playlists")
        .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val pistesFavorites: StateFlow<List<Piste>> =
        combine(pistes, favoris) { toutes, cles -> toutes.filter { it.uri in cles } }
            .flowOn(Dispatchers.Default)
            .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val artistes: StateFlow<List<Collection>> = pistes.map { it.enArtistes() }
        .flowOn(Dispatchers.Default)
        .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val albums: StateFlow<List<Collection>> = pistes.map { it.enAlbums() }
        .flowOn(Dispatchers.Default)
        .stateIn(portee, SharingStarted.Eagerly, emptyList())

    val genres: StateFlow<List<Collection>> = pistes.map { it.enGenres() }
        .flowOn(Dispatchers.Default)
        .stateIn(portee, SharingStarted.Eagerly, emptyList())

    /** Un dossier par chemin réellement porteur de musique, racines comprises. */
    val dossiers: StateFlow<List<Collection>> = pistes.map { liste ->
        liste.groupBy { it.dossier }
            .map { (chemin, pistes) ->
                Collection(
                    cle = chemin,
                    nom = chemin.substringAfterLast('/'),
                    sousTitre = chemin,
                    pistes = pistes.trier(Tri.PISTE, true)
                )
            }
            .sortedBy { it.sousTitre.lowercase() }
    }.flowOn(Dispatchers.Default).stateIn(portee, SharingStarted.Eagerly, emptyList())

    /**
     * Les dossiers de premier niveau : ceux que l'utilisateur a désignés.
     *
     * ⚠️ **Les racines de même nom sont réunies en une seule entrée.** Un dossier `Music` sur la
     * mémoire interne et un autre sur la carte SD portent le même nom, et la navigation les
     * confond déjà : elle filtre sur le chemin (`Music/…`), identique de part et d'autre. Les
     * laisser séparés donnait deux lignes indiscernables **et de même clé** — ce que `LazyColumn`
     * refuse, en faisant tomber l'application.
     */
    val dossiersRacines: StateFlow<List<Collection>> =
        combine(pistes, racines) { liste, racines -> regrouperRacines(racines, liste) }.flowOn(Dispatchers.Default).stateIn(portee, SharingStarted.Eagerly, emptyList())

    /**
     * Les titres présents dans **au moins une** playlist.
     *
     * Sert à repérer, d'un coup d'œil dans les listes, ceux qui n'appartiennent à aucune —
     * ceux qu'on a oubliés de ranger.
     */
    val urisEnPlaylist: StateFlow<Set<String>> =
        base.playlists().tousLesLiens()
            .map { liens -> liens.mapTo(HashSet()) { it.uri } }
            .flowOn(Dispatchers.Default)
            .stateIn(portee, SharingStarted.Eagerly, emptySet())

    /**
     * Retire [uri] des playlists désignées, sans toucher au fichier.
     *
     * Le morceau reste dans la bibliothèque et sur la carte : seule son appartenance disparaît.
     */
    suspend fun retirerDesPlaylists(uri: String, ids: List<Long>): List<ResultatReecriture> = sousVerrou {
        ids.map { id ->
            reprendreLeFichier(id)
            val restantes = base.playlists().liens(id).sortedBy { it.position }
                .map { it.uri }
                .filterNot { it == uri }
            base.playlists().remplacerContenu(id, restantes)
            reecrireLeFichier(id)
        }
    }

    /**
     * Une seule main à la fois sur les playlists, et le geste commencé va au bout.
     *
     * ⚠️ Lancé depuis un écran, il s'arrêtait avec lui : des fichiers effacés restaient affichés, une
     * playlist modifiée n'atteignait jamais son fichier.
     */
    private suspend fun <T> sousVerrou(geste: suspend () -> T): T =
        withContext(NonCancellable + Dispatchers.IO) { verrouPlaylists.withLock { geste() } }

    /**
     * Réécrit le `.m3u` d'origine après une modification faite dans l'application.
     *
     * ⚠️ Sans cela, le fichier et la playlist divergent : le titre retiré ici reste là-bas, et
     * reviendrait le jour où le fichier changerait pour une autre raison. L'empreinte est remise
     * à jour dans la foulée, sinon l'analyse suivante prendrait notre propre écriture pour une
     * modification extérieure et réimporterait par-dessus.
     */
    suspend fun repercuterDansLeFichier(id: Long): ResultatReecriture = sousVerrou { reecrireLeFichier(id) }

    /** À n'appeler que sous [verrouPlaylists]. [reprise] : on refait une écriture coupée, réglage ou pas. */
    private suspend fun reecrireLeFichier(id: Long, reprise: Boolean = false): ResultatReecriture {
        if (!etatReglages.value.repercuterM3u && !reprise) return ResultatReecriture.DESACTIVE
        val playlist = base.playlists().parId(id) ?: return ResultatReecriture.SANS_FICHIER
        val source = playlist.source ?: return ResultatReecriture.SANS_FICHIER
        // Importée d'un `.pls` avant la 7.2 : y écrire du M3U le rendait illisible partout.
        if (cleDeFichier(source).endsWith(".pls", ignoreCase = true)) return ResultatReecriture.SANS_FICHIER
        return runCatching {
            val resolveur = contexte.contentResolver
            val uri = resolveur.parUnDossier(Uri.parse(source))
            val garde = copieAvantEcriture(contexte, id)
            // ⚠️ Un fichier qu'on ne sait pas relire n'est pas écrasé : on ignore ce qu'il contient.
            val octets = (if (garde.exists()) garde.readBytes() else resolveur.lireOctetsPlaylist(uri))
                ?: return@runCatching ResultatReecriture.ECHEC

            val toutes = base.pistes().toutesMaintenant()
            val parUri = toutes.associateBy { it.uri }
            val parNom = M3u.index(toutes)
            // ⚠️ Les chemins sont écrits **relativement au dossier du fichier** : un `.m3u`
            // désigne ses pistes depuis sa propre place, et non depuis la racine surveillée.
            val dossier = dossierDuDocument(DocumentsContract.getDocumentId(uri))
            val situation = dossier.substringAfter(':')
            val ancien = M3u.lire(Paroles.decoder(octets), parNom, situation)
            fun nomDe(chemin: String) = chemin.replace('\\', '/').substringAfterLast('/').lowercase()
            val inconnus = ancien.filter { it.uri == null }.mapTo(HashSet()) { nomDe(it.chemin) }
            val liens = base.playlists().liens(id).sortedBy { it.position }.map { it.uri }
            val surveilles = base.racines().toutesMaintenant().mapNotNull { racine ->
                runCatching { DocumentsContract.getTreeDocumentId(Uri.parse(racine.uri)) }.getOrNull()
            }
            fun ailleurs(entree: M3u.Entree) = documentVise(entree.chemin, dossier)
                ?.let { vise -> surveilles.none { contient(it, vise) } } == true
            val contenu = M3u.reecrire(playlist.nom, ancien, liens, ::ailleurs) { adresse ->
                val piste = parUri[adresse]
                val document = identifiantDe(adresse)
                when {
                    piste != null -> M3u.lignesDe(
                        piste, document?.let { cheminRelatif(dossier, it) } ?: piste.nomFichier
                    )
                    // Un titre que la bibliothèque n'a plus (dossier retiré, carte absente) garde sa place.
                    document == null || nomDe(document) in inconnus -> emptyList()
                    else -> listOf(M3u.cheminSur(cheminRelatif(dossier, document)))
                }
            }

            ecrireEnGardantCopie(uri, garde, octets, contenu.toByteArray(Charsets.UTF_8))

            // Le fichier prend le nom qui dit ce qu'il contient : du M3U en UTF-8.
            val final = convertirEnM3u8(uri) ?: uri
            val manquantes = M3u.manquantes(M3u.lire(contenu, parNom, situation))
            base.playlists().marquerSource(id, final.toString(), empreinteDe(final)?.let { "$it?$manquantes" })
            ResultatReecriture.ECRIT
        }.getOrElse { erreur ->
            Log.w("36Music/Depot", "Réécriture du .m3u refusée : ${playlist.nom}", erreur)
            // Un refus de permission et un fichier disparu ne se corrigent pas de la même
            // façon : autant les distinguer pour pouvoir le dire à l'utilisateur.
            if (erreur is SecurityException || racinesEnLectureSeule().isNotEmpty()) {
                ResultatReecriture.LECTURE_SEULE
            } else {
                ResultatReecriture.ECHEC
            }
        }
    }

    /**
     * Remplace le contenu d'un fichier, l'ancien mis à l'abri **avant** d'y toucher.
     *
     * Mémoire pleine, la copie ne s'écrit pas et le fichier n'est même pas ouvert ; coupé en route, il
     * est refait à l'analyse suivante (voir [copieAvantEcriture]).
     */
    private fun ecrireEnGardantCopie(uri: Uri, garde: File, avant: ByteArray, apres: ByteArray) {
        // ⚠️ Une copie déjà là vient d'une écriture coupée : carte absente aujourd'hui, c'est la seule trace du
        // fichier d'origine. On ne jette que celle que l'on vient de faire.
        val neuve = !garde.exists()
        if (neuve) {
            garde.parentFile?.mkdirs()
            val brouillon = File(garde.path + ".tmp")
            // Forcée jusqu'au disque : batterie retirée, elle se retrouvait vide.
            brouillon.outputStream().use {
                it.write(avant)
                it.fd.sync()
            }
            if (!brouillon.renameTo(garde)) throw IOException("copie impossible : $garde")
        }
        val resolveur = contexte.contentResolver
        // « wt » tronque : sans cela, une playlist raccourcie garderait la fin de l'ancien
        // contenu derrière la nouvelle.
        val flux = runCatching { resolveur.openOutputStream(uri, "wt") }.getOrElse {
            if (neuve) garde.delete()
            throw it
        }
        if (flux == null) {
            if (neuve) garde.delete()
            throw IOException("écriture refusée : $uri")
        }
        flux.use { it.write(apres) }
        // Certains fournisseurs avalent l'erreur : on relit ce qu'on vient d'écrire.
        if (resolveur.lireOctetsPlaylist(uri)?.contentEquals(apres) != true) {
            throw IOException("écriture incomplète : $uri")
        }
        garde.delete()
    }

    /**
     * Repart du fichier s'il a changé **hors de l'application** depuis qu'on l'a lu.
     *
     * ⚠️ L'analyse ne passe qu'au démarrage. Une playlist complétée depuis l'ordinateur pendant que la
     * musique tournait était écrasée, sans un mot, par le premier titre ajouté ici.
     */
    private suspend fun reprendreLeFichier(id: Long) {
        if (!etatReglages.value.repercuterM3u || copieAvantEcriture(contexte, id).exists()) return
        val playlist = base.playlists().parId(id) ?: return
        val connue = playlist.empreinte?.substringBefore('?') ?: return
        val uri = contexte.contentResolver.parUnDossier(Uri.parse(playlist.source ?: return))
        val actuelle = empreinteDe(uri) ?: return
        if (actuelle == connue) return
        val texte = runCatching { contexte.contentResolver.lirePlaylist(uri) }.getOrNull() ?: return
        val dossier = dossierDuDocument(identifiantDe(uri.toString()) ?: return).substringAfter(':')
        val entrees = M3u.lire(texte, M3u.index(base.pistes().toutesMaintenant()), dossier)
        val uris = entrees.mapNotNull { it.uri }
        if (uris.isEmpty()) return
        base.playlists().remplacerContenu(id, uris)
        base.playlists().marquerEmpreinte(id, "$actuelle?${M3u.manquantes(entrees)}")
    }

    /**
     * Renomme un `.m3u` en `.m3u8` après réécriture, et rend sa nouvelle URI.
     *
     * ⚠️ Rend `null` quand il n'y a rien à faire **ou** quand le renommage échoue : l'appelant
     * garde alors l'ancienne URI, qui reste valable. Perdre le lien vers le fichier serait pire
     * que de garder un nom imparfait.
     */
    private fun convertirEnM3u8(uri: Uri): Uri? {
        // ⚠️ Hors d'un dossier surveillé, le droit porte sur ce nom-là. Android n'en donne pas de durable sur le
        // nouveau : après un redémarrage du téléphone, le fichier ne suivait plus sa playlist.
        if (!DocumentsContract.isTreeUri(uri)) return null
        val identifiant = identifiantDe(uri.toString()) ?: return null
        val nouveau = nomEnM3u8(nomDeFichierLisible(identifiant)) ?: return null

        // ⚠️ Un fichier de ce nom existe déjà : **ne pas renommer**. Le fournisseur d'Android
        // rend alors le document existant, et deux playlists se retrouvent sur le même fichier
        // — c'est exactement ce qui a produit les doublons du 28/09/2026. On garde le `.m3u`,
        // que le ménage des doublons n'a pas à réparer.
        // ⚠️ Demandé **par le dossier** : une adresse isolée est refusée, et le voisin passait pour absent.
        val voisin = identifiant.take(identifiant.lastIndexOfAny(charArrayOf('/', ':')) + 1) + nouveau
        if (contexte.contentResolver.repond(DocumentsContract.buildDocumentUriUsingTree(uri, voisin))) {
            Log.i("36Music/Depot", "Renommage évité, « $nouveau » existe déjà")
            return null
        }

        return runCatching {
            DocumentsContract.renameDocument(contexte.contentResolver, uri, nouveau)
        }.getOrElse {
            Log.w("36Music/Depot", "Renommage en .m3u8 refusé : $nouveau", it)
            null
        }
    }

    /** L'identifiant de document d'un URI SAF, celui qui porte `volume:chemin`. */
    private fun identifiantDe(uri: String): String? = runCatching {
        DocumentsContract.getDocumentId(Uri.parse(uri))
    }.getOrNull()

    /** Taille et date du fichier, telles que l'analyse les lira. */
    private fun empreinteDe(uri: Uri): String? = runCatching {
        contexte.contentResolver.query(
            uri,
            arrayOf(
                DocumentsContract.Document.COLUMN_SIZE,
                DocumentsContract.Document.COLUMN_LAST_MODIFIED
            ),
            null, null, null
        )?.use { curseur ->
            if (curseur.moveToFirst()) "${curseur.getLong(0)}:${curseur.getLong(1)}" else null
        }
    }.getOrNull()

    /**
     * Efface **réellement** les fichiers de la carte, puis les retire de la bibliothèque.
     *
     * ⚠️ Irréversible : ni corbeille, ni annulation. L'appelant doit avoir demandé confirmation.
     * Les URI que le fournisseur refuse d'effacer — carte retirée, fichier déjà disparu, dossier
     * en lecture seule — sont comptées à part et **restent** dans la bibliothèque : les faire
     * disparaître de l'écran alors qu'elles sont toujours là serait mentir.
     */
    /**
     * Les dossiers surveillés qu'Android ne nous laisse qu'en lecture.
     *
     * Rien ne peut y être effacé, déplacé ni réécrit. Les écrans s'en servent pour **dire
     * pourquoi** plutôt que de laisser croire à une panne.
     */
    fun racinesEnLectureSeule(): List<Racine> = racines.value.filterNot { ecritureAutorisee(it.uri) }

    /** L'écriture est-elle autorisée dans ce dossier surveillé ? */
    fun ecritureAutorisee(uriRacine: String): Boolean =
        contexte.contentResolver.persistedUriPermissions.any {
            it.uri.toString() == uriRacine && it.isWritePermission
        }

    suspend fun effacerFichiers(uris: List<String>): ResultatEffacement = sousVerrou {
        val effacees = mutableListOf<String>()
        var echecs = 0
        uris.forEach { uri ->
            val parti = runCatching {
                DocumentsContract.deleteDocument(contexte.contentResolver, Uri.parse(uri))
            }.getOrElse {
                Log.w("36Music/Depot", "Effacement refusé : $uri", it)
                false
            }
            if (parti) effacees += uri else echecs++
        }
        if (effacees.isNotEmpty()) {
            // Un titre effacé pour de bon quitte aussi ses playlists et leurs fichiers. Avant de quitter la
            // bibliothèque : c'est elle qui permet de reconnaître sa ligne.
            val parties = effacees.toHashSet()
            playlistsAvec(parties).keys.forEach { id ->
                // ⚠️ Comme tout geste sur une playlist : ce que l'ordinateur y a ajouté entre d'abord.
                reprendreLeFichier(id)
                val liens = base.playlists().liens(id).sortedBy { it.position }.map { it.uri }
                base.playlists().remplacerContenu(id, liens.filterNot { it in parties })
                reecrireLeFichier(id)
            }
            effacees.chunked(400).forEach { base.pistes().supprimer(it) }
        }
        ResultatEffacement(
            effaces = effacees.size,
            echecs = echecs,
            // Si rien n'est parti et qu'un dossier n'est autorisé qu'en lecture, c'est presque
            // toujours la vraie raison : autant la nommer.
            lectureSeule = echecs > 0 && racinesEnLectureSeule().isNotEmpty()
        )
    }

    /** Les playlists qui contiennent l'un de ces titres, avec leur contenu dans l'ordre. */
    private suspend fun playlistsAvec(uris: Set<String>): Map<Long, List<String>> =
        base.playlists().tousLesLiensMaintenant().groupBy { it.playlistId }
            .mapValues { (_, liens) -> liens.sortedBy { it.position }.map { it.uri } }
            .filterValues { liens -> liens.any { it in uris } }

    /**
     * Déplace des fichiers vers [destination], un dossier choisi par l'utilisateur.
     *
     * ⚠️ Android n'autorise le déplacement qu'**au sein d'un même support** : d'une carte SD vers
     * la mémoire interne, le fournisseur refuse. Et `moveDocument` réclame le dossier d'origine,
     * qu'aucune API ne donne — on le reconstruit depuis l'identifiant du document, dont le dernier
     * segment est le nom du fichier. Les refus sont comptés, jamais masqués.
     */
    suspend fun deplacerFichiers(pistes: List<Piste>, destination: Uri): ResultatDeplacement = sousVerrou {
        var echecs = 0
        val deplaces = HashSet<String>()
        // ⚠️ Le dossier d'arrivée se donne comme un **document** : l'adresse brute du sélecteur n'en est pas
        // une, et tout déplacement échouait.
        val cible = DocumentsContract.buildDocumentUriUsingTree(
            destination, DocumentsContract.getTreeDocumentId(destination)
        )
        pistes.forEach { piste ->
            val nouvelle = runCatching {
                val source = Uri.parse(piste.uri)
                val parent = DocumentsContract.buildDocumentUriUsingTree(
                    Uri.parse(piste.racine),
                    dossierDuDocument(DocumentsContract.getDocumentId(source))
                )
                DocumentsContract.moveDocument(contexte.contentResolver, source, parent, cible)
            }.getOrElse {
                Log.w("36Music/Depot", "Déplacement refusé : ${piste.nomFichier}", it)
                null
            }
            if (nouvelle == null) {
                echecs++
            } else {
                // Son adresse change : playlists, favori, note et compteurs le suivent.
                base.playlists().suivre(piste.uri, nouvelle.toString())
                deplaces += nouvelle.toString()
            }
        }
        if (deplaces.isNotEmpty()) {
            val touchees = playlistsAvec(deplaces).keys
            portee.launch {
                analyserMaintenant()
                // Les fichiers des playlists désignent les titres par leur chemin : il vient de changer.
                touchees.forEach { repercuterDansLeFichier(it) }
            }
        }
        ResultatDeplacement(
            deplaces = deplaces.size,
            echecs = echecs,
            lectureSeule = echecs > 0 && racinesEnLectureSeule().isNotEmpty()
        )
    }

    /**
     * Écrit les playlists choisies dans [destination], au format demandé.
     *
     * Le dossier vient du sélecteur d'Android : l'application n'écrit jamais ailleurs que là où
     * l'utilisateur l'a autorisée. Un fichier de même nom est **remplacé** — réexporter après
     * avoir modifié une playlist est le geste le plus courant, et accumuler des « (2) » serait
     * plus pénible qu'utile — mais seulement si c'est une copie que l'application a faite : une playlist
     * qu'elle n'a pas su lire (des radios, par exemple) n'est pas à elle.
     */
    suspend fun exporterPlaylists(
        ids: List<Long>,
        destination: Uri,
        format: FormatExport
    ): ResultatExport = sousVerrou {
        val garnies = playlists.value.filter { it.playlist.id in ids.toHashSet() }
        val resolveur = contexte.contentResolver
        val idDestination = DocumentsContract.getTreeDocumentId(destination)
        val parent = DocumentsContract.buildDocumentUriUsingTree(destination, idDestination)
        val sources = base.playlists().toutesMaintenant().mapNotNullTo(HashSet()) { it.source?.let(::cleDeFichier) }
        val copiesConnues = dossiersExportesDe(reglages.flux.first()).mapNotNull {
            runCatching { DocumentsContract.getTreeDocumentId(Uri.parse(it)) }.getOrNull()
        }
        val presents = fichiersDe(parent)
        val pris = HashSet<String>()
        val copies = mutableListOf<Uri>()
        var ecrites = 0
        var echecs = 0
        garnies.forEach { garnie ->
            val sienne = garnie.playlist.source?.let(::cleDeFichier)
            val nom = generateSequence(1) { it + 1 }
                .map { n -> nomFichierExport(garnie.playlist.nom + if (n == 1) "" else " ($n)", format) }
                .first { nom ->
                    val present = presents[nom.lowercase()]
                    nom.lowercase() !in pris && (present == null || present == sienne ||
                        present !in sources && copiesConnues.any { contient(it, present) })
                }
            pris += nom.lowercase()
            val present = presents[nom.lowercase()]
            val fait = runCatching {
                if (present != null && present == sienne) {
                    return@runCatching remettreAJourSonFichier(garnie.playlist.id)
                }
                val fichier = present?.let { DocumentsContract.buildDocumentUriUsingTree(destination, it) }
                    ?: DocumentsContract.createDocument(resolveur, parent, format.mime, nom)
                    ?: return@runCatching false
                resolveur.openOutputStream(fichier, "wt")?.use { flux ->
                    flux.write(
                        contenuExport(garnie.playlist.nom, garnie.pistes, format, cheminDepuis(idDestination))
                            .toByteArray(charset(format.codage))
                    )
                } ?: return@runCatching false
                copies += fichier
                true
            }.getOrElse {
                Log.w("36Music/Depot", "Export refusé : $nom", it)
                false
            }
            if (fait) ecrites++ else echecs++
        }
        // ⚠️ Retenu pour que l'analyse **n'importe pas** ce qu'on vient d'écrire : sinon chaque
        // playlist exportée dans un dossier surveillé revient en double à l'analyse suivante.
        // ⚠️ Les copies, jamais le dossier : il peut abriter des playlists, qui disparaissaient toutes sans
        // retour, ou d'autres fichiers, que l'export suivant aurait pris pour des copies à remplacer.
        copies.forEach { ecarter(it) }
        ResultatExport(ecrites = ecrites, echecs = echecs, dossier = destination.toString())
    }

    /** Exportée à sa propre place : on met son fichier à jour, sans rien perdre de ce qu'il contient d'autre. */
    private suspend fun remettreAJourSonFichier(id: Long): Boolean {
        reprendreLeFichier(id)
        return reecrireLeFichier(id, reprise = true) == ResultatReecriture.ECRIT
    }

    /** Demande à l'analyse de ne plus importer ce fichier-là. Le fichier, lui, n'est pas touché. */
    private suspend fun ecarter(fichier: Uri) {
        val document = identifiantDe(fichier.toString()) ?: return
        val seul = DocumentsContract.buildTreeDocumentUri(fichier.authority, document).toString()
        reglages.modifier { it.avecDossierExporte(seul) }
    }

    /** Oublie tout ce qui était écarté de l'import : playlists supprimées et copies exportées reviennent. */
    suspend fun reprendreLesFichiersEcartes() {
        reglages.modifier { it.copy(dossiersExportes = "") }
        analyser()
    }

    /** Les fichiers posés dans ce dossier : leur nom en minuscules, et leur identifiant. */
    private fun fichiersDe(parent: Uri): Map<String, String> = runCatching {
        contexte.contentResolver.query(
            DocumentsContract.buildChildDocumentsUriUsingTree(parent, DocumentsContract.getDocumentId(parent)),
            arrayOf(
                DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                DocumentsContract.Document.COLUMN_DISPLAY_NAME
            ),
            null, null, null
        )?.use { curseur ->
            buildMap {
                while (curseur.moveToNext()) put(curseur.getString(1).orEmpty().lowercase(), curseur.getString(0))
            }
        }
    }.getOrNull().orEmpty()

    // ------------------------------------------------------------------ dossiers, en arbre

    /** Les sous-dossiers immédiats de [chemin], avec leur contenu récursif. */
    fun sousDossiers(chemin: String): List<Collection> = pistes.value.sousDossiersDe(chemin)

    /** Les pistes posées directement dans [chemin] (sans descendre dans les sous-dossiers). */
    fun pistesDuDossier(chemin: String): List<Piste> =
        pistes.value.filter { it.dossier == chemin }

    /** Toutes les pistes de [chemin] et de ce qu'il contient — ce que lit « Tout lire ». */
    fun pistesRecursives(chemin: String): List<Piste> =
        pistes.value.filter { it.dossier == chemin || it.dossier.startsWith("$chemin/") }

    // ------------------------------------------------------------------ racines

    /**
     * Retient un dossier choisi par l'utilisateur.
     *
     * La permission est rendue persistante immédiatement : sans cela, l'URI redevient illisible
     * au prochain démarrage et la bibliothèque se viderait toute seule.
     *
     * ⚠️ **En lecture *et* en écriture.** Jusqu'à la 4.5 seule la lecture était conservée : le
     * sélecteur accorde bien les deux, mais ce qu'on ne retient pas est perdu. Android refusait
     * donc tout effacement (« le fichier est toujours là »), tout déplacement et toute
     * réécriture d'un `.m3u`, sans qu'aucun écran ne puisse dire pourquoi. Un dossier ajouté
     * avant cette version reste en lecture seule tant qu'il n'a pas été choisi à nouveau :
     * une permission persistante ne se complète pas après coup.
     */
    suspend fun ajouterRacine(uri: Uri): ResultatRacine = withContext(Dispatchers.IO) {
        runCatching {
            contexte.contentResolver.takePersistableUriPermission(
                uri,
                Intent.FLAG_GRANT_READ_URI_PERMISSION or
                    Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            )
        }

        val choisi = runCatching { DocumentsContract.getTreeDocumentId(uri) }.getOrNull()
        val existantes = base.racines().toutesMaintenant()

        // ⚠️ Déjà surveillé : on ne fait que **reprendre la permission**, qui vient peut-être
        // de gagner le droit d'écrire. Ré-insérer ne changerait rien d'autre.
        if (existantes.any { it.uri == uri.toString() }) {
            return@withContext if (ecritureAutorisee(uri.toString())) {
                ResultatRacine.ECRITURE_AUTORISEE
            } else {
                ResultatRacine.DEJA_SURVEILLE
            }
        }

        // ⚠️ Un sous-dossier d'un dossier déjà surveillé n'est **pas** ajouté : sa musique est
        // déjà dans la bibliothèque, et l'ajouter la compterait deux fois.
        // ⚠️ Encore faut-il qu'il réponde : sur un téléphone neuf, les dossiers reviennent de la sauvegarde
        // sans leur autorisation, et le sous-dossier choisi était refusé au nom d'un parent illisible.
        val lisibles = contexte.contentResolver.persistedUriPermissions
            .filter { it.isReadPermission }.mapTo(HashSet()) { it.uri.toString() }
        val parent = choisi?.let { id ->
            existantes.filter { it.uri in lisibles }.firstOrNull { racine ->
                runCatching {
                    contient(DocumentsContract.getTreeDocumentId(Uri.parse(racine.uri)), id)
                }.getOrDefault(false)
            }
        }
        if (parent != null) return@withContext ResultatRacine.DEJA_COUVERT(parent.nom)

        ajouterVraimentLaRacine(uri)
        ResultatRacine.AJOUTE
    }

    private suspend fun ajouterVraimentLaRacine(uri: Uri) {
        val nom = DocumentFile.fromTreeUri(contexte, uri)?.name
            ?: DocumentsContract.getTreeDocumentId(uri).substringAfterLast('/')
        base.racines().ajouter(
            Racine(uri = uri.toString(), nom = nom, dateAjout = System.currentTimeMillis())
        )
    }

    /**
     * Les dossiers surveillés qui sont **contenus dans un autre**, avec le nom de celui-ci.
     *
     * Une bibliothèque qui compte deux fois la même musique n'est le signe d'aucune panne : c'est
     * un dossier de trop, et il faut pouvoir le désigner pour le retirer.
     */
    fun racinesEnDouble(): Map<String, String> {
        val toutes = racines.value
        val ids = toutes.associateWith { racine ->
            runCatching {
                DocumentsContract.getTreeDocumentId(Uri.parse(racine.uri))
            }.getOrNull()
        }
        return buildMap {
            toutes.forEach { enfant ->
                val idEnfant = ids[enfant] ?: return@forEach
                val parent = toutes.firstOrNull { autre ->
                    autre.uri != enfant.uri && ids[autre]?.let { contient(it, idEnfant) } == true
                }
                if (parent != null) put(enfant.uri, parent.nom)
            }
        }
    }

    suspend fun supprimerRacine(racine: Racine) = withContext(Dispatchers.IO) {
        base.pistes().viderRacine(racine.uri)
        base.racines().supprimer(racine)
        // Un dossier plus large les contient peut-être encore : favoris, notes et playlists suivent.
        base.suivreLesFichiers()
        // ⚠️ Les deux droits : ne rendre que la lecture laissait écrire dans des fichiers illisibles.
        runCatching {
            // Le diaporama s'en sert peut-être encore : il garde la lecture.
            val lecture = if (reglages.flux.first().dossierDiaporama == racine.uri) 0
            else Intent.FLAG_GRANT_READ_URI_PERMISSION
            contexte.contentResolver.releasePersistableUriPermission(
                Uri.parse(racine.uri), lecture or Intent.FLAG_GRANT_WRITE_URI_PERMISSION
            )
        }
    }

    /** Relance une analyse ; [complet] relit les métadonnées même des fichiers inchangés. */
    fun analyser(complet: Boolean = false) {
        portee.launch { analyserMaintenant(complet) }
    }

    private suspend fun analyserMaintenant(complet: Boolean = false) {
        // Lus, et non supposés : au démarrage, [etatReglages] porte encore les valeurs d'origine.
        analyseur.analyser(reglages.flux.first(), complet)
        // ⚠️ Après chaque analyse, et pas seulement à la demande : c'est le seul moment où
        // l'on sait ce qui existe encore sur l'appareil.
        nettoyerLesPlaylists()
    }

    /**
     * Fait que la liste des playlists corresponde aux fichiers présents sur l'appareil.
     *
     * Deux ménages, dans cet ordre, et l'ordre compte :
     *
     * 1. **Un fichier, une playlist.** Deux lignes ont pu se retrouver sur le même fichier — le
     *    28/09/2026, renommer `X.m3u` en `X.m3u8` alors qu'un `X.m3u8` existait déjà (une copie
     *    exportée) a fait tomber les deux sur le même document. On garde la plus fournie, et
     *    **on réécrit son fichier avant** de retirer l'autre : le fichier repart ainsi avec les
     *    données de l'application, jamais avec celles d'une ligne qu'on s'apprête à jeter.
     * 2. **Plus de playlist sans fichier.** Ce qui n'existe plus sur l'appareil ne doit plus
     *    figurer dans la bibliothèque. Les playlists créées dans l'application n'ont pas de
     *    fichier : elles ne sont jamais concernées.
     */
    suspend fun nettoyerLesPlaylists(): ResultatDoublons = sousVerrou {
        base.suivreLesFichiers()
        refaireLesEcrituresCoupees()
        val toutes = base.playlists().toutesMaintenant()
        val liens = base.playlists().tousLesLiensMaintenant().groupBy { it.playlistId }
        val menage = deciderLeMenage(
            playlists = toutes,
            nombreDePistes = { id -> liens[id]?.size ?: 0 },
            // Dans le doute — carte retirée, dossier muet —, la playlist reste.
            fichierExiste = { source -> !contexte.contentResolver.aDisparu(Uri.parse(source)) },
            cleDuFichier = ::cleDeFichier
        )

        // ⚠️ **D'abord écrire, ensuite retirer.** Le fichier repart avec les données de
        // l'application ; le faire après le retrait risquerait d'y écrire une ligne qu'on vient
        // de jeter.
        var reecrites = 0
        menage.aReecrire.forEach { id ->
            if (reecrireLeFichier(id) == ResultatReecriture.ECRIT) reecrites++
        }

        val parId = toutes.associateBy { it.id }
        (menage.doublons + menage.disparues).forEach { id ->
            base.playlists().effacer(id)
            Log.i("36Music/Depot", "Playlist retirée du ménage : ${parId[id]?.nom}")
        }

        ResultatDoublons(
            reecrites = reecrites,
            retirees = menage.doublons.size,
            disparues = menage.disparues.size
        )
    }

    /** Une réécriture coupée — mémoire pleine, batterie retirée — se refait d'après la base. */
    private suspend fun refaireLesEcrituresCoupees() {
        copieAvantEcriture(contexte, 0).parentFile?.listFiles()?.forEach { garde ->
            val id = garde.name.toLongOrNull()
            if (id == null || base.playlists().parId(id)?.source == null) garde.delete()
            else reecrireLeFichier(id, reprise = true)
        }
    }

    // ------------------------------------------------------------------ favoris

    suspend fun basculerFavori(uri: String): Boolean = withContext(Dispatchers.IO) {
        if (base.favoris().estFavori(uri)) {
            base.favoris().retirer(uri)
            false
        } else {
            base.favoris().ajouter(Favori(uri, System.currentTimeMillis()))
            true
        }
    }

    fun estFavori(uri: String?): Boolean = uri != null && uri in favoris.value

    /** Note un titre de 1 à 5 ; zéro retire la note. Rien n'est écrit dans le fichier audio. */
    suspend fun noter(uri: String, note: Int) = withContext(Dispatchers.IO) {
        if (note <= 0) base.notes().retirer(uri)
        else base.notes().enregistrer(
            NotePiste(uri, note.coerceAtMost(5), System.currentTimeMillis())
        )
    }

    /**
     * Efface tous les compteurs d'écoute.
     *
     * ⚠️ Les positions de reprise partent avec : elles vivent dans la même table, et garder la
     * reprise d'un morceau dont on vient d'effacer l'historique n'aurait pas de sens.
     */
    suspend fun reinitialiserStatistiques() = withContext(Dispatchers.IO) {
        base.statistiques().toutEffacer()
    }

    // ------------------------------------------------------------------ playlists

    suspend fun creerPlaylist(nom: String, uris: List<String> = emptyList()): Long =
        withContext(Dispatchers.IO) {
            val id = base.playlists().creer(
                Playlist(nom = nom, dateCreation = System.currentTimeMillis())
            )
            val uniques = uris.distinct()
            if (uniques.isNotEmpty()) base.playlists().ajouterAuBout(id, uniques)
            id
        }

    /** Crée une playlist intelligente, sous un nom que personne ne porte encore. */
    suspend fun creerPlaylistIntelligente(nom: String, regles: ReglesIntelligentes): Long =
        withContext(Dispatchers.IO) {
            val pris = base.playlists().toutesMaintenant().mapTo(HashSet()) { it.nom }
            val libre = if (nom !in pris) nom
            else generateSequence(2) { it + 1 }.map { "$nom $it" }.first { it !in pris }
            base.playlists().creer(
                Playlist(
                    nom = libre,
                    dateCreation = System.currentTimeMillis(),
                    regles = regles.enTexte()
                )
            )
        }

    /** Remplace les règles d'une playlist intelligente ; sans effet sur une playlist ordinaire. */
    suspend fun modifierRegles(id: Long, bloc: (ReglesIntelligentes) -> ReglesIntelligentes) =
        withContext(Dispatchers.IO) {
            val actuelles = ReglesIntelligentes.depuis(base.playlists().parId(id)?.regles)
                ?: return@withContext
            base.playlists().marquerRegles(id, bloc(actuelles).enTexte())
        }

    /**
     * Ajoute à une playlist les titres qui n'y sont pas déjà.
     *
     * ⚠️ On ne se contente pas d'ignorer les doublons en silence : le résultat dit combien de
     * titres sont entrés et combien étaient déjà là, pour que l'écran puisse l'annoncer. Ajouter
     * deux fois le même morceau n'a aucun sens dans une playlist, mais ne rien dire laisserait
     * croire que l'ajout a échoué.
     */
    suspend fun ajouterAPlaylist(id: Long, uris: List<String>): ResultatAjout = sousVerrou {
        val demandees = uris.distinct()
        // Le contenu d'une playlist intelligente se calcule : y ranger un titre à la main
        // créerait un lien que rien ne montrerait jamais.
        if (base.playlists().parId(id)?.intelligente == true) {
            return@sousVerrou ResultatAjout(0, 0, ResultatReecriture.SANS_FICHIER)
        }
        reprendreLeFichier(id)
        val presentes = base.playlists().liens(id).mapTo(HashSet()) { it.uri }
        val nouvelles = demandees.filterNot { it in presentes }
        // ⚠️ Le sort du fichier d'origine **remonte avec le résultat** : quand la
        // réécriture échoue, l'écran doit pouvoir le dire. Elle échouait en silence
        // jusqu'à la 4.7, et le fichier restait dans son état d'avant sans un mot.
        val reecriture = if (nouvelles.isEmpty()) {
            ResultatReecriture.SANS_FICHIER
        } else {
            base.playlists().ajouterAuBout(id, nouvelles)
            reecrireLeFichier(id)
        }
        ResultatAjout(
            ajoutees = nouvelles.size,
            deja = demandees.size - nouvelles.size,
            reecriture = reecriture
        )
    }

    /**
     * Retire **une seule** apparition d'un titre d'une playlist.
     *
     * ⚠️ Une playlist peut porter deux fois le même morceau. Retirer par l'URI les emporterait
     * tous ; on désigne donc l'apparition par son rang parmi celles de ce titre (`occurrence`,
     * à partir de zéro, dans l'ordre du fichier). Ce rang ne dépend pas du tri affiché, ni des
     * titres disparus de la bibliothèque — c'est ce qui le rend sûr.
     *
     * Rend `null` quand le titre n'y était déjà plus, et sinon le sort de son fichier.
     */
    suspend fun retirerOccurrence(
        id: Long,
        uri: String,
        occurrence: Int
    ): ResultatReecriture? = sousVerrou {
        reprendreLeFichier(id)
        val uris = base.playlists().liens(id).sortedBy { it.position }.map { it.uri }
        val visee = indexDeLApparition(uris, uri, occurrence) ?: return@sousVerrou null
        base.playlists().remplacerContenu(id, uris.filterIndexed { index, _ -> index != visee })
        reecrireLeFichier(id)
    }

    /**
     * Fait monter ([sens] = −1) ou descendre (+1) cette apparition d'un titre, d'une place **à l'écran**.
     *
     * ⚠️ Un titre absent de la bibliothèque garde sa place dans la playlist sans être affiché : le rang
     * lu à l'écran n'est donc pas le rang du lien, et c'est un autre titre qui bougeait.
     */
    suspend fun deplacerOccurrence(id: Long, uri: String, occurrence: Int, sens: Int) = sousVerrou {
        reprendreLeFichier(id)
        val uris = base.playlists().liens(id).sortedBy { it.position }.map { it.uri }
        val connues = base.pistes().toutesMaintenant().mapTo(HashSet()) { it.uri }
        val depart = indexDeLApparition(uris, uri, occurrence) ?: return@sousVerrou
        val arrivee = generateSequence(depart + sens) { it + sens }.takeWhile { it in uris.indices }
            .firstOrNull { uris[it] in connues } ?: return@sousVerrou
        val deplacee = uris.toMutableList().apply { add(arrivee, removeAt(depart)) }
        base.playlists().remplacerContenu(id, deplacee)
        reecrireLeFichier(id)
    }

    suspend fun renommerPlaylist(id: Long, nom: String) = withContext(Dispatchers.IO) {
        base.playlists().renommer(id, nom)
    }

    /**
     * Retire une playlist de l'application. Son fichier, s'il y en a un, reste sur l'appareil.
     *
     * ⚠️ Et il n'est plus importé : l'analyse du démarrage le retrouvait, et la playlist supprimée
     * revenait au lancement suivant.
     */
    suspend fun supprimerPlaylist(id: Long) = sousVerrou {
        base.playlists().parId(id)?.source?.let { ecarter(Uri.parse(it)) }
        base.playlists().effacer(id)
        copieAvantEcriture(contexte, id).delete()
        Unit
    }

    /**
     * Retire le fichier qu'Android vient de créer pour une demande perdue en route.
     *
     * ⚠️ On lit le fichier au lieu de croire sa taille, que certains supports ne donnent pas : l'utilisateur a
     * pu désigner une playlist à lui, et elle ne doit pas partir.
     */
    suspend fun retirerFichierVide(fichier: Uri) = withContext(Dispatchers.IO) {
        runCatching {
            val vide = contexte.contentResolver.openInputStream(fichier)?.use { it.read() } == -1
            if (vide) DocumentsContract.deleteDocument(contexte.contentResolver, fichier)
        }
    }

    /**
     * Crée une playlist **dans un fichier** choisi par l'utilisateur, et y range des titres.
     *
     * Le nom vient du fichier : le sélecteur d'Android demande déjà le dossier et le nom, et
     * les redemander à la molette obligerait à écrire lettre par lettre.
     *
     * ⚠️ La permission est rendue persistante : sans cela, la playlist ne pourrait plus être
     * réécrite au prochain démarrage, et le fichier divergerait en silence.
     */
    suspend fun creerPlaylistDansFichier(
        destination: Uri, uris: List<String>
    ): Pair<String, ResultatReecriture> =
        sousVerrou {
            runCatching {
                contexte.contentResolver.takePersistableUriPermission(
                    destination,
                    Intent.FLAG_GRANT_READ_URI_PERMISSION or
                        Intent.FLAG_GRANT_WRITE_URI_PERMISSION
                )
            }
            val nom = (DocumentFile.fromSingleUri(contexte, destination)?.name
                ?: destination.lastPathSegment.orEmpty().substringAfterLast('/'))
                .substringBeforeLast('.')
                .ifBlank { "Playlist" }
            val id = base.playlists().creer(
                Playlist(
                    nom = nom,
                    dateCreation = System.currentTimeMillis(),
                    source = contexte.contentResolver.parUnDossier(destination).toString()
                )
            )
            // Un fichier de ce nom a pu être écarté de l'import : il redevient celui d'une playlist.
            identifiantDe(destination.toString())?.let { document ->
                val seul = DocumentsContract.buildTreeDocumentUri(destination.authority, document).toString()
                reglages.modifier { it.sansDossierExporte(seul) }
            }
            val uniques = uris.distinct()
            if (uniques.isNotEmpty()) base.playlists().ajouterAuBout(id, uniques)
            // Même si la répercussion est éteinte : ce fichier-là, on vient de demander de le créer.
            nom to reecrireLeFichier(id, reprise = true)
        }

    /**
     * Écrit les playlists dans le cache de l'application et rend des URI partageables.
     *
     * ⚠️ Passe par `FileProvider` : une autre application n'a le droit de lire nos fichiers que
     * si nous lui en donnons l'autorisation, URI par URI. Le dossier est vidé à chaque partage,
     * pour ne pas accumuler des copies dont personne ne veut plus.
     */
    suspend fun preparerPartage(ids: List<Long>, format: FormatExport): List<Uri> =
        withContext(Dispatchers.IO) {
            val dossier = File(contexte.cacheDir, "partage")
            dossier.listFiles()?.forEach { it.delete() }
            dossier.mkdirs()
            playlists.value.filter { it.playlist.id in ids.toHashSet() }.mapNotNull { garnie ->
                runCatching {
                    // Deux playlists de même nom font deux fichiers : la seconde écrasait la première.
                    val fichier = generateSequence(1) { it + 1 }.map { n ->
                        File(
                            dossier, nomFichierExport(garnie.playlist.nom + if (n == 1) "" else " ($n)", format)
                        )
                    }.first { !it.exists() }
                    fichier.writeText(
                        contenuExport(garnie.playlist.nom, garnie.pistes, format),
                        charset(format.codage)
                    )
                    FileProvider.getUriForFile(
                        contexte, "${contexte.packageName}.partage", fichier
                    )
                }.onFailure {
                    Log.w("36Music/Depot", "Partage impossible : ${garnie.playlist.nom}", it)
                }.getOrNull()
            }
        }

    /** Écrit une playlist dans le fichier choisi par l'utilisateur ; `false` si ce n'est pas passé. */
    suspend fun exporterPlaylist(garnie: PlaylistGarnie, destination: Uri): Boolean = sousVerrou {
        runCatching {
            val cle = cleDeFichier(destination.toString())
            if (garnie.playlist.source?.let(::cleDeFichier) == cle) {
                return@runCatching remettreAJourSonFichier(garnie.playlist.id)
            }
            // « wt » : sans lui, la fin d'un ancien fichier plus long resterait derrière.
            contexte.contentResolver.openOutputStream(destination, "wt")?.use { flux ->
                val chemin = cheminDepuis(dossierDuDocument(cle))
                flux.write(M3u.ecrire(garnie.playlist.nom, garnie.pistes, chemin).toByteArray())
            } ?: return@runCatching false
            // Une copie, comme pour l'export en lot : elle ne doit pas revenir en double.
            if (base.playlists().toutesMaintenant().none { it.source?.let(::cleDeFichier) == cle }) ecarter(destination)
            true
        }.getOrElse {
            Log.w("36Music/Depot", "Export refusé : ${garnie.playlist.nom}", it)
            false
        }
    }

    /**
     * Lit un `.m3u` choisi par l'utilisateur et en fait une playlist.
     *
     * Rend le nombre de titres reconnus (à zéro, aucune playlist n'est créée), ou `null` si le fichier
     * n'a pas pu être lu.
     */
    suspend fun importerPlaylist(source: Uri, nom: String): Int? = withContext(Dispatchers.IO) {
        val contenu = runCatching { contexte.contentResolver.lirePlaylist(source) }.getOrNull()
            ?: return@withContext null
        val uris = M3u.resoudre(contenu, base.pistes().toutesMaintenant())
        if (uris.isNotEmpty()) creerPlaylist(nom, uris)
        uris.size
    }

    // ------------------------------------------------------------------ statistiques

    fun compterUneLecture(uri: String, reprise: Long = 0) {
        portee.launch(Dispatchers.IO) {
            base.statistiques().compterUneLecture(uri, System.currentTimeMillis())
            // Compter remet la reprise à zéro : sur un long titre repris en route, on la repose aussitôt.
            if (reprise > 0) base.statistiques().enregistrerReprise(uri, reprise)
        }
    }

    fun memoriserReprise(uri: String, position: Long) {
        portee.launch(Dispatchers.IO) {
            base.statistiques().enregistrerReprise(uri, position)
        }
    }

    /** Les pistes les plus jouées, pour la recherche et le classement de la vue molette. */
    fun recemmentJouees(limite: Int = 30): List<Piste> {
        val stats = statistiques.value
        return pistes.value
            .filter { (stats[it.uri]?.derniereLecture ?: 0) > 0 }
            .sortedByDescending { stats[it.uri]?.derniereLecture ?: 0 }
            .take(limite)
    }

    // ------------------------------------------------------------------ réglages

    fun modifierReglages(bloc: (EtatReglages) -> EtatReglages) {
        portee.launch { reglages.modifier(bloc) }
    }

    /** Le dossier d'images du diaporama, vide pour les pochettes. L'ancien rend son droit, sauf s'il sert à la musique. */
    fun choisirDossierDImages(nouveau: String) = portee.launch {
        val ancien = reglages.flux.first().dossierDiaporama
        reglages.modifier { it.copy(dossierDiaporama = nouveau) }
        if (ancien.isEmpty() || ancien == nouveau) return@launch
        if (base.racines().toutesMaintenant().any { it.uri == ancien }) return@launch
        runCatching {
            contexte.contentResolver.releasePersistableUriPermission(
                Uri.parse(ancien), Intent.FLAG_GRANT_READ_URI_PERMISSION
            )
        }
    }

    /** Mémoire de la file en cours, relue au démarrage suivant. */
    fun memoriserSession(uris: List<String>, index: Int, position: Long, aleatoire: Boolean, repetition: Int) {
        portee.launch {
            reglages.modifier {
                it.copy(
                    fileMemorisee = uris.joinToString(SEPARATEUR_FILE),
                    indexMemorise = index,
                    positionMemorisee = position,
                    aleatoireMemorise = aleatoire,
                    repetitionMemorisee = repetition
                )
            }
        }
    }

    companion object {
        const val SEPARATEUR_FILE = "\n"
    }
}

/** Recherche insensible à la casse et aux accents sur le titre, l'artiste, l'album et le fichier. */
fun List<Piste>.rechercher(requete: String): List<Piste> {
    val cle = normaliser(requete)
    if (cle.isBlank()) return emptyList()
    val mots = cle.split(' ').filter { it.isNotBlank() }
    return filter { piste ->
        val champ = normaliser(
            "${piste.titre} ${piste.artiste} ${piste.artisteAlbum} ${piste.album} " +
                "${piste.genre} ${piste.nomFichier}"
        )
        mots.all { champ.contains(it) }
    }
}

/**
 * Les accents, une fois pour toutes.
 *
 * ⚠️ Compilée **une seule fois** : construite à chaque appel, cette expression était recompilée
 * pour chaque nom comparé — des milliers de fois par cran de molette pendant une recherche.
 */
private val ACCENTS = Regex("\\p{InCombiningDiacriticalMarks}+")

fun normaliser(texte: String): String =
    java.text.Normalizer.normalize(texte.lowercase(), java.text.Normalizer.Form.NFD)
        .replace(ACCENTS, "")
