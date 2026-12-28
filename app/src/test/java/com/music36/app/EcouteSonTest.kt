package com.music36.app

import androidx.media3.common.C
import androidx.media3.common.util.UnstableApi
import com.music36.app.lecture.EcouteSon
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.sin
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Le son que lisent les animations : c'est lui qui manquait quand « rien ne se passait ». */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
@UnstableApi
class EcouteSonTest {

    @Before fun regarder() = EcouteSon.commencer()

    @After fun partir() {
        EcouteSon.garder(false)
        EcouteSon.arreter()
    }

    /** Une seconde de sinusoïde à mi-hauteur, deux canaux, dans l'encodage demandé. */
    private fun sinus(encodage: Int, frequence: Int = 48_000, trames: Int = frequence): ByteBuffer {
        val tampon = ByteBuffer.allocate(trames * 2 * 4).order(ByteOrder.nativeOrder())
        for (i in 0 until trames) {
            val v = 0.5 * sin(2 * PI * 440 * i / frequence)
            repeat(2) {
                when (encodage) {
                    C.ENCODING_PCM_8BIT -> tampon.put((128 + v * 127).toInt().toByte())
                    C.ENCODING_PCM_16BIT -> tampon.putShort((v * 32_767).toInt().toShort())
                    C.ENCODING_PCM_FLOAT -> tampon.putFloat(v.toFloat())
                    else -> {
                        val n = (v * Int.MAX_VALUE).toInt()
                        val octets = byteArrayOf((n shr 24).toByte(), (n shr 16).toByte(), (n shr 8).toByte(), n.toByte())
                        when (encodage) {
                            C.ENCODING_PCM_16BIT_BIG_ENDIAN -> tampon.put(octets, 0, 2)
                            C.ENCODING_PCM_24BIT_BIG_ENDIAN -> tampon.put(octets, 0, 3)
                            C.ENCODING_PCM_32BIT_BIG_ENDIAN -> tampon.put(octets)
                            C.ENCODING_PCM_24BIT -> tampon.put(octets[2]).put(octets[1]).put(octets[0])
                            C.ENCODING_PCM_32BIT -> octets.reversed().forEach { tampon.put(it) }
                            else -> error("$encodage")
                        }
                    }
                }
            }
        }
        tampon.flip()
        return tampon
    }

    private val fenetre = FloatArray(2_048)

    @Test
    fun `tous les encodages donnent le meme son`() {
        val tous = listOf(
            C.ENCODING_PCM_8BIT, C.ENCODING_PCM_16BIT, C.ENCODING_PCM_16BIT_BIG_ENDIAN,
            C.ENCODING_PCM_24BIT, C.ENCODING_PCM_24BIT_BIG_ENDIAN,
            C.ENCODING_PCM_32BIT, C.ENCODING_PCM_32BIT_BIG_ENDIAN, C.ENCODING_PCM_FLOAT
        )
        for (encodage in tous) {
            EcouteSon.entendue.vider()
            val source = sinus(encodage)
            val octets = source.remaining()
            EcouteSon.entendue.recevoir(source, encodage, 2, 48_000, 0)
            assertEquals("le tampon part intact vers la sortie", octets, source.remaining())
            EcouteSon.entendue.situer(500_000)
            assertTrue("encodage $encodage", EcouteSon.fenetre(fenetre))
            assertEquals("encodage $encodage", 0.5f, fenetre.max(), 0.02f)
            assertEquals("encodage $encodage", -0.5f, fenetre.min(), 0.02f)
        }
    }

    @Test
    fun `un encodage inconnu ne casse rien`() {
        EcouteSon.entendue.vider()
        EcouteSon.entendue.recevoir(ByteBuffer.allocate(64), C.ENCODING_AC3, 2, 48_000, 0)
        assertFalse(EcouteSon.fenetre(fenetre))
    }

    @Test
    fun `changer de frequence d'un titre a l'autre ne coupe pas l'image`() {
        EcouteSon.entendue.vider()
        EcouteSon.entendue.recevoir(sinus(C.ENCODING_PCM_16BIT, 44_100), C.ENCODING_PCM_16BIT, 2, 44_100, 0)
        // Le titre suivant est décodé avec une seconde d'avance.
        EcouteSon.entendue.recevoir(sinus(C.ENCODING_PCM_16BIT, 96_000), C.ENCODING_PCM_16BIT, 2, 96_000, 1_000_000)
        EcouteSon.entendue.situer(600_000)
        assertTrue("la fin du premier titre s'entend encore", EcouteSon.fenetre(fenetre))
        assertEquals(44_100, EcouteSon.echantillonnage)
        assertEquals(0.5f, fenetre.max(), 0.02f)
        EcouteSon.entendue.situer(1_600_000)
        assertTrue(EcouteSon.fenetre(fenetre))
        assertEquals(96_000, EcouteSon.echantillonnage)
        assertEquals(0.5f, fenetre.max(), 0.02f)
    }

