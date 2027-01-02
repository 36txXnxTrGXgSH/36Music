package com.music36.app

import com.music36.app.analyse.ACCENT
import com.music36.app.analyse.AnalyseurSon
import com.music36.app.analyse.CAISSE_CLAIRE
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.DROP
import com.music36.app.analyse.Evenement
import com.music36.app.analyse.Fft
import com.music36.app.analyse.GenreEvenement
import com.music36.app.analyse.Humeur
import com.music36.app.analyse.Marque
import com.music36.app.analyse.Passage
import com.music36.app.analyse.Ressenti
import com.music36.app.analyse.SORTES
import com.music36.app.analyse.Style
import com.music36.app.analyse.Suivi
import com.music36.app.analyse.TEMPO_SUR
import com.music36.app.analyse.Traits
import com.music36.app.analyse.Voix
import com.music36.app.analyse.choisirLeSuivi
import com.music36.app.analyse.confiances
import com.music36.app.analyse.contretemps
import com.music36.app.analyse.grandsMouvements
import com.music36.app.analyse.marquantes
import com.music36.app.analyse.plusHautes
import com.music36.app.analyse.suivreLesTemps
import com.music36.app.analyse.tempo
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Reactions
import com.music36.app.visuels.STYLES_DIAPORAMA
import com.music36.app.visuels.Son
import com.music36.app.visuels.Tirage
import com.music36.app.visuels.Tournee
import com.music36.app.visuels.Visuel
import com.music36.app.analyse.Moment
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.pow
import kotlin.math.sin
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Ce que l'application comprend d'un morceau, et ce que les animations en font. */
class EvenementsTest {

    // --- Les événements ---

    @Test
    fun `les attaques les plus fortes gagnent et gardent leurs distances`() {
        val v = FloatArray(1_000)
        for ((t, f) in listOf(100 to 1f, 110 to 0.9f, 200 to 0.7f, 300 to 0.1f, 400 to 0.95f, 401 to 0.5f, 900 to 0.6f)) v[t] = f
        assertEquals(listOf(100, 200, 400, 900), marquantes(v, 100f, 0.3f, 0.5f).map { it.ou })
        assertTrue(marquantes(FloatArray(50), 100f, 0.3f, 0.5f).isEmpty())
        assertArrayEquals(
            floatArrayOf(5f, 5f, 5f, 2f, 3f, 3f), plusHautes(floatArrayOf(1f, 5f, 2f, 0f, 0f, 3f), 1), 0f
        )
    }

    /** Calme, montée de dix secondes, plein, pause de douze secondes, plein. */
    private fun niveau(t: Float) = when {
        t < 20 -> -24f
        t < 30 -> -24f + (t - 20) * 0.9f
        t < 60 -> -6f
        t < 72 -> -26f
        else -> -6f
    }

    @Test
    fun `une montee mene a son drop, une pause vide la salle`() {
        val volume = FloatArray(400) { niveau(it / 4f) }
        val graves = FloatArray(400) { if (volume[it] > -10f) -8f else -40f }
        val e = grandsMouvements(volume, graves, 4f, listOf(Marque(29_800, 40), Marque(30_120, 220), Marque(72_050, 200)))
        assertEquals("$e", listOf(30_120, 72_050), e.filter { it.genre == GenreEvenement.DROP }.map { it.ms })
        val montee = e.first { it.genre == GenreEvenement.MONTEE }
        assertEquals(30_120, montee.ms + montee.duree)
        val pause = e.first { it.genre == GenreEvenement.PAUSE }
        assertTrue("$pause", abs(pause.ms - 60_000) < 1_500 && abs(pause.duree - 12_000) < 2_500)

        // À la lecture : la tension monte, l'impact suit, la pause se vide.
        val souffles = ByteArray(800) { if (it % 2 == 0) ((volume[it / 2] + 30) * 10).toInt().toByte() else 0 }
        fun a(s: Double) = Ressenti().apply { lire(e, souffles, s) }
        assertTrue(a(29.9).tension > 0.7f && a(24.0).tension < a(28.0).tension)
        assertTrue(a(30.2).impact > 0.7f && a(30.2).tension == 0f && a(40.0).impact < 0.01f)
        assertTrue(a(65.0).silence > 0.7f && a(50.0).silence == 0f)
        assertTrue(a(30.0).pente > 0.5f && a(60.0).pente < -0.5f && a(45.0).pente == 0f)
        // Sans carte complète, rien ne penche ni d'un côté ni de l'autre.
        val vide = Ressenti().apply { lire(emptyList(), ByteArray(0), 3.0) }
        assertEquals(0.5f, vide.souffle, 0f)
    }

