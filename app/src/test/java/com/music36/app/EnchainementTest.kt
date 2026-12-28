package com.music36.app

import android.os.Handler
import android.os.Looper
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.EtatReglages
import com.music36.app.data.Piste
import com.music36.app.data.ReglageNumerique
import com.music36.app.lecture.Enchaineur
import com.music36.app.lecture.dureeEnchainement
import com.music36.app.lecture.niveauEntrant
import com.music36.app.lecture.niveauSortant
import com.music36.app.lecture.seSuiventSurLAlbum
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertSame
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Le fondu enchaîné : quand il a lieu, combien de temps, et ce que devient le second lecteur. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
@UnstableApi
class EnchainementTest {

    // ------------------------------------------------------------------ la durée

    @Test
    fun `eteint, rien ne se recouvre`() =
        assertEquals(0, dureeEnchainement(0, 200_000, 200_000, 1f))

    @Test
    fun `la duree demandee est tenue sur des titres ordinaires`() =
        assertEquals(8_000, dureeEnchainement(8_000, 200_000, 180_000, 1f))

    @Test
    fun `un titre bref raccourcit le fondu, d'ou qu'il vienne`() {
        assertEquals(5_000, dureeEnchainement(8_000, 15_000, 200_000, 1f))
        assertEquals(5_000, dureeEnchainement(8_000, 200_000, 15_000, 1f))
        assertEquals("trop court pour s'entendre comme un fondu", 0, dureeEnchainement(8_000, 2_500, 200_000, 1f))
    }

    @Test
    fun `sans duree connue pour le suivant, seul celui qui joue compte`() {
        assertEquals(8_000, dureeEnchainement(8_000, 200_000, 0, 1f))
        assertEquals(0, dureeEnchainement(8_000, 0, 200_000, 1f))
    }

    @Test
    fun `la duree se compte en temps d'ecoute, pas en temps de fichier`() {
        assertEquals(8_000, dureeEnchainement(8_000, 200_000, 200_000, 2f))
        assertEquals("15 s lues en double vitesse", 2_500, dureeEnchainement(8_000, 15_000, 200_000, 2f))
    }

    // ------------------------------------------------------------------ les albums

    private fun piste(
        numero: Int, disque: Int = 1, album: String = "Live", artiste: String = "Eux"
    ) = Piste(
        uri = "$album$disque-$numero", racine = "", dossier = "", nomFichier = "", titre = "",
        artiste = artiste, album = album, artisteAlbum = artiste, genre = "", annee = 0,
        numeroPiste = numero, disque = disque, duree = 0, taille = 0, dateFichier = 0, dateAjout = 0,
        format = "", debit = 0, echantillonnage = 0, bits = 0, canaux = 2
    )

    @Test
    fun `deux plages qui se suivent sur un album ne se melent pas`() {
        assertTrue(seSuiventSurLAlbum(piste(3), piste(4)))
        assertTrue("d'un disque au suivant", seSuiventSurLAlbum(piste(12, disque = 1), piste(1, disque = 2)))
        assertTrue(seSuiventSurLAlbum(piste(3, album = "LIVE"), piste(4)))
    }

    @Test
    fun `tout le reste peut se meler`() {
        assertFalse("ordre inverse", seSuiventSurLAlbum(piste(4), piste(3)))
        assertFalse("une plage sautée", seSuiventSurLAlbum(piste(3), piste(5)))
        assertFalse(seSuiventSurLAlbum(piste(3), piste(4, album = "Autre")))
        assertFalse("deux « Live » différents", seSuiventSurLAlbum(piste(3), piste(4, artiste = "Elles")))
        assertFalse("sans album", seSuiventSurLAlbum(piste(3, album = ""), piste(4, album = "")))
        assertFalse("sans numéro", seSuiventSurLAlbum(piste(0), piste(1)))
        assertFalse(seSuiventSurLAlbum(piste(12, disque = 1), piste(2, disque = 2)))
    }

    // ------------------------------------------------------------------ les volumes

    @Test
    fun `un titre s'efface exactement quand l'autre est entier`() {
        assertEquals(0f, niveauEntrant(0f), 1e-4f)
        assertEquals(1f, niveauSortant(0f), 1e-4f)
        assertEquals(1f, niveauEntrant(1f), 1e-4f)
        assertEquals(0f, niveauSortant(1f), 1e-4f)
        // Un retard d'horloge ne doit jamais donner un volume hors bornes, ni « pas un nombre ».
        for (p in listOf(-1f, 1.0001f, 5f)) {
            assertTrue(niveauEntrant(p) in 0f..1f)
            assertTrue(niveauSortant(p) in 0f..1f)
        }
    }

    @Test
    fun `ni trou au milieu, ni saturation`() {
        for (i in 0..100) {
            val entre = niveauEntrant(i / 100f)
            val sort = niveauSortant(i / 100f)
            val puissance = entre * entre + sort * sort
            assertTrue("creux de plus de 1,6 dB à $i %", puissance > 0.69f)
            assertTrue("deux crêtes ensemble à $i %", entre + sort < 1.2f)
        }
    }

