package com.music36.app.visuels.plateforme

import kotlin.math.PI
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/** Fond complet, du ciel aux collines proches. [sol] : hauteur du sol le plus bas. */
internal fun paysage(t: Toile, d: Decor, v: Vue, sol: Int) {
    val base = t.h - sol
    d.teinter(t, v)
    when (d) {
        Decor.PRAIRIE -> prairie(t, v, base)
        Decor.SOUTERRAIN -> souterrain(t, v, base)
        Decor.NEIGE -> neige(t, v, base)
        Decor.FORET -> foret(t, v, base)
        Decor.DESERT -> desert(t, v, base)
        Decor.CHATEAU -> chateau(t, v)
        Decor.CIEL -> surLesNuages(t, v, base)
        Decor.PLAGE -> plage(t, v, base)
        Decor.VILLE -> ville(t, v, base, sol)
        Decor.GOTHIQUE -> gothique(t, v, base)
    }
    t.sansTeinte()
}

private fun prairie(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x3f8ff0, 0xb8ecff, base)
    nuages(t, v, BLANC, c(0x9cc8f0))
    relief(t, v, 0.16, 118, base + 6, 46f, 34f, 34f, c(0x5cb8a8), c(0x84d8c0), raye = true)
    relief(t, v, 0.36, 84, base + 8, 18f, 22f, 26f, c(0x58b84c), c(0x8cdc60))
    aligner(t.l, v.chemin, 0.36, 61, 16) { k, x ->
        if (hasard(k, 3) < 0.6f) {
            arbre(t, x, base + 4, 6 + (hasard(k, 4) * 5).toInt(), c(0x3f9a48), c(0x7cd05c))
        }
    }
}

private val CRISTAUX = intArrayOf(c(0x4fe0e8), c(0xe86fd8), c(0x8f7fff))

private fun souterrain(t: Toile, v: Vue, base: Int) {
    t.degrade(c(0x120c26), c(0x2c2158))
    relief(t, v, 0.14, 70, base + 6, 40f, 60f, 26f, c(0x241b48), c(0x332a62), pointu = true)
    // Stalactites, puis cristaux qui luisent avec leur bande.
    aligner(t.l, v.chemin, 0.24, 34, 20) { k, x ->
        val long = 14 + (hasard(k, 1) * 46).toInt()
        for (j in 0 until long) {
            val moitie = (long - j) * 9 / long
            t.rect(x - moitie, j, moitie * 2 + 1, 1, if (j % 9 < 2) c(0x4a3f7c) else c(0x372d62))
        }
    }
    aligner(t.l, v.chemin, 0.42, 73, 24) { k, x ->
        val lueur = v.niveau(k)
        val couleur = CRISTAUX[(hasard(k, 2) * 2.99f).toInt()]
        cristal(t, x - 7, base, 14, 3, lueur, couleur)
        cristal(t, x, base, 24, 4, lueur, couleur)
        cristal(t, x + 7, base, 17, 3, lueur, couleur)
    }
}

private fun cristal(t: Toile, x: Int, base: Int, haut: Int, large: Int, lueur: Float, couleur: Int) {
    val h = haut + (lueur * 14).toInt()
    val plein = melanger(couleur, ENCRE, 0.45f - lueur * 0.4f)
    val reflet = melanger(couleur, BLANC, 0.6f)
    for (j in 0 until h) {
        val moitie = min(large, j / 2 + 1)
        val y = base + 6 - h + j
        t.rect(x - moitie - 1, y, moitie * 2 + 3, 1, ENCRE)
        t.rect(x - moitie, y, moitie * 2 + 1, 1, plein)
        t.point(x - moitie / 2, y, reflet)
    }
}

private fun neige(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x5a78c8, 0xdce8ff, base)
    relief(t, v, 0.10, 96, base + 8, 70f, 44f, 18f, c(0x8098d8), c(0xf4f8ff), pointu = true)
    relief(t, v, 0.30, 92, base + 8, 16f, 18f, 24f, c(0xc0d8f8), BLANC)
    aligner(t.l, v.chemin, 0.30, 47, 20) { k, x ->
        if (hasard(k, 3) < 0.75f) sapin(t, x, base + 5, 22 + (hasard(k, 4) * 18).toInt())
    }
}

