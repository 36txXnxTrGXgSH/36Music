package com.music36.app

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Humeur
import com.music36.app.analyse.Moment
import com.music36.app.analyse.Passage
import com.music36.app.ui.retro.montreDesImages
import com.music36.app.visuels.Allure
import com.music36.app.visuels.AnalyseVisuelle
import com.music36.app.visuels.Bloc36
import com.music36.app.visuels.CameraDuMonde
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Diaporama
import com.music36.app.visuels.Famille
import com.music36.app.visuels.Instant
import com.music36.app.visuels.LecteurDImages
import com.music36.app.visuels.Moteur
import com.music36.app.visuels.NotesDeJeu
import com.music36.app.visuels.JeuMontre
import com.music36.app.visuels.RAYONS_DIAPORAMA
import com.music36.app.visuels.Regisseur
import com.music36.app.visuels.Repere
import com.music36.app.visuels.SCENES
import com.music36.app.visuels.STYLES_DIAPORAMA
import com.music36.app.visuels.Silhouette
import com.music36.app.visuels.Son
import com.music36.app.visuels.Visuel
import java.io.File
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** Les grandes animations, sans carte graphique : catalogue, écoute, choix des scènes, caméra, images. */
class VisuelsTest {
    private val shaders = File("src/main/assets/visuels")

    @Test
    fun `chaque animation a ses shaders, et aucun ne traine`() {
        val voulus = Visuel.entries.flatMap(Moteur::shadersDe).flatMap { it.split('|') } + Moteur.COMMUNS +
            listOf("show.frag", "plein.vert")
        val presents = shaders.list()!!.toSet()
        assertEquals(emptySet<String>(), voulus.toSet() - presents)
        assertEquals(emptySet<String>(), presents - voulus.toSet())
        // Le sens de l'écran se règle en remplaçant ce morceau du sommet commun.
        assertTrue("vec2(-gl_Position.y" in File(shaders, "plein.vert").readText())
    }

    @Test
    fun `les noms enregistres sont uniques et se relisent`() {
        assertEquals(Visuel.entries.size, Visuel.entries.map { it.id }.distinct().size)
        assertEquals(SCENES.size, SCENES.map { it.nom }.distinct().size)
        for (f in Famille.entries) for (d in Demande.duRayon(f)) assertEquals(d.texte, Demande.lire(d.texte).texte)
        assertEquals(Demande.Automatique, Demande.lire(""))
        assertEquals(Demande.Automatique, Demande.lire("scene:venue d'une version future"))
        assertEquals(Demande.Une(Visuel.MONDE, 2), Demande.lire("monde:9"))
    }

    @Test
    fun `chaque effet du diaporama est range une fois`() {
        assertEquals((1 until STYLES_DIAPORAMA.size).toList(), RAYONS_DIAPORAMA.flatMap { it.second.toList() }.sorted())
        for (n in 0 until STYLES_DIAPORAMA.size - 1) assertTrue(File(shaders, Diaporama.fichierDe(n)).exists())
    }

    /** Lister un dossier de trois mille images coûte : seulement si une scène possible en montre. */
    @Test
    fun `les images ne se cherchent que si elles peuvent se voir`() {
        fun enMontre(s: com.music36.app.visuels.Scene) = s.couches.any { it.visuel == Visuel.DIAPORAMA }
        assertEquals(SCENES.any(::enMontre), montreDesImages(Demande.Automatique))
        assertTrue(montreDesImages(Demande.Une(Visuel.DIAPORAMA, 0)))
        assertFalse(montreDesImages(Demande.Une(Visuel.MONDE, 0)))
        for (s in SCENES) assertEquals(s.nom, enMontre(s), montreDesImages(Demande.UneScene(s)))
    }

    /** Grosse caisse à 120 temps par minute, sur un accord. */
    private fun ecoute(secondes: Float, muet: Boolean = false): AnalyseVisuelle {
        var t = 0.0
        val a = AnalyseVisuelle({ cible ->
            for (i in cible.indices) {
                val x = t - (cible.size - i) / 48_000.0
                val s = x % 0.5
                cible[i] = if (muet || x < 0) 0f
                else (0.8 * exp(-s * 14) * sin(2 * PI * 55 * s) + 0.1 * sin(2 * PI * 440 * x)).toFloat()
            }
            true
        }, { 48_000 })
        repeat((secondes * 60).toInt()) {
            t += 1.0 / 60
            a.avancer(1f / 60f, true)
        }
        return a
    }