    // ------------------------------------------------------------------ le réglage

    @Test
    fun `le reglage se lit et s'ecrit a la molette`() {
        val r = ReglageNumerique.ENCHAINEMENT
        assertEquals("désactivé", r.texte(r.valeurDe(EtatReglages())))
        assertEquals(4_500, r.appliquer(EtatReglages(), 4_500f).enchainementMs)
        assertTrue("les albums sont respectés d'office", EtatReglages().enchainementHorsAlbum)
    }

    // ------------------------------------------------------------------ le second lecteur

    private val portee = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private val aLiberer = mutableListOf<ExoPlayer>()

    private fun lecteur() = ExoPlayer.Builder(ApplicationProvider.getApplicationContext()).build()
        .also { aLiberer += it }

    private fun laisserPasser(ms: Long) = shadowOf(Looper.getMainLooper()).idleFor(ms, TimeUnit.MILLISECONDS)

    private fun enchaineur() = Enchaineur(
        portee, Handler(Looper.getMainLooper()),
        DefaultMediaSourceFactory(ApplicationProvider.getApplicationContext<android.content.Context>())
    ) { lecteur() }

    private fun file(n: Int) = (0 until n).map {
        MediaItem.Builder().setMediaId("t$it").setUri("content://x/$it").build()
    }

    @After fun ranger() {
        portee.cancel()
        aLiberer.forEach { it.release() }
    }

    @Test
    fun `la reserve recoit toute la file, posee sur le titre suivant`() {
        val principal = lecteur().apply { setMediaItems(file(650), 420, 0) }
        val e = enchaineur()
        e.preparer(principal, revision = 1)
        laisserPasser(1_000)
        val reserve = e.reserve
        assertNotNull(reserve)
        assertEquals(650, reserve!!.mediaItemCount)
        assertEquals(421, reserve.currentMediaItemIndex)
        assertEquals((0 until 650).map { "t$it" }, (0 until 650).map { reserve.getMediaItemAt(it).mediaId })
        assertFalse("elle attend son tour", reserve.playWhenReady)
        assertEquals("et en silence", 0f, reserve.volume, 0f)
        e.liberer()
    }

    @Test
    fun `une file changee entre-temps ne prend jamais le relais`() {
        val principal = lecteur().apply { setMediaItems(file(10), 2, 0) }
        val e = enchaineur()
        e.preparer(principal, revision = 1)
        laisserPasser(500)
        assertNull("la file a changé", e.prete(principal, revision = 2))
        e.preparer(principal, revision = 2)
        principal.removeMediaItem(9)
        laisserPasser(500)
        e.preparer(principal, revision = 3)
        laisserPasser(500)
        assertEquals("la même réserve sert encore", 9, e.reserve!!.mediaItemCount)
        e.oublier()
        assertEquals(0, e.reserve!!.mediaItemCount)
        e.liberer()
        assertNull(e.reserve)
    }

    @Test
    fun `l'ancien s'eteint, se vide, et resservira`() {
        val ancien = lecteur().apply { setMediaItems(file(3)); volume = 0.8f; playWhenReady = true }
        val e = enchaineur()
        val niveaux = mutableListOf<Float>()
        var milieu = 0
        var fin = 0
        e.croiser(ancien, 2_000, { niveaux += it }, { milieu++ }, { fin++ })
        assertSame(ancien, e.sortant)
        laisserPasser(900)
        assertEquals(0, milieu)
        assertTrue("il baisse depuis son propre volume", ancien.volume in 0.3f..0.75f)
        laisserPasser(300)
        assertEquals(1, milieu)
        assertEquals(0, fin)
        laisserPasser(1_200)
        assertEquals(1, fin)
        assertEquals(1, milieu)
        assertEquals(1f, niveaux.last(), 0f)
        assertEquals(niveaux.sorted(), niveaux)
        assertNull(e.sortant)
        assertSame(ancien, e.reserve)
        assertEquals(0, ancien.mediaItemCount)
        assertFalse(ancien.playWhenReady)
        e.liberer()
    }

    @Test
    fun `interrompu, il se tait aussitot et ne touche plus au volume`() {
        val ancien = lecteur().apply { setMediaItems(file(3)); playWhenReady = true }
        val e = enchaineur()
        val niveaux = mutableListOf<Float>()
        var fin = 0
        e.croiser(ancien, 4_000, { niveaux += it }, {}, { fin++ })
        laisserPasser(500)
        assertTrue(e.lacher())
        val n = niveaux.size
        assertFalse(ancien.playWhenReady)
        laisserPasser(5_000)
        assertEquals(n, niveaux.size)
        assertEquals(0, fin)
        assertFalse("rien à lâcher deux fois", e.lacher())
        e.liberer()
    }
}
