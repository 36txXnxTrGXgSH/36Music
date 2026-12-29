package com.music36.app.visuels.plateforme

import com.music36.app.visuels.Ciel
import com.music36.app.visuels.Lieu
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin
import kotlin.math.sqrt

/** Les dix décors, et les couleurs de leur sol : bordure claire et foncée, terre et motifs, tuyaux. */
internal enum class Decor(clair: Int, fonce: Int, terre: Int, motif: Int, tuyau: Int) {
    PRAIRIE(0x8ee04a, 0x3fa53a, 0xd99a55, 0xb87840, 0x35b050),
    SOUTERRAIN(0x8a7fd0, 0x5b4fa0, 0x4a3f78, 0x372e5e, 0xd08a3a),
    NEIGE(0xffffff, 0xb8dcf8, 0x8fa8d8, 0x7088c0, 0x4f8fe0),
    FORET(0x4fa878, 0x2a6a58, 0x5a4a5c, 0x463848, 0x8a5fc0),
    DESERT(0xffe08a, 0xe8a850, 0xd88a48, 0xbc6f38, 0x3fa070),
    CHATEAU(0xb8b8c8, 0x80809a, 0x6a6a82, 0x55556c, 0xc04848),
    CIEL(0xffffff, 0xd8e8ff, 0xf0f4ff, 0xc8dcf8, 0xffb050),
    PLAGE(0xfff0b0, 0xf0c878, 0xe8b868, 0xd09c50, 0xff7a5a),
    VILLE(0xc8ccd8, 0x8e93a6, 0x5e6174, 0x4a4c5e, 0xe05a50),
    GOTHIQUE(0x7c9a86, 0x4c6660, 0x554c66, 0x423a52, 0x7a5a9a);

    val clair = c(clair)
    val fonce = c(fonce)
    val terre = c(terre)
    val motif = c(motif)
    val tuyau = c(tuyau)
    val ourlet = melanger(this.motif, ENCRE, 0.4f)

    /** Vrai sous le ciel : ni l'heure ni la pluie n'entrent dans la grotte ou le château. */
    val dehors: Boolean get() = this != SOUTERRAIN && this != CHATEAU

    /** Teinte que l'heure et le temps donnent aux couleurs de plein jour. */
    fun teinter(t: Toile, v: Vue) {
        if (!dehors) return t.sansTeinte()
        t.teinter(voie(v, 0.40f, 1.06f, 0.94f), voie(v, 0.47f, 0.82f, 0.95f), voie(v, 0.70f, 0.74f, 1f))
    }

    private fun voie(v: Vue, sombre: Float, chaud: Float, couvert: Float): Int {
        val gris = v.ciel.nuages * v.jour * 0.22f
        val k = (1 + (chaud - 1) * v.crepuscule) * (1 - v.nuit) + sombre * v.nuit
        return ((k * (1 - gris * (2 - couvert)) + 0.42f * v.lueur).coerceIn(0f, 1.5f) * 256).toInt()
    }

    companion object {
        private val PAR_LIEU = arrayOf(
            arrayOf(PRAIRIE, DESERT, NEIGE), arrayOf(PLAGE, CIEL), arrayOf(VILLE),
            arrayOf(FORET, SOUTERRAIN), arrayOf(GOTHIQUE, CHATEAU)
        )

        /** Décor d'un pays ; [tour] alterne ceux qui lui conviennent. */
        fun de(lieu: Lieu, tour: Int): Decor = PAR_LIEU[lieu.ordinal].let { it[tour % it.size] }
    }
}

/** Ce qui bouge derrière : chemin parcouru, spectre, temps, ciel. Un seul objet, relu à chaque image. */
internal class Vue {
    var chemin = 0.0
    var bandes = FloatArray(0)
    var temps = 0f
    val ciel = Ciel()
    var jour = 1f
        private set
    var nuit = 0f
        private set
    var crepuscule = 0f
        private set
    var lueur = 0f
        private set
    /** Sommets du relief en cours. */
    var sommets = FloatArray(16)

