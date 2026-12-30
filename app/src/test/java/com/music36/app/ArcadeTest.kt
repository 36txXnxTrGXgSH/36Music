package com.music36.app

import com.music36.app.jeux.arcade.Allure
import com.music36.app.jeux.arcade.Balle
import com.music36.app.jeux.arcade.BonusArcade
import com.music36.app.jeux.arcade.Bruitages
import com.music36.app.jeux.arcade.Chute
import com.music36.app.jeux.arcade.Fait
import com.music36.app.jeux.arcade.CENTRE
import com.music36.app.jeux.arcade.Contact
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.HAUT_RAQUETTE
import com.music36.app.jeux.arcade.LARGEUR
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.jeux.arcade.OptionsArcade
import com.music36.app.jeux.arcade.PartieArcade
import com.music36.app.jeux.arcade.RAYON_BALLE
import com.music36.app.jeux.arcade.RAYON_RAQUETTE
import com.music36.app.jeux.arcade.angleCourt
import com.music36.app.jeux.arcade.briquesDe
import java.util.Random
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.hypot
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ArcadeTest {

    /**
     * Un joueur : il vise où la balle va sortir, avec un doigt qui ne va pas plus vite qu'un vrai et
     * une [erreur] de visée, en part de raquette.
     */
    private class Joueur(val p: PartieArcade, val erreur: Float, graine: Long) {
        private val hasard = Random(graine)
        private var visee = 0f
        private var derniere: Balle? = null
        private var sens = 0f

        fun image(dt: Float) {
            // La balle qui sortira la première.
            val b = p.balles.filter { it.collee == null }.minByOrNull { attente(it) } ?: return
            val approche = signe(b)
            if (b !== derniere || approche != sens) {
                visee = hasard.nextGaussian().toFloat() * erreur * p.demi
                derniere = b
                sens = approche
            }
            val but = sortie(b) + visee
            val ecart = if (p.mode.rond) angleCourt(but - p.raquette) else but - p.raquette
            // Le geste qui comblerait l'écart, borné à un tour de molette par seconde.
            val parDegre = if (p.mode.rond) Math.toRadians(PartieArcade.CRAN_VORTEX[1] / 3.75).toFloat()
            else PartieArcade.CRAN_BRIQUES[1] / 3.75f
            p.tourner((ecart / parDegre * 0.25f).coerceIn(-360f * dt, 360f * dt))
        }

        private fun signe(b: Balle) =
            if (p.mode.rond) (if ((b.x - CENTRE) * b.vx + (b.y - CENTRE) * b.vy > 0) 1f else -1f)
            else if (b.vy > 0) 1f else -1f

        private fun attente(b: Balle) = if (p.mode.rond) corde(b)
        else if (b.vy > 0) (HAUT_RAQUETTE - b.y) / b.vy else (HAUT_RAQUETTE + b.y) / -b.vy

        private fun corde(b: Balle): Float {
            val x = b.x - CENTRE
            val y = b.y - CENTRE
            val m = x * b.vx + y * b.vy
            return -m + kotlin.math.sqrt((m * m + RAYON_RAQUETTE * RAYON_RAQUETTE - x * x - y * y).coerceAtLeast(0f))
        }

        private fun sortie(b: Balle): Float = if (p.mode.rond) {
            val l = corde(b)
            atan2(b.y - CENTRE + b.vy * l, b.x - CENTRE + b.vx * l)
        } else if (b.vy <= 0) b.x else {
            // Les rebonds sur les murs, dépliés.
            val utile = LARGEUR - 2 * RAYON_BALLE
            val x = Math.floorMod(((b.x - RAYON_BALLE + b.vx * attente(b)) * 100).toInt(), (utile * 200).toInt()) / 100f
            RAYON_BALLE + if (x > utile) 2 * utile - x else x
        }
    }

    private fun jouer(
        mode: ModeArcade, erreur: Float, graine: Long, options: OptionsArcade = OptionsArcade(),
        dt: Float = 1f / 60f, secondes: Int = 900, controle: (PartieArcade) -> Unit = {}
    ): PartieArcade {
        val p = PartieArcade(mode, options, graine)
        p.centre()
        val joueur = Joueur(p, erreur, graine)
        repeat((secondes / dt).toInt()) {
            joueur.image(dt)
            p.avancer(dt)
            controle(p)
            p.evenements.clear()
            if (p.etape == EtapeArcade.NIVEAU_FINI) p.centre()
            if (p.etape == EtapeArcade.PERDU) return p
        }
        return p
    }

    @Test
    fun `une partie dure quelques minutes pour un joueur moyen`() {
        for (mode in ModeArcade.entries) {
            val parties = (1L..24L).map { jouer(mode, 0.55f, it) }
            val duree = parties.map { it.duree }.sorted()[12]
            assertTrue("$mode : $duree s", duree in 75f..540f)
            // Viser mieux doit payer, viser mal doit coûter.
            val adroit = (1L..12L).map { jouer(mode, 0.4f, it).score }.sorted()[6]
            val maladroit = (1L..12L).map { jouer(mode, 0.75f, it).score }.sorted()[6]
            assertTrue("$mode : $adroit contre $maladroit", adroit > maladroit * 2)
        }
    }

    @Test
    fun `la meme partie se rejoue a l'identique, quelle que soit la cadence de l'ecran`() {
        fun trace(mode: ModeArcade, dt: Float): Map<Int, List<Float>> {
            val p = PartieArcade(mode, OptionsArcade(entrainement = true), 7)
            p.centre()
            val suite = HashMap<Int, List<Float>>()
            repeat((40f / dt).toInt()) {
                p.avancer(dt)
                suite[Math.round(p.horloge * 120f)] =
                    p.balles.flatMap { listOf(it.x, it.y) } + p.score.toFloat() + p.raquette
            }
            return suite
        }
        for (mode in ModeArcade.entries) {
            val reference = trace(mode, 1f / 120f)
            for (dt in listOf(1f / 60f, 1f / 90f, 0.031f)) {
                val autre = trace(mode, dt)
                val communs = autre.keys.intersect(reference.keys)
                assertTrue(communs.size > 1_000)
                communs.forEach { assertEquals("$mode à $dt, pas $it", reference[it], autre[it]) }
            }
        }
    }

    @Test
    fun `la balle ne traverse rien et garde sa vitesse, meme au niveau trente`() {
        val contact = Contact()
        for (mode in ModeArcade.entries) for (niveau in listOf(1, 5, 30)) {
            val p = PartieArcade(mode, OptionsArcade(entrainement = true), 3, niveau)
            p.centre()
            val joueur = Joueur(p, 0.3f, 9)
            repeat(120 * 60) {
                joueur.image(1f / 120f)
                p.avancer(1f / 120f)
                if (p.etape != EtapeArcade.JEU) { if (p.etape == EtapeArcade.NIVEAU_FINI) p.centre(); return@repeat }
                p.balles.filter { it.collee == null }.forEach { b ->
                    assertEquals(1f, hypot(b.vx, b.vy), 1e-3f)
                    if (!mode.rond) assertTrue("$mode : hors des murs ${b.x}", b.x in 0f..LARGEUR && b.y >= 0f)
                    if (!b.fantome) p.briques.filter { it.reste > 0 }.forEach { q ->
                        contact.avec(q, b.x, b.y)
                        assertTrue("$mode $niveau : dans une brique", contact.distance > 0f)
                    }
                }
            }
        }
    }

    @Test
    fun `la raquette renvoie vers le jeu, a soixante degres au plus`() {
        for (mode in ModeArcade.entries) {
            var rebonds = 0
            jouer(mode, 0.5f, 4, secondes = 120, dt = 1f / 120f) { p ->
                if (p.evenements.none { it.fait == Fait.RAQUETTE }) return@jouer
                val b = p.balles.firstOrNull { it.collee == null && proche(mode, it) } ?: return@jouer
                rebonds++
                val dehors = if (mode.rond) {
                    val r = hypot(b.x - CENTRE, b.y - CENTRE)
                    (b.vx * (b.x - CENTRE) + b.vy * (b.y - CENTRE)) / r
                } else b.vy
                assertTrue("$mode : $dehors", dehors < -0.49f)
            }
            assertTrue("$mode : $rebonds rebonds", rebonds > 10)
        }
    }

    private fun proche(mode: ModeArcade, b: Balle) =
        if (mode.rond) hypot(b.x - CENTRE, b.y - CENTRE) > RAYON_RAQUETTE - RAYON_BALLE - 1f
        else b.y > HAUT_RAQUETTE - RAYON_BALLE - 1f

    @Test
    fun `sans joueur, trois balles et c'est fini, sauf a l'entrainement`() {
        for (mode in ModeArcade.entries) for (entrainement in listOf(false, true)) {
            val p = PartieArcade(mode, OptionsArcade(entrainement = entrainement), 2)
            p.centre()
            // La raquette fuit la balle.
            repeat(60 * 90) {
                if (p.etape == EtapeArcade.JEU || p.etape == EtapeArcade.DECOMPTE) p.tourner(9f)
                p.avancer(1f / 60f)
            }
            if (entrainement) {
                assertEquals(3, p.vies)
                assertTrue(p.etape == EtapeArcade.JEU || p.etape == EtapeArcade.DECOMPTE)
            } else {
                assertEquals("$mode", EtapeArcade.PERDU, p.etape)
                assertEquals(0, p.vies)
            }
        }
    }

    @Test
    fun `le combo monte a chaque brique et retombe sur la raquette`() {
        var plusHaut = 0
        for (mode in ModeArcade.entries) {
            var avant = 1
            jouer(mode, 0.4f, 11, secondes = 300, dt = 1f / 120f) { p ->
                val faits = p.evenements.map { it.fait }
                if (faits == listOf(Fait.RAQUETTE)) assertEquals(1, p.combo)
                if (faits == listOf(Fait.BRISEE)) assertEquals((avant + 1).coerceAtMost(8), p.combo)
                avant = p.combo
                plusHaut = maxOf(plusHaut, p.combo)
            }
        }
        assertEquals(8, plusHaut)
    }

    /** La raquette attend, balle partie : de quoi essayer un bonus tranquillement. */
    private fun enJeu(mode: ModeArcade): PartieArcade {
        val p = PartieArcade(mode, OptionsArcade(entrainement = true), 5)
        p.centre(); p.centre()
        p.avancer(1f / 60f)
        assertEquals(EtapeArcade.JEU, p.etape)
        return p
    }

    private fun donner(p: PartieArcade, bonus: BonusArcade) {
        p.chutes += if (p.mode.rond) Chute(bonus, CENTRE, CENTRE + RAYON_RAQUETTE)
        else Chute(bonus, p.raquette, HAUT_RAQUETTE)
        p.avancer(1f / 60f)
        assertTrue(p.chutes.isEmpty())
    }

    @Test
    fun `chaque bonus fait ce qu'il annonce`() {
        for (mode in ModeArcade.entries) {
            enJeu(mode).let { p ->
                val demi = p.demi
                donner(p, BonusArcade.LARGE)
                assertEquals(demi * 1.5f, p.demi, 1e-3f)
                repeat(60) { p.avancer(1f / 60f) }
                assertEquals(9f, p.large, 0.1f)
            }
            enJeu(mode).let { p ->
                val v = p.vitesse
                donner(p, BonusArcade.LENTE)
                assertEquals(v * 0.7f, p.vitesse, 0.1f)
            }
            enJeu(mode).let { p ->
                donner(p, BonusArcade.DOUBLE)
                assertEquals(2, p.balles.size)
                donner(p, BonusArcade.DOUBLE)
                donner(p, BonusArcade.DOUBLE)
                assertEquals(PartieArcade.BALLES_MAX, p.balles.size)
            }
            enJeu(mode).let { p ->
                donner(p, BonusArcade.AIMANT)
                val joueur = Joueur(p, 0f, 1)
                var images = 0
                while (p.balles.none { it.collee != null } && images++ < 1_200) {
                    joueur.image(1f / 60f); p.avancer(1f / 60f)
                }
                assertTrue("$mode : l'aimant n'a rien tenu", p.balles.any { it.collee != null })
                // Le centre tire au lieu de suspendre.
                p.centre()
                assertEquals(EtapeArcade.JEU, p.etape)
                assertTrue(p.balles.none { it.collee != null })
            }
            enJeu(mode).let { p ->
                donner(p, BonusArcade.BOUCLIER)
                var sauvee = false
                repeat(60 * 20) {
                    if (sauvee) return@repeat
                    p.tourner(9f); p.avancer(1f / 60f)
                    if (p.evenements.any { it.fait == Fait.PERDUE }) error("$mode : perdue malgré le bouclier")
                    if (p.evenements.any { it.fait == Fait.BOUCLIER }) sauvee = true
                }
                assertTrue("$mode", sauvee)
                assertFalse(p.bouclier)
            }
        }
    }

    @Test
    fun `un cran deplace la raquette de quelques degres, et l'elan ne vient qu'en tournant vite`() {
        fun course(mode: ModeArcade, parImage: Float, images: Int, assiste: Boolean = false): Float {
            val p = PartieArcade(mode, OptionsArcade(entrainement = true, assiste = assiste), 1)
            p.centre()
            val avant = p.raquette
            repeat(images) { p.tourner(parImage); p.avancer(1f / 60f) }
            repeat(30) { p.avancer(1f / 60f) }
            return abs(p.raquette - avant)
        }
        // Dix crans lents.
        assertEquals(27f, Math.toDegrees(course(ModeArcade.VORTEX, 0.75f, 50).toDouble()).toFloat(), 1f)
        assertEquals(43f, course(ModeArcade.BRIQUES, 0.75f, 50), 1.5f)
        // Les mêmes, vite : la raquette va plus loin ; pas en pilotage assisté.
        assertTrue(course(ModeArcade.BRIQUES, 12.5f, 6) > course(ModeArcade.BRIQUES, 0.75f, 100) * 1.15f)
        assertEquals(
            course(ModeArcade.BRIQUES, 0.75f, 100, true), course(ModeArcade.BRIQUES, 12.5f, 6, true), 1.5f
        )
        for (s in 0..2) {
            assertTrue(PartieArcade.CRAN_VORTEX[s] in 1.5f..4f)
            assertTrue(PartieArcade.CRAN_BRIQUES[s] in 2.5f..6f)
        }
    }

    /** En jeu, sans que la balle ne tombe pendant qu'on regarde la raquette. */
    private fun sansPerdre(mode: ModeArcade) = PartieArcade(mode, OptionsArcade(entrainement = true), 3L).apply {
        tourner(60f)
        repeat(60 * 4) { avancer(1f / 60f) }
        assertEquals(EtapeArcade.JEU, etape)
    }

    @Test
    fun `dans Vortex, la raquette est exactement a l'angle du pouce`() {
        val p = sansPerdre(ModeArcade.VORTEX)
        // Un tour complet, puis un saut de l'autre côté : le doigt s'est relevé et reposé ailleurs.
        for (degres in listOf(90.0, 120.0, 179.0, 181.0, 270.0, 359.0, 2.0, 180.0, -45.0)) {
            val angle = Math.toRadians(degres).toFloat()
            p.pointer(angle, 0f, 0.8f, 0f)
            repeat(12) { p.avancer(1f / 60f) }
            assertEquals("à $degres", 0f, angleCourt(p.raquette - angle), 0.01f)
        }
        // Au milieu de la molette, l'angle ne veut rien dire : elle reste où elle est.
        val avant = p.raquette
        p.pointer(1f, 0f, 0.05f, 0f)
        repeat(12) { p.avancer(1f / 60f) }
        assertEquals(avant, p.raquette, 0.01f)
    }

    @Test
    fun `aux briques, la raquette est au-dessus du pouce, d'un mur a l'autre`() {
        val p = sansPerdre(ModeArcade.BRIQUES)
        fun a(x: Float): Float {
            p.pointer(0f, x, 0.8f, 0f)
            repeat(12) { p.avancer(1f / 60f) }
            return p.raquette
        }
        assertEquals(CENTRE, a(0f), 0.5f)
        assertEquals("mur de gauche", p.demi, a(-0.8f), 0.5f)
        assertEquals("mur de droite", LARGEUR - p.demi, a(0.8f), 0.5f)
        assertTrue(a(0.3f) > CENTRE && a(-0.3f) < CENTRE)
    }

    @Test
    fun `une vraie molette continue de pousser la raquette d'ou elle est`() {
        val p = sansPerdre(ModeArcade.VORTEX)
        p.pointer(0f, 1f, 0.8f, 0f)
        repeat(12) { p.avancer(1f / 60f) }
        p.tourner(15f)
        repeat(30) { p.avancer(1f / 60f) }
        assertTrue("${p.raquette}", angleCourt(p.raquette) in 0.05f..0.6f)
    }

    @Test
    fun `la balle part doucement et accelere tant qu'on la garde`() {
        for (mode in ModeArcade.entries) {
            val p = PartieArcade(mode, OptionsArcade(entrainement = true, bonus = false), 5)
            p.centre()
            val depart = p.vitesse
            // Du fond du puits au bord, ou du haut à la raquette : le temps de réagir.
            val secondes = (if (mode.rond) RAYON_RAQUETTE else HAUT_RAQUETTE) / depart
            assertTrue("$mode : $secondes s", secondes > if (mode.rond) 1.6f else 2.4f)
            val joueur = Joueur(p, 0.15f, 3)
            var plus = depart
            repeat(60 * 120) {
                if (p.niveau > 1 || p.etape == EtapeArcade.NIVEAU_FINI) return@repeat
                joueur.image(1f / 60f)
                p.avancer(1f / 60f)
                p.evenements.clear()
                assertTrue("jamais de bond", p.vitesse < plus * 1.01f)
                plus = maxOf(plus, p.vitesse)
            }
            assertTrue("$mode : $depart puis $plus", plus > depart * 1.2f)
            assertTrue("$mode : $plus", plus <= depart * 1.501f)
        }
    }

    @Test
    fun `une balle perdue rend un depart lent`() {
        val p = PartieArcade(ModeArcade.BRIQUES, OptionsArcade(entrainement = true, bonus = false), 5)
        p.centre()
        val depart = p.vitesse
        var perdues = 0
        repeat(60 * 60) {
            if (p.etape == EtapeArcade.JEU) p.tourner(9f)
            p.avancer(1f / 60f)
            if (p.evenements.any { it.fait == Fait.PERDUE }) {
                perdues++
                assertEquals(depart, p.vitesse, 0.01f)
            }
            p.evenements.clear()
        }
        assertTrue(perdues > 2)
    }

    @Test
    fun `MENU suspend avant de quitter, et la fin ne se valide pas dans l'elan`() {
        val p = PartieArcade(ModeArcade.BRIQUES, OptionsArcade(), 1)
        assertTrue("à l'écran titre, MENU quitte", PartieArcade(ModeArcade.VORTEX).menu())
        p.tourner(10f)
        assertEquals(EtapeArcade.TITRE, p.etape)
        p.tourner(20f)
        assertEquals(EtapeArcade.DECOMPTE, p.etape)
        repeat(181) { p.avancer(1f / 60f) }
        assertEquals("trois secondes de décompte", EtapeArcade.JEU, p.etape)
        assertFalse(p.menu())
        assertEquals(EtapeArcade.PAUSE, p.etape)
        val y = p.balles[0].y
        p.tourner(90f)
        repeat(60) { p.avancer(1f / 60f) }
        assertEquals(y, p.balles[0].y, 0f)
        p.centre()
        assertEquals("on reprend après un temps", EtapeArcade.DECOMPTE, p.etape)
        repeat(60 * 90) { p.tourner(9f); p.avancer(1f / 60f) ; if (p.etape == EtapeArcade.PERDU) return@repeat }
        assertEquals(EtapeArcade.PERDU, p.etape)
        val fin = PartieArcade(ModeArcade.BRIQUES, OptionsArcade(), 1)
        fin.centre()
        while (fin.etape != EtapeArcade.PERDU) { fin.tourner(9f); fin.avancer(1f / 60f) }
        fin.centre()
        assertEquals("trop tôt", EtapeArcade.PERDU, fin.etape)
        repeat(60) { fin.avancer(1f / 60f) }
        fin.centre()
        assertEquals(EtapeArcade.DECOMPTE, fin.etape)
        assertEquals(0L, fin.score)
        assertEquals(3, fin.vies)
    }

    @Test
    fun `chaque niveau tient dans le terrain, sans briques superposees`() {
        for (mode in ModeArcade.entries) for (niveau in 1..40) {
            val briques = briquesDe(mode, niveau)
            val nom = "$mode $niveau"
            assertTrue("$nom : ${briques.size}", briques.size in 12..100)
            assertTrue(nom, briques.all { it.solidite in 1..3 && it.teinte in 0..4 })
            if (mode.rond) assertTrue(nom, briques.all { it.c < RAYON_RAQUETTE - 4 * RAYON_BALLE })
            else assertTrue(nom, briques.all { it.a >= 0f && it.c <= LARGEUR && it.b > 0f && it.d < 760f - 2 * RAYON_BALLE })
            briques.forEachIndexed { i, q ->
                assertTrue(nom, q.c - q.a >= 6f)
                briques.drop(i + 1).forEach { r ->
                    assertFalse(nom, q.a < r.c && r.a < q.c && q.b < r.d && r.b < q.d)
                }
            }
        }
    }

    @Test
    fun `le dessin s'allege quand le telephone peine, et pas pour un seul a-coup`() {
        val a = Allure()
        fun images(n: Int, dt: Float) = repeat(n) { a.image(dt) }
        images(400, 1f / 120f)
        assertEquals(1f, a.echelle, 0f)
        a.image(0.2f)
        images(400, 1f / 60f)
        assertEquals("un à-coup ne compte pas", 1f, a.echelle, 0f)
        images(120, 1f / 40f)
        assertTrue(a.echelle < 1f)
        images(1_000, 1f / 30f)
        assertEquals(0.75f, a.echelle, 1e-3f)
        assertTrue(a.depassee)
        images(3_000, 1f / 60f)
        assertTrue(a.echelle > 0.75f)
    }

    @Test
    fun `les bruits s'eteignent sans claquer`() {
        for (fait in Fait.entries) {
            val onde = Bruitages.onde(fait)
            assertTrue("$fait", onde.size in 400..Bruitages.TAUX)
            assertTrue("$fait", onde.maxOf { abs(it.toInt()) } in 8_000..32_000)
            assertTrue("$fait", abs(onde.first().toInt()) < 400 && abs(onde.last().toInt()) < 400)
        }
    }
}