    @Test
    fun `un contretemps reste suspendu au-dessus d'un temps vide`() {
        val temps = IntArray(20) { it * 500 }
        val m = listOf(1_250, 2_250, 2_500, 4_000).map { Marque(it, 200) }
        assertEquals(listOf(1_250), contretemps(m, temps) { true }.map { it.ms })
        assertTrue(contretemps(m, temps) { false }.isEmpty())
    }

    // --- Le tempo ---

    private fun coups(fps: Float, bpm: Float, secondes: Float): FloatArray {
        val v = FloatArray((fps * secondes).toInt()) { 0.02f }
        var t = 0.2f
        while (t < secondes) {
            v.getOrNull((t * fps + 0.5f).toInt())?.let { _ -> v[(t * fps + 0.5f).toInt()] = 1f }
            t += 60f / bpm
        }
        return v
    }

    @Test
    fun `la confiance est haute sur un rythme, basse sur le hasard`() {
        val fps = 86.13f
        fun moyenne(o: FloatArray, bpm: Float): Float =
            confiances(Array(4) { o }, suivreLesTemps(o, fps * 60f / bpm), fps) { _, _ -> 0f }
                .filter { it >= 0f }.average().toFloat()
        val caisse = coups(fps, 128f, 60f)
        val charleston = coups(fps, 256f, 60f)
        val rythme = moyenne(FloatArray(caisse.size) { caisse[it] + charleston[it] * 0.3f }, 128f)
        assertTrue("$rythme", rythme > 0.7f)
        val des = Tirage(5)
        val hasard = FloatArray((fps * 60).toInt()) { if (des.lancer(1_000) < 46) 1f else 0.05f }
        val confiance = moyenne(hasard, tempo(hasard, fps).first)
        assertTrue("$confiance", confiance < 0.5f)
        // Rien à juger dans le silence.
        assertEquals(-1f, confiances(Array(4) { FloatArray(3_000) }, intArrayOf(10, 50, 90), fps) { _, _ -> 0f }[0], 0f)
    }

    @Test
    fun `sans tempo sur, les animations suivent les accents`() {
        val frappes = Array(SORTES) { IntArray(0) }
        frappes[ACCENT] = intArrayOf(1_000, 12_000, 31_000)
        frappes[0] = IntArray(120) { it * 500 }
        val temps = IntArray(120) { it * 500 }
        val (quand, quoi) = choisirLeSuivi(
            frappes, temps,
            listOf(Passage(0, Humeur.PLEIN, 0, 200, 90), Passage(30_000, Humeur.PLEIN, 0, 200, 230)), 60_000
        )
        assertEquals(listOf(1_000, 12_000), quand.filter { it < 30_000 })
        assertEquals(Suivi.ACCENT.ordinal, quoi[0].toInt())
        assertEquals(Suivi.GROSSE_CAISSE.ordinal, quoi.last().toInt())
    }

    // --- La voix ---

    @Test
    fun `une note qui glisse au centre est une voix, des nappes larges n'en sont pas`() {
        val f = 22_050f
        fun presence(son: (Float) -> Pair<Float, Float>): Float {
            val centre = Fft(4_096)
            val cote = Fft(4_096)
            val v = Voix(4_096, f)
            val n = (6 * f).toInt()
            val m = FloatArray(n)
            val s = FloatArray(n)
            for (i in 0 until n) son(i / f).let { (g, d) -> m[i] = (g + d) / 2; s[i] = (g - d) / 2 }
            var somme = 0f
            var combien = 0
            for ((i, debut) in (0..n - 4_096 step 512).withIndex()) {
                centre.calculer(m, debut)
                cote.calculer(s, debut)
                val p = v.ecouter(centre.puissance, cote.puissance, 512 / f)
                assertTrue(p in 0f..1f)
                if (i > 80) { somme += p; combien++ }
            }
            return somme / combien
        }
        fun voix(t: Float): Float {
            val phase = 220f * t + 1.6f * sin(t * 5.5 * 2 * PI).toFloat()
            return (1..13).sumOf { sin(phase * it * 2 * PI) / it }.toFloat() * 0.2f
        }
        fun note(hz: Float, t: Float) = (1..8).sumOf { sin(hz * t * it * 2 * PI) / it }.toFloat() * 0.12f
        fun nappes(t: Float) = note(261.6f, t) + note(392f, t) to note(329.6f, t) + note(523.2f, t)
        val chantee = presence { t -> nappes(t).let { (g, d) -> g * 0.2f + voix(t) to d * 0.2f + voix(t) } }
        val jouee = presence(::nappes)
        assertTrue("voix $chantee, instruments $jouee", chantee > 0.7f && jouee < 0.3f)
        assertTrue(presence { 0f to 0f } < 0.05f)
        // Les graves ne sont jamais touchés.
        assertTrue(Voix.emprise(60f) == 0f && Voix.emprise(150f) == 0f && Voix.emprise(9_500f) == 0f)
        assertEquals(0.95f, Voix.emprise(1_000f), 1e-5f)
    }

