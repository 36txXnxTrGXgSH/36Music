package com.music36.app

import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.core.view.WindowCompat
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.EtatReglages
import com.music36.app.data.StyleInterface
import com.music36.app.data.ThemeApplication
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * L'heure et la batterie se lisent-elles ?
 *
 * ⚠️ Les icônes du système se règlent d'après le thème de l'**application**, pas d'après celui du
 * téléphone : la molette est sombre, même en plein jour.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-notnight")
@UnstableApi
class IconesSystemeTest {

    private val app = ApplicationProvider.getApplicationContext<Music36App>()

    init {
        // Avant la règle, qui ouvre l'activité : voir `EcranTest`.
        org.robolectric.Shadows.shadowOf(app as android.app.Application)
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
    }

    @get:Rule
    val regle = createAndroidComposeRule<MainActivity>()

    @After
    fun finir() = laisserEcrire(app)

    private fun regler(bloc: (EtatReglages) -> EtatReglages) = runBlocking { app.reglages.modifier(bloc) }

    private fun attendre(sombres: Boolean, quand: String) {
        fun vues() = regle.runOnIdle {
            val fenetre = regle.activity.window
            WindowCompat.getInsetsController(fenetre, fenetre.decorView).let {
                it.isAppearanceLightStatusBars to it.isAppearanceLightNavigationBars
            }
        }
        val limite = System.currentTimeMillis() + 5_000
        while (vues() != (sombres to sombres) && System.currentTimeMillis() < limite) Thread.sleep(20)
        assertEquals("$quand : icônes sombres en haut et en bas", sombres to sombres, vues())
    }

    @Test
    fun `telephone en clair et application sombre, les icones sont claires`() {
        attendre(sombres = false, "vue Rétro d'origine")

        regler { it.copy(themeRetro = ThemeApplication.CLAIR.ordinal) }
        attendre(sombres = true, "vue Rétro passée en clair")

        regler { it.copy(style = StyleInterface.MODERNE, theme = ThemeApplication.AMOLED) }
        attendre(sombres = false, "interface moderne en noir")

        regler { it.copy(theme = ThemeApplication.SYSTEME) }
        attendre(sombres = true, "interface moderne comme le téléphone")
    }

    @Test
    @Config(qualifiers = "w411dp-h891dp-night")
    fun `telephone en sombre et application claire, les icones sont sombres`() {
        regler { it.copy(style = StyleInterface.MODERNE, theme = ThemeApplication.CLAIR) }
        attendre(sombres = true, "interface moderne en clair")
    }
}
