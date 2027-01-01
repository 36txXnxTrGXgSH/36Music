package com.music36.app

import android.content.pm.ActivityInfo
import android.content.res.Configuration
import androidx.compose.ui.test.junit4.createEmptyComposeRule
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotSame
import org.junit.Assert.assertSame
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Ce qui recrée l'activité, et ferme donc tous les menus de la molette. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h891dp")
@UnstableApi
class RecreationTest {

    @get:Rule
    val regle = createEmptyComposeRule()

    @Before
    fun couperLeService() {
        org.robolectric.Shadows.shadowOf(
            ApplicationProvider.getApplicationContext<android.app.Application>()
        ).declareActionUnbindable("androidx.media3.session.MediaSessionService")
    }

    @After
    fun finir() = laisserEcrire(ApplicationProvider.getApplicationContext())

    private fun changer(quoi: String, recreee: Boolean, bloc: Configuration.() -> Unit) {
        val commande = Robolectric.buildActivity(MainActivity::class.java).setup()
        val avant = commande.get()
        commande.configurationChange(Configuration(avant.resources.configuration).apply(bloc))
        if (recreee) assertNotSame(quoi, avant, commande.get()) else assertSame(quoi, avant, commande.get())
        commande.close()
    }

    @Test
    fun `l'ecran partage et le pliage gardent les menus ouverts`() {
        changer("écran partagé", recreee = false) {
            screenHeightDp = 400
            smallestScreenWidthDp = 400
            orientation = Configuration.ORIENTATION_LANDSCAPE
        }
        changer("téléphone déplié", recreee = false) {
            screenWidthDp = 673
            screenHeightDp = 841
            smallestScreenWidthDp = 673
            densityDpi += 40
        }
    }

    @Test
    fun `brancher un clavier garde les menus ouverts`() = changer("clavier", recreee = false) {
        keyboard = Configuration.KEYBOARD_QWERTY
        keyboardHidden = Configuration.KEYBOARDHIDDEN_NO
        hardKeyboardHidden = Configuration.HARDKEYBOARDHIDDEN_NO
        navigation = Configuration.NAVIGATION_DPAD
    }

    @Test
    fun `la taille de police recree toujours l'activite`() =
        changer("police", recreee = true) { fontScale = 1.5f }

    @Test
    fun `la langue recree toujours l'activite`() =
        changer("langue", recreee = true) { setLocale(java.util.Locale.GERMAN) }

    @Test
    fun `le manifeste ne retient ni la police ni la langue`() {
        val app = ApplicationProvider.getApplicationContext<android.app.Application>()
        val retenus = app.packageManager.getActivityInfo(
            android.content.ComponentName(app, MainActivity::class.java), 0
        ).configChanges
        assertEquals(0, retenus and (ActivityInfo.CONFIG_FONT_SCALE or ActivityInfo.CONFIG_LOCALE))
    }
}