    fun regler(chemin: Double, bandes: FloatArray, temps: Float, c: Ciel) {
        this.chemin = chemin
        this.bandes = bandes
        this.temps = temps
        ciel.copier(c)
        jour = c.jour; nuit = 1 - jour; crepuscule = c.crepuscule; lueur = c.lueur
    }

    /** Niveau d'un relief, selon sa bande du spectre. */
    fun niveau(k: Long): Float =
        if (bandes.isEmpty()) 0f else bandes[Math.floorMod(k * 7, bandes.size * 3L / 4).toInt()]

    fun niveau(k: Int): Float = niveau(k.toLong())
}

internal fun hasard(k: Long, sel: Int): Float = tirage(0, k, sel.toLong())

/** Rangée d'objets répétés à une vitesse donnée : appelle [f] avec le rang et la place à l'écran. */
internal inline fun aligner(
    l: Int, chemin: Double, vitesse: Double, pas: Int, large: Int, f: (Long, Int) -> Unit
) {
    val parti = Math.round(chemin * vitesse)
    val dernier = Math.floorDiv(parti + l + large, pas.toLong())
    var k = Math.floorDiv(parti - large, pas.toLong())
    while (k <= dernier) {
        f(k, (k * pas - parti).toInt())
        k++
    }
}

/**
 * Relief continu : pour chaque colonne, la plus haute des bosses voisines. Hauteur au [repos], part
 * tirée [auSort], part de [musique].
 */
internal fun relief(
    t: Toile, v: Vue, vitesse: Double, pas: Int, base: Int, repos: Float, auSort: Float, musique: Float,
    plein: Int, pale: Int, pointu: Boolean = false, raye: Boolean = false
) {
    val parti = Math.round(v.chemin * vitesse)
    val premier = Math.floorDiv(parti, pas.toLong()) - 1
    val n = t.l / pas + 4
    if (v.sommets.size < n) v.sommets = FloatArray(n)
    val sommets = v.sommets
    for (i in 0 until n) {
        sommets[i] = repos + auSort * hasard(premier + i, 1) + musique * v.niveau(premier + i)
    }
    val trait = melanger(plein, ENCRE, 0.55f)
    var avant = Int.MIN_VALUE
    for (x in 0 until t.l) {
        val la = x + parti
        val pres = (Math.floorDiv(la, pas.toLong()) - premier).toInt()
        var haut = 0f
        for (i in max(0, pres - 1) until min(n, pres + 2)) {
            val d = (la.toFloat() / pas - ((premier + i).toFloat() + 0.5f)) / 0.92f
            if (abs(d) < 1f) haut = max(haut, sommets[i] * if (pointu) 1 - abs(d) else sqrt(1 - d * d))
        }
        val y = base - haut.roundToInt()
        t.rect(x, y, 1, t.h - y, if (raye && Math.floorMod(la, 24L) < 5) pale else plein)
        t.rect(x, y, 1, 3, pale)
        // Le trait suit la pente : épais là où elle est raide.
        if (avant == Int.MIN_VALUE) avant = y
        t.rect(x, min(y, avant) - 1, 1, abs(y - avant) + 1, trait)
        avant = y
    }
}

private val BOUFFEES = intArrayOf(-14, 2, 6, -6, -3, 9, 6, -2, 8, 15, 2, 6)

internal fun nuage(t: Toile, x: Int, y: Int, taille: Int, couleur: Int, bord: Int) {
    for (plus in 1 downTo 0) {
        for (i in BOUFFEES.indices step 3) {
            t.disque(
                x + BOUFFEES[i] * taille / 8, y + BOUFFEES[i + 1] * taille / 8,
                BOUFFEES[i + 2] * taille / 8 + plus, if (plus == 1) bord else couleur
            )
        }
    }
    t.rect(x - 15 * taille / 8, y + 6 * taille / 8, 31 * taille / 8, 2, bord)
}

internal fun nuages(t: Toile, v: Vue, couleur: Int, bord: Int) {
    aligner(t.l, v.chemin + v.temps.toDouble() * 24, 0.08, 92, 40) { k, x ->
        // Ils se multiplient quand le temps se couvre.
        if (hasard(k, 13) <= 0.45f + v.ciel.nuages * 0.6f) {
            val y = 18 + (hasard(k, 9) * (46 + t.rab)).toInt()
            nuage(t, x, y, 6 + (hasard(k, 10) * 5).toInt(), couleur, bord)
        }
    }
}

