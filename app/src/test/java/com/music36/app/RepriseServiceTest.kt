package com.music36.app

import android.content.Intent
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import androidx.media3.common.C
import androidx.media3.common.Format
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.audio.DefaultAudioSink
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.media3.session.MediaSession
import androidx.media3.session.MediaSessionService
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.EtatReglages
import com.music36.app.data.Piste
import com.music36.app.lecture.BoutonDuCasque
import com.music36.app.lecture.Enchaineur
import com.music36.app.lecture.ServiceLecture
import com.music36.app.lecture.alac.ConfigAlac
import com.music36.app.lecture.alac.RendererAlac
import com.music36.app.lecture.fileAReprendre
import com.music36.app.lecture.fileDHier
import com.music36.app.lecture.messageSansDecodeur
import com.music36.app.lecture.repriseUtile
import com.music36.app.lecture.sortieEn32Bits
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.CoroutineExceptionHandler
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.After
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Ce qui arrive quand l'application n'est pas là : casque, voiture, réveil par le système. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
@UnstableApi
class RepriseServiceTest {

    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    private fun piste(n: Int, duree: Long = 200_000) = Piste(
        uri = "content://a/$n", racine = "content://a", dossier = "M", nomFichier = "$n.mp3", titre = "T$n",
        artiste = "A", album = "B", artisteAlbum = "A", genre = "", annee = 0, numeroPiste = n, disque = 1,
        duree = duree, taille = 1, dateFichier = 1, dateAjout = 1, format = "MP3", debit = 0,
        echantillonnage = 44_100, bits = 16, canaux = 2
    )

    private fun tourner(ms: Long = 200) = repeat(10) {
        shadowOf(Looper.getMainLooper()).idleFor(ms / 10, TimeUnit.MILLISECONDS)
        Thread.sleep(10)
    }

    private fun memoriser(vararg numeros: Int, rang: Int = 0, position: Long = 0) = runBlocking {
        app.reglages.modifier {
            it.copy(
                fileMemorisee = numeros.joinToString("\n") { n -> "content://a/$n" },
                indexMemorise = rang, positionMemorisee = position
            )
        }
    }

