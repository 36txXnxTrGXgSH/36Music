package com.music36.app

import com.music36.app.analyse.Attaque
import com.music36.app.analyse.CarteMorceau
import com.music36.app.jeux.CRANS_PAR_SECONDE
import com.music36.app.jeux.Cible
import com.music36.app.jeux.Feuille
import com.music36.app.jeux.Jugement
import com.music36.app.jeux.MS_PAR_PISTE
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.NotePistes
import com.music36.app.jeux.PLACES
import com.music36.app.jeux.PartieCibles
import com.music36.app.jeux.PartiePistes
import com.music36.app.jeux.nombreDePistes
import com.music36.app.jeux.parcoursCibles
import com.music36.app.jeux.partitionPistes
import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import com.music36.app.data.Piste
import com.music36.app.jeux.Jeu
import com.music36.app.ui.retro.PhaseJeu
import com.music36.app.ui.retro.SessionJeu
import com.music36.app.ui.retro.placeDuPouce
import com.music36.app.ui.retro.voieDuPouce
import org.junit.Test

class JeuxTest {

    /** Un morceau à 120, avec une attaque par quart de temps et une note longue par mesure. */
    private fun carte(enRythme: Boolean = true, secondes: Int = 120): CarteMorceau {
        val temps = IntArray(secondes * 2) { it * 500 }
        val alea = java.util.Random(3)
        val attaques = List(secondes * 8) { i ->
            Attaque(
                i * 125, i % 3, if (i % 4 == 0) 200 else 90 + alea.nextInt(60),
                alea.nextInt(256), if (i % 16 == 0) 900 else 60
            )
        }
        return CarteMorceau(
            secondes * 1_000, -12f, 1f, 120f, if (enRythme) 0.8f else 0f, temps, 0, attaques,
            50, ByteArray(secondes * 20 * 3) { 120 }, 42L
        )
    }

    @Test
    fun `la partition est jouable, a tous les niveaux et des deux facons`() {
        for (rythme in listOf(true, false)) for (niveau in NiveauJeu.entries) {
            for (molette in listOf(true, false)) {
                val c = carte(rythme)
                val notes = partitionPistes(c, niveau, molette)
                val nom = "$niveau molette=$molette rythme=$rythme"
                assertTrue("$nom : ${notes.size}", notes.size > 60)
                assertEquals(nom, notes, partitionPistes(c, niveau, molette))
                assertTrue(nom, notes.all { it.piste in 0 until nombreDePistes(niveau) })
                assertTrue(nom, notes.map { it.piste }.distinct().size >= 3)
                notes.zipWithNext { a, b ->
                    val libre = b.ms - a.ms - a.duree
                    assertTrue(nom, libre > 0)
                    if (molette) assertTrue(nom, abs(a.piste - b.piste) * MS_PAR_PISTE <= libre)
                }
            }
        }
    }

    @Test
    fun `un niveau plus haut donne plus de notes`() {
        val tailles = NiveauJeu.entries.map { partitionPistes(carte(), it, true).size }
        assertEquals(tailles.sorted(), tailles)
        assertNotEquals(tailles.first(), tailles.last())
    }

    @Test
    fun `une main parfaite fait un sans faute a la molette`() {
        for (niveau in NiveauJeu.entries) {
            val notes = partitionPistes(carte(), niveau, true)
            val p = PartiePistes(notes, nombreDePistes(niveau), true)
            var ms = 0L
            while (!p.terminee) {
                val vise = notes.indices.first { !p.jugee(it) || p.tenue(it) }
                p.avancer(ms, notes[vise].piste, emptySet())
                ms += 16
                check(ms < 200_000)
            }
            assertEquals(notes.size, p.feuille.comptes[0])
            assertEquals(5, p.feuille.etoiles)
            assertEquals(1f, p.feuille.precision, 0f)
        }
    }