    // --- Le style ---

    @Test
    fun `l'etiquette donne le style, sinon le son`() {
        for ((genre, style) in listOf(
            "Dubstep" to Style.ELECTRONIQUE, "Hard Rock" to Style.ROCK, "Rap français" to Style.RAP,
            "Original Motion Picture Soundtrack" to Style.ORCHESTRE, "Jazz" to Style.ACOUSTIQUE,
            "Dark Ambient" to Style.AMBIANCE, "Variété" to Style.POP, "Autre" to null, "" to null
        )) assertEquals(genre, style, Style.deLEtiquette(genre))
        assertTrue(Style.ELECTRONIQUE.enveloppe(0f) == 1f && Style.ORCHESTRE.enveloppe(0f) < 0.2f)
        assertTrue(Style.ELECTRONIQUE.enveloppe(0.4f) < 0.15f && Style.ORCHESTRE.enveloppe(0.4f) > 0.4f)
        assertEquals(
            Style.ELECTRONIQUE, Style.deviner(Traits(0.9f, 120f, 0.04f, 0.2f, -0.01f, -0.03f, 0.3f, 0.04f, 0.66f))
        )
        assertEquals(
            Style.ORCHESTRE, Style.deviner(Traits(0.4f, 160f, 0.01f, 0.42f, -0.07f, -0.21f, 0.2f, 0.025f, 0.53f))
        )
    }

    // --- Un morceau entier ---

    /** Batterie à 120, douce puis pleine à partir de la trentième seconde. */
    private val carte: CarteMorceau by lazy {
        val f = 22_050
        val des = java.util.Random(3)
        val x = FloatArray(f * 60) {
            val t = it / f.toFloat()
            val p = t % 0.5f
            val force = if (t < 30) 0.05f + 0.05f * (t / 30).pow(4) else 1f
            val caisse = sin(2 * PI * 55 * p) * exp(-20f * p) * 0.8
            val claque = (des.nextFloat() * 2 - 1) * exp(-60f * p) * 0.3
            (force * (caisse + claque + 0.1 * sin(2 * PI * 262 * t))).toFloat()
        }
        AnalyseurSon(f, 1).apply { ajouter(x, x.size) }.terminer()!!
    }

    @Test
    fun `le drop, la montee et les coups de basse d'un morceau sont trouves`() {
        val drop = carte.evenements.first { it.genre == GenreEvenement.DROP }
        assertTrue("$drop", abs(drop.ms - 30_000) < 60)
        fun a(s: Double) = Ressenti().apply { lire(carte.evenements, carte.souffles, s) }
        assertTrue(a(29.5).tension > 0.5f && a(30.3).impact > 0.6f && a(50.0).impact < 0.01f)
        assertTrue(a(45.0).souffle > 0.8f && a(10.0).souffle < 0.3f)
        val pleines = carte.basses.filter { it in 30_100..59_500 }
        val justes = pleines.count { (it + 30) % 500 < 60 }
        assertTrue("$justes sur ${pleines.size}", pleines.size >= 28 && justes * 10 >= pleines.size * 9)
        assertTrue("${carte.passages}", carte.passages.all { it.confiance > TEMPO_SUR * 255 })
    }

    @Test
    fun `la carte garde tout cela sur le disque`() {
        val octets = ByteArrayOutputStream().also(carte::ecrire).toByteArray()
        val relue = CarteMorceau.lire(ByteArrayInputStream(octets))!!
        assertEquals(carte.evenements, relue.evenements)
        assertArrayEquals(carte.basses, relue.basses)
        assertArrayEquals(carte.forcesBasses, relue.forcesBasses)
        assertArrayEquals(carte.souffles, relue.souffles)
        assertEquals(carte.passages, relue.passages)
        assertEquals(carte.style, relue.style)
        assertArrayEquals(carte.frappes[ACCENT], relue.frappes[ACCENT])
    }

