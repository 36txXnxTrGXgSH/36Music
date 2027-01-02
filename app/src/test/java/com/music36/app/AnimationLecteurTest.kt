package com.music36.app

import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithTag
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performScrollToNode
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.semantics.SemanticsActions
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.EtatReglages
import com.music36.app.data.FondLecteur
import com.music36.app.data.Piste
import com.music36.app.data.StyleInterface
import com.music36.app.data.ThemeApplication
import com.music36.app.data.VUE_PAROLES
import com.music36.app.data.VUE_POCHETTE
import com.music36.app.lecture.EtatLecture
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.LocalReglages
import com.music36.app.ui.ThemeMusique
import com.music36.app.ui.retro.AnimationRetro
import com.music36.app.ui.retro.EcranRetro
import com.music36.app.ui.retro.NiveauExtra
import com.music36.app.ui.retro.NiveauRetro
import com.music36.app.data.QuandMots
import com.music36.app.visuels.RAYONS_DIAPORAMA
import com.music36.app.visuels.RAYONS_TEXTE
import com.music36.app.visuels.STYLES_TEXTE
import com.music36.app.visuels.STYLES_DIAPORAMA
import com.music36.app.visuels.Visuel
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** L'animation se choisit de trois endroits, et l'écran de lecture montre toujours le dernier choix. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h914dp")
@UnstableApi
class AnimationLecteurTest {

    @get:Rule
    val regle = createComposeRule()

    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    @Before
    fun preparer() {
        org.robolectric.Shadows.shadowOf(ApplicationProvider.getApplicationContext<android.app.Application>())
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
        regler { EtatReglages(style = StyleInterface.RETRO) }
    }

    private fun regler(bloc: (EtatReglages) -> EtatReglages) = runBlocking { app.depot.reglages.modifier(bloc) }

    private val piste = Piste(
        uri = "content://test/Musique/a.flac", racine = "content://test", dossier = "Musique",
        nomFichier = "a.flac", titre = "Hypnotized", artiste = "Neoni", album = "Static Hearts",
        artisteAlbum = "Neoni", genre = "Pop", annee = 2021, numeroPiste = 1, disque = 1,
        duree = 166_000, taille = 1, dateFichier = 1, dateAjout = 1, format = "FLAC", debit = 900,
        echantillonnage = 44_100, bits = 16, canaux = 2
    )

    /** En pause : une animation qui bouge ne laisserait jamais le test au repos. */
    private fun afficher(depart: NiveauRetro) = regle.setContent {
        val reglages by app.depot.etatReglages.collectAsState()
        ThemeMusique(ThemeApplication.SOMBRE, dynamique = false) {
            CompositionLocalProvider(
                LocalActions provides ActionsUi(app, {}, {}, {}, {}),
                LocalReglages provides reglages,
                LocalEtatLecture provides EtatLecture(
                    piste = piste, file = listOf(piste), index = 0, position = 30_000,
                    duree = 166_000, connecte = true
                )
            ) { EcranRetro(depart) }
        }
    }

    private fun attendre(quoi: String, condition: () -> Boolean) {
        val limite = System.currentTimeMillis() + 10_000
        while (!condition() && System.currentTimeMillis() < limite) {
            org.robolectric.Shadows.shadowOf(android.os.Looper.getMainLooper()).idle()
            Thread.sleep(20)
        }
        assertTrue(quoi, condition())
        regle.waitForIdle()
    }

