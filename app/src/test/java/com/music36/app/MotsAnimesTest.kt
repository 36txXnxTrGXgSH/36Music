package com.music36.app

import android.app.Application
import android.content.Context
import android.util.Half
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.Mots
import com.music36.app.data.PlaceMots
import com.music36.app.data.ProfondeurMots
import com.music36.app.data.QuandMots
import com.music36.app.visuels.Consigne
import com.music36.app.visuels.EFFETS_DE_TEXTE
import com.music36.app.visuels.Ecrit
import com.music36.app.visuels.Emploi
import com.music36.app.visuels.MotsAnimes
import com.music36.app.visuels.Photo
import com.music36.app.visuels.Planche
import com.music36.app.visuels.POLICES
import com.music36.app.visuels.RAYONS_TEXTE
import com.music36.app.visuels.Silhouette
import com.music36.app.visuels.Son
import com.music36.app.visuels.STYLES_TEXTE
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Les mots animés, sans carte graphique : réglages, lettres, enchaînement et place des mots. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = Application::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class MotsAnimesTest {
    private val c: Context = ApplicationProvider.getApplicationContext()

    private fun planche(
        texte: String, police: Int = 0, lignes: Int = 3, brouille: Boolean = false, format: Float = 1.05f
    ) = Planche.preparer(c, texte, police, lignes, brouille, format)

    /** Distance au contour, en cadratins, au point ([x], [y]) de la case de la lettre [n], de 0 à 1. */
    private fun Planche.distance(n: Int, x: Float, y: Float): Float {
        val l = lettres[n]
        val a = ((l.u + x * l.largeur) * largeur).toInt().coerceIn(0, largeur - 1)
        val b = ((l.v + y * l.hauteur) * hauteur).toInt().coerceIn(0, hauteur - 1)
        return Half.toFloat(distances[b * largeur + a])
    }

    @Test
    fun `les reglages se relisent, meme avec des separateurs dans le texte`() {
        val m = Mots(
            QuandMots.PARFOIS, "nuit | jour, été", true, 32, PlaceMots.BAS, ProfondeurMots.IMAGE, 120, 5, false, 7, true
        )
        assertEquals(m, Mots.lire(m.ecrire()))
        assertEquals(Mots(), Mots.lire(null))
        assertEquals(Mots(), Mots.lire("n'importe quoi"))
        assertEquals(listOf("un", "deux trois", "4"), Mots(texte = " un, deux trois ;;\n4,").liste)
    }

    @Test
    fun `chaque effet est dans un seul rayon du menu`() {
        assertEquals((1..28).toList(), RAYONS_TEXTE.flatMap { it.second.toList() }.sorted())
        assertEquals(29, STYLES_TEXTE.size)
        assertEquals(EFFETS_DE_TEXTE.size, EFFETS_DE_TEXTE.map { it.fichier }.distinct().size)
        assertTrue(EFFETS_DE_TEXTE.all { it.police in POLICES.indices })
    }

    @Test
    fun `une lettre est pleine dedans, vide dehors`() {
        val p = planche("O")!!
        assertEquals(1, p.lettres.size)
        // Le coin de la case, le trou du O, et son trait à gauche, au milieu de la hauteur.
        assertTrue(p.distance(0, 0.01f, 0.01f) > 0.1f)
        assertTrue(p.distance(0, 0.5f, 0.5f) > 0.02f)
        assertTrue((1..60).minOf { p.distance(0, it / 120f, 0.5f) } < -0.05f)
        // Une distance ne saute jamais : deux points voisins de la planche diffèrent d'un point au plus.
        val finesse = p.lettres[0].largeur * p.largeur / (2 * p.lettres[0].demiX)
        val n = (p.lettres[0].largeur * p.largeur).toInt()
        for (x in 1 until n) {
            val d = Half.toFloat(p.distances[p.hauteur / 2 * p.largeur + x]) -
                Half.toFloat(p.distances[p.hauteur / 2 * p.largeur + x - 1])
            // Le zéro est franchi sans marche : le contour passe entre les deux points.
            assertTrue("$x : $d", abs(d) < 2.2f / finesse)
        }
    }

    @Test
    fun `chaque police ecrit les accents`() {
        for (n in POLICES.indices) {
            val p = planche("Été où ça", n)
            assertNotNull(POLICES[n].nom, p)
            assertEquals(POLICES[n].nom, 7, p!!.lettres.size)
            assertTrue(POLICES[n].nom, p.largeur <= 2_048 && p.large > 0.5f && p.haut > 0.5f)
        }
    }

    @Test
    fun `un texte long passe a la ligne et reste centre`() {
        val p = planche("les enfants du siècle")!!
        assertTrue(p.lignes in 2..3)
        assertTrue(abs(p.lettres.minOf { it.x - it.demiX } + p.lettres.maxOf { it.x + it.demiX }) < 0.02f)
        assertEquals(1, planche("les enfants du siècle", lignes = 1)!!.lignes)
        // Un écran étroit coupe davantage.
        assertTrue(planche("les enfants du siècle", format = 0.5f)!!.lignes >= p.lignes)
        // Chaque colonne désigne une lettre de sa ligne.
        for (r in 0 until p.lignes) for (k in 0 until 64) {
            val ou = r * 64 + k
            val n = p.colonnes[ou / 4] ushr (ou % 4 * 8) and 0xFF
            assertTrue(n < p.lettres.size && abs(p.lettres[n].y - p.rangees[r * 4]) < 0.5f)
        }
    }

    @Test
    fun `un texte trop long est coupe, un texte sans dessin est refuse`() {
        assertTrue(planche("a".repeat(300))!!.lettres.size <= Planche.PLUS)
        assertNull(planche("   "))
        assertNull(planche(""))
        val p = planche("volets", brouille = true)!!
        assertEquals(8, p.reserve)
        assertEquals(14, p.lettres.size)
    }

    @Test
    fun `les donnees tiennent dans le bloc du shader`() {
        val b = ByteBuffer.allocateDirect(Ecrit.OCTETS).order(ByteOrder.nativeOrder())
        assertEquals(101 * 16, Ecrit.OCTETS)
        Ecrit(0, planche("a".repeat(60), brouille = true)!!).ranger(b, 1f)
        assertEquals(Ecrit.OCTETS, b.limit())
        assertEquals(Planche.PLUS.toFloat(), b.getFloat(0), 0f)
        assertEquals(0.84f, Ecrit(0, planche("minuit")!!).let { it.cadratin(1f) * it.planche.large }, 0.01f)
    }

    /** Les mots d'un morceau, avec [n] basses de deux par seconde. Rend le mot et l'effet à chaque image. */
    private fun suivre(
        m: MotsAnimes, d: Consigne, secondes: Float, son: Son = Son(), emploi: Emploi = Emploi.ECRAN,
        tour: (Float) -> Int? = { null }
    ): List<Ecrit?> = (0 until (secondes * 50).toInt()).map { i ->
        if (i % 25 == 24) son.nombreBasses++
        m.avancer(d, son, 0.02f, tour(i / 50f), emploi, { true }, { true })
    }

    private val demandes = ArrayList<String>()
    private fun mots() = MotsAnimes(lancer = { it() }) { texte, _, lignes, brouille, format ->
        demandes += texte
        planche(texte, 0, lignes, brouille, format)
    }

    @Test
    fun `les mots changent toutes les quatre basses, dans l'ordre, avec un autre effet`() {
        val m = mots()
        val vus = suivre(m, Consigne(Mots(QuandMots.TOUJOURS, "un,deux,trois", toutes = 4), "", "", 0), 12f)
        assertTrue(vus.drop(1).all { it != null })
        val suite = vus.filterNotNull().distinctBy { it.numero }
        assertTrue("${suite.size}", suite.size in 5..7)
        for (i in 1 until suite.size) assertTrue(suite[i].effet != suite[i - 1].effet)
        assertEquals(listOf("UN", "DEUX", "TROIS"), demandes.take(3))
    }

    @Test
    fun `sans mots choisis, le titre raccourci puis l'artiste`() {
        suivre(mots(), Consigne(Mots(QuandMots.TOUJOURS, toutes = 4), "Minuit (feat. Untel) [Remix]", "Alba", 0), 5f)
        assertEquals(listOf("MINUIT", "ALBA"), demandes.take(2))
        demandes.clear()
        suivre(mots(), Consigne(Mots(QuandMots.TOUJOURS), "", "", 3), 1f)
        assertEquals("36MUSIC", demandes.first())
    }

    @Test
    fun `de temps en temps, les mots viennent et repartent`() {
        val vus = suivre(mots(), Consigne(Mots(QuandMots.PARFOIS, "un,deux", toutes = 64), "", "", 0), 60f)
        assertTrue(vus.count { it == null } > 300)
        assertTrue(vus.count { it != null } > 300)
        assertTrue(vus.filterNotNull().any { it.visible in 0.01f..0.99f })
    }

    @Test
    fun `changer d'effet se voit tout de suite, et un mot sans dessin est saute`() {
        val m = mots()
        val son = Son()
        suivre(m, Consigne(Mots(QuandMots.TOUJOURS, "un", toutes = 64), "", "", 3), 1f, son)
        val apres = suivre(m, Consigne(Mots(QuandMots.TOUJOURS, "un", toutes = 64), "", "", 9), 1f, son)
        assertEquals(8, apres.last()!!.effet)
        val vus = suivre(mots(), Consigne(Mots(QuandMots.TOUJOURS, "\u200B,deux", toutes = 4), "", "", 0), 4f)
        assertNotNull(vus.last())
    }

    @Test
    fun `dans le diaporama, le mot change avec l'image`() {
        val vus = suivre(
            mots(), Consigne(Mots(QuandMots.TOUJOURS, "un,deux,trois"), "", "", 0), 9f, emploi = Emploi.PHOTO
        ) { (it / 3f).toInt() }
        val numeros = vus.map { it?.numero ?: 0 }
        assertEquals(1, numeros[140])
        assertEquals(2, numeros[160])
        assertEquals(3, numeros.last())
    }

    /** Une photo de [l] sur [h] points, au personnage centré, large du tiers de l'image. */
    private fun photo(l: Int, h: Int, sujet: Boolean): Photo {
        val b = android.graphics.Bitmap.createBitmap(l, h, android.graphics.Bitmap.Config.ARGB_8888)
        val s = Silhouette(l, h, FloatArray(l * h * 4) { i ->
            val x = (i / 4 % l) / l.toFloat()
            val y = (i / 4 / l) / h.toFloat()
            if (i % 4 == 0 && sujet && x in 0.33f..0.67f && y > 0.3f) -1f else 1f
        }, if (sujet) 2f else 0f, 0.5f, 0.6f)
        return Photo(b, s, 0)
    }

    @Test
    fun `dans une photo, le mot passe derriere le personnage s'il reste lisible`() {
        val m = mots()
        val d = Consigne(Mots(QuandMots.TOUJOURS, "minuit"), "", "", 1)
        val e = suivre(m, d, 1f).last()!!
        m.dansLaPhoto(e, d, photo(60, 60, true), 1f)
        assertTrue(e.derriere)
        assertTrue(e.y in 0.1f..0.9f)
        m.dansLaPhoto(e, d, photo(60, 60, false), 1f)
        assertFalse(e.derriere)
        val devant = Consigne(d.mots.copy(profondeur = ProfondeurMots.DEVANT), "", "", 1)
        m.dansLaPhoto(e, devant, photo(60, 60, true), 1f)
        assertFalse(e.derriere)
    }

    @Test
    fun `derriere l'image, la photo retrecit puis revient`() {
        val m = mots()
        val d = Consigne(Mots(QuandMots.TOUJOURS, "minuit", place = PlaceMots.BAS), "", "", 1)
        val p = photo(60, 60, false)
        var carte = floatArrayOf()
        for (e in suivre(m, d, 3f, emploi = Emploi.FOND)) m.derriereLaPhoto(e, d, p, 1f, 0.02f)?.let { carte = it.carte!! }
        assertTrue("${carte.toList()}", carte[3] < 0.75f && carte[1] in 0f..0.16f)
        var images = 0
        while (m.remettre(0.02f) != null) images++
        assertTrue("$images", images in 20..150)
    }
}