    @Test
    fun `aux doigts, l'instant est juge`() {
        val p = PartiePistes(List(5) { NotePistes(1_000 + it * 1_000, it % 3) }, 3, false)
        assertNull(p.toucher(0, 500))
        assertNull("mauvaise piste", p.toucher(2, 1_000))
        assertEquals(Jugement.PARFAIT, p.toucher(0, 1_030)!!.jugement)
        assertNull("deja jouee", p.toucher(0, 1_040))
        assertEquals(Jugement.BIEN, p.toucher(1, 1_920)!!.jugement)
        assertEquals(Jugement.JUSTE, p.toucher(2, 3_120)!!.jugement)
        assertTrue(p.avancer(4_100, 0, emptySet()).isEmpty())
        assertEquals(Jugement.RATE, p.avancer(4_200, 0, emptySet()).single().jugement)
        assertEquals(0, p.feuille.serie)
        assertEquals(3, p.feuille.meilleure)
    }

    @Test
    fun `a la molette, arriver juste apres compte encore`() {
        val p = PartiePistes(List(3) { NotePistes(1_000 + it * 1_000, 1) }, 3, true)
        assertTrue(p.avancer(1_050, 0, emptySet()).isEmpty())
        assertEquals(Jugement.BIEN, p.avancer(1_080, 1, emptySet()).single().jugement)
        assertEquals(Jugement.PARFAIT, p.avancer(2_005, 1, emptySet()).single().jugement)
        assertEquals(Jugement.RATE, p.avancer(3_200, 0, emptySet()).single().jugement)
        assertTrue(p.terminee)
    }

    @Test
    fun `une note tenue rapporte tant qu'on y reste`() {
        fun jouer(lacher: Long): Long {
            val p = PartiePistes(listOf(NotePistes(1_000, 1, 1_000)), 3, true)
            for (ms in 1_000L..2_100L step 10) p.avancer(ms, if (ms < lacher) 1 else 0, emptySet())
            assertTrue(p.terminee)
            return p.feuille.score
        }
        assertEquals(300L + 100, jouer(9_999))
        assertEquals(300L + 40, jouer(1_450))
    }

    @Test
    fun `les cibles restent sur le terrain et a portee de molette`() {
        for (niveau in NiveauJeu.entries) for (molette in listOf(true, false)) {
            val cibles = parcoursCibles(carte(), niveau, molette)
            assertTrue("$niveau : ${cibles.size}", cibles.size > 60)
            assertEquals(cibles, parcoursCibles(carte(), niveau, molette))
            assertTrue(cibles.all { it.x in 0f..1f && it.y in 0f..1f && it.numero in 1..8 })
            if (molette) cibles.zipWithNext { a, b ->
                val crans = PartieCibles.ecartDeCrans(a.cran, b.cran)
                val permis = (b.ms - a.ms) / 1_000f * CRANS_PAR_SECONDE[niveau.ordinal]
                assertTrue("$crans pour $permis", crans in 1..maxOf(1, permis.toInt()))
            }
        }
    }

    @Test
    fun `viser juste vaut parfait, a cote d'un cran vaut bien`() {
        val cibles = List(4) { Cible(1_000 * (it + 1), 0f, 0f, 0, 1) }
        val p = PartieCibles(cibles, NiveauJeu.NORMAL, true)
        assertTrue(p.avancer(950, 0).isEmpty())
        assertEquals(Jugement.PARFAIT, p.avancer(1_001, 0).single().jugement)
        assertTrue("encore le temps d'y arriver", p.avancer(2_001, 23).isEmpty())
        assertEquals(Jugement.BIEN, p.avancer(2_100, 23).single().jugement)
        p.avancer(3_000, 2)
        assertEquals(Jugement.JUSTE, p.avancer(3_100, 2).single().jugement)
        p.avancer(4_000, 12)
        assertEquals(Jugement.RATE, p.avancer(4_100, 12).single().jugement)
        assertTrue(p.terminee)
    }

