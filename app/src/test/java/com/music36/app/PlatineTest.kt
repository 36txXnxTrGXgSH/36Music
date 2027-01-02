package com.music36.app

import com.music36.app.lecture.platine.Bande
import com.music36.app.lecture.platine.CoupeScratch
import com.music36.app.lecture.platine.Disque
import com.music36.app.lecture.platine.SECONDES_PAR_TOUR
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.sin
import kotlin.math.sqrt
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

/** Le disque pris à la main : ce qu'on entend doit suivre le geste, et rien d'autre. */
class PlatineTest {
    private val sortie = 48_000
    private val lot = 192

    /** Vingt secondes d'une note tenue, à 44,1 kHz comme un disque du commerce. */
    private fun note(hertz: Double, secondes: Int = 20): Bande {
        val b = Bande(44_100, 0)
        for (i in 0 until 44_100 * secondes) {
            val v = (0.5 * sin(2 * PI * hertz * i / 44_100)).toFloat()
            b.ajouter(v, -v)
        }
        return b
    }

    private class Ecoute(val disque: Disque, val bande: Bande, val sortie: Int, val lot: Int) {
        var heure = 1_000_000_000L
        val entendu = ArrayList<Float>()
        private var geste = heure

        /** Laisse tourner [secondes] ; [doigt] rend la vitesse de la main, un geste toutes les 8 ms. */
        fun passer(secondes: Double, doigt: ((Double) -> Double)? = null) {
            val tampon = FloatArray(lot * 2)
            val depart = heure
            if (doigt == null) geste = heure
            while (heure < depart + (secondes * 1e9).toLong()) {
                while (doigt != null && geste + 8_000_000 <= heure) {
                    geste += 8_000_000
                    disque.tourner(doigt((geste - depart) / 1e9) * 0.008, geste)
                }
                disque.rendre(tampon, lot, bande, 1f, heure)
                for (i in 0 until lot) entendu += tampon[i * 2]
                heure += lot * 1_000_000_000L / sortie
            }
        }

        /** La hauteur entendue sur la dernière demi-seconde, en hertz. */
        fun hauteur(): Double {
            val fin = entendu.takeLast(sortie / 2)
            return fin.zipWithNext().count { (a, b) -> a <= 0 && b > 0 } * 2.0
        }

        fun force(secondes: Double = 0.2): Double {
            val fin = entendu.takeLast((sortie * secondes).toInt())
            return sqrt(fin.sumOf { (it * it).toDouble() } / fin.size)
        }
    }

    private fun ecoute(position: Double = 5.0, allure: Float = 1f, bande: Bande = note(1_000.0)): Ecoute {
        val d = Disque(sortie)
        d.moteur = allure
        d.duree = 20.0
        d.poser(position, allure)
        return Ecoute(d, bande, sortie, lot)
    }

    @Test
    fun `sans la main, le disque rend la musique a sa hauteur et a sa vitesse`() {
        val e = ecoute()
        e.passer(1.0)
        assertEquals(6.0, e.disque.position, 0.01)
        assertEquals(1_000.0, e.hauteur(), 6.0)
        assertEquals(0.5 / sqrt(2.0), e.force(), 0.01)
    }

    @Test
    fun `la hauteur du son suit la vitesse de la main, dans les deux sens`() {
        for (vitesse in listOf(2.0, 0.5, -1.0, -1.5)) {
            val e = ecoute(9.0)
            e.disque.saisir(e.heure)
            e.passer(1.2) { vitesse }
            assertEquals("à $vitesse", abs(vitesse) * 1_000, e.hauteur(), 35.0)
            assertEquals("la pointe est sous le doigt", 9.0 + vitesse * 1.2, e.disque.position, 0.06)
        }
    }

    @Test
    fun `les a-coups du doigt ne s'entendent pas`() {
        val e = ecoute()
        e.disque.saisir(e.heure)
        e.passer(0.4) { 1.0 }
        var pire = 0f
        repeat(150) {
            e.passer(0.004) { 1.0 }
            pire = maxOf(pire, abs(e.disque.vitesse - 1f))
        }
        assertTrue("écart de vitesse $pire", pire < 0.6f)
    }