    private fun appui() = Intent(Intent.ACTION_MEDIA_BUTTON)
        .putExtra(Intent.EXTRA_KEY_EVENT, KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_MEDIA_PLAY))

    @Before
    fun preparer() = runBlocking { app.base.pistes().inserer(listOf(piste(1), piste(3), piste(4))) }

    /** ⚠️ Le service écrit les réglages en s'arrêtant : coupée en route, l'écriture bloque l'essai suivant pour toujours. */
    @After
    fun laisserFinir() {
        repeat(3) { tourner() }
        laisserEcrire(app)
    }

    @Test
    fun `un service reveille pour rien ne touche pas a la file memorisee`() {
        memoriser(1, 3, rang = 1, position = 5_000)
        Robolectric.buildService(ServiceLecture::class.java).create().also { tourner() }.destroy()
        tourner()
        val r = runBlocking { app.reglages.flux.first() }
        assertEquals("content://a/1\ncontent://a/3", r.fileMemorisee)
        assertEquals(5_000, r.positionMemorisee)
    }

    @Test
    fun `le bouton lecture du casque reprend la file d'hier, au bon titre`() {
        // Le titre 2 a quitté la bibliothèque : le rang doit suivre.
        memoriser(1, 2, 3, 4, rang = 2, position = 42_000)
        val service = Robolectric.buildService(ServiceLecture::class.java).create()
        service.get().onStartCommand(
            appui().setClass(app, ServiceLecture::class.java).setAction(Intent.ACTION_MEDIA_BUTTON), 0, 1
        )
        repeat(5) { tourner() }
        val lecteur = session(service.get()).player
        assertEquals(3, lecteur.mediaItemCount)
        assertEquals("content://a/3", lecteur.currentMediaItem?.mediaId)
        assertEquals("T3", lecteur.currentMediaItem?.mediaMetadata?.title)
        assertEquals(true, lecteur.playWhenReady)
        service.destroy()
    }

    private fun session(service: MediaSessionService): MediaSession = service.sessions.single()

    @Test
    fun `au casque, un titre illisible est saute et la repetition retrouvee`() {
        memoriser(1, 3, 4)
        runBlocking { app.reglages.modifier { it.copy(repetitionMemorisee = Player.REPEAT_MODE_ALL) } }
        val service = Robolectric.buildService(ServiceLecture::class.java).create()
        service.get().onStartCommand(
            appui().setClass(app, ServiceLecture::class.java).setAction(Intent.ACTION_MEDIA_BUTTON), 0, 1
        )
        val lecteur = session(service.get()).player
        val vus = mutableSetOf<Int>()
        // Aucune de ces adresses ne s'ouvre : il essaie les suivantes, puis renonce.
        for (i in 1..60) {
            tourner(1_000)
            vus += lecteur.currentMediaItemIndex
            if (i > 5 && !lecteur.playWhenReady) break
        }
        assertEquals(Player.REPEAT_MODE_ALL, lecteur.repeatMode)
        assertTrue("titres essayés : $vus", vus.size >= 2)
        assertFalse("il ne s'acharne pas", lecteur.playWhenReady)
        service.destroy()
    }

    @Test
    fun `une carte absente ne reveille pas le service, un seul fichier abime est passe`() {
        fun casser(n: Int) = shadowOf(app.contentResolver)
            .registerInputStreamSupplier(Uri.parse("content://a/$n")) { throw java.io.IOException("carte absente") }
        casser(1)
        memoriser(1, 3, position = 9_000)
        assertEquals(Pair(1, 0L), runBlocking { app.fileDHier() }.let { it.second to it.third })
        casser(3)
        BoutonDuCasque().onReceive(app, appui())
        assertNull(shadowOf(app).nextStartedService)
    }

    @Test @Config(sdk = [26])
    fun `android 8 ne demande pas de 32 bits a un decodeur qui en meurt`() = assertFalse(EtatReglages().sortieEn32Bits)

    @Test
    fun `ailleurs la sortie reste en 32 bits`() = assertTrue(EtatReglages().sortieEn32Bits)

    @Test
    fun `un flac illisible ne se conseille pas en flac`() {
        assertTrue("(en ALAC par exemple)" in messageSansDecodeur(MimeTypes.AUDIO_FLAC))
        assertTrue("(en FLAC par exemple)" in messageSansDecodeur(MimeTypes.AUDIO_ALAC))
    }

    @Test
    fun `une file finie repart du debut`() {
        val connues = listOf(1, 3, 4).associate { "content://a/$it" to piste(it) }
        fun place(index: Int, position: Long) =
            fileAReprendre("content://a/1\ncontent://a/3\ncontent://a/4", index, position, connues).let { it.second to it.third }
        assertEquals(0 to 0L, place(2, 200_000))
        assertEquals(2 to 0L, place(1, 199_990))
        assertEquals(2 to 150_000L, place(2, 150_000))
    }

    @Test
    fun `sans file memorisee, le bouton du casque ne reveille rien`() {
        memoriser()
        BoutonDuCasque().onReceive(app, appui())
        assertNull(shadowOf(app).nextStartedService)
        // Une file dont plus aucun titre n'existe ne vaut pas mieux.
        memoriser(8, 9)
        BoutonDuCasque().onReceive(app, appui())
        assertNull(shadowOf(app).nextStartedService)
        memoriser(1, 9)
        BoutonDuCasque().onReceive(app, appui())
        assertEquals(ServiceLecture::class.java.name, shadowOf(app).nextStartedService?.component?.className)
    }

    @Test
    fun `un seul recepteur repond aux boutons`() {
        @Suppress("DEPRECATION")
        val trouves = app.packageManager.queryBroadcastReceivers(
            Intent(Intent.ACTION_MEDIA_BUTTON).setPackage(app.packageName), 0
        )
        assertEquals(listOf(BoutonDuCasque::class.java.name), trouves.map { it.activityInfo.name })
    }

    @Test
    fun `la file reprise suit ce qui existe encore`() {
        val connues = listOf(1, 3, 4).associate { "content://a/$it" to piste(it) }
        fun reprise(index: Int) = fileAReprendre((1..4).joinToString("\n") { "content://a/$it" }, index, 5_000, connues)
            .let { (file, rang, position) -> Triple(file.map { it.titre }, rang, position) }
        val titres = listOf("T1", "T3", "T4")
        assertEquals(Triple(titres, 1, 5_000L), reprise(2))
        assertEquals("celui-là manque : le suivant, depuis son début", Triple(titres, 1, 0L), reprise(1))
        assertEquals(Triple(titres, 2, 5_000L), reprise(3))
        assertEquals(Triple(emptyList<String>(), 0, 0L), fileAReprendre("", 0, 5_000, connues).let { Triple(it.first.map { p -> p.titre }, it.second, it.third) })
    }

    @Test
    fun `une emission reprise garde sa place, ecoutee jusqu'au bout elle repart du debut`() {
        assertEquals(2_400_000, repriseUtile(2_400_000, 3_600_000))
        assertEquals(0, repriseUtile(3_580_000, 3_600_000))
        val stats = app.base.statistiques()
        runBlocking { stats.enregistrerReprise("content://a/1", 2_400_000) }
        app.depot.compterUneLecture("content://a/1", reprise = 2_400_000)
        val limite = System.currentTimeMillis() + 5_000
        fun ligne() = runBlocking { stats.toutes().first().first { it.uri == "content://a/1" } }
        while (ligne().let { it.lectures == 0 || it.reprise == 0L } && System.currentTimeMillis() < limite) Thread.sleep(20)
        assertEquals(1, ligne().lectures)
        assertEquals(2_400_000, ligne().reprise)
    }

    @Test
    fun `vider la file pendant la preparation du fondu enchaine ne casse rien`() {
        var erreur: Throwable? = null
        val portee = CoroutineScope(
            SupervisorJob() + Dispatchers.Main.immediate + CoroutineExceptionHandler { _, e -> erreur = e }
        )
        val lecteurs = mutableListOf<ExoPlayer>()
        fun lecteur() = ExoPlayer.Builder(app).build().also { lecteurs += it }
        val principal = lecteur().apply {
            setMediaItems((0 until 650).map { MediaItem.Builder().setMediaId("t$it").setUri(Uri.parse("content://x/$it")).build() })
        }
        val e = Enchaineur(portee, Handler(Looper.getMainLooper()), DefaultMediaSourceFactory(app)) { lecteur() }
        e.preparer(principal, revision = 1)
        principal.clearMediaItems()
        tourner(1_000)
        assertNull(erreur?.toString(), erreur)
        assertNull(e.prete(principal, revision = 1))
        e.liberer()
        portee.cancel()
        lecteurs.forEach { it.release() }
    }

    // ------------------------------------------------------------------ ALAC

    private fun cookie(modifier: ByteArray.() -> Unit = {}) =
        "00001000" .plus("0010280a0e0200ff00003c530010d7000000ac44").chunked(2)
            .map { it.toInt(16).toByte() }.toByteArray().apply(modifier)

    @Test
    fun `un en-tete ALAC abime ne reserve pas des gigaoctets`() {
        assertNotNull(ConfigAlac.lire(cookie()))
        assertNull("255 canaux", ConfigAlac.lire(cookie { this[9] = -1 }))
        assertNull("aucune fréquence", ConfigAlac.lire(cookie { fill(0, 20, 24) }))
        val enorme = ConfigAlac.lire(cookie { this[12] = 0x7f })!!
        assertEquals(4 shl 20, enorme.maxFrameBytes)
    }

    @Test
    fun `l'ALAC que notre decodeur ne sait pas lire est laisse a celui du telephone`() {
        val rendu = RendererAlac(null, null, DefaultAudioSink.Builder(app).build())
        fun accepte(c: ByteArray) = rendu.supportsFormat(
            Format.Builder().setSampleMimeType(MimeTypes.AUDIO_ALAC).setChannelCount(2).setSampleRate(44_100)
                .setInitializationData(listOf(c)).build()
        ) and 0x7 == C.FORMAT_HANDLED
        assertEquals(true, accepte(cookie()))
        assertEquals("5.1", false, accepte(cookie { this[9] = 6 }))
        assertEquals("32 bits", false, accepte(cookie { this[5] = 32 }))
    }
}