    private fun montre(repere: String) = regle.onAllNodesWithTag(repere, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()
    private fun choisir(ligne: String) {
        regle.onNodeWithTag("liste_retro").performScrollToNode(hasText(ligne))
        // Les lignes ne répondent pas au doigt : on passe par l'action offerte au lecteur d'écran.
        regle.onNodeWithText(ligne).performSemanticsAction(SemanticsActions.OnClick)
        regle.waitForIdle()
    }

    @Test
    fun `toucher le lecteur fait le tour des animations et des paroles`() {
        afficher(NiveauRetro.Lecture)
        for (a in AnimationRetro.disponibles(relief = false)) {
            regle.onNodeWithTag("vue_lecteur").performClick()
            attendre("${a.libelle} s'affiche") { montre("animation_${a.name.lowercase()}") }
            assertEquals(a.ordinal, app.depot.etatReglages.value.vueLecteur)
            assertTrue("la pochette reste avec l'animation, sauf si elle en fait partie",
                montre("pochette_animee") || a == AnimationRetro.HALO || a == AnimationRetro.VINYLE)
        }
        regle.onNodeWithTag("vue_lecteur").performClick()
        attendre("les paroles s'affichent") { montre("lignes_paroles") }
        regle.onNodeWithTag("vue_lecteur").performClick()
        attendre("la pochette revient") { montre("note_retro") && !montre("lignes_paroles") }
    }

    @Test
    fun `choisir dans le menu du bouton central se voit dans le lecteur`() {
        afficher(NiveauRetro.Lecture)
        regle.onNodeWithTag("infos_retro").performClick()
        regle.waitForIdle()
        choisir("Animation")
        choisir("Ondes")
        attendre("retour au lecteur, sur l'animation choisie") { montre("animation_ondes") }
        // Et le choix survit : c'est un réglage, pas un état d'écran.
        assertEquals(AnimationRetro.ONDES.ordinal, runBlocking { app.depot.reglages.flux.first() }.vueLecteur)
        regle.onNodeWithTag("infos_retro").performClick()
        regle.waitForIdle()
        choisir("Animation")
        choisir("Aucune")
        attendre("la pochette revient") { montre("note_retro") }
    }

    @Test
    fun `le menu Animations est dans les reglages de la vue Retro, plus a la racine`() {
        afficher(NiveauRetro.ReglagesRetro)
        choisir("Animations")
        choisir("Halo")
        attendre("le réglage est pris") {
            app.depot.etatReglages.value.vueLecteur == AnimationRetro.HALO.ordinal
        }
        // On reste dans la liste : rien n'oblige à quitter les réglages.
        regle.onNodeWithText("Spectre").assertExists()
    }

    @Test
    fun `la racine ne porte plus d'entree Animations`() {
        afficher(NiveauRetro.Racine)
        regle.onNodeWithText("Jeux").assertExists()
        regle.onNodeWithText("Animations").assertDoesNotExist()
    }

    @Test
    fun `les fonds Uniquement animations et Paroles changent la vue`() {
        afficher(NiveauRetro.FondLecteurRetro)
        choisir("Uniquement animations")
        attendre("une animation est en vue") {
            app.depot.etatReglages.value.let { it.vueLecteur >= 0 && it.fondLecteurRetro == FondLecteur.ANIMATION_SEULE.ordinal }
        }
        choisir("Paroles")
        attendre("les paroles sont en vue") { app.depot.etatReglages.value.vueLecteur == VUE_PAROLES }
        choisir("Pochette floutée")
        attendre("la pochette floutée éteint l'animation") {
            app.depot.etatReglages.value.vueLecteur == VUE_POCHETTE
        }
    }

    @Test
    fun `une pochette se lit par son adresse comme par son chemin`() {
        val f = java.io.File(app.cacheDir, "été à deux.png")
        f.outputStream().use {
            android.graphics.Bitmap.createBitmap(40, 40, android.graphics.Bitmap.Config.ARGB_8888)
                .compress(android.graphics.Bitmap.CompressFormat.PNG, 100, it)
        }
        val lecteur = com.music36.app.visuels.LecteurDImages(app, 512)
        // ⚠️ L'analyse des dossiers enregistre `file://…`, pas un chemin.
        assertTrue(lecteur.lire(android.net.Uri.fromFile(f).toString(), 512) != null)
        assertTrue(lecteur.lire(f.path, 512) != null)
        assertTrue(lecteur.lire(f.path + "x", 512) == null)
        lecteur.fermer()
    }

    /** Sans carte graphique ici : on suit le choix jusqu'au réglage, pas jusqu'à l'image. */
    @Test
    fun `les grandes animations se choisissent de rayon en rayon`() {
        avecRelief()
        afficher(NiveauRetro.ReglagesRetro)
        fun visuel() = app.depot.etatReglages.value.takeIf { it.vueLecteur == AnimationRetro.VISUEL.ordinal }?.visuel
        choisir("Animations")
        choisir("Animations 3D")
        choisir("Paysage 3D")
        choisir("Océan")
        attendre("la variante est prise") { visuel() == "paysage:2" }
    }

    @Test
    fun `les effets du diaporama sont ranges par rayon`() {
        afficher(NiveauExtra.Variantes(Visuel.DIAPORAMA))
        choisir(RAYONS_DIAPORAMA.first { 44 in it.second }.first)
        choisir(STYLES_DIAPORAMA[44])
        attendre("l'effet est pris") { app.depot.etatReglages.value.visuel == "diaporama:44" }
    }

    /** Un appareil qui sait dessiner en volume. */
    private fun avecRelief() {
        val systeme = app.getSystemService(android.content.Context.ACTIVITY_SERVICE) as android.app.ActivityManager
        org.robolectric.Shadows.shadowOf(systeme)
            .setDeviceConfigurationInfo(android.content.pm.ConfigurationInfo().apply { reqGlEsVersion = 0x30000 })
    }

    @Test
    fun `les mots animes se reglent a la molette`() {
        avecRelief()
        afficher(NiveauExtra.Animations)
        choisir("Mots animés")
        choisir("Sur les animations")
        attendre("toujours") { app.depot.etatReglages.value.mots.quand == QuandMots.TOUJOURS }
        choisir("Changer de mot")
        attendre("trente-deux basses") { app.depot.etatReglages.value.mots.toutes == 32 }
        choisir("Effet")
        choisir(RAYONS_TEXTE.first { 10 in it.second }.first)
        choisir(STYLES_TEXTE[10])
        attendre("l'effet est pris") { app.depot.etatReglages.value.mots.effet == 10 }
    }

    @Test
    fun `l'animation Texte a ses effets ranges par rayon`() {
        afficher(NiveauExtra.Variantes(Visuel.TEXTE))
        choisir(RAYONS_TEXTE.first { 23 in it.second }.first)
        choisir(STYLES_TEXTE[23])
        attendre("l'effet est pris") { app.depot.etatReglages.value.visuel == "texte:23" }
    }

    @Test
    fun `le diaporama a son dossier et son rythme`() {
        afficher(NiveauExtra.Variantes(Visuel.DIAPORAMA))
        choisir("Images à montrer")
        choisir("Changer d'image")
        attendre("à la montre") { !app.depot.etatReglages.value.diaporamaAuRythme }
        choisir("Durée d'une image")
        attendre("douze secondes") { app.depot.etatReglages.value.diaporamaSecondes == 12 }
    }

    @Test
    fun `uniquement animations n'affiche aucune pochette`() {
        regler { it.copy(vueLecteur = 0, fondLecteurRetro = FondLecteur.ANIMATION_SEULE.ordinal) }
        afficher(NiveauRetro.Lecture)
        attendre("l'animation s'affiche") { montre("animation_spectre") }
        assertTrue(!montre("pochette_animee") && !montre("note_retro"))
        regle.onNodeWithText("Hypnotized").assertExists()
    }
}
