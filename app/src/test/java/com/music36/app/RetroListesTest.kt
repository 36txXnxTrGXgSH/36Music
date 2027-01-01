package com.music36.app

import android.content.res.Configuration
import androidx.activity.ComponentActivity
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.performTouchInput
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.EtatReglages
import com.music36.app.data.PaletteApplication
import com.music36.app.data.Piste
import com.music36.app.data.Racine
import com.music36.app.data.StyleInterface
import com.music36.app.data.ThemeApplication
import com.music36.app.lecture.EtatLecture
import com.music36.app.lecture.platine.PontLecteur
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.LocalReglages
import com.music36.app.ui.ThemeMusique
import com.music36.app.ui.retro.EcranRetro
import com.music36.app.ui.retro.MemoRetro
import com.music36.app.ui.retro.NiveauRetro
import com.music36.app.ui.retro.entreesPour
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.After
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** La molette sur une vraie bibliothèque : ce qu'elle surligne est bien ce qu'on va toucher. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w400dp-h860dp-xhdpi")
@UnstableApi
class RetroListesTest {

    @get:Rule
    val regle = createAndroidComposeRule<ComponentActivity>()

    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()
    private val titres = listOf("Abricot", "Brume", "Cerise", "Dune", "Étoile", "Falaise")
    private val pistes = titres.map {
        Piste(
            uri = "content://t/$it", racine = "content://t", dossier = "Musique/Un", nomFichier = "$it.mp3",
            titre = it, artiste = "Ada", album = "Un", artisteAlbum = "Ada", genre = "Pop", annee = 2020,
            numeroPiste = 1, disque = 1, duree = 200_000, taille = 1, dateFichier = 1, dateAjout = 1,
            format = "MP3", debit = 320, echantillonnage = 44_100, bits = 0, canaux = 2
        )
    }

    @Before
    fun remplir() {
        org.robolectric.Shadows.shadowOf(app as android.app.Application)
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
        runBlocking {
            app.base.racines().ajouter(Racine("content://t", "Musique", 1L))
            app.base.pistes().inserer(pistes)
            app.depot.creerPlaylist("Matin", pistes.take(2).map { it.uri })
            app.depot.creerPlaylist("Soir", pistes.drop(2).map { it.uri })
        }
        attendre { app.depot.pistes.value.size == 6 && app.depot.playlists.value.count { it.pistes.isNotEmpty() } == 2 }
    }

    /** La bibliothèque arrive par le fil principal : il faut le laisser travailler. */
    private fun attendre(condition: () -> Boolean) {
        repeat(200) {
            if (condition()) return
            Thread.sleep(20)
            org.robolectric.shadows.ShadowLooper.idleMainLooper()
        }
        throw AssertionError("la bibliothèque n'est pas arrivée")
    }

    @After
    fun laisserFinir() = laisserEcrire(app)

    private var couche by mutableStateOf(false)
    private var hauteur by mutableStateOf(860.dp)

    private fun afficher(depart: NiveauRetro, etat: EtatLecture = EtatLecture()) {
        regle.setContent {
            val fenetre = Configuration(LocalConfiguration.current)
            if (couche) fenetre.orientation = Configuration.ORIENTATION_LANDSCAPE
            ThemeMusique(ThemeApplication.SOMBRE, dynamique = false, palette = PaletteApplication.NEON) {
                CompositionLocalProvider(
                    LocalActions provides ActionsUi(app, {}, {}, {}, {}),
                    LocalReglages provides EtatReglages(style = StyleInterface.RETRO),
                    LocalEtatLecture provides etat,
                    LocalConfiguration provides fenetre
                ) { Box(Modifier.height(hauteur)) { EcranRetro(depart) } }
            }
        }
        regle.waitForIdle()
    }

    private fun centre() {
        regle.onNodeWithTag("molette").performTouchInput { down(center); advanceEventTime(60); up() }
        regle.waitForIdle()
    }

    private fun centreMaintenu() {
        regle.onNodeWithTag("molette").performTouchInput { down(center) }
        regle.mainClock.advanceTimeBy(2_200)
        regle.onNodeWithTag("molette").performTouchInput { up() }
        regle.waitForIdle()
    }

    private fun menu() {
        regle.onNodeWithTag("molette").performTouchInput { down(Offset(width / 2f, height * 0.06f)); advanceEventTime(60); up() }
        regle.waitForIdle()
    }

    private fun tourner(crans: Int) {
        regle.onNodeWithTag("molette").performTouchInput {
            val r = minOf(width, height) / 2f * 0.72f
            fun a(d: Double) = Offset(
                center.x + r * kotlin.math.cos(Math.toRadians(d)).toFloat(),
                center.y + r * kotlin.math.sin(Math.toRadians(d)).toFloat()
            )
            down(a(0.0))
            // Un cran tous les quinze degrés ; un peu plus, pour franchir le dernier.
            val total = crans * 15 + (if (crans > 0) 4 else -4)
            val pas = if (crans > 0) 4 else -4
            var d = 0
            while (kotlin.math.abs(d) < kotlin.math.abs(total)) { d += pas; moveTo(a(d.toDouble()), 16) }
            up()
        }
        regle.waitForIdle()
    }

