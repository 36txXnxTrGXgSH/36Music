package com.music36.app

import android.media.MediaMetadataRetriever
import android.net.Uri
import android.provider.DocumentsContract
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.BaseMusique
import com.music36.app.data.Depot
import com.music36.app.data.EtatReglages
import com.music36.app.data.Favori
import com.music36.app.data.FormatExport
import com.music36.app.data.NotePiste
import com.music36.app.data.Playlist
import com.music36.app.data.Racine
import com.music36.app.data.Reglages
import com.music36.app.data.ResultatRacine
import com.music36.app.data.ResultatReecriture
import java.io.File
import java.nio.charset.Charset
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.shadows.ShadowMediaMetadataRetriever
import org.robolectric.shadows.util.DataSource

/** Les playlists et leurs fichiers : rien de ce que l'utilisateur possède ne doit s'y perdre. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class PlaylistsFichiersTest {

    private val contexte get() = ApplicationProvider.getApplicationContext<android.app.Application>()
    private lateinit var carte: FausseCarte
    private lateinit var base: BaseMusique
    private lateinit var depot: Depot
    private lateinit var portee: CoroutineScope
    private lateinit var arbre: Uri

    @Before
    fun preparer() = runBlocking<Unit> {
        carte = Robolectric.buildContentProvider(FausseCarte::class.java).create(FausseCarte.AUTORITE).get()
        listOf("", "Music", "Music/Un", "Music/Deux", "Music/Listes", "Sauvegarde").forEach { dossier("$VOLUME$it") }
        poser("Music/Un/a.mp3", "aaa")
        poser("Music/Un/b.mp3", "bbbb")
        poser("Music/Deux/c.mp3", "cc")
        poser("Music/Listes/Route.m3u8", "#EXTM3U\n../Un/a.mp3\n../Un/b.mp3\n")
        base = Room.inMemoryDatabaseBuilder(contexte, BaseMusique::class.java).allowMainThreadQueries().build()
        arbre = carte.autoriser("${VOLUME}Music")
        surveiller(arbre)
        portee = CoroutineScope(SupervisorJob() + Dispatchers.Default)
        val reglages = Reglages(contexte)
        reglages.modifier { EtatReglages() }
        depot = Depot(contexte, base, reglages, portee)
        analyser()
    }

    @After
    fun fermer() {
        portee.cancel()
        base.close()
    }

    private fun dossier(id: String) { carte.fichiers[id] = null to 1L }
    private fun poser(chemin: String, contenu: String, date: Long = 10L) = carte.poser(VOLUME + chemin, contenu, date)
    private suspend fun surveiller(arbre: Uri) =
        base.racines().ajouter(Racine(uri = arbre.toString(), nom = "Carte", dateAjout = 1))

    /** Comme au démarrage : l'analyse, puis le ménage. */
    private suspend fun analyser() {
        depot.analyseur.analyser(Reglages(contexte).flux.first())
        depot.nettoyerLesPlaylists()
    }

    private suspend fun liste(nom: String = "Route"): Playlist? =
        base.playlists().toutesMaintenant().firstOrNull { it.nom == nom }
    private suspend fun titres(nom: String = "Route"): List<String> = base.playlists().liens(liste(nom)!!.id)
        .sortedBy { it.position }.map { DocumentsContract.getDocumentId(Uri.parse(it.uri)).substringAfterLast('/') }
    private suspend fun uri(nom: String) = base.pistes().toutesMaintenant().first { it.nomFichier == nom }.uri
    private fun chemins(fichier: String) = carte.texte(VOLUME + fichier)!!.lines().filter { it.isNotBlank() && !it.startsWith("#") }

    /** Les flux du dépôt arrivent après l'écriture : l'écran les attend aussi. */
    private suspend fun aLEcran(vararg noms: String) = withTimeout(10_000) {
        depot.playlists.first { vues -> vues.map { it.playlist.nom }.containsAll(noms.toList()) && vues.all { it.pistes.isNotEmpty() } }
    }

    // ------------------------------------------------------------------ rien ne se perd du fichier

    @Test
    fun `ajouter un titre garde les lignes que l'application ne connait pas`() = runBlocking<Unit> {
        poser(
            "Music/Listes/Route.m3u8",
            "#EXTM3U\n#EXTALB:Mes trajets\n../Un/a.mp3\n#EXTINF:200,Ailleurs\n../../Autre/z.mp3\n" +
                "http://radio.example/flux\n../Un/b.mp3\n# fin\n", 20L
        )
        analyser()
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(
            listOf("../Un/a.mp3", "../../Autre/z.mp3", "http://radio.example/flux", "../Un/b.mp3", "../Deux/c.mp3"),
            chemins("Music/Listes/Route.m3u8")
        )
        val texte = carte.texte("${VOLUME}Music/Listes/Route.m3u8")!!
        listOf("#EXTALB:Mes trajets", "#EXTINF:200,Ailleurs", "# fin").forEach { assertTrue("$it dans $texte", it in texte) }
        // Et rien ne se dédouble en recommençant.
        depot.retirerOccurrence(liste()!!.id, uri("c.mp3"), 0)
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(5, chemins("Music/Listes/Route.m3u8").size)
    }

    @Test
    fun `un pls n'est ni importe ni ecrase`() = runBlocking<Unit> {
        val pls = "[playlist]\nFile1=../Un/a.mp3\nNumberOfEntries=1\n"
        poser("Music/Listes/Vieille.pls", pls)
        analyser()
        assertEquals(null, liste("Vieille"))
        // Importée par une version d'avant : son fichier ne se réécrit pas non plus.
        val source = DocumentsContract.buildDocumentUriUsingTree(arbre, "${VOLUME}Music/Listes/Vieille.pls")
        val id = base.playlists().creer(Playlist(nom = "Vieille", dateCreation = 1, source = source.toString()))
        depot.ajouterAPlaylist(id, listOf(uri("c.mp3")))
        assertEquals(pls, carte.texte("${VOLUME}Music/Listes/Vieille.pls"))
    }

    @Test
    fun `un fichier modifie sur l'ordinateur n'est pas ecrase par l'ajout suivant`() = runBlocking<Unit> {
        poser("Music/Listes/Route.m3u8", "../Deux/c.mp3\n../Un/a.mp3\n", 30L)
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("b.mp3")))
        assertEquals(listOf("../Deux/c.mp3", "../Un/a.mp3", "../Un/b.mp3"), chemins("Music/Listes/Route.m3u8"))
        assertEquals(listOf("c.mp3", "a.mp3", "b.mp3"), titres())
    }

    @Test
    fun `une ecriture coupee se refait, et la playlist reste entiere`() = runBlocking<Unit> {
        carte.coupure = 20
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        carte.coupure = null
        assertEquals(listOf("a.mp3", "b.mp3", "c.mp3"), titres())
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3", "c.mp3"), titres())
        assertEquals(listOf("../Un/a.mp3", "../Un/b.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Route.m3u8"))
    }

    @Test
    fun `un titre efface pour de bon quitte aussi les fichiers des playlists`() = runBlocking<Unit> {
        depot.effacerFichiers(listOf(uri("a.mp3")))
        assertEquals(listOf("../Un/b.mp3"), chemins("Music/Listes/Route.m3u8"))
        assertEquals(listOf("b.mp3"), titres())
    }

    @Test
    fun `une ecriture coupee survit a une carte absente au demarrage suivant`() = runBlocking<Unit> {
        // La moitié restante porte un titre : c'est elle qui passait pour une modification.
        val moitie = "#EXTM3U\n#PLAYLIST:Route\n#EXTINF:0,Inconnu - a\n../Un/a.mp3\n"
        carte.coupure = moitie.length
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(moitie, carte.texte("${VOLUME}Music/Listes/Route.m3u8"))
        carte.coupure = null
        carte.retiree = true
        analyser()
        carte.retiree = false
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3", "c.mp3"), titres())
        assertEquals(listOf("../Un/a.mp3", "../Un/b.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Route.m3u8"))
    }

    @Test
    fun `effacer un titre garde ceux ajoutes sur l'ordinateur`() = runBlocking<Unit> {
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\n../Un/b.mp3\n../Deux/c.mp3\n", 30L)
        depot.effacerFichiers(listOf(uri("a.mp3")))
        assertEquals(listOf("../Un/b.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Route.m3u8"))
        assertEquals(listOf("b.mp3", "c.mp3"), titres())
    }

    @Test
    fun `exporter a sa propre place garde ce qui a ete ajoute ailleurs, et les radios`() = runBlocking<Unit> {
        aLEcran("Route")
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\nhttp://radio/flux\n../Un/b.mp3\n../Deux/c.mp3\n", 30L)
        depot.exporterPlaylists(listOf(liste()!!.id), carte.autoriser("${VOLUME}Music/Listes"), FormatExport.M3U8)
        val attendu = listOf("../Un/a.mp3", "http://radio/flux", "../Un/b.mp3", "../Deux/c.mp3")
        assertEquals(attendu, chemins("Music/Listes/Route.m3u8"))
        // Et par l'autre chemin : « Exporter en .m3u », sur le fichier même de la playlist.
        val garnie = depot.playlists.value.first { it.playlist.nom == "Route" }
        assertTrue(depot.exporterPlaylist(
            garnie, DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Music/Listes/Route.m3u8")
        ))
        assertEquals(attendu, chemins("Music/Listes/Route.m3u8"))
    }

    @Test
    fun `un titre range ailleurs sur l'ordinateur reste dans ses playlists`() = runBlocking<Unit> {
        carte.fichiers["${VOLUME}Music/Deux/a.mp3"] = carte.fichiers.remove("${VOLUME}Music/Un/a.mp3")!!
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
        assertTrue(base.playlists().liens(liste()!!.id).all { l -> base.pistes().parUri(l.uri) != null })
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(listOf("../Deux/a.mp3", "../Un/b.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Route.m3u8"))
    }

    @Test
    fun `une ligne d'un dossier non surveille garde son chemin, meme si un titre porte ce nom`() = runBlocking<Unit> {
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\n../../Autre/b.mp3\n/storage/1A2B-3C4D/Autre/b.mp3\n", 30L)
        analyser()
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(
            listOf("../Un/a.mp3", "../../Autre/b.mp3", "/storage/1A2B-3C4D/Autre/b.mp3", "../Deux/c.mp3"),
            chemins("Music/Listes/Route.m3u8")
        )
    }

    @Test
    fun `un export n'ecrase pas une playlist que l'application n'a pas su lire`() = runBlocking<Unit> {
        aLEcran("Route")
        poser("Sauvegarde/Route.m3u8", "http://radio/flux\n")
        val ou = carte.autoriser("${VOLUME}Sauvegarde")
        repeat(2) { depot.exporterPlaylists(listOf(liste()!!.id), ou, FormatExport.M3U8) }
        assertEquals("http://radio/flux\n", carte.texte("${VOLUME}Sauvegarde/Route.m3u8"))
        assertEquals(2, chemins("Sauvegarde/Route (2).m3u8").size)
        assertEquals("la copie se remplace", 2, carte.fichiers.keys.count { it.startsWith("${VOLUME}Sauvegarde/") })
    }

    @Test
    fun `une copie exportee a cote de la musique se lit dans un autre lecteur`() = runBlocking<Unit> {
        aLEcran("Route")
        dossier("${VOLUME}Copies")
        depot.exporterPlaylists(listOf(liste()!!.id), carte.autoriser("${VOLUME}Copies"), FormatExport.M3U8)
        assertEquals(listOf("../Music/Un/a.mp3", "../Music/Un/b.mp3"), chemins("Copies/Route.m3u8"))
        poser("Copies/Seule.m3u", "")
        assertTrue(depot.exporterPlaylist(
            depot.playlists.value.first { it.playlist.nom == "Route" },
            DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Copies/Seule.m3u")
        ))
        assertEquals(listOf("../Music/Un/a.mp3", "../Music/Un/b.mp3"), chemins("Copies/Seule.m3u"))
    }

    @Test
    fun `une playlist posee a la racine de la carte garde son nom, et son fichier hors des dossiers`() = runBlocking<Unit> {
        suspend fun creer(nom: String) {
            poser("$nom.m3u", "")
            depot.creerPlaylistDansFichier(
                DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "$VOLUME$nom.m3u"), listOf(uri("a.mp3"))
            )
        }
        // Renommé hors d'un dossier surveillé, il ne se laisserait plus écrire après un redémarrage.
        creer("Pluie")
        assertEquals(listOf("${VOLUME}Pluie.m3u"), carte.fichiers.keys.filter { "Pluie" in it })
        surveiller(carte.autoriser(VOLUME))
        creer("Soleil")
        assertEquals(listOf("${VOLUME}Soleil.m3u8"), carte.fichiers.keys.filter { "Soleil" in it })
    }

    @Test
    fun `une playlist recreee sous le meme nom suit de nouveau son fichier`() = runBlocking<Unit> {
        depot.supprimerPlaylist(liste()!!.id)
        carte.fichiers.remove("${VOLUME}Music/Listes/Route.m3u8")
        poser("Music/Listes/Route.m3u", "")
        depot.creerPlaylistDansFichier(
            DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Music/Listes/Route.m3u"), listOf(uri("a.mp3"))
        )
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\n../Deux/c.mp3\n", 5_000L)
        analyser()
        assertEquals(listOf("a.mp3", "c.mp3"), titres())
    }

    @Test
    fun `un titre retire ne revient pas apres la mise a jour, si le fichier n'a pas pu suivre`() = runBlocking<Unit> {
        depot.reglages.modifier { it.copy(repercuterM3u = false) }
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\n../Un/b.mp3\n../Deux/c.mp3\n", 30L)
        val taille = carte.texte("${VOLUME}Music/Listes/Route.m3u8")!!.length
        // L'empreinte telle que l'écrivait la 7.1.
        base.playlists().marquerEmpreinte(liste()!!.id, "$taille:30")
        base.openHelper.writableDatabase.execSQL("UPDATE playlist SET dateCreation = 1")
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
    }

    // ------------------------------------------------------------------ les dossiers

    @Test
    fun `un dossier retire pendant son analyse ne laisse pas de titres fantomes`() = runBlocking<Unit> {
        dossier("${VOLUME}Gros")
        repeat(900) { poser("Gros/%04d.mp3".format(it), "x$it") }
        val gros = carte.autoriser("${VOLUME}Gros")
        surveiller(gros)
        val travail = launch(Dispatchers.Default, start = kotlinx.coroutines.CoroutineStart.LAZY) { analyser() }
        launch(Dispatchers.Unconfined) {
            depot.analyseur.etat.first { it.fichiersLus in 450..899 }
            depot.supprimerRacine(base.racines().toutesMaintenant().first { it.uri == gros.toString() })
        }
        travail.start()
        travail.join()
        assertEquals(0, base.pistes().toutesMaintenant().count { it.racine == gros.toString() })
    }

    @Test
    fun `exporter dans le dossier de ses playlists ne les retire pas`() = runBlocking<Unit> {
        aLEcran("Route")
        val resultat = depot.exporterPlaylists(
            listOf(liste()!!.id), carte.autoriser("${VOLUME}Music/Listes"), FormatExport.M3U8
        )
        assertEquals(1, resultat.ecrites)
        analyser()
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
        assertEquals("ni double", 1, base.playlists().toutesMaintenant().size)
    }

    @Test
    fun `passer d'un dossier a son parent garde favoris, notes et playlists`() = runBlocking<Unit> {
        base.favoris().ajouter(Favori(uri("a.mp3"), 1))
        base.notes().enregistrer(NotePiste(uri("b.mp3"), 4, 1))
        depot.supprimerRacine(base.racines().toutesMaintenant().single())
        surveiller(carte.autoriser(VOLUME))
        analyser()
        assertTrue(base.favoris().estFavori(uri("a.mp3")))
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
        depot.ajouterAPlaylist(liste()!!.id, listOf(uri("c.mp3")))
        assertEquals(listOf("../Un/a.mp3", "../Un/b.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Route.m3u8"))
        assertEquals(listOf(uri("b.mp3")), base.notes().toutes().first().map { it.uri })
    }

    @Test
    fun `une playlist creee dans un fichier survit au redemarrage`() = runBlocking<Unit> {
        poser("Music/Listes/Neuve.m3u8", "")
        depot.creerPlaylistDansFichier(
            DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Music/Listes/Neuve.m3u8"),
            listOf(uri("a.mp3"))
        )
        carte.adressesIsoleesRefusees = true
        analyser()
        assertEquals(listOf("a.mp3"), titres("Neuve"))
        depot.ajouterAPlaylist(liste("Neuve")!!.id, listOf(uri("c.mp3")))
        assertEquals(listOf("../Un/a.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Neuve.m3u8"))
    }

    @Test
    fun `les titres copies apres leur playlist y entrent, a leur place`() = runBlocking<Unit> {
        poser("Music/Listes/Route.m3u8", "../Un/a.mp3\n../Un/tard.mp3\n../Un/b.mp3\n", 20L)
        analyser()
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
        Thread.sleep(5)
        poser("Music/Un/tard.mp3", "t")
        analyser()
        assertEquals(listOf("a.mp3", "tard.mp3", "b.mp3"), titres())
    }

    @Test
    fun `deplacer des fichiers garde favoris et playlists`() = runBlocking<Unit> {
        base.favoris().ajouter(Favori(uri("a.mp3"), 1))
        val piste = base.pistes().toutesMaintenant().first { it.nomFichier == "a.mp3" }
        val resultat = depot.deplacerFichiers(listOf(piste), carte.autoriser("${VOLUME}Music/Deux"))
        assertEquals(1, resultat.deplaces)
        assertTrue("${VOLUME}Music/Deux/a.mp3" in carte.fichiers)
        withTimeout(10_000) {
            while ("../Deux/a.mp3" !in chemins("Music/Listes/Route.m3u8")) kotlinx.coroutines.delay(20)
        }
        assertTrue(base.favoris().estFavori(uri("a.mp3")))
        assertEquals(listOf("a.mp3", "b.mp3"), titres())
    }

    // ------------------------------------------------------------------ lire les fichiers des autres

    @Test
    fun `un m3u de Windows garde ses accents`() = runBlocking<Unit> {
        poser("Music/Un/Été.mp3", "e")
        carte.codages["${VOLUME}Music/Listes/Ancienne.m3u"] = Charset.forName("windows-1252")
        poser("Music/Listes/Ancienne.m3u", "..\\Un\\Été.mp3\r\n")
        analyser()
        assertEquals(listOf("Été.mp3"), titres("Ancienne"))
    }

    @Test
    fun `une ligne sans dossier designe le titre pose a cote de la playlist`() = runBlocking<Unit> {
        poser("Music/Un/Piste 01.mp3", "1")
        poser("Music/Deux/Piste 01.mp3", "2")
        listOf("Un", "Deux").forEach {
            poser("Music/$it/Album $it.m3u8", "Piste 01.mp3\n")
            poser("Music/Listes/Loin $it.m3u8", "../$it/Piste 01.mp3\n")
        }
        analyser()
        listOf("Un", "Deux").forEach { dossier ->
            listOf("Album $dossier", "Loin $dossier").forEach { nom ->
                val lien = base.playlists().liens(liste(nom)!!.id).single().uri
                assertEquals(nom, "${VOLUME}Music/$dossier/Piste 01.mp3", DocumentsContract.getDocumentId(Uri.parse(lien)))
            }
        }
    }

    // ------------------------------------------------------------------ supprimer, exporter, renommer

    @Test
    fun `une playlist supprimee ne revient pas, et son fichier reste`() = runBlocking<Unit> {
        depot.supprimerPlaylist(liste()!!.id)
        analyser()
        assertEquals(null, liste())
        assertEquals(listOf("../Un/a.mp3", "../Un/b.mp3"), chemins("Music/Listes/Route.m3u8"))
    }

    @Test
    fun `deux playlists de meme nom font deux copies`() = runBlocking<Unit> {
        poser("Music/Un/Route.m3u8", "a.mp3\n")
        analyser()
        aLEcran("Route")
        withTimeout(10_000) { depot.playlists.first { it.size == 2 && it.all { p -> p.pistes.isNotEmpty() } } }
        val ids = base.playlists().toutesMaintenant().map { it.id }
        val resultat = depot.exporterPlaylists(ids, carte.autoriser("${VOLUME}Sauvegarde"), FormatExport.M3U8)
        assertEquals(2, resultat.ecrites)
        assertEquals(2, carte.fichiers.keys.count { it.startsWith("${VOLUME}Sauvegarde/") })
        // Réexporter remplace, sans accumuler.
        depot.exporterPlaylists(ids, carte.autoriser("${VOLUME}Sauvegarde"), FormatExport.M3U8)
        assertEquals(2, carte.fichiers.keys.count { it.startsWith("${VOLUME}Sauvegarde/") })
    }

    @Test
    fun `un export plus court ne laisse pas la fin de l'ancien`() = runBlocking<Unit> {
        poser("Sauvegarde/Copie.m3u", "x".repeat(4_000))
        val garnie = aLEcran("Route").first()
        depot.exporterPlaylist(
            garnie, DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Sauvegarde/Copie.m3u")
        )
        assertFalse("xxx" in carte.texte("${VOLUME}Sauvegarde/Copie.m3u")!!)
    }

    @Test
    fun `un m3u n'est pas renomme par-dessus un m3u8 voisin`() = runBlocking<Unit> {
        poser("Music/Listes/Nuit.m3u", "../Un/a.mp3\n")
        poser("Music/Listes/Nuit.m3u8", "../Un/b.mp3\n")
        analyser()
        carte.adressesIsoleesRefusees = true
        val id = base.playlists().toutesMaintenant().first { it.source!!.endsWith("Nuit.m3u") }.id
        depot.ajouterAPlaylist(id, listOf(uri("c.mp3")))
        assertEquals(
            listOf("Nuit.m3u", "Nuit.m3u8", "Route.m3u8"),
            carte.fichiers.keys.filter { "/Listes/" in it }.map { it.substringAfterLast('/') }
        )
        assertEquals(listOf("../Un/a.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Nuit.m3u"))
    }

    // ------------------------------------------------------------------ l'analyse

    @Test
    fun `une premiere analyse interrompue garde ce qu'elle a deja lu`() = runBlocking<Unit> {
        dossier("${VOLUME}Gros")
        repeat(900) { poser("Gros/%04d.mp3".format(it), "x$it") }
        surveiller(carte.autoriser("${VOLUME}Gros"))
        val travail = launch(Dispatchers.Default, start = kotlinx.coroutines.CoroutineStart.LAZY) { analyser() }
        // Android ferme l'application au 600e fichier lu.
        launch(Dispatchers.Unconfined) { depot.analyseur.etat.first { it.fichiersLus in 600..899 }; travail.cancel() }
        travail.start()
        travail.join()
        val gardees = base.pistes().toutesMaintenant().size
        assertTrue("$gardees titres gardés", gardees in 400..899)
    }

    @Test
    fun `une seconde analyse n'ouvre aucune playlist`() = runBlocking<Unit> {
        analyser()
        carte.ouvertures = 0
        analyser()
        assertEquals(0, carte.ouvertures)
    }

    @Test
    fun `les pochettes que plus rien ne montre s'en vont`() = runBlocking<Unit> {
        val orpheline = File(contexte.cacheDir, "pochettes/vieille.jpg").apply { parentFile!!.mkdirs(); writeText("x") }
        analyser()
        assertFalse(orpheline.exists())
    }

    @Test
    fun `la duree minimale vaut aussi pour les titres deja la, et ne les relit pas`() = runBlocking<Unit> {
        val a = uri("a.mp3")
        ShadowMediaMetadataRetriever.addMetadata(
            DataSource.toDataSource(contexte, Uri.parse(a)), MediaMetadataRetriever.METADATA_KEY_DURATION, "5000"
        )
        depot.analyseur.analyser(EtatReglages(), complet = true)
        val trente = EtatReglages(dureeMinimale = 30)
        depot.analyseur.analyser(trente)
        assertEquals(1, depot.analyseur.etat.value.ecartees)
        assertTrue(base.pistes().toutesMaintenant().none { it.nomFichier == "a.mp3" })
        depot.analyseur.analyser(trente)
        assertEquals("rien à relire", 0, depot.analyseur.etat.value.fichiersLus)
        depot.analyseur.analyser(EtatReglages())
        assertEquals("il revient si l'on change d'avis", a, uri("a.mp3"))
    }

    @Test
    fun `une etiquette demesuree est coupee`() = runBlocking<Unit> {
        ShadowMediaMetadataRetriever.addMetadata(
            DataSource.toDataSource(contexte, Uri.parse(uri("a.mp3"))),
            MediaMetadataRetriever.METADATA_KEY_TITLE, "t".repeat(3_000_000)
        )
        depot.analyseur.analyser(EtatReglages(), complet = true)
        assertEquals(500, base.pistes().toutesMaintenant().first { it.nomFichier == "a.mp3" }.titre.length)
    }

    @Test
    fun `une pochette perdue avec le cache est relue`() = runBlocking<Unit> {
        val piste = base.pistes().toutesMaintenant().first { it.nomFichier == "a.mp3" }
        base.pistes().inserer(listOf(piste.copy(pochette = "file:///data/cache/pochettes/partie.jpg")))
        analyser()
        assertEquals(1, depot.analyseur.etat.value.fichiersLus)
        analyser()
        assertEquals(0, depot.analyseur.etat.value.fichiersLus)
    }

    // ------------------------------------------------------------------ ce que l'écran désigne et annonce

    @Test
    fun `monter, descendre et retirer visent le titre affiche, meme si un autre manque`() = runBlocking<Unit> {
        val id = liste()!!.id
        val (a, b, c) = listOf(uri("a.mp3"), uri("b.mp3"), uri("c.mp3"))
        val absent = a.replace("a.mp3", "absent.mp3")
        base.playlists().remplacerContenu(id, listOf(a, absent, b, c))
        suspend fun contenu() = base.playlists().liens(id).sortedBy { it.position }.map { it.uri }
        depot.deplacerOccurrence(id, b, 0, -1)
        assertEquals(listOf(b, a, absent, c), contenu())
        depot.deplacerOccurrence(id, b, 0, 1)
        assertEquals(listOf(a, b, absent, c), contenu())
        depot.retirerOccurrence(id, c, 0)
        assertEquals(listOf(a, b, absent), contenu())
        assertEquals("il n'y est plus", null, depot.retirerOccurrence(id, c, 0))
    }

    @Test
    fun `les fichiers ecartes reviennent a la demande`() = runBlocking<Unit> {
        depot.supprimerPlaylist(liste()!!.id)
        analyser()
        depot.reprendreLesFichiersEcartes()
        withTimeout(10_000) { depot.playlists.first { it.any { p -> p.playlist.nom == "Route" && p.pistes.size == 2 } } }
    }

    @Test
    fun `une ecriture refusee se dit`() = runBlocking<Unit> {
        carte.lectureSeule = true
        assertEquals(
            listOf(ResultatReecriture.LECTURE_SEULE), depot.retirerDesPlaylists(uri("a.mp3"), listOf(liste()!!.id))
        )
        val garnie = aLEcran("Route").first()
        val ailleurs = DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Sauvegarde/x.m3u")
        poser("Sauvegarde/x.m3u", "")
        assertFalse(depot.exporterPlaylist(garnie, ailleurs))
    }

    @Test
    fun `importer un fichier qui n'est pas une playlist ne cree rien`() = runBlocking<Unit> {
        fun choisi(nom: String, contenu: String): Uri {
            poser("Sauvegarde/$nom", contenu)
            return DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Sauvegarde/$nom")
        }
        assertEquals(0, depot.importerPlaylist(choisi("film.mkv", "n'importe quoi"), "film"))
        assertEquals(null, depot.importerPlaylist(choisi("gros.iso", "z".repeat(9 shl 20)), "gros"))
        assertEquals(1, base.playlists().toutesMaintenant().size)
        assertEquals(1, depot.importerPlaylist(choisi("bonne.m3u", "Music/Un/a.mp3"), "bonne"))
    }

    @Test
    fun `sur un telephone neuf, un sous-dossier se choisit meme si son parent est en base`() = runBlocking<Unit> {
        contexte.contentResolver.releasePersistableUriPermission(arbre, 3)
        assertEquals(ResultatRacine.AJOUTE, depot.ajouterRacine(carte.autoriser("${VOLUME}Music/Un")))
    }

    private companion object {
        const val VOLUME = "1A2B-3C4D:"
    }

    @Test
    fun `une nouvelle playlist remplit son fichier meme repercussion eteinte`() = runBlocking<Unit> {
        depot.reglages.modifier { it.copy(repercuterM3u = false) }
        withTimeout(10_000) { depot.etatReglages.first { !it.repercuterM3u } }
        poser("Music/Listes/Voiture.m3u8", "")
        depot.creerPlaylistDansFichier(
            DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Music/Listes/Voiture.m3u8"),
            listOf(uri("a.mp3"), uri("c.mp3"))
        )
        assertEquals(listOf("../Un/a.mp3", "../Deux/c.mp3"), chemins("Music/Listes/Voiture.m3u8"))
    }

    @Test
    fun `une demande perdue ne laisse pas de fichier vide, et n'efface rien d'autre`() = runBlocking<Unit> {
        poser("Music/Listes/Neuve.m3u8", "")
        poser("Music/Listes/A moi.m3u8", "../Un/a.mp3\n")
        listOf("Neuve", "A moi").forEach {
            depot.retirerFichierVide(DocumentsContract.buildDocumentUri(FausseCarte.AUTORITE, "${VOLUME}Music/Listes/$it.m3u8"))
        }
        assertFalse("${VOLUME}Music/Listes/Neuve.m3u8" in carte.fichiers)
        assertEquals(listOf("../Un/a.mp3"), chemins("Music/Listes/A moi.m3u8"))
    }

    @Test
    fun `changer de dossier d'images rend le droit sur l'ancien, sauf s'il sert a la musique`() = runBlocking<Unit> {
        val images = carte.autoriser("${VOLUME}Sauvegarde").toString()
        fun permis() = contexte.contentResolver.persistedUriPermissions.filter { it.isReadPermission }.map { it.uri.toString() }
        depot.choisirDossierDImages(images).join()
        depot.choisirDossierDImages(arbre.toString()).join()
        assertFalse(images in permis())
        depot.choisirDossierDImages("").join()
        assertTrue("la musique s'en sert encore", arbre.toString() in permis())
    }
}