    @Test
    fun `une main posee arrete le son, et il ne reste aucun claquement`() {
        val e = ecoute()
        e.passer(0.3)
        e.disque.saisir(e.heure)
        e.passer(0.3)
        assertEquals(0.0, e.force(0.1), 1e-4)
        val saut = e.entendu.zipWithNext().maxOf { (a, b) -> abs(a - b) }
        assertTrue("plus grand saut $saut", saut < 0.12f)
    }

    @Test
    fun `un disque lent est grave et faible`() {
        val normal = ecoute().apply { disque.saisir(heure); passer(1.0) { 1.0 } }.force()
        val lent = ecoute().apply { disque.saisir(heure); passer(1.0) { 0.25 } }.force()
        assertTrue("$lent contre $normal", lent < normal * 0.5 && lent > normal * 0.2)
    }

    @Test
    fun `lache, il reprend son allure en moins d'un quart de seconde`() {
        val e = ecoute()
        e.disque.saisir(e.heure)
        e.passer(0.3)
        assertFalse(e.disque.rejoint)
        e.disque.lacher()
        e.passer(0.25)
        assertTrue(e.disque.rejoint)
        assertEquals(1f, e.disque.vitesse, 0f)
    }

    @Test
    fun `lance en arriere, il continue sur sa lancee avant de repartir`() {
        val e = ecoute(12.0)
        e.disque.saisir(e.heure)
        e.passer(0.3) { -6.0 }
        val lache = e.disque.position
        e.disque.lacher()
        e.passer(0.4)
        assertTrue("il recule encore", e.disque.position < lache - 0.8 && e.disque.vitesse < 0)
        e.passer(1.2)
        assertTrue("puis repart", e.disque.rejoint)
    }

    @Test
    fun `moteur coupe, il s'arrete de lui-meme`() {
        val e = ecoute()
        e.passer(0.2)
        e.disque.moteur = 0f
        e.passer(0.2)
        assertTrue("il ralentit", e.disque.vitesse in 0.1f..0.95f)
        e.passer(0.5)
        assertEquals(0f, e.disque.vitesse, 0f)
        assertTrue(e.disque.rejoint)
        assertEquals(0.0, e.force(0.1), 1e-4)
    }

    @Test
    fun `le curseur ferme coupe le son sans arreter le disque`() {
        val e = ecoute()
        e.disque.saisir(e.heure)
        e.passer(0.3) { 1.0 }
        e.disque.coupe = true
        val avant = e.disque.position
        e.passer(0.3) { 1.0 }
        assertEquals(0.0, e.force(0.2), 1e-4)
        assertTrue(e.disque.position > avant + 0.2)
        e.disque.coupe = false
        e.passer(0.3) { 1.0 }
        assertTrue(e.force() > 0.3)
    }

    /** Un va-et-vient de la main, deux fois par seconde ; rend la part du temps où l'on n'entend rien. */
    private fun silences(coupe: CoupeScratch): Double {
        val d = Disque(sortie).apply { poser(5.0, 1f); coupeAuto = coupe; pulsation = 8f }
        val e = Ecoute(d, note(440.0), sortie, lot)
        d.saisir(e.heure)
        e.passer(2.0) { 2.5 * sin(2 * PI * 2 * it) }
        val pas = sortie / 200
        val blocs = e.entendu.drop(sortie / 2).chunked(pas).map { b -> b.maxOf { abs(it) } }
        d.lacher()
        e.passer(1.0)
        assertTrue("$coupe : lâché, le son revient", e.force() > 0.3)
        return blocs.count { it < 0.02f } / blocs.size.toDouble()
    }

    @Test
    fun `chaque coupe a son jeu de curseur, et aucune ne reste fermee`() {
        val libre = silences(CoupeScratch.LIBRE)
        val chirp = silences(CoupeScratch.CHIRP)
        val transform = silences(CoupeScratch.TRANSFORM)
        val flare = silences(CoupeScratch.FLARE)
        assertTrue("libre $libre", libre < 0.06)
        assertTrue("chirp $chirp", chirp in libre + 0.08..0.40)
        assertTrue("transform $transform", transform in 0.35..0.60)
        // Deux gestes par va-et-vient, un clic de trente millisecondes dans chacun.
        assertTrue("flare $flare", flare in libre + 0.03..0.25)
    }