    @Test
    fun `aux doigts, il faut toucher la bonne cible au bon moment`() {
        val cibles = List(3) { Cible(1_000 * (it + 1), it / 2f, 0f, 0, it + 1) }
        val p = PartieCibles(cibles, NiveauJeu.NORMAL, false)
        assertNull(p.toucher(500) { true })
        assertNull(p.toucher(1_000) { it.numero == 2 })
        assertEquals(Jugement.PARFAIT, p.toucher(1_020) { it.numero == 1 }!!.jugement)
        assertEquals(Jugement.BIEN, p.toucher(1_900) { true }!!.jugement)
        assertEquals(Jugement.RATE, p.avancer(3_300, 0).single().jugement)
    }

    @Test
    fun `la vie s'epuise, le multiplicateur plafonne`() {
        val f = Feuille()
        repeat(60) { f.compter(Jugement.PARFAIT) }
        assertEquals(4, f.multiplicateur)
        repeat(14) { f.compter(Jugement.RATE) }
        assertTrue(f.vie > 0f)
        f.compter(Jugement.RATE)
        assertEquals(0f, f.vie, 1e-4f)
        assertEquals(60, f.meilleure)
        assertEquals(0, Feuille().etoiles)
    }

    @Test
    fun `un morceau sans attaque ne fait pas planter le jeu`() {
        val vide = CarteMorceau(60_000, -20f, 1f, 0f, 0f, IntArray(0), 0, emptyList(), 50, ByteArray(0), 1L)
        assertTrue(partitionPistes(vide, NiveauJeu.NORMAL, true).isEmpty())
        assertTrue(parcoursCibles(vide, NiveauJeu.NORMAL, true).isEmpty())
        assertTrue(PartiePistes(emptyList(), 3, true).terminee)
        assertEquals(0f, vide.force(3_000), 0f)
        assertFalse(vide.enRythme)
    }

    @Test
    fun `la voie est celle qui est au-dessus du pouce, sans clignoter a la frontiere`() {
        assertEquals(0, voieDuPouce(-1f, 3, 1))
        assertEquals(1, voieDuPouce(0f, 3, 0))
        assertEquals(2, voieDuPouce(1f, 3, 1))
        // Juste de part et d'autre de la frontière entre la voie 1 et la voie 2.
        val bord = 0.78f / 3f
        assertEquals(1, voieDuPouce(bord + 0.02f, 3, 1))
        assertEquals(2, voieDuPouce(bord - 0.02f, 3, 2))
        for (voies in 2..5) for (x in -20..20) {
            assertTrue(voieDuPouce(x / 20f, voies, 0) in 0 until voies)
        }
    }

    @Test
    fun `le viseur des cibles est au meme angle que le pouce`() {
        val pi = Math.PI.toFloat()
        assertEquals("en haut", 0, placeDuPouce(-pi / 2))
        assertEquals("à droite", PLACES / 4, placeDuPouce(0f))
        assertEquals("en bas", PLACES / 2, placeDuPouce(pi / 2))
        assertEquals("à gauche", PLACES * 3 / 4, placeDuPouce(pi))
        assertEquals(PLACES * 3 / 4, placeDuPouce(-pi))
    }

    // ------------------------------------------------------------------- la partie et la musique

    private val piste = Piste(
        "content://un/1", "content://un", "Musique", "a.flac", "a", "b", "c", "b", "", 2020, 1, 1, 120_000,
        1, 0, 0, "FLAC", 900, 44_100, 16, 2
    )

    private fun session(jeu: Jeu, carte: CarteMorceau = carte()) =
        SessionJeu(jeu, NiveauJeu.FACILE, true, piste).apply { preparer(carte) }

    /** La musique avance d'un trait, une image toutes les seize millisecondes. */
    private fun SessionJeu.jouer(depuis: Long, jusqua: Long) {
        for (ms in depuis..jusqua step 16) avancer(0.016f, ms, true, 1f)
    }