private fun foret(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x6fa8a8, 0xd8ecc8, base)
    relief(t, v, 0.14, 104, base + 6, 44f, 30f, 30f, c(0x5c9a90), c(0x78b8a0))
    aligner(t.l, v.chemin, 0.30, 39, 26) { k, x ->
        val large = 5 + (hasard(k, 1) * 5).toInt()
        t.rect(x - large / 2 - 1, 0, large + 2, base + 8, c(0x2c2838))
        t.rect(x - large / 2, 0, large, base + 8, c(0x5c4c50))
        val y = (hasard(k, 2) * 26).toInt()
        t.disque(x, y, 21, c(0x2c6858))
        t.disque(x - 5, y - 4, 13, c(0x46906c))
    }
    // Lucioles, dès que le jour baisse.
    t.luire {
        aligner(t.l, v.chemin, 0.5, 29, 8) { k, x ->
            if (hasard(k, 14) < v.nuit && sin(v.temps * 1.9f + k * 1.3f) > -0.2f) {
                val y = base - 12 - (hasard(k, 3) * 74).toInt() + (sin(v.temps * 1.4f + k) * 7).toInt()
                t.disque(x, y, if (v.niveau(k) > 0.6f) 2 else 1, c(0xe8ff80))
            }
        }
    }
}

private fun desert(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0xf0a868, 0xffe8b8, base)
    relief(t, v, 0.12, 130, base + 6, 30f, 40f, 30f, c(0xd88858), c(0xf4b070), pointu = true)
    relief(t, v, 0.32, 108, base + 8, 12f, 16f, 26f, c(0xf0b868), c(0xffd888))
    aligner(t.l, v.chemin, 0.32, 71, 16) { k, x ->
        if (hasard(k, 3) < 0.6f) cactus(t, x, base + 3, 14 + (hasard(k, 4) * 12).toInt(), c(0x5aa868))
    }
}

private val VITRAIL = intArrayOf(c(0xff5f6a), c(0xffb84a), c(0x5fd07a), c(0x4fb0f0), c(0xb878f0))
private val VITRAIL_ETEINT = IntArray(5) { melanger(VITRAIL[it], ENCRE, 0.68f) }

private fun chateau(t: Toile, v: Vue) {
    t.rect(0, 0, t.l, t.h, c(0x2c2438))
    val parti = Math.round(v.chemin * 0.35).toDouble()
    // Les briques se comptent depuis le bas : une image plus haute en ajoute au-dessus.
    var y = t.rab % 12 - 12
    while (y < t.h) {
        val rang = y - t.rab
        t.rect(0, y, t.l, 1, c(0x211a2c))
        aligner(t.l, parti + Math.floorMod(rang / 12, 2) * 14, 1.0, 28, 2) { k, x ->
            t.rect(x, y, 1, 12, c(0x211a2c))
            if (hasard(k * 31 + rang, 2) < 0.12f) t.rect(x + 1, y + 1, 27, 11, c(0x352c44))
        }
        y += 12
    }
    val haut = t.rab
    aligner(t.l, v.chemin, 0.35, 168, 30) { _, x ->
        // Vitrail : ses carreaux suivent le spectre.
        t.disque(x, haut + 62, 19, ENCRE)
        t.rect(x - 19, haut + 62, 39, 50, ENCRE)
        for (i in 0 until 5) {
            val niveau = v.niveau(i * 2 + 1) * 8
            for (j in 0 until 8) {
                val bas = 102 - j * 8
                if (hypot(max(0, 62 - bas - 6).toDouble(), i * 7 - 14.0) > 17) continue
                t.rect(x - 17 + i * 7, haut + bas, 6, 7, if (niveau > j) VITRAIL[i] else VITRAIL_ETEINT[i])
            }
        }
    }
    aligner(t.l, v.chemin, 0.35, 84, 24) { k, x ->
        if (k % 2 != 0L) {
            // Torche.
            val h = 5 + (v.niveau(k) * 5).toInt() + (sin(v.temps * 15 + k) * 1.5f).toInt()
            t.disque(x, haut + 80 - h / 2, h + 7, c(0x4a3040))
            t.cadre(x - 2, haut + 82, 5, 15, c(0x8a5a38))
            t.disque(x, haut + 80 - h / 2, h / 2 + 2, c(0xff8a30))
            t.disque(x, haut + 81 - h / 3, h / 3 + 1, c(0xffe070))
        }
    }
}

