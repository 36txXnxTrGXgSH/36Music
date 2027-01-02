package com.music36.app

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.click
import androidx.compose.ui.test.getUnclippedBoundsInRoot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.test.swipe
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.height
import androidx.compose.ui.unit.width
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.PaletteApplication
import com.music36.app.data.ThemeApplication
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.lecture.EtatLecture
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.LocalReglages
import com.music36.app.ui.ThemeMusique
import com.music36.app.ui.retro.EcranRetro
import com.music36.app.ui.retro.NiveauExtra
import com.music36.app.ui.retro.NiveauRetro
import com.music36.app.ui.retro.arcade.FondBibliotheque
import java.io.File
import kotlin.math.cos
import kotlin.math.sin
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Vortex, Casse-briques et Bibliothèque, à l'écran : la molette, le bouton central et MENU. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-420dpi")
@UnstableApi
class ArcadeEcranTest {

    @get:Rule
    val regle = createAndroidComposeRule<androidx.activity.ComponentActivity>()
    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    @Before
    fun couperLeService() {
        org.robolectric.Shadows.shadowOf(ApplicationProvider.getApplicationContext<android.app.Application>())
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
        regle.mainClock.autoAdvance = false
    }

    private fun afficher(depart: NiveauRetro) {
        regle.setContent {
            val reglages by app.depot.etatReglages.collectAsStateWithLifecycle()
            ThemeMusique(ThemeApplication.SOMBRE, dynamique = false, palette = PaletteApplication.NEON) {
                CompositionLocalProvider(
                    LocalActions provides ActionsUi(app, {}, {}, {}, {}),
                    LocalReglages provides reglages,
                    LocalEtatLecture provides EtatLecture()
                ) { EcranRetro(depart) }
            }
        }
        passer(300)
        if (depart is NiveauExtra.Arcade) attendre("le jeu") { regle.onNodeWithTag("arcade").assertExists() }
    }

    /** ⚠️ La partie s'ouvre quand ses sons sont lus, sur un autre fil : un ordinateur chargé y met du temps. */
    private fun attendre(quoi: String, constat: () -> Unit) {
        val limite = System.currentTimeMillis() + 10_000
        while (runCatching(constat).isFailure && System.currentTimeMillis() < limite) passer(16)
        assertTrue("$quoi n'est pas venu", runCatching(constat).isSuccess)
    }

    private fun passer(ms: Long) {
        // Les réglages et les sons se chargent sur un autre fil : on lui laisse la main.
        repeat(6) {
            Thread.sleep(15)
            org.robolectric.shadows.ShadowLooper.idleMainLooper()
            regle.mainClock.advanceTimeByFrame()
        }
        regle.mainClock.advanceTimeBy(ms)
    }

    private fun tourner(degres: Float) {
        regle.onNodeWithTag("molette").performTouchInput {
            val rayon = width / 2f * 0.72f
            swipe({ t ->
                val a = Math.toRadians((degres * (t / 200f).coerceIn(0f, 1f)).toDouble())
                Offset(centerX + rayon * cos(a).toFloat(), centerY + rayon * sin(a).toFloat())
            }, 200)
        }
        passer(50)
    }

    private fun centre() {
        regle.onNodeWithTag("molette").performTouchInput { click(center) }
        passer(50)
    }

    private fun menu() {
        regle.onNodeWithTag("molette").performTouchInput { click(Offset(centerX, height * 0.12f)) }
        passer(50)
    }

    private fun existe(texte: String, partie: Boolean = false) =
        runCatching { regle.onNodeWithText(texte, substring = partie).assertExists() }.isSuccess

    @Test
    fun `sans musique, on entre dans Vortex depuis le menu et on y joue a la molette`() {
        afficher(NiveauRetro.Racine)
        regle.onNodeWithText("Jeux").assertExists()
        tourner(20f)
        centre()
        regle.onNodeWithText("Casse-briques").assertExists()
        regle.onNodeWithText("Bibliothèque").assertExists()
        centre()
        attendre("le jeu") { regle.onNodeWithText("Tourner pour commencer").assertExists() }
        tourner(60f)
        assertFalse(existe("Tourner pour commencer"))
        regle.onNodeWithTag("decompte").assertExists()
        passer(3_200)
        // En plein jeu, MENU suspend ; en pause, il quitte.
        menu()
        regle.onNodeWithText("Pause").assertExists()
        centre()
        assertFalse(existe("Pause"))
        menu()
        menu()
        regle.onNodeWithText("Casse-briques").assertExists()
    }

