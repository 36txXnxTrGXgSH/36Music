package com.music36.app

import android.media.MediaCodec
import android.media.MediaFormat
import android.net.Uri
import android.os.Build
import androidx.test.core.app.ApplicationProvider
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.CartesMorceaux
import com.music36.app.data.Piste
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.Implementation
import org.robolectric.annotation.Implements
import org.robolectric.shadows.ShadowMediaExtractor
import org.robolectric.shadows.util.DataSource
import org.robolectric.util.ReflectionHelpers

/** L'écoute d'un titre en entier, quand le fichier n'est pas là ou que rien ne sait le décoder. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class CartesMorceauxTest {
    private val app get() = ApplicationProvider.getApplicationContext<android.app.Application>()
    private val fichier get() = File(app.cacheDir, "titre.wav")

    private fun piste() = Piste(
        Uri.fromFile(fichier).toString(), "content://un", "Musique", "titre.wav", "a", "b", "c", "b", "", 2020, 1, 1,
        5_000, 1, 0, 0, "WAV", 900, 8_000, 16, 1
    )

    private fun piste(mime: String, son: ByteArray) = ShadowMediaExtractor.addTrack(
        DataSource.toDataSource(app, Uri.fromFile(fichier), null),
        MediaFormat.createAudioFormat(mime, 8_000, 1), son
    )

    /** Cinq secondes de grosse caisse. */
    private fun son(): ByteArray {
        val b = ByteBuffer.allocate(8_000 * 5 * 2).order(ByteOrder.LITTLE_ENDIAN)
        for (i in 0 until 8_000 * 5) {
            val p = i / 8_000.0 % 0.5
            b.putShort((sin(2 * PI * 80 * p) * exp(-12 * p) * 24_000).toInt().toShort())
        }
        return b.array()
    }

    @Test
    fun `un titre hors d'atteinte se relit quand la carte memoire revient`() {
        val cartes = CartesMorceaux(app)
        fichier.delete()
        assertNull(runBlocking { cartes.obtenir(piste()) })
        fichier.writeBytes(son())
        piste("audio/raw", son())
        val carte: CarteMorceau? = runBlocking { cartes.obtenir(piste()) }
        assertNotNull("la carte mémoire est revenue", carte)
        assertEquals(5_000, carte!!.dureeMs)
    }

    /** L'autre moitié de la règle : on ne redécode pas sans fin un fichier que rien ne sait lire. */
    @Test
    fun `un titre present mais indechiffrable ne se relit pas`() {
        val cartes = CartesMorceaux(app)
        fichier.writeBytes(ByteArray(64))
        assertNull(runBlocking { cartes.obtenir(piste()) })
        piste("audio/raw", son())
        assertNull(runBlocking { cartes.obtenir(piste()) })
    }

    /** Un téléphone sans décodeur pour ce format. */
    @Implements(MediaCodec::class)
    class SansDecodeur {
        companion object {
            @Implementation @JvmStatic
            fun createDecoderByType(type: String): MediaCodec = throw IllegalArgumentException("pas de décodeur $type")
        }
    }

    /** Le décodage par lots est réservé à Android 15, que ce simulateur ne connaît pas : on lui donne le numéro. */
    @Test @Config(shadows = [SansDecodeur::class])
    fun `sans decodeur, aucun fil ne reste derriere`() {
        fichier.writeBytes(ByteArray(64))
        piste("audio/ac3", ByteArray(64))
        val vraie = Build.VERSION.SDK_INT
        ReflectionHelpers.setStaticField(Build.VERSION::class.java, "SDK_INT", 35)
        try {
            assertNull(runBlocking { CartesMorceaux(app).obtenir(piste()) })
        } finally {
            ReflectionHelpers.setStaticField(Build.VERSION::class.java, "SDK_INT", vraie)
        }
        Thread.sleep(200)
        assertEquals(
            emptyList<String>(), Thread.getAllStackTraces().keys.map { it.name }.filter { it == "36Music-decodeur" }
        )
    }
}
