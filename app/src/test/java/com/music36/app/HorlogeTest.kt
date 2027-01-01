package com.music36.app

import android.os.Looper
import androidx.activity.ComponentActivity
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshots.Snapshot
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.lifecycle.Lifecycle
import com.music36.app.ui.retro.ReleveRegulier
import com.music36.app.ui.retro.horlogeDImages
import java.time.Duration
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Ce qui bat à côté de la musique : les images, et le relevé de température. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class HorlogeTest {
    @get:Rule val regle = createAndroidComposeRule<ComponentActivity>()

    /**
     * En pause, on change d'animation : le fil d'OpenGL ne dit qu'il bouge qu'après avoir vu la demande,
     * une ou deux images plus tard. L'horloge doit encore être là pour l'entendre.
     */
    @Test
    fun `l'horloge laisse au fil d'OpenGL le temps de dire qu'il bouge`() {
        regle.mainClock.autoAdvance = false
        var demande by mutableIntStateOf(0)
        var images = 0
        var resteADessiner = 0
        regle.setContent {
            horlogeDImages(demande, auMoins = 15) {
                images++
                // Deux images après la demande, la carte graphique annonce trente images de fondu.
                if (demande == 1 && images == 3) resteADessiner = 30
                resteADessiner-- > 0
            }
        }
        regle.mainClock.advanceTimeBy(2_000)
        val repos = images
        regle.mainClock.advanceTimeBy(2_000)
        assertEquals("rien ne bouge : l'horloge s'arrête", repos, images)
        assertTrue("$repos images au repos", repos <= 16)
        images = 0
        regle.runOnUiThread {
            demande = 1
            Snapshot.sendApplyNotifications()
        }
        regle.mainClock.advanceTimeBy(2_000)
        assertTrue("$images images : le fondu est allé au bout", images >= 32)
        val fini = images
        regle.mainClock.advanceTimeBy(2_000)
        assertEquals("et l'horloge s'arrête de nouveau", fini, images)
    }

    @Test
    fun `ecran eteint, plus aucun releve`() {
        var releves = 0
        regle.setContent { ReleveRegulier { releves++ } }
        fun passer(secondes: Int) = repeat(secondes) {
            regle.mainClock.advanceTimeBy(1_000)
            shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(1))
        }
        passer(10)
        assertTrue("$releves relevés en dix secondes", releves in 3..5)
        regle.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        val avant = releves
        passer(30)
        assertEquals("écran éteint", avant, releves)
        regle.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        passer(4)
        assertTrue("ils reprennent avec l'écran", releves > avant)
    }
}