    @Test
    fun `l'ecoute trouve les temps, le tempo et la note`() {
        val s = ecoute(12f).son
        assertEquals(24.0, s.nombreTemps.toDouble(), 3.0)
        assertEquals("tempo", 120f, s.bpm, 4f)
        assertEquals("un la", 9, s.notes.indices.maxBy { s.notes[it] })
        assertTrue((s.bandes + s.cretes).all { it in 0f..1f })
        assertTrue(s.niveau1[0] > s.niveau1[2])
        assertTrue(ecoute(1f, muet = true).calme)
    }

    private fun carte(graine: Long = 7) = CarteMorceau(
        graine = graine, dureeMs = 120_000, lufs = -10f, crete = 0.9f, bpm = 120f, regularite = 0.9f,
        pasOnde = 100, onde = ByteArray(0),
        attaques = emptyList(), temps = IntArray(240) { it * 500 }, premierTemps = 0,
        passages = listOf(
            Passage(0, Humeur.CALME, 0, 50), Passage(30_000, Humeur.PLEIN, 1, 230),
            Passage(60_000, Humeur.CALME, 0, 50), Passage(90_000, Humeur.PLEIN, 1, 230)
        )
    )

    @Test
    fun `le choix automatique suit les passages, toujours de la meme facon`() {
        fun suite(): List<String> {
            val r = Regisseur()
            val c = carte()
            val m = Moment()
            val s = Son().apply { bpm = 120f; regularite = 0.9f; niveau1[0] = 0.8f }
            return (0 until 120 * 20).map { i ->
                val t = i / 20.0
                s.nombreTemps = (t * 2).toInt()
                m.lire(c, t)
                r.choisir(s, c, m, 0.05f).nom
            }
        }
        val noms = suite()
        assertEquals("deux écoutes, mêmes scènes", noms, suite())
        val changements = noms.zipWithNext().count { it.first != it.second }
        assertTrue("$changements changements", changements in 3..14)
        assertNotEquals("le refrain change d'image", noms[20 * 20], noms[45 * 20])
    }

    @Test
    fun `la camera regarde toujours devant elle, en hauteur comme en largeur`() {
        for (v in listOf(Visuel.MONDE, Visuel.NUEE, Visuel.OBJET, Visuel.GRILLE)) {
            for (variante in v.variantes.indices) for (format in floatArrayOf(0.5f, 1.8f)) {
                val camera = CameraDuMonde()
                val u = FloatArray(Bloc36.NOMBRES)
                u[0] = 1000f * format
                u[1] = 1000f
                u[Bloc36.LOOK] = variante.toFloat()
                repeat(1_500) { i ->
                    u[Bloc36.TEMPS] = i / 20f
                    u[Bloc36.ALLER + 1] = 0.05f
                    val c = camera.suivre(v, u)
                    c.ranger(u, format, Bloc36.VUE, axes = true)
                    // Le point visé tombe au milieu de l'image, entre les deux plans de profondeur.
                    val p = FloatArray(4) { k ->
                        c.vise[0] * u[Bloc36.VUE + k] + c.vise[1] * u[Bloc36.VUE + 4 + k] +
                            c.vise[2] * u[Bloc36.VUE + 8 + k] + u[Bloc36.VUE + 12 + k]
                    }
                    val ou = "$v $variante à ${i / 20f} s"
                    assertEquals(ou, c.distance, p[3], 0.01f)
                    assertEquals(ou, 0f, p[0] / p[3], 1e-3f)
                    assertEquals(ou, 0f, p[1] / p[3], 1e-3f)
                    assertTrue(ou, p[2] / p[3] in 0f..1f)
                }
            }
        }
    }

    @Test
    fun `les evenements respectent leurs ecarts, avec et sans carte`() {
        for (c in listOf(null, carte())) {
            val r = Repere()
            val e = Instant().apply { carte = c; dt = 1f / 30f; enLecture = true; son.bpm = 120f }
            val quand = ArrayList<Double>()
            var tour = -1f
            repeat(60 * 30) { i ->
                e.position = i / 30.0
                e.son.nombreTemps = (e.position * 2).toInt()
                val s = r.avancer(e, 2f, 5f)
                assertTrue(s[1] >= 0f && s[2] >= 0f)
                if (s[0] != tour) {
                    if (tour >= 0) quand += e.position
                    tour = s[0]
                }
            }
            assertTrue("${quand.size} événements", quand.size in 10..32)
            assertTrue(quand.zipWithNext { a, b -> b - a }.all { it in 1.9..5.6 })
        }
    }