private fun etoiles(t: Toile, v: Vue, part: Float, bas: Int) {
    for (k in 0L until 70L) {
        // Elles s'allument une à une quand le soir tombe.
        if (hasard(k, 4) > part) continue
        val x = (hasard(k, 5) * t.l).toInt()
        val y = (hasard(k, 6) * bas).toInt()
        val vif = sin(v.temps * (1 + hasard(k, 7) * 2) + hasard(k, 8) * 6) + v.niveau(k) * 0.4f
        t.point(x, y, if (vif > 0.2f) BLANC else c(0x9a9ad0))
        if (vif > 1.05f) {
            t.point(x + 1, y, c(0xb8c8ff)); t.point(x - 1, y, c(0xb8c8ff))
            t.point(x, y + 1, c(0xb8c8ff)); t.point(x, y - 1, c(0xb8c8ff))
        }
    }
}

/** Couleur de plein jour portée à l'heure et au temps qu'il fait. */
private fun aLHeure(v: Vue, jour: Int, sombre: Int, chaud: Int, gris: Int, k: Float): Int {
    val a = melanger(melanger(c(jour), c(sombre), v.nuit), c(chaud), v.crepuscule * k)
    val couvert = melanger(c(gris), c(0x14172a), v.nuit)
    val b = melanger(a, couvert, v.ciel.nuages * v.ciel.nuages * 0.85f)
    return melanger(b, c(0xb8c4f0), v.lueur * 0.55f)
}

/** Ciel de plein jour, porté à l'heure qu'il est, avec ses astres et sa foudre. */
internal fun ciel(t: Toile, v: Vue, haut: Int, bas: Int, base: Int) = t.luire {
    val s = v.ciel
    val l = t.l
    val zenith = aLHeure(v, haut, 0x0a0f2c, 0x6a4a98, 0x76869c, 0.75f)
    t.degrade(zenith, aLHeure(v, bas, 0x2a3468, 0xff9a58, 0xb4becb, 0.95f))
    val clair = 1 - s.nuages
    if (v.nuit > 0.1f) etoiles(t, v, v.nuit * (0.15f + clair), base - 30)
    val soleil = s.haut
    if (soleil > -0.3f && clair > 0.1f) {
        val x = l / 2 + ((s.heure - 0.5f) * 1.5f * l).toInt()
        val y = base - 8 - (soleil * 0.74f * base).toInt()
        val or = melanger(c(0xfff2a8), c(0xffa050), v.crepuscule)
        t.disque(x, y, 19 + (v.niveau(1) * 3).toInt(), melanger(zenith, or, 0.35f * clair))
        t.disque(x, y, 14, or)
        t.disque(x - 3, y - 4, 6, melanger(or, BLANC, 0.5f))
    }
    if (soleil < 0.2f) {
        val x = l / 2 + (((s.heure + 0.5f) % 1f - 0.5f) * 1.5f * l).toInt()
        val y = base - 8 - (-soleil * 0.70f * base).toInt()
        t.disque(x, y, 14, melanger(c(0xf8f0c8), c(0x6a7090), s.nuages * 0.7f))
        t.disque(x + 6, y - 4, 12, zenith)
    }
    // La foudre tombe derrière les reliefs.
    if (v.lueur > 0.05f) foudre(t, s.eclair.toLong(), base)
}

private fun foudre(t: Toile, k: Long, base: Int) {
    var x = (hasard(k, 11) * t.l).toInt()
    var n = 0
    for (y in 0 until base step 9) {
        val suite = x + ((hasard(k * 64 + n, 12) - 0.5f) * 22).toInt()
        for (j in 0 until 9) {
            val ici = x + (suite - x) * j / 9
            t.rect(ici - 1, y + j, 3, 1, c(0xc8d4ff))
            t.point(ici, y + j, BLANC)
        }
        if (n == 5) for (j in 0 until 34) t.rect(suite + j * 2 / 3, y + j, 2, 1, c(0xa8b8f0))
        x = suite
        n++
    }
}
