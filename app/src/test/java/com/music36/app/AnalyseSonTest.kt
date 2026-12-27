package com.music36.app

import com.music36.app.analyse.AnalyseurSon
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Fft
import com.music36.app.analyse.volumeEgalise
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.sin
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class AnalyseSonTest {

    private fun ecouter(x: FloatArray, frequence: Int = 44_100, canaux: Int = 1): CarteMorceau? {
        val a = AnalyseurSon(frequence, canaux)
        val bloc = 4_096 * canaux
        for (d in x.indices step bloc) {
            val n = minOf(bloc, x.size - d)
            a.ajouter(x.copyOfRange(d, d + n), n / canaux)
        }
        return a.terminer()
    }

    @Test
    fun `une sinusoide pleine echelle vaut un, a sa frequence`() {
        val fft = Fft(1_024)
        fft.calculer(FloatArray(1_024) { sin(2 * PI * 1_000 * it / 22_050).toFloat() })
        assertEquals(1f, fft.energie(22_050f, 900f, 1_100f), 0.03f)
        assertTrue(fft.energie(22_050f, 3_000f, 9_000f) < 1e-3f)
    }

    /** Référence de la norme : 997 Hz à −23 dBFS sur deux canaux donne −23 LUFS. */
    @Test
    fun `le niveau suit la norme, a toutes les frequences`() {
        for (f in listOf(44_100, 48_000, 96_000)) {
            val amplitude = Math.pow(10.0, -23 / 20.0)
            val x = FloatArray(f * 2 * 10) { (amplitude * sin(2 * PI * 997 * (it / 2) / f)).toFloat() }
            val carte = ecouter(x, f, 2)!!
            assertEquals("à $f Hz", -23f, carte.lufs, 0.15f)
            assertEquals(amplitude.toFloat(), carte.crete, 1e-3f)
        }
    }

    @Test
    fun `les titres forts baissent, les faibles restent intacts`() {
        assertEquals(1f, volumeEgalise(-25f), 0f)
        assertEquals(1f, volumeEgalise(-18f), 0f)
        assertEquals(0.5f, volumeEgalise(-12f), 0.01f)
        assertEquals(1f, volumeEgalise(CarteMorceau.SILENCE), 0f)
    }

    private fun batterie(bpm: Float, secondes: Int = 30, f: Int = 44_100): FloatArray {
        val temps = 60f / bpm
        val alea = java.util.Random(7)
        return FloatArray(f * secondes) {
            val t = it / f.toFloat()
            val p = t % temps
            val premier = (t / temps).toInt() % 4 == 0
            val caisse = sin(2 * PI * 55 * p) * exp(-20f * p) * if (premier) 0.8 else 0.35
            val charley = (alea.nextFloat() * 2 - 1) * exp(-80f * p) * 0.25
            (caisse + charley + 0.05 * sin(2 * PI * 262 * t)).toFloat()
        }
    }

    @Test
    fun `le tempo, les temps et les attaques tombent juste`() {
        for (bpm in listOf(90f, 120f, 150f)) {
            val carte = ecouter(batterie(bpm))!!
            assertEquals(bpm, carte.bpm, 1f)
            assertTrue(carte.enRythme)
            val temps = 60_000f / bpm
            fun ecart(ms: Int) = (ms % temps).let { minOf(it, temps - it) }
            val pire = carte.temps.drop(1).dropLast(1).maxOf(::ecart)
            assertTrue("$bpm : temps à $pire ms près", pire < 30f)
            val graves = carte.attaques.filter { it.bande == 0 && it.ms > 200 }
            assertTrue("$bpm : ${graves.size}", graves.size >= 25_000 / temps)
            val justes = graves.count { ecart(it.ms) < 30f }
            assertTrue("$bpm : $justes sur ${graves.size}", justes * 10 >= graves.size * 9)
            val premier = carte.temps[carte.premierTemps] / temps
            assertEquals("$bpm : premier temps", 0, Math.round(premier) % 4)
        }
    }

    @Test
    fun `la barre montre la forme du morceau`() {
        val f = 44_100
        val x = FloatArray(f * 20) {
            val force = if (it < f * 10) 0.05f else 0.8f
            force * sin(2 * PI * 440 * it / f).toFloat()
        }
        val batons = ecouter(x)!!.batons(40)
        assertEquals(40, batons.size)
        assertTrue(batons.take(18).max() < 0.25f)
        assertTrue(batons.takeLast(18).min() > 0.8f)
        // Moins de points que de bâtons : pas de trou, pas d'erreur.
        assertEquals(5_000, ecouter(x)!!.batons(5_000).size)
        assertEquals(0, ecouter(x)!!.batons(0).size)
    }

    @Test
    fun `une carte se relit a l'identique, une carte abimee est ignoree`() {
        val carte = ecouter(batterie(120f, 10))!!
        val octets = ByteArrayOutputStream().also(carte::ecrire).toByteArray()
        val relue = CarteMorceau.lire(ByteArrayInputStream(octets))!!
        assertEquals(carte.attaques, relue.attaques)
        assertArrayEquals(carte.temps, relue.temps)
        assertArrayEquals(carte.onde, relue.onde)
        assertEquals(carte.graine, relue.graine)
        assertEquals(carte.lufs, relue.lufs, 0f)
        assertNull(CarteMorceau.lire(ByteArrayInputStream(octets.copyOf(octets.size / 2))))
        assertNull(CarteMorceau.lire(ByteArrayInputStream(byteArrayOf(9, 9, 9, 9, 9))))
    }

    @Test
    fun `le silence et les fragments n'ont pas de carte`() {
        assertNull(ecouter(FloatArray(44_100 * 5)))
        assertNull(ecouter(FloatArray(3_000) { 0.5f }))
        assertTrue(abs(ecouter(batterie(120f, 5).also { it[10] = Float.NaN })!!.dureeMs - 5_000) < 5)
    }
}