private val ARC = intArrayOf(
    c(0xff7a8a), c(0xffb86a), c(0xffec80), c(0x8ae89a), c(0x7ac0ff), c(0xb898ff)
)

private fun surLesNuages(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x6a7fe8, 0xffd0e0, base)
    // Arc-en-ciel, une bande de spectre par couleur.
    for (i in ARC.indices) {
        arc(t, t.l / 2, base + 30, 118 - i * 6 + (v.niveau(i + 1) * 9).toInt(), 5, ARC[i])
    }
    nappe(t, v, 0.12, base - 34, 13, c(0xffe0f0))
    nappe(t, v, 0.24, base - 8, 16, BLANC)
}

private fun nappe(t: Toile, v: Vue, vitesse: Double, haut: Int, taille: Int, couleur: Int) {
    aligner(t.l, v.chemin, vitesse, 78, 50) { k, x ->
        val y = haut - (v.niveau(k) * 12).toInt() + (hasard(k, 1) * 16).toInt()
        nuage(t, x, y, taille, couleur, c(0xc8a8e8))
        t.rect(x - 38, y + taille, 78, t.h, couleur)
    }
}

private fun plage(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x38a8f0, 0xd8f8ff, base)
    nuages(t, v, BLANC, c(0xa8d8f0))
    val mer = base - 38
    t.rect(0, mer, t.l, t.h - mer, c(0x2890d0))
    aligner(t.l, v.chemin, 0.06, 210, 60) { k, x ->
        val haut = 20 + (hasard(k, 1) * 18).toInt()
        for (j in 0 until haut) {
            val moitie = sqrt(j * 26.0).toInt() + 3
            t.rect(x - moitie, mer - haut + j, moitie * 2, 1, c(0x58a890))
        }
    }
    // Vagues : leur crête suit la musique.
    for (rang in 0 until 6) {
        val y = mer + 3 + rang * 6
        val couleur = melanger(c(0x2890d0), c(0x60d8e0), rang / 6f)
        val parti = ((v.chemin * (0.08 + rang * 0.05)) % (2 * PI / 0.09)).toFloat()
        val creux = 1.5f + v.niveau(rang) * 4
        for (x in 0 until t.l) {
            val s = sin((x + parti) * 0.09f + v.temps * (1 + rang * 0.2f))
            val haut = y + (s * creux).toInt()
            t.rect(x, haut, 1, 7, couleur)
            if (s > 0.72f) t.point(x, haut, BLANC)
        }
    }
    aligner(t.l, v.chemin, 0.4, 97, 30) { k, x ->
        if (hasard(k, 2) < 0.7f) {
            palmier(t, x, base + 6, 40 + (hasard(k, 3) * 16).toInt(), sin(v.temps * 1.4f + k) * 2)
        }
    }
}

private val MURS = intArrayOf(c(0xb0685a), c(0x7a86a8), c(0xc89a6a), c(0x8a6a90))
private val NEONS = intArrayOf(c(0xff4f9a), c(0x40e0ff), c(0xffd040))

private fun ville(t: Toile, v: Vue, base: Int, sol: Int) {
    ciel(t, v, 0x5aa8ec, 0xf4dcc8, base)
    nuages(t, v, BLANC, c(0xb0c4dc))
    // Tours au loin, plus hautes quand leur bande monte.
    aligner(t.l, v.chemin, 0.10, 34, 30) { k, x ->
        val haut = 46 + (hasard(k, 1) * 62).toInt() + (v.niveau(k) * 14).toInt()
        val large = 22 + (hasard(k, 2) * 12).toInt()
        val y = base + 8 - haut
        t.rect(x, y, large, haut, c(0x8fa4c4))
        t.rect(x, y, 2, haut, c(0xb0c2dc))
        if (hasard(k, 3) > 0.6f) {
            t.rect(x + large / 2, y - 9, 1, 9, c(0x8fa4c4))
            if (sin(v.temps * 1.5f + k) > 0) {
                t.luire { t.rect(x + large / 2 - 1, y - 10, 2, 2, c(0xff5050)) }
            }
        }
        fenetres(t, v, k * 97, x + 4, y + 5, large - 6, haut - 12, 4, 6, 2, 3, c(0x7c92b4))
    }
    t.rect(0, base + 8, t.l, sol, c(0x5a5e70))
    aligner(t.l, v.chemin, 0.34, 76, 74) { k, x -> immeuble(t, v, k, x, base) }
}