    @Test
    fun `sans carte, les jeux du diaporama ont quand meme des notes`() {
        val n = NotesDeJeu()
        val e = Instant().apply { son.bpm = 100f }
        for (j in JeuMontre.entries) {
            n.approcher(e, j)
            assertTrue((0 until 8).all { n.notes[it * 2] < 10f })
            assertTrue(n.notes.all { it.isFinite() && it >= -1f })
        }
    }

    @Test
    fun `les donnees des shaders restent dans leurs places`() {
        val u = FloatArray(Bloc36.NOMBRES)
        Bloc36.remplir(u, Instant().apply { couleurs[0] = 0xFF8000 })
        assertEquals(1f, u[Bloc36.VIVE], 0f)
        assertEquals(128 / 255f, u[Bloc36.VIVE + 1], 1e-6f)
        assertEquals("fin du ciel", 532, Bloc36.CIEL + 8)
        assertTrue(u.all { it.isFinite() })
    }

    @Test
    fun `une silhouette nette se trouve, un degrade n'en a pas`() {
        val l = 160
        val h = 200
        fun image(sujet: Boolean) = IntArray(l * h) { i ->
            val x = i % l
            val y = i / l
            val dedans = sujet && (x - 80) * (x - 80) + (y - 100) * (y - 100) < 45 * 45
            if (dedans) 0xFFE04020.toInt() else (0xFF000000.toInt() or ((40 + y / 4) shl 8) or (120 + y / 4))
        }
        val s = Silhouette.chercher(image(true), l, h)
        assertTrue("contour ${s.longueur}", s.longueur in 1.0f..1.8f)
        assertEquals(0.4f, s.centreX, 0.03f)
        assertEquals(0.5f, s.centreY, 0.03f)
        assertTrue("dedans", s.champ[(100 * l + 80) * 4] < -0.15f)
        assertTrue("dehors", s.champ[(5 * l + 5) * 4] > 0.3f)
        assertEquals(0f, Silhouette.chercher(image(false), l, h).longueur, 0f)
    }

    @Test
    fun `les couleurs tirees d'une image restent vives`() {
        val rouge = LecteurDImages.dominante(IntArray(900) { if (it % 3 == 0) 0xFFC01020.toInt() else 0xFF202020.toInt() })
        assertTrue(rouge ushr 16 > 150 && (rouge and 0xFF) < 60)
        for (c in listOf(0x050505, 0x0A1430, 0xFFFFFF, 0x802010)) for (p in LecteurDImages.paire(c)) {
            assertTrue(maxOf(p ushr 16 and 255, p ushr 8 and 255, p and 255) > 150)
        }
    }

    @Test
    fun `la finesse baisse vite, remonte lentement et suit la chaleur`() {
        val a = Allure(HashMap())
        a.entrer("x")
        val depart = a.palier
        repeat(60) { a.avancer(1f / 20f) }
        assertTrue(a.palier.points < depart.points)
        // Une carte graphique au repos : l'image retrouve sa finesse, au bout d'un moment.
        repeat(60 * 120) { i ->
            a.avancer(1f / a.images)
            if (i % 30 == 0) a.peser(0.002f)
        }
        assertEquals("Haute", a.palier.nom)
        a.chaleur = 3
        assertFalse(a.palier.effets)
        // Une finesse qui n'a pas tenu n'est pas reprise aussitôt.
        val c = Allure(HashMap()).apply { entrer("z") }
        repeat(60 * 5) { c.avancer(1f / 60f) }
        assertEquals("Haute", c.palier.nom)
        repeat(25) { c.avancer(1f / 25f) }
        val tenue = c.palier.nom
        repeat(60 * 60) { c.avancer(1f / c.images) }
        assertEquals("Légère" to "Moyenne", tenue to c.palier.nom)
        // Trop lourde : plusieurs crans d'un coup, une seule fois.
        val b = Allure(HashMap()).apply { entrer("y") }
        repeat(2) { b.peser(0.050f) }
        assertEquals("Économe", b.palier.nom)
        assertEquals(30, b.images)
        assertTrue(b.echelle(1220, 2000) in 0.4f..0.5f)
    }
}