    private fun ligne(texte: String) = regle.onNode(hasText(texte) and SemanticsMatcher.keyIsDefined(SemanticsActions.OnClick))

    /** Jusqu'à la ligne voulue, sans compter les crans : les menus changent. */
    private fun viser(texte: String) {
        repeat(30) {
            val choisie = regle.onAllNodes(hasText(texte) and androidx.compose.ui.test.isSelected()).fetchSemanticsNodes()
            if (choisie.isNotEmpty()) return
            tourner(1)
        }
        throw AssertionError("« $texte » n'a pas pu être visé")
    }

    @Test
    fun `une confirmation s'ouvre toujours sur Annuler`() {
        afficher(NiveauRetro.Sons)
        viser("Abricot")
        centreMaintenu()
        viser("Effacer le fichier")
        centre()
        // On descend sur la ligne dangereuse, puis on renonce.
        tourner(1)
        ligne("Annuler").assert(androidx.compose.ui.test.isNotSelected())
        menu(); menu()
        viser("Brume")
        centreMaintenu()
        viser("Effacer le fichier")
        centre()
        ligne("Annuler").assertIsSelected()
    }

    @Test
    @GraphicsMode(GraphicsMode.Mode.NATIVE)
    fun `une confirmation montre toute son explication`() {
        afficher(NiveauRetro.Sons)
        viser("Abricot")
        centreMaintenu()
        viser("Effacer le fichier")
        centre()
        val textes = mutableListOf<androidx.compose.ui.text.TextLayoutResult>()
        regle.onNode(hasText("corbeille", substring = true), useUnmergedTree = true)
            .performSemanticsAction(SemanticsActions.GetTextLayoutResult) { it(textes) }
        assertFalse("l'explication est coupée", textes.single().hasVisualOverflow)
    }

    @Test
    fun `une playlist cochee pour un titre ne l'est plus pour le suivant`() {
        afficher(NiveauRetro.Sons)
        viser("Abricot")
        centreMaintenu()
        viser("Ajouter à une playlist")
        centre()
        viser("Matin")
        centre()
        regle.onNodeWithText("1 cochée").assertExists()
        menu(); menu()
        viser("Brume")
        centreMaintenu()
        viser("Ajouter à une playlist")
        centre()
        regle.onNodeWithText("0 cochée").assertExists()
    }

    @Test
    fun `quitter la recherche reste sur le titre trouve`() {
        afficher(NiveauRetro.Sons)
        regle.onNodeWithTag("bouton_recherche").performClick()
        regle.onNodeWithTag("champ_recherche").performTextInput("dune")
        regle.waitForIdle()
        viser("Dune")
        menu()
        regle.onNodeWithText("Abricot").assertExists()
        ligne("Dune").assertIsSelected()
    }

    @Test
    fun `l'appui long garde lui aussi le titre trouve`() {
        afficher(NiveauRetro.Sons)
        regle.onNodeWithTag("bouton_recherche").performClick()
        regle.onNodeWithTag("champ_recherche").performTextInput("dune")
        regle.waitForIdle()
        viser("Dune")
        centreMaintenu()
        regle.onNodeWithText("Effacer le fichier").assertExists()
        menu()
        regle.onNodeWithText("Abricot").assertExists()
        ligne("Dune").assertIsSelected()
    }

    @Test
    fun `arreter le minuteur n'en arme pas un autre`() {
        app.lecteur.armerMinuteur(30)
        afficher(NiveauRetro.ActionsPiste, EtatLecture(piste = pistes[0], file = pistes))
        ligne("Minuteur de sommeil").performSemanticsAction(SemanticsActions.OnClick)
        regle.waitForIdle()
        viser("Arrêter le minuteur")
        centre()
        assertNull(app.lecteur.minuteur.value)
        regle.onNodeWithText("Arrêter le minuteur").assertDoesNotExist()
        regle.onNodeWithText("Dans 15 minutes").assertDoesNotExist()
    }

    @Test
    fun `la ligne choisie reste visible quand la fenetre retrecit`() {
        afficher(NiveauRetro.Musique)
        viser("Titres notés")
        hauteur = 430.dp
        regle.waitForIdle()
        ligne("Titres notés").assertIsDisplayed()
    }

    @Test
    fun `une playlist supprimee referme aussi son menu`() {
        afficher(NiveauRetro.Playlists)
        viser("Matin")
        centreMaintenu()
        viser("Supprimer la playlist")
        centre()
        tourner(1)
        centre()
        attendre { app.depot.playlists.value.size == 1 }
        regle.waitForIdle()
        assertEquals(0, regle.onAllNodesWithText("Supprimer la playlist").fetchSemanticsNodes().size)
        regle.onNodeWithText("Soir").assertExists()
    }