    @Test
    fun `on ne sort pas du titre, ni par le debut ni par la fin`() {
        val e = ecoute(0.4)
        e.disque.saisir(e.heure)
        e.passer(0.5) { -4.0 }
        assertEquals(0.0, e.disque.position, 0.02)
        e.disque.lacher()
        e.passer(0.6)
        assertTrue(e.disque.rejoint)
        val fin = ecoute(19.5)
        fin.passer(1.0)
        assertEquals(20.0, fin.disque.position, 0.0)
        assertTrue("la suite revient au lecteur", fin.disque.rejoint)
    }

    @Test
    fun `aller vite ne fait pas naitre de sons qui ne sont pas dans le disque`() {
        // 9 kHz lu quatre fois plus vite sort de l'audible : mal rendu, il reviendrait en sifflement grave.
        val e = ecoute(3.0, bande = note(9_000.0))
        e.disque.saisir(e.heure)
        e.passer(1.0) { 4.0 }
        assertTrue("reste ${e.force()}", e.force() < 0.09)
    }

    @Test
    fun `se caler sur le lecteur deplace la musique sans que la hauteur s'entende bouger`() {
        for (decalage in listOf(0.08, -0.08)) {
            val e = ecoute()
            e.disque.caler(decalage)
            var pire = 0.0
            repeat(8) {
                e.passer(0.5)
                pire = maxOf(pire, abs(e.hauteur() / 1_000 - 1))
            }
            assertEquals(0.0, e.disque.decalage, 0.0)
            assertEquals(9.0 + decalage, e.disque.position, 0.004)
            assertTrue("hauteur : $pire", pire < 0.04)
        }
    }

    @Test
    fun `une vitesse de lecture reglee ne change pas le ton`() {
        // Le lecteur joue à 1,05× ou 0,8× sans monter ni descendre : la platine, au lâcher, doit faire pareil.
        for (vitesse in listOf(1.05f, 0.8f, 1.5f)) {
            val d = Disque(sortie)
            d.moteur = vitesse
            d.hauteur = 1f
            d.duree = 20.0
            d.poser(5.0, 1f)
            // Deux notes mêlées : un saut mal placé claquerait.
            val b = Bande(44_100, 0)
            for (i in 0 until 44_100 * 20) {
                val v = (0.3 * sin(2 * PI * 220 * i / 44_100) + 0.2 * sin(2 * PI * 331 * i / 44_100)).toFloat()
                b.ajouter(v, v)
            }
            val e = Ecoute(d, b, sortie, lot)
            e.passer(4.0)
            assertEquals("à $vitesse", 5.0 + 4 * vitesse, d.juste, 0.006)
            assertTrue("loin de ${d.juste} : ${d.position}", abs(d.juste - d.position) < 0.04)
            val saut = e.entendu.drop(200).zipWithNext().maxOf { (x, y) -> abs(x - y) }
            assertTrue("claquement $saut à $vitesse", saut < 0.05f)
        }
        val e = ecoute(allure = 1f)
        e.disque.moteur = 1.05f
        e.passer(3.0)
        assertEquals("le ton", 1_000.0, e.hauteur(), 8.0)
    }

    @Test
    fun `la platine s'efface en cinquante millisecondes quand le lecteur revient`() {
        val e = ecoute()
        e.passer(0.2)
        assertFalse(e.disque.muet)
        e.disque.sEfface = true
        e.passer(0.06)
        assertEquals(0.0, e.force(0.004), 1e-3)
        e.passer(0.01)
        assertTrue(e.disque.muet)
    }

    @Test
    fun `la bande garde les vingt dernieres secondes et rend du silence ailleurs`() {
        val b = Bande(44_100, 1_000, capacite = 1 shl 15)
        for (i in 0 until 100_000) b.ajouter((i % 100) / 100f, 0f)
        assertEquals(101_000L, b.fin)
        assertTrue(b.premiere > 101_000L - (1 shl 15))
        assertEquals(0f, b.lire(b.premiere - 1, 0), 0f)
        assertEquals(0f, b.lire(b.fin, 0), 0f)
        assertEquals(((b.fin - 1 - 1_000) % 100) / 100f, b.lire(b.fin - 1, 0), 1e-3f)
    }

    @Test
    fun `un tour de disque vaut une seconde huit de musique`() {
        assertEquals(60.0 / (100.0 / 3.0), SECONDES_PAR_TOUR, 1e-9)
    }
}