/** Immeuble de la rue : briques, enseigne ou réservoir, boutique au pied. */
private fun immeuble(t: Toile, v: Vue, k: Long, x: Int, base: Int) {
    val haut = 58 + (hasard(k, 4) * 56).toInt()
    val large = 52 + (hasard(k, 5) * 22).toInt()
    val y = base + 8 - haut
    val mur = MURS[(hasard(k, 6) * 3.99f).toInt()]
    t.cadre(x, y, large, haut + 2, mur)
    t.rect(x - 2, y - 3, large + 4, 5, ENCRE)
    t.rect(x - 1, y - 2, large + 2, 3, melanger(mur, BLANC, 0.35f))
    fenetres(t, v, k * 131 + 7, x + 7, y + 9, large - 12, haut - 28, 11, 15, 7, 9, c(0x3c4a68))
    if (hasard(k, 7) < 0.4f) {
        t.cadre(x + 9, y - 19, 15, 14, c(0x9a6a48))
        t.rect(x + 7, y - 21, 19, 3, ENCRE)
        t.rect(x + 11, y - 5, 2, 3, ENCRE)
        t.rect(x + 20, y - 5, 2, 3, ENCRE)
    } else {
        // Enseigne : elle bat avec sa bande.
        val neon = NEONS[(hasard(k, 8) * 2.99f).toInt()]
        val couleur = if (v.niveau(k + 2) > 0.32f) neon else melanger(neon, ENCRE, 0.62f)
        t.cadre(x + large - 13, y + 8, 11, 34, c(0x26223a))
        t.luire {
            for (j in 0 until 4) {
                t.rect(x + large - 11, y + 11 + j * 8, 3 + (hasard(k * 5 + j, 9) * 4.9f).toInt(), 4, couleur)
            }
        }
    }
    t.cadre(x + 4, base - 6, large - 8, 14, c(0x4a4460))
    val lumiere = melanger(c(0x9ab8d0), c(0xffd890), v.nuit)
    t.luire { t.rect(x + 6, base - 4, large - 12, 9, melanger(lumiere, ENCRE, 0.15f * (1 - v.nuit))) }
    for (i in 0 until (large - 8) / 6) {
        t.rect(x + 4 + i * 6, base - 10, 6, 5, if (i % 2 == 0) c(0xf0f0f0) else mur)
    }
}

private val VEILLEUSES = intArrayOf(c(0xffd070), c(0xffb050), c(0x9ad8ff), c(0xff9ac0))

/**
 * Fenêtres d'un immeuble, tous les [dx] et [dy], de taille [fl] sur [fh]. Le soir elles s'allument une à
 * une, et suivent chacune leur bande.
 */
private fun fenetres(
    t: Toile, v: Vue, graine: Long, x: Int, y: Int, l: Int, h: Int, dx: Int, dy: Int, fl: Int, fh: Int,
    vitre: Int
) {
    val reflet = melanger(vitre, BLANC, 0.4f)
    for (sy in y..y + h - fh step dy) for (sx in x..x + l - fl step dx) {
        val k = graine * 64 + (sy - y) / dy * 16 + (sx - x) / dx
        if (hasard(k, 21) < v.nuit * 0.72f && v.niveau(k) > 0.20f * hasard(k, 22)) {
            val teinte = hasard(k, 23)
            t.luire { t.rect(sx, sy, fl, fh, VEILLEUSES[(teinte * teinte * 3.99f).toInt()]) }
        } else {
            t.rect(sx, sy, fl, fh, vitre)
            if (fl > 4) {
                t.rect(sx, sy, fl, 1, ENCRE)
                t.rect(sx + 1, sy + 2, 1, fh - 4, reflet)
            }
        }
    }
}

