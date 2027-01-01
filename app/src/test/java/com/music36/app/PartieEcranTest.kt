package com.music36.app

import android.os.Looper
import android.os.SystemClock
import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.click
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performTouchInput
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.SimpleBasePlayer
import androidx.media3.common.util.UnstableApi
import androidx.media3.session.MediaController
import androidx.media3.session.MediaSession
import androidx.test.core.app.ApplicationProvider
import com.google.common.util.concurrent.Futures
import com.google.common.util.concurrent.ListenableFuture
import com.music36.app.analyse.Attaque
import com.music36.app.analyse.CarteMorceau
import com.music36.app.data.Piste
import com.music36.app.data.ThemeApplication
import com.music36.app.jeux.Jeu
import com.music36.app.jeux.NiveauJeu
import com.music36.app.lecture.Lecteur
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalEtatLecture
import com.music36.app.ui.LocalReglages
import com.music36.app.ui.ThemeMusique
import com.music36.app.ui.retro.EcranRetro
import com.music36.app.ui.retro.NiveauExtra
import java.io.File
import java.time.Duration
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.test.StandardTestDispatcher
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Un jeu musical et la musique qui le mène, quand l'un des deux s'en va sans l'autre. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-420dpi")
@UnstableApi
class PartieEcranTest {

    /** ⚠️ Sans ce répartiteur, ce qui attend l'analyse reprendrait sur le fil de l'analyse, pas sur celui de l'écran. */
    @OptIn(ExperimentalTestApi::class)
    @get:Rule val regle = createAndroidComposeRule<ComponentActivity>(StandardTestDispatcher())
    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()
    private val lecteur get() = app.lecteur
    private lateinit var musique: Musique
    private lateinit var media: MediaSession
    private lateinit var controleur: MediaController

    /** Le lecteur du service, réduit à l'essentiel : une file, une place, lecture ou pause. */
    private class Musique : SimpleBasePlayer(Looper.getMainLooper()) {
        private var file = listOf<MediaItem>()
        private var index = 0
        private var place = 0L
        private var depuis = 0L
        var joue = false
            private set

        private fun ici() = if (joue) place + SystemClock.elapsedRealtime() - depuis else place
        private fun poser(ms: Long) { place = ms; depuis = SystemClock.elapsedRealtime() }

        override fun getState(): State = State.Builder()
            .setAvailableCommands(Player.Commands.Builder().addAllCommands().build())
            .setPlaylist(file.map {
                MediaItemData.Builder(it.mediaId).setMediaItem(it).setDurationUs(120_000_000).build()
            })
            .setCurrentMediaItemIndex(if (file.isEmpty()) C.INDEX_UNSET else index)
            .setContentPositionMs { ici() }
            .setPlayWhenReady(joue, PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST)
            .setPlaybackState(if (file.isEmpty()) STATE_IDLE else STATE_READY)
            .build()

        private fun fait(quoi: () -> Unit): ListenableFuture<*> { quoi(); return Futures.immediateVoidFuture() }
        override fun handleSetMediaItems(m: MutableList<MediaItem>, i: Int, ms: Long) =
            fait { file = m.toList(); index = maxOf(i, 0); poser(maxOf(ms, 0)) }
        override fun handleRemoveMediaItems(de: Int, a: Int) = fait { file = file.take(de) + file.drop(a) }
        override fun handleSeek(i: Int, ms: Long, commande: Int) = fait { index = i; poser(maxOf(ms, 0)) }
        override fun handleSetPlayWhenReady(oui: Boolean) = fait { poser(ici()); joue = oui }
        override fun handleSetShuffleModeEnabled(oui: Boolean) = fait {}
        override fun handlePrepare() = fait {}
        override fun handleStop() = fait {}
    }

    private fun piste(nom: String) = Piste(
        "content://un/$nom", "content://un", "Musique", "$nom.flac", nom, "b", "c", "b", "", 2020, 1, 1, 120_000,
        1, 0, 0, "FLAC", 900, 44_100, 16, 2
    )

