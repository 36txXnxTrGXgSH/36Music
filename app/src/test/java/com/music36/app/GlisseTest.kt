package com.music36.app

import com.music36.app.analyse.Attaque
import com.music36.app.analyse.CarteMorceau
import com.music36.app.jeux.Bloc
import com.music36.app.jeux.FaitGlisse
import com.music36.app.data.Piste
import com.music36.app.jeux.FaitGlisse.Genre
import com.music36.app.jeux.Jeu
import com.music36.app.jeux.PLACES
import com.music36.app.ui.retro.Pouce
import com.music36.app.ui.retro.SessionJeu
import com.music36.app.jeux.MS_PAR_VOIE
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.PartieGlisse
import com.music36.app.jeux.RANGS
import com.music36.app.jeux.VOIES
import com.music36.app.jeux.routeGlisse
import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class GlisseTest {

    private fun carte(enRythme: Boolean = true, secondes: Int = 120): CarteMorceau {
        val alea = java.util.Random(3)
        return CarteMorceau(
            secondes * 1_000, -12f, 1f, 120f, if (enRythme) 0.8f else 0f,
            IntArray(secondes * 2) { it * 500 }, 0,
            List(secondes * 8) { i ->
                Attaque(i * 125, i % 3, if (i % 4 == 0) 200 else 90 + alea.nextInt(60), alea.nextInt(256), 60)
            },
            50, ByteArray(secondes * 20 * 3) { 120 }, 42L
        )
    }

    @Test
    fun `la route est la meme a chaque fois et laisse toujours un passage`() {
        for (rythme in listOf(true, false)) for (esquive in listOf(true, false)) {
            var avant = 0
            for (niveau in NiveauJeu.entries) {
                val nom = "$niveau esquive=$esquive rythme=$rythme"
                val blocs = routeGlisse(carte(rythme), niveau, esquive, true)
                assertEquals(nom, blocs, routeGlisse(carte(rythme), niveau, esquive, true))
                assertTrue("$nom : ${blocs.size}", blocs.size > maxOf(60, avant))
                avant = blocs.size
                val rangees = blocs.groupBy { it.ms }.toSortedMap()
                assertTrue(nom, rangees.values.all { r -> r.size < VOIES && r.distinctBy { it.voie }.size == r.size })
                if (!esquive) continue
                // Les voies qu'on peut encore tenir, rangée après rangée, sans aller plus vite que la main.
                var tenables = (0 until VOIES).toSet()
                var ms = 0
                for ((quand, rangee) in rangees) {
                    val portee = (quand - ms) / MS_PAR_VOIE
                    tenables = (0 until VOIES).filter { v ->
                        rangee.none { it.voie == v } && tenables.any { abs(it - v) <= portee }
                    }.toSet()
                    assertTrue("$nom : aucun passage à $quand ms", tenables.isNotEmpty())
                    ms = quand
                }
            }
        }
    }

    private fun jouer(blocs: List<Bloc>, niveau: NiveauJeu, esquive: Boolean, voie: (PartieGlisse, Long) -> Int): PartieGlisse {
        val p = PartieGlisse(blocs, niveau, esquive)
        val faits = ArrayList<FaitGlisse>()
        var ms = 0L
        while (!p.terminee && ms < 200_000) {
            p.viser(voie(p, ms))
            p.conduire(0.016f)
            p.avancer(ms, faits)
            ms += 16
        }
        assertTrue("la partie finit", p.terminee)
        return p
    }

    @Test
    fun `un bon joueur gagne des etoiles, un joueur absent n'en gagne pas`() {
        for (esquive in listOf(true, false)) for (niveau in NiveauJeu.entries) {
            val blocs = routeGlisse(carte(), niveau, esquive, true)
            val bon = jouer(blocs, niveau, esquive) { p, ms -> p.conseil(ms) }
            assertTrue("$niveau $esquive : ${bon.feuille.precision}", bon.feuille.etoiles >= 3)
            val absent = jouer(blocs, niveau, esquive) { _, _ -> 1 }
            assertTrue("$niveau $esquive", absent.feuille.score * 2 < bon.feuille.score)
            if (esquive) {
                assertEquals("$niveau", 0, bon.debords)
                assertEquals("Facile laisse finir", niveau != NiveauJeu.FACILE, absent.perdue)
            }
        }
    }

    private fun PartieGlisse.a(ms: Long): List<FaitGlisse> = ArrayList<FaitGlisse>().also { avancer(ms, it) }

    @Test
    fun `trois voisins disparaissent, un quatrieme agrandit le groupe`() {
        val p = PartieGlisse(
            listOf(Bloc(1_000, 1, 3), Bloc(1_200, 1, 3), Bloc(1_400, 1, 3), Bloc(1_800, 1, 3), Bloc(9_000, 0, 0)),
            NiveauJeu.NORMAL, false
        )
        p.a(1_400)
        assertEquals(3, p.grille[1].size)
        assertTrue(p.grille[1].all { it.fin == 1_400 + PartieGlisse.TENUE })
        p.a(1_800)
        assertEquals("le quatrième relance le délai", 4, p.grille[1].size)
        val avant = p.feuille.score
        val faits = p.a(1_800 + PartieGlisse.TENUE)
        assertEquals(listOf(Genre.DISPARU), faits.map { it.genre })
        // Quatre blocs jaunes : 10 × 4 × 4².
        assertEquals(640L, p.feuille.score - avant)
        assertTrue(p.grille[1].isEmpty())
        assertEquals(4, p.reussis)
    }

    @Test
    fun `une colonne qui deborde se vide et gele le vehicule`() {
        // Deux couleurs en alternance : rien ne s'assemble.
        val p = PartieGlisse(List(20) { Bloc(1_000 + it * 200, 1, if (it % 2 == 0) 0 else 5) }, NiveauJeu.NORMAL, false)
        p.a(1_000L + (RANGS - 1) * 200)
        assertEquals(RANGS, p.grille[1].size)
        val faits = p.a(1_000L + RANGS * 200)
        assertEquals(listOf(Genre.PRIS, Genre.DEBORDE), faits.map { it.genre })
        assertTrue(p.grille[1].isEmpty())
        p.a(1_000L + RANGS * 200 + PartieGlisse.GEL - 1)
        assertTrue("rien ne se prend pendant le gel", p.grille[1].isEmpty())
    }

    @Test
    fun `la partie se termine meme si la grille reste pleine, et une grille vide paie`() {
        val plein = PartieGlisse(listOf(Bloc(1_000, 1, 0)), NiveauJeu.FACILE, false)
        assertFalse(plein.terminee)
        assertTrue(plein.a(2_000).none { it.genre == Genre.NET })
        assertTrue(plein.terminee)
        val net = PartieGlisse(List(3) { Bloc(1_000 + it * 100, 1, 0) }, NiveauJeu.FACILE, false)
        assertEquals(1, net.a(5_000).count { it.genre == Genre.NET })
        assertEquals(0, net.a(6_000).size)
    }

    @Test
    fun `le vehicule rejoint sa voie sans depasser, a toutes les cadences`() {
        for (dt in listOf(1f / 120f, 1f / 60f, 1f / 30f)) {
            val p = PartieGlisse(listOf(Bloc(1_000, 1, 0)), NiveauJeu.FACILE, false)
            p.decaler(1); p.decaler(1); p.decaler(1)
            assertEquals("pas de sortie de route", 2, p.visee)
            var temps = 0f
            while (temps < 0.26f) { p.conduire(dt); temps += dt; assertTrue(p.x in 1f..2.02f) }
            assertEquals(2f, p.x, 0.03f)
        }
    }

    @Test
    fun `un morceau sans attaque ne fait pas planter la route`() {
        val vide = CarteMorceau(1_000, -20f, 0f, 0f, 0f, IntArray(0), 0, emptyList(), 50, ByteArray(0), 1L)
        for (esquive in listOf(true, false)) {
            val blocs = routeGlisse(vide, NiveauJeu.EXPERT, esquive, false)
            assertTrue(blocs.isEmpty())
            assertTrue(PartieGlisse(blocs, NiveauJeu.EXPERT, esquive).terminee)
        }
    }

    /** Les quatre jeux, tels que l'écran les monte, quand le pouce se place sur la molette. */
    @Test
    fun `a la molette, chaque jeu suit la place du pouce`() {
        val piste = Piste(
            "content://un/1", "content://un", "Musique", "a.flac", "a", "b", "c", "b", "", 2020, 1, 1, 120_000,
            1, 0, 0, "FLAC", 900, 44_100, 16, 2
        )
        fun pouce(degres: Double, r: Float = 0.75f) = Math.toRadians(degres).let {
            Pouce(it.toFloat(), r * kotlin.math.cos(it).toFloat(), r, 0f, false)
        }
        for (jeu in Jeu.entries) {
            val s = SessionJeu(jeu, NiveauJeu.entries.first(), true, piste)
            s.preparer(carte())
            assertTrue("$jeu", s.enJeuALaMolette)
            fun place(): Int = when (jeu) {
                Jeu.PISTES -> s.main
                Jeu.CIBLES -> s.viseur
                else -> s.glisse!!.visee
            }
            s.pointer(pouce(180.0))
            assertEquals("$jeu, à gauche", if (jeu == Jeu.CIBLES) PLACES * 3 / 4 else 0, place())
            s.pointer(pouce(0.0))
            val derniere = if (jeu == Jeu.PISTES) s.pistes!!.pistes - 1 else VOIES - 1
            assertEquals("$jeu, à droite", if (jeu == Jeu.CIBLES) PLACES / 4 else derniere, place())
            // Aux doigts sur l'écran, la molette ne commande rien.
            val doigts = SessionJeu(jeu, NiveauJeu.entries.first(), false, piste).apply { preparer(carte()) }
            assertFalse("$jeu", doigts.enJeuALaMolette)
        }
    }
}