    @Test
    fun `le son lit les evenements de la carte`() {
        val s = Son().apply { suivre(carte, 30.1) }
        assertTrue(s.ressenti.impact > 0.5f && s.forceBasse > 0.2f && s.depuisBasse < 0.3f)
        assertTrue(s.nombreBasses > 0)
        // Sans carte, l'écoute en direct : un drop entendu suffit.
        val direct = Son().apply { frappes[DROP] = 1f; suivre(null, 0.0) }
        assertEquals(1f, direct.ressenti.impact, 0.01f)
    }

    // --- Les réactions ---

    private fun reactions(style: Style, regler: Son.() -> Unit = {}) =
        Reactions().lire(Son().apply { this.style = style; ressenti.souffle = 0.5f; regler() })

    private fun Reactions.toutes() = listOf(vitesse, force, halo, lumiere, couleur, taille)

    @Test
    fun `chaque evenement agit sur les bons reglages`() {
        assertEquals(List(6) { 1f }, reactions(Style.ELECTRONIQUE).toutes())
        val montee = reactions(Style.ELECTRONIQUE) { ressenti.tension = 1f }
        val drop = reactions(Style.ELECTRONIQUE) { ressenti.impact = 1f }
        val pause = reactions(Style.ELECTRONIQUE) { ressenti.silence = 1f }
        assertTrue(montee.vitesse > 1.3f && montee.taille == drop.taille && drop.halo > montee.halo)
        assertTrue(pause.vitesse < 0.8f && pause.lumiere < 1f && pause.couleur < 1f)
        // Un orchestre vit de son volume, pas une boîte à rythmes.
        fun fort(s: Style) = reactions(s) { ressenti.souffle = 1f }.force
        assertTrue(fort(Style.ORCHESTRE) > 1.3f && fort(Style.ELECTRONIQUE) < 1.1f)
        assertEquals(List(6) { 1f }, reactions(Style.POP) { ressenti.tension = Float.NaN }.toutes())
    }

    @Test
    fun `les images restent nettes et l'eventail immobile`() {
        val m = reactions(Style.ROCK) { ressenti.tension = 1f; ressenti.impact = 1f }
        assertEquals(1f, Reactions().pour(m, Visuel.DIAPORAMA, 4).taille, 0f)
        val eventail = STYLES_DIAPORAMA.indexOf("Éventail de cartes")
        assertEquals(List(6) { 1f }, Reactions().pour(m, Visuel.DIAPORAMA, eventail).toutes())
        assertEquals(m.toutes(), Reactions().pour(m, Visuel.PAYSAGE, 0).toutes())
    }

    // --- Les variantes à tour de rôle ---

    @Test
    fun `les variantes tournent avec les passages, jamais deux fois la meme`() {
        val c = CarteMorceau(
            120_000, -12f, 1f, 120f, 1f, IntArray(0), 0, emptyList(), 50, ByteArray(0), 1L,
            passages = List(6) { Passage(it * 20_000, Humeur.PLEIN, 0, 200) }
        )
        val t = Tournee(Tirage(1))
        val m = Moment()
        val s = Son()
        val vues = ArrayList<Int>()
        for (i in 0 until 1_200) {
            val quand = i / 10.0
            m.lire(c, quand)
            s.nombreTemps = (quand * 2).toInt()
            val n = t.choisir(Visuel.DESSIN, s, c, m, 0.1f, false)
            if (vues.lastOrNull() != n) vues.add(n)
        }
        assertEquals("$vues", 6, vues.size)
        assertTrue(vues.all { it in Visuel.DESSIN.proposees })
        // En pause, rien ne change.
        val ici = vues.last()
        repeat(1_000) { assertEquals(ici, t.choisir(Visuel.DESSIN, s, null, m, 0.1f, true)) }
    }

    @Test
    fun `la demande a tour de role s'ecrit et se relit`() {
        val d = Demande.Une(Visuel.PAYSAGE, Demande.TOUR)
        assertEquals(d, Demande.lire(d.texte))
        assertEquals(Demande.NOM_TOUR, d.nuance)
        // Une animation sans variante n'a rien à faire tourner.
        assertEquals(Demande.Une(Visuel.VISAGE, 0), Demande.lire("visage:tour"))
    }
}
