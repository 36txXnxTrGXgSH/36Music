package com.music36.app

import android.media.audiofx.Equalizer
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.SemanticsNodeInteraction
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsEnabled
import androidx.compose.ui.test.assertIsNotEnabled
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.hasStateDescription
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollTo
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipeUp
import androidx.compose.ui.unit.Density
import androidx.core.view.WindowCompat
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.ChampRegle
import com.music36.app.data.EtatReglages
import com.music36.app.data.OperateurRegle
import com.music36.app.data.Piste
import com.music36.app.data.Regle
import com.music36.app.data.ReglesIntelligentes
import com.music36.app.data.StyleInterface
import com.music36.app.data.ThemeApplication
import com.music36.app.data.Tri
import com.music36.app.lecture.EtatLecture
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.DialogueInfos
import com.music36.app.ui.DialogueMinuteur
import com.music36.app.ui.DialogueTri
import com.music36.app.ui.DialogueVitesse
import com.music36.app.ui.Ecran
import com.music36.app.ui.EcranEgaliseur
import com.music36.app.ui.EcranFileAttente
import com.music36.app.ui.EcranLecteur
import com.music36.app.ui.EcranPlaylist
import com.music36.app.ui.EcranRacine
import com.music36.app.ui.EtatAccueil
import com.music36.app.ui.FeuillePiste
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.LocalReglages
import com.music36.app.ui.Navigateur
import com.music36.app.ui.ThemeMusique
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config
import org.robolectric.annotation.Implementation
import org.robolectric.annotation.Implements
import org.robolectric.shadows.ShadowAudioEffect
import org.robolectric.shadows.ShadowDialog