    @Test
    fun `un lecteur d'ecran ouvre le menu d'une ligne et trouve le bouton central`() {
        afficher(NiveauRetro.Sons)
        regle.onNodeWithContentDescription("Valider").assert(SemanticsMatcher.keyIsDefined(SemanticsActions.OnClick))
        ligne("Brume").performSemanticsAction(SemanticsActions.OnLongClick)
        regle.waitForIdle()
        regle.onNodeWithText("Effacer le fichier").assertExists()
    }

    @Test
    fun `le minuteur s'arme depuis la molette`() {
        afficher(NiveauRetro.ActionsPiste, EtatLecture(piste = pistes[0], file = pistes))
        // Le lecteur de l'essai n'a pas de titre : la molette ne verrait qu'une liste vide.
        ligne("Minuteur de sommeil").performSemanticsAction(SemanticsActions.OnClick)
        regle.waitForIdle()
        regle.onNodeWithText("À la fin du morceau").assertExists()
        regle.onNodeWithText("Dans 30 minutes").assertExists()
    }

    @Test
    @Config(qualifiers = "w411dp-h400dp-land-xhdpi")
    fun `en ecran partage les menus gardent de la place`() {
        afficher(NiveauRetro.Sons)
        val large = regle.onNodeWithTag("liste_retro").fetchSemanticsNode().size.width / regle.density.density
        assertTrue("la liste fait $large dp", large >= 150f)
    }

    @Test
    @Config(qualifiers = "w411dp-h430dp-port-xhdpi")
    fun `en demi-hauteur il reste plusieurs lignes`() {
        afficher(NiveauRetro.Sons)
        val haut = regle.onNodeWithTag("liste_retro").fetchSemanticsNode().size.height / regle.density.density
        assertTrue("la liste fait $haut dp", haut >= 90f)
    }

    @Test
    fun `les lignes d'un dossier ne sont pas refaites a chaque cran`() {
        val memo = MemoRetro()
        fun lignes() = entreesPour(
            NiveauRetro.Dossier("Musique/Un"), ActionsUi(app, {}, {}, {}, {}), EtatLecture(), {}, {}, { _, _, _ -> }, memo = memo
        )
        val premieres = lignes()
        assertEquals(7, premieres.size)
        assertSame(premieres, lignes())
    }

    @Test
    fun `le disque pris a la molette est rendu quand le doigt se leve`() {
        prendreLeDisque()
        regle.onNodeWithTag("molette").performTouchInput { up() }
        regle.waitForIdle()
        assertFalse("le disque est resté dans la main", app.platine.tenu)
        app.platine.abandonner()
    }

    @Test
    fun `tourner l'appareil disque en main ne rend pas le centre muet`() {
        prendreLeDisque()
        couche = true
        regle.waitForIdle()
        assertFalse("le disque est resté dans la main", app.platine.tenu)
        // L'ancien geste est à l'ancienne molette : la nouvelle ne l'a jamais vu.
        regle.onNodeWithTag("molette").performTouchInput { cancel() }
        menu()
        regle.onNodeWithText("Réglages").assertExists()
        app.platine.abandonner()
    }

    /** Le disque, saisi à la molette ; le doigt est encore posé. */
    private fun prendreLeDisque() {
        var reprises = 0
        app.platine.pont = object : PontLecteur {
            override fun prendre() = PontLecteur.Prise("content://rien/1", 60_000, 200_000, true, 1f, 1f, 1f, 0, null)
            override fun reprendre(position: Long, jouer: Boolean) { reprises++ }
            override fun relancer() = Unit
            override fun monter() = Unit
            override fun entendu(): Long? = null
        }
        afficher(NiveauRetro.Lecture, EtatLecture(piste = pistes[0], file = pistes))
        montrerLeDisque()
        regle.onNodeWithTag("bouton_position").performClick()
        regle.onNodeWithTag("bouton_position").performClick()
        regle.onNodeWithText("La molette tient le disque", substring = true).assertExists()
        // L'adresse est fausse : sa bande vient d'être jugée illisible, et le disque ne se prendrait pas.
        app.platine.javaClass.getDeclaredField("rouleau").apply { isAccessible = true }.set(app.platine, null)
        // Un va-et-vient trop court pour un cran : le doigt se relève sur un quartier de l'anneau.
        regle.onNodeWithTag("molette").performTouchInput {
            val r = minOf(width, height) / 2f * 0.72f
            fun a(d: Double) = Offset(
                center.x + r * kotlin.math.cos(Math.toRadians(d)).toFloat(),
                center.y + r * kotlin.math.sin(Math.toRadians(d)).toFloat()
            )
            down(a(0.0)); moveTo(a(4.0), 16); moveTo(a(6.0), 16); moveTo(a(4.0), 16)
        }
        assertTrue("le disque n'a pas été pris", app.platine.tenu)
    }

    private fun montrerLeDisque() {
        app.platine.approcher("content://rien/1", 60_000)
        regle.waitForIdle()
    }
}
