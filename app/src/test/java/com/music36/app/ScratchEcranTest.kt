package com.music36.app

import androidx.activity.ComponentActivity
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.TouchInjectionScope
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.compose.ui.unit.dp
import androidx.test.core.app.ApplicationProvider
import androidx.test.ext.junit.runners.AndroidJUnit4
import com.music36.app.lecture.platine.Platine
import com.music36.app.lecture.platine.PontLecteur
import com.music36.app.ui.retro.PlaceDuDisque
import com.music36.app.ui.retro.scratch
import kotlin.math.cos
import kotlin.math.sin
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.annotation.Config

/** La main sur le disque : quand elle le prend, et quand un toucher reste un toucher. */
@RunWith(AndroidJUnit4::class)
@Config(sdk = [34], qualifiers = "w400dp-h800dp-xhdpi")
class ScratchEcranTest {
    @get:Rule val regle = createAndroidComposeRule<ComponentActivity>()
    private lateinit var platine: Platine
    private var prises = 0
    private var touchers = 0

    @Before
    fun poser() {
        platine = Platine(ApplicationProvider.getApplicationContext())
        platine.pont = object : PontLecteur {
            override fun prendre(): PontLecteur.Prise {
                prises++
                return PontLecteur.Prise("content://rien/1", 60_000, 200_000, true, 1f, 1f, 1f, 0, null)
            }
            override fun reprendre(position: Long, jouer: Boolean) = Unit
            override fun relancer() = Unit
            override fun monter() = Unit
            override fun entendu(): Long? = null
        }
        regle.setContent {
            Box(Modifier.size(300.dp).clickable { touchers++ }) {
                Box(Modifier.size(300.dp).testTag("disque").scratch(platine) {
                    PlaceDuDisque(Offset(it.width / 2, it.height / 2), it.width * 0.45f)
                })
            }
        }
    }

    private fun geste(quoi: TouchInjectionScope.() -> Unit) =
        regle.onNodeWithTag("disque", useUnmergedTree = true).performTouchInput(quoi)

    private fun TouchInjectionScope.a(degres: Double, r: Float = 0.3f) = Offset(
        centerX + width * r * cos(Math.toRadians(degres)).toFloat(),
        centerY + width * r * sin(Math.toRadians(degres)).toFloat()
    )

    @Test
    fun `un simple toucher change de vue et ne prend pas le disque`() {
        geste { down(a(0.0)); advanceEventTime(40); up() }
        regle.waitForIdle()
        assertEquals(1, touchers)
        assertEquals(0, prises)
    }

    @Test
    fun `un quart de tour de main avance d'un quart de tour de disque`() {
        geste {
            down(a(0.0))
            for (d in 5..90 step 5) moveTo(a(d.toDouble()), 16)
        }
        regle.waitForIdle()
        assertEquals(1, prises)
        assertTrue(platine.tenu)
        assertEquals("un tour : 1,8 s", 60_450.0, platine.position.toDouble(), 60.0)
        // Et retour, en arrière cette fois.
        geste { for (d in 85 downTo -90 step 5) moveTo(a(d.toDouble()), 16) }
        assertEquals(59_550.0, platine.position.toDouble(), 60.0)
        geste { up() }
        regle.waitForIdle()
        assertFalse(platine.tenu)
        assertEquals("ce n'était pas un toucher", 0, touchers)
        platine.abandonner()
    }

    @Test
    fun `a cote du disque, rien ne se prend`() {
        geste { down(Offset(4f, 4f)); moveTo(Offset(60f, 60f), 50); up() }
        assertEquals(0, prises)
    }

    @Test
    fun `un second doigt coupe le son, le relever le rend`() {
        geste {
            down(1, a(0.0))
            for (d in 5..30 step 5) moveTo(1, a(d.toDouble()), 16)
            down(2, Offset(5f, 5f))
        }
        regle.waitForIdle()
        assertTrue(platine.coupee)
        geste { up(2); moveTo(1, a(40.0), 16) }
        regle.waitForIdle()
        assertFalse(platine.coupee)
        geste { up(1) }
        regle.waitForIdle()
        assertFalse(platine.tenu)
        platine.abandonner()
    }

    @Test
    fun `sans lecteur, le disque ne se prend pas`() {
        platine.pont = null
        geste { down(a(0.0)); for (d in 5..60 step 5) moveTo(a(d.toDouble()), 16); up() }
        assertFalse(platine.enMain.value)
    }
}
