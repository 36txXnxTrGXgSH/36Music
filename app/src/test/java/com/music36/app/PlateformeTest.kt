package com.music36.app

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.GROSSE_CAISSE
import com.music36.app.analyse.Humeur
import com.music36.app.analyse.Passage
import com.music36.app.visuels.Ciel
import com.music36.app.visuels.Instant
import com.music36.app.visuels.Lieu
import com.music36.app.visuels.plateforme.CROCHE
import com.music36.app.visuels.plateforme.Case
import com.music36.app.visuels.plateforme.ChoixDecor
import com.music36.app.visuels.plateforme.Decor
import com.music36.app.visuels.plateforme.ENCRE
import com.music36.app.visuels.plateforme.HEROS
import com.music36.app.visuels.plateforme.METRONOME
import com.music36.app.visuels.plateforme.NOTE
import com.music36.app.visuels.plateforme.Niveau
import com.music36.app.visuels.plateforme.Plateforme
import com.music36.app.visuels.plateforme.Scene
import com.music36.app.visuels.plateforme.Terrain
import com.music36.app.visuels.plateforme.Toile
import com.music36.app.visuels.plateforme.Voyage
import com.music36.app.visuels.plateforme.Vue
import com.music36.app.visuels.plateforme.encre
import com.music36.app.visuels.plateforme.foulee
import com.music36.app.visuels.plateforme.placeDuHeros
import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.io.File
import java.util.zip.CRC32
import java.util.zip.DeflaterOutputStream
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.sin
import org.junit.Assert.assertArrayEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class PlateformeTest {

    private fun carte(
        bpm: Float, graine: Long, decalage: Int = 700, premier: Int = 1, passages: List<Passage> = emptyList()
    ): CarteMorceau {
        val ecart = 60_000f / bpm
        return CarteMorceau(
            180_000, -14f, 1f, bpm, 1f,
            IntArray((170_000 / ecart).toInt()) { decalage + (it * ecart).toInt() },
            premier, emptyList(), 50, ByteArray(0), graine, passages = passages
        )
    }

    private val chanson = carte(120f, 21, 0, 0, listOf(
        Humeur.CALME, Humeur.MONTEE, Humeur.PLEIN, Humeur.RELACHE, Humeur.MONTEE, Humeur.PLEIN, Humeur.CALME,
        Humeur.PLEIN
    ).mapIndexed { i, h -> Passage(i * 16_000, h, 0, 120) })

    private val bandes = FloatArray(64) { 0.3f + 0.4f * abs(sin(it * 0.7f)) }

    private fun Terrain.vers(c: CarteMorceau?, secondes: Double, horloge: Double, d: ChoixDecor) = avancer(
        Niveau(c?.graine ?: 9, c), secondes, horloge, foulee(c?.bpm ?: 120f), 130, 254, d
    )

    /** Joue un moment du morceau, puis dessine ; [decor] : celui d'une case selon l'heure et son attente. */
    private fun jouer(
        de: Double, secondes: Double, t: Toile, ciel: Ciel = Ciel(), decor: (Double, Float) -> Decor
    ): Pair<Terrain, Scene> {
        val terrain = Terrain()
        val heros = placeDuHeros(t.l)
        for (k in 0..(secondes * 60).toInt()) {
            val s = k / 60.0
            terrain.avancer(Niveau(21, chanson), de + s, s, 64, heros, t.l - heros) { decor(s, it) }
        }
        val vue = Vue()
        vue.regler(terrain.chemin, bandes, (terrain.temps / 2).toFloat(), ciel)
        val scene = Scene(terrain, vue)
        scene.grave = 0.6f
        scene.pouls = 0.5f
        scene.vive = encre('P', 0)
        scene.dessiner(t)
        return terrain to scene
    }

    /** Écrit l'image en PNG, trois fois plus grande, si un dossier est donné dans RENDUS. */
    private fun garder(px: IntArray, l: Int, h: Int, nom: String) {
        val dossier = System.getProperty("RENDUS") ?: System.getenv("RENDUS") ?: return
        val lignes = ByteArrayOutputStream()
        DataOutputStream(DeflaterOutputStream(lignes)).use { s ->
            for (y in 0 until h * 3) {
                s.writeByte(0)
                for (x in 0 until l * 3) s.writeInt(Integer.rotateLeft(px[y / 3 * l + x / 3], 8))
            }
        }
        val fichier = File(dossier).apply { mkdirs() }.resolve("$nom.png")
        DataOutputStream(fichier.outputStream().buffered()).use { s ->
            fun bloc(sorte: String, contenu: ByteArray) {
                val tout = sorte.toByteArray() + contenu
                s.writeInt(contenu.size)
                s.write(tout)
                s.writeInt(CRC32().apply { update(tout) }.value.toInt())
            }
            s.writeLong(-0x76afb1b8f2f5e5f6L)
            // Huit bits par voie, rouge vert bleu et transparence.
            val entete = ByteArrayOutputStream()
            DataOutputStream(entete).run {
                writeInt(l * 3); writeInt(h * 3); writeInt(0x08060000); writeByte(0)
            }
            bloc("IHDR", entete.toByteArray())
            bloc("IDAT", lignes.toByteArray())
            bloc("IEND", ByteArray(0))
        }
    }

    private fun ciel(heure: Float, nuages: Float = 0.15f, pluie: Float = 0f) = Ciel().also {
        it.heure = heure; it.nuages = nuages; it.pluie = pluie
    }

    private fun instant(t: Double, c: CarteMorceau?, variante: Int = 0) = Instant().apply {
        temps = t
        position = t
        duree = 180.0
        dt = 1 / 30f
        enLecture = true
        titre = "Un titre"
        carte = c
        this.variante = variante
        moment.lire(c, t)
        couleurs[0] = 0x2fb8e8
        bandes.copyInto(son.bandes)
        son.energie = 0.4f
        son.grave = 0.5f
        son.temps = 1 - (t * 2 % 1).toFloat()
        son.nombreFrappes[GROSSE_CAISSE] = (t * 2).toInt()
    }

    @Test
    fun `les dessins sont des rectangles de couleurs connues`() {
        for (d in listOf(*HEROS, *METRONOME, *CROCHE, NOTE)) {
            for (rang in d) {
                assertEquals(d[0].length, rang.length)
                assertTrue(rang, rang.all { it == '.' || encre(it, ENCRE) != 0 })
            }
        }
    }

    @Test
    fun `rien n'est dessine hors de la toile`() {
        val t = Toile(20, 10)
        t.rect(-5, -5, 100, 100, ENCRE)
        t.disque(0, 0, 40, -1)
        t.disque(300, -40, 5, ENCRE)
        t.poser(NOTE, -4, 5, ENCRE, haut = 0.5f, retourne = true)
        assertTrue(t.px.all { it ushr 24 == 255 })
    }

    @Test
    fun `les cases tombent sur les temps`() {
        val n = Niveau(3, carte(120f, 11))
        // Premier temps fort au deuxième temps : la case 4 commence là.
        assertEquals(4.0, n.temps(1.2), 0.001)
        assertEquals(1.2, n.secondes(4), 0.001)
        // Avant le premier temps et après le dernier, la course continue.
        assertTrue(n.temps(0.0) < n.temps(0.4) && n.temps(178.0) < n.temps(179.0))
    }

    @Test
    fun `un parcours contient de tout`() {
        val n = Niveau(5, carte(120f, 11))
        assertEquals(8, (0L until 400L).map { n.etape(it).sorte }.toSet().size)
        assertEquals(n.etape(77), n.etape(77))
    }

    @Test
    fun `le heros ne traverse jamais le sol`() {
        for (graine in 0L until 40L) {
            val c = carte(120f, graine)
            val terrain = Terrain()
            var avant = Float.NaN
            for (k in 0 until 60 * 32) {
                terrain.vers(c, k / 64.0, k / 64.0) { Decor.PRAIRIE }
                val y = terrain.pieds()
                val e = terrain.ici.etape
                assertTrue("graine $graine", y >= (if (terrain.phase >= 0.5) e.fin else e.debut) - 1)
                if (k > 0) assertTrue("graine $graine : saut brusque", abs(y - avant) < 9)
                avant = y
            }
        }
    }

    /** Autre morceau, avance rapide, carte en retard : ce qui est à l'écran reste, la course continue. */
    @Test
    fun `le niveau n'est jamais recharge`() {
        val chansons = listOf(null, carte(120f, 3), carte(92f, 4), carte(174f, 5), carte(70f, 6))
        val terrain = Terrain()
        var vus = emptyList<Pair<Long, Int>>()
        var chemin = 0.0
        var pieds = 0f
        val decors = mutableSetOf<Decor>()
        for (k in 0 until 60 * 150) {
            val horloge = k / 60.0
            val c = chansons[(horloge / 23).toInt() % 5]
            val secondes = horloge % 23 + doubleArrayOf(0.0, 61.3, 17.9, 90.2)[(horloge / 7).toInt() % 4]
            terrain.vers(c, secondes, horloge) { Decor.entries[(horloge / 20).toInt() % 10] }
            val x = terrain.chemin
            val y = terrain.pieds()
            if (k > 0) {
                assertTrue("à $horloge s : ${x - chemin} pixels d'un coup", x - chemin in 0.0..12.0)
                assertTrue("à $horloge s : héros déplacé", abs(y - pieds) < 13)
            }
            chemin = x
            pieds = y
            for ((la, haut) in vus) {
                if (la > x.toLong() - 130) assertEquals("à $horloge s : sol changé", haut, terrain.sol(la))
            }
            vus = (0 until 48).map { x.toLong() - 130 + it * 8 }.map { it to terrain.sol(it) }
            decors += terrain.ici.decor
            assertTrue(terrain.cases.zipWithNext().all { (a: Case, b: Case) -> a.etape.fin == b.etape.debut })
            assertTrue(terrain.cases.size < 40)
        }
        assertTrue("$decors", decors.size >= 6)
    }

    @Test
    fun `apres un raccord le heros se pose de nouveau sur les temps`() {
        val a = carte(120f, 1)
        val b = carte(100f, 2)
        val terrain = Terrain()
        for (k in 0 until 60 * 20) {
            val t = k / 60.0
            terrain.vers(if (t < 8) a else b, if (t < 8) t else t - 8, t) { Decor.PRAIRIE }
        }
        val brut = Niveau(2, b).temps(1_199 / 60.0 - 8)
        assertEquals(brut - floor(brut), terrain.phase, 0.001)
        assertTrue(abs(terrain.jeu) < 0.001)
    }

    @Test
    fun `chaque decor se dessine en entier et bouge`() {
        val ciels = listOf(ciel(0.45f), ciel(0.745f, 0.3f), ciel(0.95f), ciel(0.86f, 1f, 1f).also {
            it.eclair = 3; it.depuisEclair = 0.05f
        })
        for ((l, h) in listOf(384 to 216, 150 to 333)) for (d in Decor.entries) {
            for ((n, c) in ciels.withIndex()) {
                val t = Toile(l, h)
                jouer(16 + d.ordinal * 1.7, 1.0, t, c) { _, _ -> d }
                assertTrue("$d : trou dans l'image", t.px.all { it ushr 24 == 255 })
                garder(t.px, l, h, "$l-$d-$n")
                val avant = t.px.copyOf()
                jouer(16 + d.ordinal * 1.7, 1.15, t, c) { _, _ -> d }
                assertFalse(avant.contentEquals(t.px))
            }
        }
    }

    /** D'un décor à l'autre : le sol, le paysage et le ciel changent en avançant, jamais d'un coup. */
    @Test
    fun `un nouveau decor arrive par la droite`() {
        val vers = { t: Double, s: Float -> if (t + s > 6) Decor.VILLE else Decor.PRAIRIE }
        val t = Toile(384, 216)
        val haut = 384 * 14
        var avant: IntArray? = null
        for (k in 0 until 60) {
            jouer(10.0, 2 + k / 10.0, t, decor = vers)
            avant?.let { a ->
                val change = (0 until haut).count { i ->
                    (0..16 step 8).any { abs((a[i] shr it and 255) - (t.px[i] shr it and 255)) > 40 }
                }
                assertTrue("$change points du ciel changent d'un coup", change < haut * 0.2f)
            }
            if (k % 12 == 0) garder(t.px, 384, 216, "passage-$k")
            avant = t.px.copyOf()
        }
        assertTrue(jouer(10.0, 11.0, t, decor = vers).first.cases.all { it.decor == Decor.VILLE })
    }

    @Test
    fun `plusieurs decors a la fois gardent chacun leur place`() {
        val tour = listOf(Decor.NEIGE, Decor.DESERT, Decor.VILLE, Decor.PLAGE)
        val t = Toile(384, 216)
        val (_, s) = jouer(10.0, 9.0, t) { h, _ -> tour[h.toInt() % 4] }
        assertTrue(s.nombre >= 3)
        for (i in 1 until s.nombre) {
            assertTrue(s.debuts[i - 1] < s.debuts[i])
            assertNotEquals(s.decors[i - 1], s.decors[i])
        }
        garder(t.px, 384, 216, "plusieurs")
    }

    @Test
    fun `un pays garde son decor jusqu'a ce qu'on le quitte`() {
        val v = Voyage()
        fun aller(vers: Lieu, dans: Float): Pair<Decor, Decor> {
            v.suivre(Ciel().also { it.vers = vers; it.frontiere = dans })
            return v.ici to v.ensuite
        }
        val a = aller(Lieu.CAMPAGNE, -1f)
        assertEquals(a.first, a.second)
        val b = aller(Lieu.VILLE, 14f)
        assertEquals(a.second to Decor.VILLE, b)
        assertEquals(a.second, v.dans(13f))
        assertEquals(Decor.VILLE, v.dans(15f))
        assertEquals(b, aller(Lieu.VILLE, -9f))
        assertEquals(b.second, aller(Lieu.PARADIS, 14f).first)
        // Chaque décor finit par servir.
        assertEquals(10, Lieu.entries.flatMap { l -> (0 until 3).map { Decor.de(l, it) } }.toSet().size)
    }

    @Test
    fun `une image couchee fait 216 points de haut, une etroite 150 de large`() {
        val p = Plateforme()
        for ((format, l, h) in listOf(
            Triple(1.8f, 389, 216), Triple(0.45f, 150, 333), Triple(1f, 216, 216)
        )) {
            p.avancer(instant(1.0, chanson), format, true)
            assertEquals(l to h, p.largeur to p.hauteur)
            assertEquals(l * h, p.points.size)
        }
    }

    /** Le teint du héros ne sert à rien d'autre : on le reconnaît à lui. */
    private fun visage(p: Plateforme): Int {
        val x = placeDuHeros(p.largeur)
        var n = 0
        for (y in p.hauteur - 200 until p.hauteur - 38) for (i in x until x + 16) {
            if (p.points[y * p.largeur + i] == encre('S', 0)) n++
        }
        return n
    }

    /** Un réverbère allumé n'assombrit pas ce qui se voit derrière une couche transparente. */
    @Test
    fun `sans fond, la lumiere ne cache rien`() {
        val t = Toile(4, 4)
        t.lustrer(1, 1, -1, 0.5f)
        assertEquals(0, t.px[5])
        t.point(1, 1, ENCRE)
        t.lustrer(1, 1, -1, 0.5f)
        assertNotEquals(ENCRE, t.px[5])
    }

    @Test
    fun `une minute se joue dans tous les formats, le heros toujours visible`() {
        for (c in listOf(chanson, null)) for (format in floatArrayOf(0.45f, 1f, 1.8f)) {
            for (auFond in listOf(true, false)) {
                val p = Plateforme()
                for (k in 0 until 60 * 30) {
                    p.avancer(instant(k / 30.0, c), format, auFond)
                    assertTrue("format $format, image $k : héros caché", visage(p) >= 12)
                    if (auFond && k % 300 == 299) {
                        garder(p.points, p.largeur, p.hauteur, "jeu-${c != null}-$format-$k")
                    }
                }
                if (!auFond) {
                    assertEquals(0, p.points[0])
                    garder(p.points, p.largeur, p.hauteur, "transparent-$format")
                }
            }
        }
    }

    @Test
    fun `le meme morceau donne le meme parcours`() {
        fun image(c: CarteMorceau?): IntArray {
            val p = Plateforme()
            for (k in 0 until 20 * 30) p.avancer(instant(k / 30.0, c), 1.8f, true)
            return p.points
        }
        assertArrayEquals(image(chanson), image(chanson))
        assertArrayEquals(image(null), image(null))
        assertFalse(image(chanson).contentEquals(image(carte(120f, 22, 0, 0, chanson.passages))))
    }

    @Test
    fun `une image coute peu`() {
        for (format in floatArrayOf(0.45f, 1.8f)) {
            var pire = 0.0
            var somme = 0.0
            for (variante in 0..10) {
                val p = Plateforme()
                val e = instant(20.0, chanson, variante)
                fun tourner(n: Int) = repeat(n) {
                    e.temps += 1 / 60.0
                    e.position += 1 / 60.0
                    p.avancer(e, format, true)
                }
                tourner(200)
                val debut = System.nanoTime()
                tourner(300)
                val ms = (System.nanoTime() - debut) / 300 / 1e6
                pire = maxOf(pire, ms)
                somme += ms
            }
            println("Plateforme, format $format : %.2f ms en moyenne, %.2f au plus".format(somme / 11, pire))
            assertTrue("$pire ms", pire < 16)
        }
    }
}