/** L'interface moderne : ce qui sortait de l'écran, se trompait de titre ou ne disait pas son nom. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h891dp")
@UnstableApi
class EcranModerneTest {

    @get:Rule
    val regle = createComposeRule()

    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    @Before
    fun couperLeService() {
        shadowOf(app as android.app.Application)
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
    }

    @After
    fun nettoyer() {
        laisserEcrire(app)
        Navigateur.revenirALAccueil()
        EtatAccueil.page = -1
        EgaliseurFactice.niveaux.clear()
    }

    private fun piste(nom: String, artiste: String = "Artiste", album: String = "Album") = Piste(
        uri = "content://moderne/$artiste/$nom", racine = "content://moderne", dossier = "M",
        nomFichier = "$nom.flac", titre = nom, artiste = artiste, album = album, artisteAlbum = "",
        genre = "Rock", annee = 1999, numeroPiste = 1, disque = 1, duree = 200_000, taille = 1,
        dateFichier = 1, dateAjout = 1, format = "FLAC", debit = 900, echantillonnage = 44_100,
        bits = 16, canaux = 2
    )

    private val titreLong = piste("Un titre assez long pour tenir sur deux lignes, comme il en existe tant")

    /** Un écran seul ; sans [reglages], ceux de l'application, relus à chaque enregistrement. */
    private fun composer(
        etat: EtatLecture = EtatLecture(),
        reglages: EtatReglages? = null,
        police: Float = 1f,
        contenu: @Composable () -> Unit
    ) = regle.setContent {
        val enregistres by app.depot.etatReglages.collectAsState()
        ThemeMusique(ThemeApplication.SOMBRE, dynamique = false) {
            CompositionLocalProvider(
                LocalActions provides ActionsUi(app, {}, {}, {}, {}),
                LocalReglages provides (reglages ?: enregistres),
                LocalEtatLecture provides etat,
                LocalDensity provides Density(LocalDensity.current.density, police),
                content = contenu
            )
        }
    }

    private fun ouvrirLApplication() {
        runBlocking { app.depot.reglages.modifier { it.copy(style = StyleInterface.MODERNE) } }
        regle.setContent {
            ThemeMusique(ThemeApplication.SOMBRE, dynamique = false) { EcranRacine(app) }
        }
    }

    /** Ni coupé par le bord de l'écran, ni caché par une zone qui défile. */
    private fun SemanticsNodeInteraction.assertEntier(nom: String) {
        val noeud = fetchSemanticsNode()
        val ecran = regle.onRoot().fetchSemanticsNode().size
        val fin = noeud.positionInRoot + Offset(noeud.size.width.toFloat(), noeud.size.height.toFloat())
        assertTrue("$nom finit en $fin sur un écran de $ecran", fin.y <= ecran.height + 1 && fin.x <= ecran.width + 1)
        assertEquals("$nom est rogné", noeud.size.height.toFloat(), noeud.boundsInRoot.height, 1f)
        assertEquals("$nom est rogné", noeud.size.width.toFloat(), noeud.boundsInRoot.width, 1f)
    }

    // ------------------------------------------------------------------ lecteur plein écran

    private fun verifierLeLecteur(police: Float = 1f) {
        composer(EtatLecture(piste = titreLong, file = listOf(titreLong), index = 0), police = police) {
            EcranLecteur()
        }
        listOf("Lecture", "Suivant", "Précédent", "Favori", "Autres actions", "Fermer").forEach {
            regle.onNodeWithContentDescription(it).assertEntier(it)
        }
        regle.onNodeWithText(titreLong.titre).assertIsDisplayed()
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `les commandes du lecteur tiennent sur un telephone couche`() = verifierLeLecteur()

    @Test
    @Config(qualifiers = "w640dp-h360dp-land")
    fun `les commandes du lecteur tiennent sur un petit telephone couche`() = verifierLeLecteur()

    /** Ce qui reste d'un 640 × 360 couché, une fois les trois boutons d'Android rangés sur le côté. */
    @Test
    @Config(qualifiers = "w592dp-h336dp-land")
    fun `un petit telephone couche garde sa pochette et son titre`() {
        verifierLeLecteur()
        val titre = regle.onNodeWithText(titreLong.titre).fetchSemanticsNode().boundsInRoot.height / regle.density.density
        assertTrue("le titre n'a que $titre dp", titre >= 30f)
    }

    @Test
    @Config(qualifiers = "w360dp-h640dp")
    fun `les commandes du lecteur tiennent sur un petit telephone`() = verifierLeLecteur()

    @Test
    fun `les commandes du lecteur tiennent en police doublee`() = verifierLeLecteur(police = 2f)

    @Test
    @Config(qualifiers = "w360dp-h640dp")
    fun `les commandes du lecteur tiennent en police doublee sur un petit telephone`() =
        verifierLeLecteur(police = 2f)

    @Test
    @Config(qualifiers = "w411dp-h400dp")
    fun `les commandes du lecteur tiennent dans une demi-hauteur d'ecran partage`() = verifierLeLecteur()

    @Test
    fun `sur un grand telephone la pochette garde sa taille`() {
        composer(EtatLecture(piste = titreLong, file = listOf(titreLong), index = 0)) { EcranLecteur() }
        // La barre, 8, la pochette à 86 % de la largeur utile, 20 : le titre vient juste après.
        val attendu = 48 + 8 + 0.86f * (411 - 40) + 20
        val haut = regle.onNodeWithText(titreLong.titre).fetchSemanticsNode().positionInRoot.y / regle.density.density
        assertEquals(attendu, haut, 1.5f)
        // Le vide reste en bas : les commandes suivent les textes, elles ne descendent pas au bord.
        val lecture = regle.onNodeWithContentDescription("Lecture").fetchSemanticsNode().positionInRoot.y
        assertTrue("les commandes commencent ${lecture / regle.density.density} dp", lecture / regle.density.density < haut + 300)
    }

    // ------------------------------------------------------------------ file d'attente

    private val file = listOf(piste("Un"), piste("Deux"), piste("Trois"), piste("Quatre"))

    @Test
    fun `dans la file rien ne passe devant le titre en cours`() {
        // « Un » est déjà joué, « Deux » est en cours.
        composer(EtatLecture(piste = file[1], file = file, index = 1)) { EcranFileAttente() }
        val monter = regle.onAllNodesWithContentDescription("Monter")
        val descendre = regle.onAllNodesWithContentDescription("Descendre")
        listOf(0, 1, 2).forEach { monter[it].assertIsNotEnabled() }
        monter[3].assertIsEnabled()
        listOf(0, 1, 3).forEach { descendre[it].assertIsNotEnabled() }
        descendre[2].assertIsEnabled()
    }

    @Test
    fun `vider la file demande confirmation`() {
        composer(EtatLecture(piste = file[0], file = file, index = 0)) { EcranFileAttente() }
        regle.onNodeWithContentDescription("Vider la file").performClick()
        regle.waitForIdle()
        // Une file vidée laisse un état neuf, « connecté ».
        assertFalse("la file est partie sans prévenir", app.lecteur.etat.value.connecte)
        regle.onNodeWithText("Annuler").performClick()
        regle.waitForIdle()
        assertFalse(app.lecteur.etat.value.connecte)

        regle.onNodeWithContentDescription("Vider la file").performClick()
        regle.onNodeWithText("Vider").performClick()
        regle.waitForIdle()
        assertTrue(app.lecteur.etat.value.connecte)
    }

    // ------------------------------------------------------------------ playlists intelligentes

    private fun ouvrirUnePlaylist(intelligente: Boolean) {
        val (x, y) = piste("x") to piste("y")
        val id = runBlocking {
            app.base.pistes().inserer(listOf(x, y))
            app.depot.noter(x.uri, 5)
            app.depot.noter(y.uri, 5)
            if (intelligente) app.depot.creerPlaylistIntelligente(
                "Mieux notés",
                ReglesIntelligentes(regles = listOf(Regle(ChampRegle.NOTE, OperateurRegle.SUPERIEUR, "3")))
            ) else app.depot.creerPlaylist("À la main", listOf(x.uri, y.uri))
        }
        composer { EcranPlaylist(id) }
        regle.waitUntil(10_000) { regle.onAllNodesWithText("y").fetchSemanticsNodes().isNotEmpty() }
    }

    @Test
    fun `une playlist intelligente n'offre ni fleches ni croix`() {
        ouvrirUnePlaylist(intelligente = true)
        listOf("Monter", "Descendre", "Retirer").forEach {
            assertEquals(it, 0, regle.onAllNodesWithContentDescription(it).fetchSemanticsNodes().size)
        }
    }

    @Test
    fun `une playlist ordinaire garde ses fleches et ses croix`() {
        ouvrirUnePlaylist(intelligente = false)
        listOf("Monter", "Descendre", "Retirer").forEach {
            assertEquals(it, 2, regle.onAllNodesWithContentDescription(it).fetchSemanticsNodes().size)
        }
    }

    // ------------------------------------------------------------------ dialogues

    private fun atteindre(texte: String) {
        regle.onNodeWithText(texte).performScrollTo().assertIsDisplayed()
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `le tri se regle jusqu'au sens sur un ecran bas`() {
        composer { DialogueTri(Tri.ALPHABETIQUE, true, { _, _ -> }, {}) }
        atteindre("Décroissant")
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `le minuteur va jusqu'a la fin du morceau sur un ecran bas`() {
        composer { DialogueMinuteur(null, {}, {}, {}, {}) }
        atteindre("À la fin du morceau")
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `la fiche montre le dossier sur un ecran bas`() {
        composer { DialogueInfos(titreLong) {} }
        atteindre("Dossier : ")
    }

    @Test
    @Config(qualifiers = "w800dp-h360dp-land")
    fun `la feuille d'un titre va jusqu'aux informations sur un ecran bas`() {
        composer { FeuillePiste(titreLong, false, {}, {}, {}, {}, {}, {}, {}, {}) }
        // La feuille s'ouvre à moitié : on la tire d'abord jusqu'en haut.
        regle.onNodeWithText("Lire ensuite").performTouchInput { swipeUp(startY = bottom, endY = bottom - 600f) }
        regle.waitForIdle()
        atteindre("Informations sur le fichier")
    }

    /** La feuille a sa propre fenêtre, qui règle elle aussi les icônes du système. */
    @Test
    @Config(qualifiers = "w411dp-h891dp-notnight")
    fun `la feuille d'un titre garde l'heure lisible sur une application sombre`() {
        composer { FeuillePiste(titreLong, false, {}, {}, {}, {}, {}, {}, {}, {}) }
        regle.waitForIdle()
        val fenetre = ShadowDialog.getLatestDialog().window!!
        val barres = WindowCompat.getInsetsController(fenetre, fenetre.decorView)
        assertFalse("icônes sombres en haut", barres.isAppearanceLightStatusBars)
        assertFalse("icônes sombres en bas", barres.isAppearanceLightNavigationBars)
    }

    @Test
    fun `la fiche ne prete pas a un titre le decodeur d'un autre`() {
        composer(EtatLecture(piste = file[0])) { DialogueInfos(file[1]) {} }
        regle.onNodeWithText("Fichier : ").assertExists()
        regle.onNodeWithText("Décodeur : ").assertDoesNotExist()
    }

    @Test
    fun `la fiche du titre en cours dit son decodeur`() {
        composer(EtatLecture(piste = file[0])) { DialogueInfos(file[0]) {} }
        regle.onNodeWithText("Décodeur : ").assertExists()
    }

    // ------------------------------------------------------------------ recherche

    @Test
    fun `chaque album homonyme ouvre le sien et la recherche attend au retour`() {
        runBlocking {
            app.base.pistes().inserer(
                listOf(
                    piste("Dancing Queen", "ABBA", "Greatest Hits"),
                    piste("Bohemian Rhapsody", "Queen", "Greatest Hits")
                )
            )
        }
        ouvrirLApplication()
        regle.onNodeWithContentDescription("Rechercher").performClick()
        regle.onNode(hasText("Titre, artiste, album, genre…")).performTextInput("greatest")
        val ligne = hasText("Greatest Hits") and hasText("Queen")
        regle.waitUntil(10_000) { regle.onAllNodes(ligne).fetchSemanticsNodes().isNotEmpty() }
        regle.onNode(ligne).performClick()
        regle.waitForIdle()
        assertEquals(Ecran.Album("Greatest Hits|Queen"), Navigateur.courant)

        regle.runOnIdle { Navigateur.retour() }
        regle.onNode(hasText("greatest")).assertExists()
        regle.onNode(ligne).assertExists()

        // Une nouvelle recherche, elle, part d'un champ vide.
        regle.runOnIdle { Navigateur.retour() }
        regle.onNodeWithContentDescription("Rechercher").performClick()
        regle.onNode(hasText("greatest")).assertDoesNotExist()
    }

    // ------------------------------------------------------------------ lecteur d'écran

    @Test
    fun `le lecteur dit le nom et l'etat de ses commandes`() {
        composer(
            EtatLecture(piste = file[0], file = file, index = 0, aleatoire = true, repetition = Player.REPEAT_MODE_ONE)
        ) { EcranLecteur() }
        regle.onNodeWithContentDescription("Lecture aléatoire").assert(hasStateDescription("activée"))
        regle.onNodeWithContentDescription("Répétition").assert(hasStateDescription("ce titre"))
        regle.onNodeWithContentDescription("Favori").assert(hasStateDescription("non"))
        regle.onNode(curseur).assert(hasContentDescription("Position dans le titre"))
            // Un état qui change chaque seconde serait relu chaque seconde.
            .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
    }

    @Test
    fun `la vitesse dit son nom et sa valeur`() {
        composer { DialogueVitesse(1.25f, {}, {}) }
        regle.onNode(curseur).assert(hasContentDescription("Vitesse de lecture"))
            .assert(hasStateDescription("%.2f×".format(1.25f)))
    }

    // ------------------------------------------------------------------ égaliseur et vitesse

    private val curseur = SemanticsMatcher.keyIsDefined(SemanticsActions.SetProgress)

    private fun ouvrirLEgaliseur() {
        runBlocking { app.reglages.modifier { it.copy(egaliseurActif = true) } }
        app.egaliseur.attacher(7, EtatReglages(egaliseurActif = true))
        composer { EcranEgaliseur() }
        regle.waitUntil(10_000) { regle.onAllNodes(curseur).fetchSemanticsNodes().size >= 5 }
    }

    private fun enregistres() = runBlocking { app.reglages.flux.first() }

    @Test
    @Config(shadows = [EgaliseurFactice::class])
    fun `l'egaliseur nomme ses curseurs et son interrupteur`() {
        ouvrirLEgaliseur()
        regle.onNode(isToggleable()).assert(hasContentDescription("Activer l'égaliseur"))
        listOf("60 Hz", "230 Hz", "910 Hz", "3 kHz", "14 kHz").forEach { nom ->
            regle.onNode(curseur and hasContentDescription(nom)).assert(hasStateDescription("%+.1f dB".format(0f)))
        }
        listOf("Correcteur de graves", "Spatialisation", "Gain sonore (mB)").forEach { nom ->
            regle.onNode(curseur and hasContentDescription(nom)).assert(hasStateDescription("0 %"))
        }
    }

    @Test
    @Config(shadows = [EgaliseurFactice::class])
    fun `une bande s'entend sous le doigt et ne s'enregistre qu'une fois leve`() {
        ouvrirLEgaliseur()
        val bande = regle.onAllNodes(curseur)[1]
        bande.performTouchInput {
            down(center)
            repeat(10) { moveBy(Offset(width / 40f, 0f)) }
        }
        regle.waitForIdle()
        laisserEcrire(app)
        assertEquals("rien ne s'écrit tant que le doigt est posé", "", enregistres().egaliseurBandes)
        val entendu = EgaliseurFactice.niveaux[1] ?: 0
        assertTrue("la bande ne s'entend pas pendant le geste", entendu > 0)

        bande.performTouchInput { up() }
        regle.waitForIdle()
        laisserEcrire(app)
        assertEquals(listOf(0, entendu, 0, 0, 0), enregistres().bandes)
        assertEquals(-1, enregistres().egaliseurPreset)
        regle.waitForIdle()
        bande.assert(hasStateDescription("%+.1f dB".format(entendu / 100f)))
    }

    @Test
    @Config(shadows = [EgaliseurFactice::class])
    fun `un effet ne s'enregistre qu'une fois le doigt leve`() {
        ouvrirLEgaliseur()
        val graves = regle.onAllNodes(curseur)[5].performScrollTo()
        graves.performTouchInput {
            down(Offset(width / 4f, centerY))
            repeat(10) { moveBy(Offset(width / 20f, 0f)) }
        }
        regle.waitForIdle()
        laisserEcrire(app)
        assertEquals("rien ne s'écrit tant que le doigt est posé", 0, enregistres().bassBoost)
        graves.performTouchInput { up() }
        regle.waitForIdle()
        laisserEcrire(app)
        assertTrue("l'effet réglé n'est pas enregistré", enregistres().bassBoost > 0)

        // TalkBack règle un curseur sans geste : cela s'enregistre aussi.
        graves.performSemanticsAction(SemanticsActions.SetProgress) { it(250f) }
        regle.waitForIdle()
        laisserEcrire(app)
        assertEquals(250, enregistres().bassBoost)
    }

    @Test
    fun `la vitesse s'enregistre quand le doigt s'arrete ou se leve`() {
        val recues = mutableListOf<Float>()
        composer { DialogueVitesse(1f, { recues += it }, {}) }
        regle.onNode(curseur).performTouchInput {
            down(Offset(width * 0.25f, centerY))
            repeat(10) { moveBy(Offset(width / 20f, 0f)) }
        }
        assertEquals("rien pendant le mouvement", emptyList<Float>(), recues.toList())
        regle.onNode(curseur).performTouchInput { up() }
        regle.waitForIdle()
        assertEquals("une fois, à la fin", 1, recues.size)
        assertTrue(recues.single() > 1.5f)

        // Le doigt posé mais immobile : on doit entendre la vitesse essayée.
        regle.onNode(curseur).performTouchInput {
            down(Offset(width * 0.75f, centerY))
            repeat(5) { moveBy(Offset(-width / 20f, 0f)) }
        }
        regle.mainClock.advanceTimeBy(600)
        assertEquals("le doigt s'est arrêté", 2, recues.size)
        regle.onNode(curseur).performTouchInput { up() }
        regle.waitForIdle()
        assertEquals("rien de neuf à enregistrer", 2, recues.size)
    }

    /** L'égaliseur d'un téléphone ordinaire : cinq bandes, de −15 à +15 dB. */
    @Implements(Equalizer::class)
    class EgaliseurFactice : ShadowAudioEffect() {
        @Implementation
        fun getNumberOfBands(): Short = 5

        @Implementation
        fun getNumberOfPresets(): Short = 0

        @Implementation
        fun getCenterFreq(bande: Short): Int = intArrayOf(60, 230, 910, 3_600, 14_000)[bande.toInt()] * 1_000

        @Implementation
        fun getBandLevelRange(): ShortArray = shortArrayOf(-1_500, 1_500)

        @Implementation
        fun setBandLevel(bande: Short, niveau: Short) {
            niveaux[bande.toInt()] = niveau.toInt()
        }

        companion object {
            val niveaux = mutableMapOf<Int, Int>()
        }
    }
}