    @Test
    fun `le centre suspend et reprend, la fin propose deux issues a la molette`() {
        afficher(NiveauExtra.Arcade(ModeArcade.BRIQUES))
        tourner(60f)
        passer(3_100)
        centre()
        regle.onNodeWithText("Pause").assertExists()
        centre()
        // Raquette contre un mur : les trois balles finissent par passer.
        repeat(40) {
            if (existe("Partie terminée")) return@repeat
            tourner(if (it % 2 == 0) 200f else -30f)
            passer(2_500)
        }
        regle.onNodeWithText("Partie terminée").assertExists()
        passer(900)
        regle.onNodeWithText("Recommencer").assertExists()
        regle.onNodeWithText("Repartir du niveau", substring = true).assertExists()
        centre()
        regle.onNodeWithTag("decompte").assertExists()
    }

    @Test
    fun `sans carte graphique capable, le relief laisse place au dessin a plat`() {
        runBlocking { app.depot.modifierReglages { it.copy(arcade3d = true, arcadeEntrainement = true) } }
        val limite = System.currentTimeMillis() + 5_000
        while (!app.depot.etatReglages.value.arcadeEntrainement && System.currentTimeMillis() < limite) {
            Thread.sleep(10)
            org.robolectric.shadows.ShadowLooper.idleMainLooper()
        }
        afficher(NiveauExtra.Arcade(ModeArcade.VORTEX))
        tourner(60f)
        passer(3_500)
        regle.onNodeWithTag("arcade").assertExists()
        regle.onNodeWithTag("mesure").assertExists()
        assertTrue(existe("finesse", partie = true))
    }

    @Test
    fun `les reglages changent a la molette et l'image d'origine se dessine`() {
        afficher(NiveauExtra.ReglagesArcade)
        regle.onNodeWithText("Ce téléphone ne sait pas dessiner le relief").assertExists()
        tourner(20f)
        val avant = app.depot.etatReglages.value.arcadePalette
        centre()
        passer(200)
        assertEquals(avant + 1, app.depot.etatReglages.value.arcadePalette)
        regle.onNodeWithText("Phosphore").assertExists()
        val image = FondBibliotheque.charger(app)
        assertTrue(image.width >= 600 && image.height >= 600)
    }

    /** ⚠️ Sous Windows, `Uri.fromFile` perd le chemin dès qu'on l'écrit en toutes lettres. */
    private fun adresse(f: File) = android.net.Uri.parse("file:///" + f.path.replace('\\', '/').trimStart('/'))