private val ROSACES = intArrayOf(c(0xff8a5a), c(0x8ac0ff), c(0xe08aff))

private fun gothique(t: Toile, v: Vue, base: Int) {
    ciel(t, v, 0x7a78a4, 0xd8c4cc, base)
    nuages(t, v, c(0xb8b0c8), c(0x8c86a4))
    // Cathédrales au loin : tours, flèches et rosaces.
    aligner(t.l, v.chemin, 0.11, 88, 80) { k, x ->
        val haut = 44 + (hasard(k, 1) * 30).toInt() + (v.niveau(k) * 10).toInt()
        t.rect(x + 12, base + 8 - haut * 2 / 3, 52, haut, c(0x6a6488))
        fleche(t, x + 8, base + 8, haut, 7)
        fleche(t, x + 36, base + 8, haut + 26, 5)
        fleche(t, x + 66, base + 8, haut + 6, 7)
        val y = base - 6 - haut * 2 / 5
        val teinte = ROSACES[(hasard(k, 2) * 2.99f).toInt()]
        t.luire {
            t.disque(x + 36, y, 5, melanger(teinte, ENCRE, 0.55f - v.niveau(k + 1) * 0.5f))
            t.rect(x + 36, y - 5, 1, 11, ENCRE)
            t.rect(x + 31, y, 11, 1, ENCRE)
        }
    }
    relief(t, v, 0.28, 88, base + 8, 24f, 30f, 36f, c(0x5a6e70), c(0x7c9488))
    // Grille du cimetière et arbres nus.
    aligner(t.l, v.chemin, 0.40, 9, 9) { k, x ->
        val y = base - if (Math.floorMod(k, 5L) == 0L) 44 else 40
        t.rect(x, y, 2, base - y, c(0x1c1828))
        t.rect(x - 1, y - 2, 4, 2, c(0x1c1828))
        t.rect(x, y - 4, 2, 2, c(0x1c1828))
    }
    t.rect(0, base - 34, t.l, 2, c(0x1c1828))
    t.rect(0, base - 18, t.l, 2, c(0x1c1828))
    aligner(t.l, v.chemin, 0.40, 113, 40) { k, x ->
        if (hasard(k, 3) < 0.7f) {
            arbreNu(t, x, base - 12, 62 + (hasard(k, 4) * 26).toInt(), hasard(k, 5) < 0.5f)
        }
    }
    // Brume au ras du sol.
    for (rang in 0 until 5) {
        val y = base - 30 + rang * 6
        aligner(t.l, v.chemin + v.temps.toDouble() * (9 + rang * 3), 0.45, 57, 50) { k, x ->
            val long = 22 + (hasard(k + rang * 71, 6) * 30).toInt()
            for (i in 0 until long step 2) t.point(x + i + rang % 2, y, c(0xc8c0d8))
        }
    }
}

private fun fleche(t: Toile, x: Int, bas: Int, haut: Int, moitie: Int) {
    val y = bas - haut
    val loin = c(0x6a6488)
    t.rect(x - moitie, y, moitie * 2 + 1, haut, loin)
    t.rect(x - moitie, y, 2, haut, c(0x8880a8))
    for (j in 0 until 26) t.rect(x - moitie * j / 26, y - 26 + j, moitie * j / 26 * 2 + 1, 1, loin)
    t.rect(x, y - 31, 1, 6, loin)
    t.rect(x - 2, y - 29, 5, 1, loin)
}

private fun arbreNu(t: Toile, x: Int, y: Int, haut: Int, retourne: Boolean) {
    val sens = if (retourne) -1 else 1
    branche(t, x, y, 0.06f, haut, 7, sens)
    branche(t, x + 2 * sens, y - haut * 2 / 5, 0.85f, haut * 2 / 5, 4, sens)
    branche(t, x + 2 * sens, y - haut / 2, -0.80f, haut * 2 / 5, 4, sens)
    branche(t, x + 3 * sens, y - haut * 3 / 4, 0.62f, haut / 3, 3, sens)
}