    @Test
    fun `une animation choisie garde le son quand l'ecran s'eteint`() {
        EcouteSon.entendue.vider()
        EcouteSon.garder(true)
        EcouteSon.entendue.recevoir(sinus(C.ENCODING_PCM_16BIT), C.ENCODING_PCM_16BIT, 2, 48_000, 0)
        EcouteSon.arreter()
        assertTrue(EcouteSon.actif)
        EcouteSon.commencer()
        EcouteSon.entendue.situer(500_000)
        assertTrue("au retour, le son est déjà là", EcouteSon.fenetre(fenetre))
        // Sans animation ni écran, plus rien n'est gardé.
        EcouteSon.garder(false)
        EcouteSon.arreter()
        assertFalse(EcouteSon.actif)
        assertFalse(EcouteSon.fenetre(fenetre))
        EcouteSon.commencer()
    }

    @Test
    fun `hors du son connu, rien plutot que n'importe quoi`() {
        EcouteSon.entendue.vider()
        EcouteSon.entendue.recevoir(sinus(C.ENCODING_PCM_16BIT), C.ENCODING_PCM_16BIT, 2, 48_000, 10_000_000)
        for (us in listOf(0L, 9_000_000L, 30_000_000L)) {
            EcouteSon.entendue.situer(us)
            assertFalse("à $us µs", EcouteSon.fenetre(fenetre))
            assertTrue(fenetre.all { it == 0f })
        }
    }

    /**
     * Joue comme un appareil qui garde [avanceS] secondes d'avance, et rend la part des images où
     * l'animation avait du son à montrer une fois la lecture installée.
     */
    private fun partVivante(avanceS: Double, frequence: Int, secondes: Int = 40, departUs: Long = 0): Double {
        val trames = frequence / 10
        val bloc = sinus(C.ENCODING_PCM_16BIT, frequence, trames)
        var ecrits = 0
        var vues = 0
        var vivantes = 0
        for (dixieme in 0 until secondes * 10) {
            while (ecrits < dixieme + avanceS * 10) {
                EcouteSon.entendue.recevoir(bloc, C.ENCODING_PCM_16BIT, 2, frequence, departUs + ecrits * 100_000L)
                ecrits++
            }
            EcouteSon.entendue.situer(departUs + dixieme * 100_000L)
            if (dixieme < 5) continue
            vues++
            if (EcouteSon.fenetre(fenetre) && fenetre.max() > 0.4f) vivantes++
        }
        return vivantes / vues.toDouble()
    }

    /**
     * ⚠️ Vécu sur une tablette : 6 s d'avance (264 600 échantillons) pour une réserve qui en gardait
     * 262 144. Chaque son était effacé juste avant d'être entendu, et rien ne bougeait jamais.
     */
    @Test
    fun `l'image suit le son quelle que soit l'avance de l'appareil`() {
        for (frequence in listOf(8_000, 44_100, 48_000, 96_000, 192_000)) {
            for (avance in listOf(0.3, 2.0, 5.5, 6.0, 6.5, 12.0)) {
                EcouteSon.entendue.vider()
                assertEquals("$avance s à $frequence Hz", 1.0, partVivante(avance, frequence, 20), 0.0)
            }
        }
    }

    @Test
    fun `apres une recherche, la position d'avant ne compte plus`() {
        EcouteSon.entendue.vider()
        partVivante(6.0, 44_100, 10)
        val avant = EcouteSon.entendue.tenueEnMemoire
        // Une heure plus loin, puis retour au début : la réserve ne doit pas enfler pour autant.
        EcouteSon.entendue.vider()
        assertEquals(1.0, partVivante(6.0, 44_100, 10, departUs = 3_600_000_000), 0.0)
        assertEquals(avant, EcouteSon.entendue.tenueEnMemoire)
        EcouteSon.entendue.vider()
        assertEquals(1.0, partVivante(6.0, 44_100, 10), 0.0)
        assertEquals(avant, EcouteSon.entendue.tenueEnMemoire)
    }

    @Test
    fun `la reserve ne grandit que si l'appareil l'exige`() {
        EcouteSon.entendue.vider()
        partVivante(2.0, 44_100, 60)
        assertTrue("${EcouteSon.entendue.tenueEnMemoire}", EcouteSon.entendue.tenueEnMemoire <= 44_100 * 6)
        // Une position qui ne vient jamais : la réserve s'arrête à son plafond.
        EcouteSon.entendue.vider()
        val bloc = sinus(C.ENCODING_PCM_16BIT, 44_100)
        repeat(120) { EcouteSon.entendue.recevoir(bloc, C.ENCODING_PCM_16BIT, 2, 44_100, it * 1_000_000L) }
        assertTrue("${EcouteSon.entendue.tenueEnMemoire}", EcouteSon.entendue.tenueEnMemoire <= 44_100 * 32)
    }
}