    /** Le morceau a déjà été écouté : deux notes par seconde, du début à la fin. */
    private fun poserLaCarte(piste: Piste) {
        val carte = CarteMorceau(
            120_000, -12f, 0.9f, 120f, 0f, IntArray(0), 0,
            List(240) { Attaque(it * 500, it % 3, 200, (it * 83) % 256, 0) }, 50, ByteArray(7_200) { 120 }, 36L
        )
        val cle = app.cartes.javaClass.getDeclaredMethod("cleDe", Piste::class.java)
            .apply { isAccessible = true }.invoke(app.cartes, piste) as String
        carte.ecrire(File(File(app.cacheDir, "cartes").apply { mkdirs() }, cle).outputStream())
    }

    @Before
    fun brancher() {
        shadowOf(ApplicationProvider.getApplicationContext<android.app.Application>())
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
        regle.mainClock.autoAdvance = false
        lecteur
        tourner()
        musique = Musique()
        media = MediaSession.Builder(app, musique).setId("partie").build()
        val futur = MediaController.Builder(app, media.token).buildAsync()
        tourner()
        controleur = futur.get()
        // Ce que fait `Lecteur.connecter` quand le service répond.
        fun prive(nom: String) = Lecteur::class.java.getDeclaredField(nom).apply { isAccessible = true }
        prive("controleur").set(lecteur, controleur)
        controleur.addListener(prive("ecouteur").get(lecteur) as Player.Listener)
    }

    @After
    fun debrancher() {
        controleur.release()
        media.release()
        tourner()
    }

    private fun tourner() = repeat(20) { shadowOf(Looper.getMainLooper()).idle() }

    private fun passer(images: Int = 12) = repeat(images) {
        // Les cartes et les réglages se lisent sur un autre fil : on lui laisse la main.
        Thread.sleep(8)
        tourner()
        regle.mainClock.advanceTimeByFrame()
    }

