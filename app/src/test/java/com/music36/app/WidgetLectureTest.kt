package com.music36.app

import android.app.Application
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Color
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.TextView
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.lecture.EtatWidget
import com.music36.app.lecture.Telecommande
import com.music36.app.lecture.Touche
import com.music36.app.lecture.WidgetLecture
import com.music36.app.lecture.WidgetLecture.Forme
import java.lang.reflect.Proxy
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Le widget de l'écran d'accueil : ses présentations, et ce que font ses boutons. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = Application::class, qualifiers = "xhdpi")
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@UnstableApi
class WidgetLectureTest {
    private val c: Context = ApplicationProvider.getApplicationContext()
    private val etat = EtatWidget("Minuit sur la ville", "Alba", null, true)

    @After
    fun debrancher() {
        Telecommande.lecteur = null
    }

    private fun vue(e: EtatWidget?, forme: Forme, large: Int, haut: Int, image: Bitmap? = null): View {
        val v = WidgetLecture.dessiner(c, e, image, forme).apply(c, FrameLayout(c))
        fun points(dp: Int) = View.MeasureSpec.makeMeasureSpec(dp * 2, View.MeasureSpec.EXACTLY)
        v.measure(points(large), points(haut))
        v.layout(0, 0, large * 2, haut * 2)
        return v
    }

    @Test
    fun `chaque place a sa presentation`() {
        assertEquals(Forme.MINI, Forme.pour(120f, 60f))
        assertEquals(Forme.COURT, Forme.pour(200f, 60f))
        assertEquals(Forme.LIGNE, Forme.pour(320f, 100f))
        assertEquals(Forme.CARRE, Forme.pour(180f, 200f))
    }

    @Test
    fun `tout tient dans chaque presentation`() {
        val image = WidgetLecture.arrondir(Bitmap.createBitmap(300, 200, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.CYAN) })
        for (f in Forme.entries) {
            val (l, h) = if (f == Forme.CARRE) 170 to 200 else f.large.toInt().coerceAtLeast(120) to 64
            val v = vue(etat, f, l, h, image)
            val boutons = listOf(R.id.widget_precedent, R.id.widget_lire, R.id.widget_suivant)
                .map { v.findViewById<View>(it) }.filter { it.visibility == View.VISIBLE }
            assertEquals(if (f == Forme.MINI || f == Forme.COURT) 1 else 3, boutons.size)
            // Un doigt les atteint : 48 dp, et rien ne déborde.
            for (b in boutons) assertTrue("$f", b.width >= 96 && b.right + (b.parent as View).left <= l * 2)
            if (f != Forme.MINI) assertTrue("$f", v.findViewById<TextView>(R.id.widget_titre).width >= 100)
        }
    }

    @Test
    fun `la pochette est un carre aux coins ronds`() {
        val b = WidgetLecture.arrondir(Bitmap.createBitmap(300, 200, Bitmap.Config.ARGB_8888).apply { eraseColor(Color.RED) })!!
        assertEquals(200, b.width)
        assertEquals(200, b.height)
        assertEquals(0, Color.alpha(b.getPixel(0, 0)))
        assertEquals(Color.RED, b.getPixel(100, 100))
        assertNull(WidgetLecture.arrondir(null))
    }

    @Test
    fun `le bouton du milieu dit ce qu'il fait`() {
        fun dit(e: EtatWidget?) = vue(e, Forme.LIGNE, 320, 64).findViewById<ImageView>(R.id.widget_lire).contentDescription
        assertEquals("Pause", dit(etat))
        assertEquals("Lecture", dit(etat.copy(enLecture = false)))
        assertEquals("Lecture", dit(null))
        assertEquals("36Music", vue(null, Forme.LIGNE, 320, 64).findViewById<TextView>(R.id.widget_titre).text.toString())
    }

    /** Un lecteur qui note ce qu'on lui demande. */
    private fun lecteur(titres: Int, joue: Boolean, etat: Int, appels: MutableList<String>): Player =
        Proxy.newProxyInstance(Player::class.java.classLoader, arrayOf(Player::class.java)) { _, m, _ ->
            when (m.name) {
                "getMediaItemCount" -> titres
                "getPlayWhenReady" -> joue
                "getPlaybackState" -> etat
                "getCurrentMediaItem" -> MediaItem.Builder().setMediaMetadata(
                    MediaMetadata.Builder().setTitle("Minuit").setArtist("Alba").build()
                ).build()
                else -> { appels += m.name; null }
            }
        } as Player

    @Test
    fun `les boutons commandent le lecteur en marche`() {
        val appels = ArrayList<String>()
        fun avec(joue: Boolean, etat: Int, t: Touche): List<String> {
            appels.clear()
            Telecommande.lecteur = { lecteur(3, joue, etat, appels) }
            assertTrue(Telecommande.presser(t))
            return appels.toList()
        }
        assertEquals(listOf("pause"), avec(true, Player.STATE_READY, Touche.LIRE))
        assertEquals(listOf("play"), avec(false, Player.STATE_READY, Touche.LIRE))
        assertEquals(listOf("prepare", "play"), avec(false, Player.STATE_IDLE, Touche.LIRE))
        assertEquals(listOf("seekToDefaultPosition", "play"), avec(true, Player.STATE_ENDED, Touche.LIRE))
        assertEquals(listOf("seekToNext"), avec(true, Player.STATE_READY, Touche.SUIVANT))
        assertEquals(listOf("seekToPrevious"), avec(true, Player.STATE_READY, Touche.PRECEDENT))
    }

    @Test
    fun `sans rien a jouer, le bouton laisse la main au reveil`() {
        assertFalse(Telecommande.presser(Touche.LIRE))
        Telecommande.lecteur = { lecteur(0, false, Player.STATE_IDLE, ArrayList()) }
        assertFalse(Telecommande.presser(Touche.LIRE))
        assertEquals(
            EtatWidget("Minuit", "Alba", null, true),
            WidgetLecture.etatDe(lecteur(1, true, Player.STATE_READY, ArrayList()))
        )
        assertEquals(false, WidgetLecture.etatDe(lecteur(1, true, Player.STATE_ENDED, ArrayList()))!!.enLecture)
    }
}