private fun branche(t: Toile, x: Int, y: Int, pente: Float, long: Int, epais: Int, sens: Int) {
    for (j in 0 until long) {
        val pli = pente * j + sin(j * 0.21f) * 1.6f
        val large = max(1, epais * (long - j) / long)
        t.rect(x + pli.toInt() * sens - large / 2, y - j, large, 1, c(0x2c2438))
    }
}

private fun arc(t: Toile, x: Int, y: Int, r: Int, epais: Int, couleur: Int) {
    val dedans = r - epais
    for (dy in 0 until r) {
        val a = sqrt((r * r - dy * dy).toDouble()).toInt()
        val b = sqrt(max(0, dedans * dedans - dy * dy).toDouble()).toInt()
        t.rect(x - a, y - dy, a - b, 1, couleur)
        t.rect(x + b, y - dy, a - b, 1, couleur)
    }
}

private fun arbre(t: Toile, x: Int, y: Int, r: Int, sombre: Int, pale: Int) {
    t.cadre(x - 2, y - r - 5, 5, r + 5, c(0xa06a3a))
    t.disque(x, y - r * 2 - 2, r + 1, ENCRE)
    t.disque(x, y - r * 2 - 2, r, sombre)
    t.disque(x - r / 3, y - r * 2 - 2 - r / 3, r / 2, pale)
}

private fun sapin(t: Toile, x: Int, bas: Int, haut: Int) {
    t.cadre(x - 2, bas - 6, 5, 7, c(0x7a5238))
    val etage = max(1, haut / 3)
    for (j in 0 until haut) {
        val tiers = j % etage
        val moitie = 2 + tiers * 7 / etage + j * 5 / haut
        val y = bas - 5 - haut + j
        t.rect(x - moitie - 1, y, moitie * 2 + 3, 1, ENCRE)
        t.rect(x - moitie, y, moitie * 2 + 1, 1, if (tiers < 4) c(0xf4f8ff) else c(0x3a8068))
    }
}

internal fun cactus(t: Toile, x: Int, y: Int, haut: Int, couleur: Int) {
    val reflet = melanger(couleur, BLANC, 0.4f)
    for (i in 0 until 3) {
        val dx = if (i == 0) 0 else if (i == 1) -7 else 7
        val de = if (i == 0) 0 else if (i == 1) haut / 3 else haut / 2
        val a = if (i == 0) haut else if (i == 1) haut * 3 / 4 else haut - 2
        t.cadre(x + dx - 2, y - a, 6, a - de, couleur)
        t.rect(x + dx, y - a + 2, 1, a - de - 3, reflet)
        if (dx != 0) t.rect(x + min(dx, 0) + 1, y - de - 4, 7, 3, couleur)
    }
}

private fun palmier(t: Toile, x: Int, y: Int, haut: Int, vent: Float) {
    for (j in 0 until haut) {
        val ici = x + penche(j, haut, vent)
        t.rect(ici - 3, y - j, 6, 1, ENCRE)
        t.rect(ici - 2, y - j, 4, 1, if (j % 6 < 2) c(0x8a5c34) else c(0xb8824c))
    }
    val tx = x + penche(haut, haut, vent)
    val ty = y - haut
    for (plus in 1 downTo 0) for (n in 0 until 4) {
        val sens = if (n % 2 == 0) -1 else 1
        val chute = if (n < 2) 0.9f else 0.25f
        for (i in 0 until 20) {
            val bas = (chute * (i * i) / 16f - i * 0.35f + vent * i * 0.03f).toInt()
            val couleur = if (plus == 1) ENCRE else c(0x40b058)
            t.rect(tx + sens * i, ty + bas - plus, 1, 4 - i / 6 + plus * 2, couleur)
        }
    }
    t.disque(tx - 2, ty + 3, 2, c(0x7a4a28))
    t.disque(tx + 3, ty + 3, 2, c(0x7a4a28))
}

private fun penche(j: Int, haut: Int, vent: Float) =
    ((j * j).toFloat() / (haut * haut).toFloat() * (12 + vent)).toInt()