    /** Sur Android 8 : le décodeur des versions suivantes n'existe pas dans ce simulateur. */
    @Test @Config(sdk = [26])
    fun `une image choisie remplace celle d'origine, un faux fichier est refuse`() {
        val source = File(app.cacheDir, "photo.png")
        Bitmap.createBitmap(3_000, 1_000, Bitmap.Config.ARGB_8888).also { b ->
            source.outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
        assertTrue(FondBibliotheque.choisir(app, adresse(source)))
        val gardee = FondBibliotheque.charger(app)
        assertTrue("${gardee.width}", gardee.width <= 1_440)
        source.writeText("ceci n'est pas une image")
        assertFalse(FondBibliotheque.choisir(app, adresse(source)))
        assertTrue("l'ancienne reste", FondBibliotheque.fichier(app).exists())
        FondBibliotheque.retirer(app)
        assertFalse(FondBibliotheque.fichier(app).exists())
    }

    /** Avant Android 9, rien ne redresse la photo à notre place. */
    @Test @Config(sdk = [26])
    fun `une photo prise debout reste debout`() {
        val source = File(app.cacheDir, "portrait.jpg")
        Bitmap.createBitmap(40, 20, Bitmap.Config.ARGB_8888).also { b ->
            source.outputStream().use { b.compress(Bitmap.CompressFormat.JPEG, 90, it) }
        }
        // Le sens de prise de vue, tel qu'un appareil photo l'écrit juste après l'en-tête : un quart de tour.
        val sens = intArrayOf(
            0xFF, 0xE1, 0, 34, 'E'.code, 'x'.code, 'i'.code, 'f'.code, 0, 0, 'M'.code, 'M'.code, 0, 42, 0, 0, 0, 8,
            0, 1, 1, 0x12, 0, 3, 0, 0, 0, 1, 0, 6, 0, 0, 0, 0, 0, 0
        ).map { it.toByte() }.toByteArray()
        val octets = source.readBytes()
        // Android 8 ne cherche pas le sens d'un fichier de moins de cinq mille octets : on le rallonge.
        source.writeBytes(octets.copyOf(2) + sens + octets.copyOfRange(2, octets.size) + ByteArray(5_000))
        assertTrue(FondBibliotheque.choisir(app, adresse(source)))
        val gardee = FondBibliotheque.charger(app)
        assertEquals("largeur et hauteur", 20 to 40, gardee.width to gardee.height)
        FondBibliotheque.retirer(app)
    }

    // ------------------------------------------------------------------- petits et grands écrans

    private fun tientSur(nom: String, mode: ModeArcade) {
        afficher(NiveauExtra.Arcade(mode))
        val racine = regle.onRoot().getUnclippedBoundsInRoot()
        val jeu = regle.onNodeWithTag("arcade").getUnclippedBoundsInRoot()
        val molette = regle.onNodeWithTag("molette").getUnclippedBoundsInRoot()
        assertTrue("$nom : jeu ${jeu.width} × ${jeu.height}", minOf(jeu.width, jeu.height) >= 190.dp)
        assertTrue("$nom : molette ${molette.width}", molette.width >= 190.dp)
        assertTrue("$nom : molette ronde", molette.width - molette.height < 1.dp)
        listOf(jeu, molette).forEach {
            assertTrue("$nom déborde : $it", it.left >= 0.dp && it.top >= 0.dp &&
                it.right <= racine.right && it.bottom <= racine.bottom)
        }
        val chevauche = jeu.left < molette.right && molette.left < jeu.right &&
            jeu.top < molette.bottom && molette.top < jeu.bottom
        assertFalse("$nom : la molette couvre le jeu", chevauche)
        assertTrue("$nom : molette trop grande", molette.width <= 365.dp)
        tourner(60f)
        passer(3_300)
        System.getenv("MUSIC36_CAPTURES")?.let { sortie ->
            val vue = regle.activity.window.decorView
            val image = Bitmap.createBitmap(vue.width, vue.height, Bitmap.Config.ARGB_8888)
            regle.runOnUiThread { vue.draw(Canvas(image)) }
            File(sortie).mkdirs()
            File(sortie, "format-$nom.png").outputStream().use { image.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
    }

    @Test @Config(qualifiers = "w320dp-h568dp-hdpi")
    fun `petit telephone`() = tientSur("petit", ModeArcade.BRIQUES)

    @Test @Config(qualifiers = "w360dp-h640dp-xhdpi")
    fun `telephone 16-9`() = tientSur("16-9", ModeArcade.BIBLIOTHEQUE)

    @Test @Config(qualifiers = "w411dp-h960dp-xxhdpi")
    fun `telephone 21-9`() = tientSur("21-9", ModeArcade.VORTEX)

    @Test @Config(qualifiers = "w384dp-h832dp-xxxhdpi")
    fun `haute densite`() = tientSur("xxxhdpi", ModeArcade.BIBLIOTHEQUE)

    @Test @Config(qualifiers = "w800dp-h360dp-land-xxhdpi")
    fun `paysage`() = tientSur("paysage", ModeArcade.VORTEX)

    @Test @Config(qualifiers = "w800dp-h1280dp-xhdpi")
    fun `tablette`() = tientSur("tablette", ModeArcade.BRIQUES)
}
