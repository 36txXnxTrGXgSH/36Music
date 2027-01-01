package com.music36.app

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.semantics.SemanticsActions
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.StyleInterface
import com.music36.app.data.ThemeApplication
import com.music36.app.ui.EcranRacine
import com.music36.app.ui.Navigateur
import com.music36.app.ui.ThemeMusique
import com.music36.app.ui.enParagraphes
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Apache 2.0 et BSD demandent que leur texte voyage avec l'application : il doit y être, et se lire. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h891dp")
@UnstableApi
class LicencesTest {

    @get:Rule
    val regle = createComposeRule()

    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    @Before
    fun couperLeService() {
        org.robolectric.Shadows.shadowOf(app as android.app.Application)
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
    }

    @After
    fun nettoyer() {
        laisserEcrire(app)
        Navigateur.revenirALAccueil()
    }

    private fun texte(): String {
        val id = app.resources.getIdentifier("licences", "raw", app.packageName)
        assertNotEquals("le texte des licences manque à l'application", 0, id)
        return app.resources.openRawResource(id).bufferedReader().use { it.readText() }
    }

    @Test
    fun `les textes exiges voyagent avec l'application`() {
        val texte = texte()
        listOf(
            // Apache 2.0, du début à la fin.
            "Version 2.0, January 2004", "1. Definitions.", "9. Accepting Warranty or Additional Liability.",
            "END OF TERMS AND CONDITIONS",
            // BSD de Protobuf : l'avis, les trois clauses, le refus de garantie.
            "Copyright 2008 Google Inc.  All rights reserved.", "Redistributions of source code must retain",
            "Redistributions in binary form must reproduce", "Neither the name of Google Inc.",
            "POSSIBILITY OF SUCH DAMAGE",
            // Le reste de NOTICE.md.
            "Apple", "Media3", "Kotlin", "Coil", "OkHttp", "Okio", "Accompanist", "Guava", "Mozilla Public License"
        ).forEach { assertTrue("il manque « $it »", it in texte) }
    }

    @Test
    fun `recoller les lignes ne change pas un mot`() {
        val mots = Regex("\\s+")
        val paragraphes = enParagraphes(texte())
        assertEquals(texte().trim().split(mots), paragraphes.joinToString(" ").split(mots))
        val apache = paragraphes.first { it.startsWith("\"Legal Entity\"") }
        assertFalse("un paragraphe d'Apache tient sur une seule ligne", "\n" in apache)
        val clauses = paragraphes.first { it.startsWith("* Redistributions of source code") }
        assertEquals("les trois clauses de la BSD gardent leur ligne", 3, clauses.lines().size)
        // Git peut rendre ce fichier avec des fins de ligne de Windows.
        assertEquals(paragraphes, enParagraphes(texte().lines().joinToString("\r\n")))
    }

    @Test
    fun `les deux interfaces menent aux licences`() {
        runBlocking { app.reglages.modifier { it.copy(style = StyleInterface.MODERNE) } }
        regle.setContent { ThemeMusique(ThemeApplication.SOMBRE, dynamique = false) { EcranRacine(app) } }
        // « Paramètres » de l'interface moderne ouvre les réglages à la molette : une seule ligne sert aux deux.
        regle.onNodeWithContentDescription("Menu").performClick()
        regle.onNodeWithText("Paramètres").performClick()
        regle.waitUntil(10_000) {
            regle.onAllNodesWithText("Paramètres de l'application").fetchSemanticsNodes().isNotEmpty()
        }
        val ligne = hasText("Licences des composants")
        regle.onNodeWithTag("liste_retro").performScrollToNode(ligne)
        regle.onNode(ligne).performSemanticsAction(SemanticsActions.OnClick)
        regle.waitForIdle()
        regle.onAllNodesWithText("Apache License", substring = true).onFirst().assertExists()
        regle.onNodeWithText("Fermer").assertIsDisplayed()
    }
}