    /** Des notes jusqu'au bout, sans silence : le fichier s'arrête avant le délai laissé après la dernière. */
    @Test
    fun `la partie se termine avec la musique, meme sans silence a la fin`() {
        for (jeu in Jeu.entries) {
            val s = session(jeu, carte(enRythme = false))
            s.jouer(0, 110_000)
            assertEquals("$jeu, encore dix secondes", PhaseJeu.JEU, s.phase)
            s.jouer(110_000, 120_000)
            assertEquals("$jeu", PhaseJeu.FIN, s.phase)
            assertFalse("$jeu", s.perdu)
            assertFalse("$jeu : une fin comme une autre", s.interrompue)
        }
    }

    /** Avec un casque en retard d'une demi-seconde, le jeu ne voit jamais la dernière demi-seconde. */
    @Test
    fun `le retard du son ne repousse pas la fin de la partie`() {
        for (jeu in Jeu.entries) {
            val s = SessionJeu(jeu, NiveauJeu.FACILE, true, piste).apply { preparer(carte(enRythme = false), 500) }
            s.jouer(0, 119_500)
            assertEquals("$jeu", PhaseJeu.FIN, s.phase)
        }
    }

    /** Le titre suivant arrive pendant le silence de la fin : il ne reste rien à jouer, la partie compte. */
    @Test
    fun `un titre qui change apres la derniere note laisse la partie compter`() {
        for (jeu in Jeu.entries) for (fini in listOf(false, true)) {
            val s = session(jeu)
            var ms = 0L
            while (if (fini) !s.toutJoue() else ms < 4_000) { s.avancer(0.016f, ms, true, 1f); ms += 16 }
            assertEquals("$jeu", PhaseJeu.JEU, s.phase)
            s.interrompre()
            assertEquals("$jeu", PhaseJeu.FIN, s.phase)
            assertEquals("$jeu, tout joué : $fini", !fini, s.interrompue)
        }
    }

    private fun SessionJeu.toutJoue() =
        pistes?.terminee ?: cibles?.terminee ?: glisse!!.terminee

    @Test
    fun `une note pas atteinte compte dans la precision`() {
        val p = PartiePistes(List(100) { NotePistes(1_000 + it * 1_000, 1) }, 3, true)
        for (i in 0 until 10) p.avancer(1_000L + i * 1_000, 1, emptySet())
        assertEquals(10, p.feuille.comptes[0])
        assertEquals(0.1f, p.feuille.precision, 1e-4f)
        assertEquals(0, p.feuille.etoiles)
        val c = PartieCibles(List(100) { Cible(1_000 * (it + 1), 0f, 0f, 0, 1) }, NiveauJeu.NORMAL, true)
        for (i in 1..10) c.avancer(i * 1_000L, 0)
        assertEquals(0.1f, c.feuille.precision, 1e-4f)
    }

    /** La musique a continué sans l'écran : les notes passées entre-temps n'ont pas été ratées. */
    @Test
    fun `la musique partie plus loin arrete la partie sans la perdre`() {
        for (jeu in Jeu.entries) {
            val s = SessionJeu(jeu, NiveauJeu.NORMAL, true, piste).apply { preparer(carte()) }
            s.jouer(0, 4_000)
            val jugees = s.feuille!!.total
            s.avancer(0.1f, 60_000, true, 1f)
            assertEquals("$jeu", PhaseJeu.FIN, s.phase)
            assertFalse("$jeu", s.perdu)
            assertTrue("$jeu", s.interrompue)
            assertEquals("$jeu : rien n'est jugé d'un coup", jugees, s.feuille!!.total)
        }
    }

    @Test
    fun `une image lente ou un depart en retard n'arretent pas la partie`() {
        for (jeu in Jeu.entries) {
            val s = session(jeu)
            // Au départ, le lecteur dit encore où il était avant de revenir au début.
            repeat(5) { s.avancer(0.016f, 90_000, true, 1f) }
            assertEquals("$jeu : rien n'est jugé", 0, s.feuille!!.total)
            s.jouer(0, 5_000)
            // Deux secondes sans image : le téléphone a peiné, la musique non.
            s.avancer(0.1f, 7_000, true, 1f)
            s.jouer(7_016, 20_000)
            assertEquals("$jeu", PhaseJeu.JEU, s.phase)
        }
    }
}