    /** La musique et l'écran avancent ensemble, une image toutes les seize millisecondes. */
    private fun ecouter(secondes: Int) = repeat(secondes * 1_000 / 16) {
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofMillis(16))
        regle.mainClock.advanceTimeByFrame()
    }

    private fun jouerA(jeu: Jeu, vararg titres: Piste) {
        lecteur.jouer(titres.toList())
        tourner()
        regle.setContent {
            val reglages by app.depot.etatReglages.collectAsStateWithLifecycle()
            val etat by lecteur.etat.collectAsStateWithLifecycle()
            ThemeMusique(ThemeApplication.SOMBRE, dynamique = false) {
                CompositionLocalProvider(
                    LocalActions provides ActionsUi(app, {}, {}, {}, {}),
                    LocalReglages provides reglages, LocalEtatLecture provides etat
                ) { EcranRetro(NiveauExtra.Partie(jeu)) }
            }
        }
        passer()
    }

    private fun montre(texte: String) =
        regle.onAllNodesWithText(texte, substring = true).fetchSemanticsNodes().isNotEmpty()

    private fun exactement(texte: String) = regle.onAllNodesWithText(texte).fetchSemanticsNodes().isNotEmpty()

    private val sansJeu = "Pas de quoi jouer sur ce titre"

    @Test
    fun `cacher l'application suspend la partie, qui se retrouve intacte`() {
        val a = piste("A").also(::poserLaCarte)
        jouerA(Jeu.PISTES, a)
        assertFalse(montre("J'écoute le morceau"))
        assertTrue("la musique mène le jeu", musique.joue)
        regle.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        passer(4)
        assertFalse("la musique s'arrête avec l'écran", musique.joue)
        regle.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        passer(4)
        assertTrue(montre("Centre pour reprendre"))
        assertFalse(montre("Perdu"))
    }

    /** La notification, elle, reste là : la musique peut repartir sans que personne ne joue. */
    @Test
    fun `la musique relancee ecran cache arrete la partie sans la perdre`() {
        runBlocking { app.depot.reglages.modifier { it.copy(niveauJeu = NiveauJeu.NORMAL.ordinal) } }
        val a = piste("A").also(::poserLaCarte)
        jouerA(Jeu.PISTES, a)
        ecouter(5)
        regle.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        passer(4)
        controleur.play()
        shadowOf(Looper.getMainLooper()).idleFor(Duration.ofSeconds(25))
        regle.activityRule.scenario.moveToState(Lifecycle.State.RESUMED)
        passer(6)
        assertTrue("la partie est finie", montre("Centre : rejouer"))
        assertFalse(montre("Perdu"))
        assertTrue(montre("Partie arrêtée"))
        assertNull(app.records.de(a.uri, Jeu.PISTES, NiveauJeu.NORMAL, molette = true))
    }

    @Test
    fun `quitter le jeu par MENU laisse la musique`() {
        jouerA(Jeu.PISTES, piste("A").also(::poserLaCarte))
        fun appuyer(y: Float) {
            regle.onNodeWithTag("molette").performTouchInput { click(Offset(centerX, height * y)) }
            passer(4)
        }
        // À la molette, MENU suspend d'abord ; en pause, il quitte.
        appuyer(0.08f)
        assertFalse(musique.joue)
        appuyer(0.5f)
        assertTrue(musique.joue)
        regle.runOnUiThread { regle.activity.onBackPressedDispatcher.onBackPressed() }
        passer(4)
        assertFalse(regle.activity.isFinishing)
        assertEquals("le jeu a quitté l'écran", 0f, regle.activity.window.attributes.preferredRefreshRate, 0f)
        assertTrue("sortir du jeu n'est pas cacher l'application", musique.joue)
    }

    @Test
    fun `hors d'une partie, cacher l'application laisse la musique`() {
        // Un titre sans carte : l'écran dit qu'on ne peut pas y jouer, et la musique continue.
        jouerA(Jeu.CIBLES, piste("illisible"))
        assertTrue(montre(sansJeu))
        regle.activityRule.scenario.moveToState(Lifecycle.State.CREATED)
        passer(4)
        assertTrue(musique.joue)
    }

    @Test
    fun `le titre change pendant l'ecoute, on ne joue pas les notes de l'ancien`() {
        // L'analyse est retenue : le titre suivant a le temps d'arriver. Lui ne se lit pas.
        val verrou = app.cartes.javaClass.getDeclaredField("verrou").apply { isAccessible = true }
            .get(app.cartes) as Mutex
        assertTrue(verrou.tryLock())
        jouerA(Jeu.CIBLES, piste("A").also(::poserLaCarte), piste("illisible"))
        assertTrue(montre("J'écoute le morceau"))
        controleur.seekToNextMediaItem()
        passer(4)
        assertEquals("illisible", lecteur.etat.value.piste?.titre)
        verrou.unlock()
        passer(20)
        assertTrue("les notes de A défilent sur un autre titre", montre(sansJeu))
    }

    @Test
    fun `une partie coupee par un changement de titre n'est pas un record`() {
        val a = piste("A").also(::poserLaCarte)
        jouerA(Jeu.PISTES, a, piste("B"))
        ecouter(20)
        assertFalse("des notes ont été jouées", montre("J'écoute") || exactement("0"))
        controleur.seekToNextMediaItem()
        passer()
        assertTrue("la partie est finie", montre("Centre : rejouer"))
        assertFalse(montre("Nouveau record"))
        assertNull(app.records.de(a.uri, Jeu.PISTES, NiveauJeu.FACILE, molette = true))
    }

    /** À 90 Hz, une image sur deux : le jeu tombait à 45 images par seconde. */
    @Test
    fun `un jeu musical demande un ecran a soixante images par seconde`() {
        jouerA(Jeu.GLISSE, piste("A").also(::poserLaCarte))
        assertEquals(60f, regle.activity.window.attributes.preferredRefreshRate, 0f)
    }
}
