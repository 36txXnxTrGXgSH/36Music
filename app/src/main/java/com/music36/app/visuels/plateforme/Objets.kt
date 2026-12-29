package com.music36.app.visuels.plateforme

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.sin

private val PETALES = intArrayOf(c(0xff6a8a), BLANC, c(0xffa040))

/** Petit décor posé sur le sol, derrière le héros. [balance] : balancement en mesure. */
internal fun objet(t: Toile, d: Decor, k: Long, x: Int, y: Int, balance: Float, nuit: Float) {
    val r = hasard(k, 21)
    val pli = (balance * 2).toInt()
    when (d) {
        Decor.PRAIRIE -> if (r < 0.35f) fleur(t, k, x, y, pli) else buisson(t, x, y, c(0x38a040), c(0x80d858))
        Decor.FORET -> buisson(t, x, y, c(0x24584c), c(0x3f8a70))
        Decor.PLAGE -> if (r < 0.35f) fleur(t, k, x, y, pli) else parasol(t, x, y)
        Decor.NEIGE -> bonhomme(t, x, y, pli / 2)
        Decor.DESERT -> cactus(t, x, y, 16 + (r * 10).toInt(), c(0x3f9858))
        Decor.SOUTERRAIN -> champignon(t, x, y, if (r < 0.5f) c(0xe86fa8) else c(0x58c8e8))
        Decor.CHATEAU -> {
            t.cadre(x - 6, y - 26, 13, 26, c(0x8888a0))
            t.cadre(x - 8, y - 30, 17, 5, c(0xa8a8c0))
            t.cadre(x - 8, y - 5, 17, 5, c(0xa8a8c0))
            t.rect(x - 3, y - 24, 2, 18, c(0xb0b0c8))
        }
        Decor.CIEL -> {
            t.disque(x, y - 5, 6, BLANC)
            t.disque(x + 7, y - 3, 4, BLANC)
        }
        Decor.VILLE -> if (r < 0.55f) reverbere(t, x, y, nuit) else {
            // Borne d'incendie.
            t.cadre(x - 4, y - 13, 9, 13, c(0xe04848))
            t.cadre(x - 6, y - 10, 13, 5, c(0xf07060))
            t.cadre(x - 3, y - 16, 7, 4, c(0xe04848))
        }
        Decor.GOTHIQUE -> tombe(t, x, y, r < 0.6f, balance)
    }
}

private fun fleur(t: Toile, k: Long, x: Int, y: Int, pli: Int) {
    t.rect(x, y - 9, 1, 9, c(0x2f8a3a))
    val couleur = PETALES[(hasard(k, 22) * 2.99f).toInt()]
    t.disque(x - 3 + pli, y - 12, 2, couleur)
    t.disque(x + 3 + pli, y - 12, 2, couleur)
    t.disque(x + pli, y - 15, 2, couleur)
    t.disque(x + pli, y - 9, 2, couleur)
    t.disque(x + pli, y - 12, 1, c(0xffe060))
}

private fun buisson(t: Toile, x: Int, y: Int, sombre: Int, pale: Int) {
    for (plus in 1 downTo 0) {
        val couleur = if (plus == 1) ENCRE else sombre
        t.disque(x - 9, y - 4, 6 + plus, couleur)
        t.disque(x, y - 7, 9 + plus, couleur)
        t.disque(x + 9, y - 4, 6 + plus, couleur)
    }
    t.disque(x - 2, y - 10, 4, pale)
}

/** Bonhomme de neige, casque sur les oreilles. */
private fun bonhomme(t: Toile, x: Int, y: Int, pli: Int) {
    t.disque(x, y - 6, 8, ENCRE)
    t.disque(x, y - 6, 7, BLANC)
    val tete = x + pli
    t.disque(tete, y - 17, 6, ENCRE)
    t.disque(tete, y - 17, 5, BLANC)
    t.rect(tete - 7, y - 19, 2, 5, c(0xe04858))
    t.rect(tete + 6, y - 19, 2, 5, c(0xe04858))
    t.rect(tete - 5, y - 23, 11, 1, c(0xe04858))
    t.point(tete - 1, y - 18, ENCRE)
    t.point(tete + 3, y - 18, ENCRE)
    t.rect(tete + 1, y - 16, 4, 1, c(0xff8a30))
}

private fun champignon(t: Toile, x: Int, y: Int, couleur: Int) {
    t.cadre(x - 2, y - 8, 5, 8, c(0xf0e0d0))
    for (j in 0 until 6) {
        val moitie = 3 + j
        t.rect(x - moitie - 1, y - 14 + j, moitie * 2 + 3, 1, ENCRE)
        t.rect(x - moitie, y - 14 + j, moitie * 2 + 1, 1, couleur)
    }
    t.rect(x - 4, y - 11, 2, 2, BLANC)
    t.rect(x + 3, y - 12, 2, 2, BLANC)
}

private fun parasol(t: Toile, x: Int, y: Int) {
    t.rect(x, y - 26, 2, 26, c(0xf0f0f0))
    for (j in 0 until 9) {
        val moitie = 4 + j + j / 2
        t.rect(x - moitie - 1, y - 32 + j, moitie * 2 + 4, 1, ENCRE)
        for (i in -moitie..moitie + 1) {
            t.point(x + i, y - 32 + j, if ((i + 40) / 5 % 2 == 0) c(0xff5a5a) else BLANC)
        }
    }
}

/** Réverbère : il s'allume le soir. */
private fun reverbere(t: Toile, x: Int, y: Int, nuit: Float) {
    t.rect(x - 1, y - 46, 3, 46, ENCRE)
    t.rect(x - 3, y - 4, 7, 4, ENCRE)
    t.rect(x - 1, y - 47, 14, 2, ENCRE)
    val feu = c(0xffe8a0)
    t.luire {
        if (nuit > 0.3f) {
            for (j in 0 until 42) {
                val moitie = 3 + j / 3
                for (i in -moitie..moitie) {
                    val bord = i / moitie.toFloat()
                    val k = 0.42f * (1 - j / 60f) * (1 - bord * bord)
                    t.lustrer(x + 11 + i, y - 43 + j, feu, k * (nuit * 1.4f - 0.4f))
                }
            }
        }
        t.rect(x + 8, y - 46, 6, 3, if (nuit > 0.3f) feu else c(0xd8dce8))
    }
}

/** Stèle ou croix, avec sa bougie dont la flamme danse. */
private fun tombe(t: Toile, x: Int, y: Int, stele: Boolean, balance: Float) {
    val pierre = c(0x9c98ac)
    if (stele) {
        t.disque(x, y - 14, 8, ENCRE)
        t.rect(x - 8, y - 14, 17, 14, ENCRE)
        t.disque(x, y - 14, 7, pierre)
        t.rect(x - 7, y - 14, 15, 14, pierre)
        t.rect(x - 7, y - 14, 2, 14, c(0xc0bcd0))
        t.rect(x, y - 18, 1, 9, c(0x5a5670))
        t.rect(x - 2, y - 16, 5, 1, c(0x5a5670))
    } else {
        t.cadre(x - 2, y - 24, 5, 24, pierre)
        t.cadre(x - 8, y - 19, 17, 5, pierre)
    }
    val haut = abs((balance * 1.6f).toInt())
    t.rect(x + 10, y - 5, 3, 5, c(0xf0e8d8))
    t.luire {
        t.disque(x + 11, y - 8, 2, c(0xff9a30))
        t.rect(x + 11, y - 11 - haut, 1, 3 + haut, c(0xffe890))
    }
}

/** Neige, feuilles, braises et pluie : ce qui flotte devant, selon le décor de chaque colonne. */
internal fun flottants(t: Toile, v: Vue, s: Scene) {
    val l = t.l.toFloat()
    val h = t.h.toFloat()
    for (k in 0L until 60L) {
        val fond = 0.6f + hasard(k, 31) * 0.8f
        val place = hasard(k, 32) * l
        val nombre: Int
        val couleur: Int
        val chute: Float
        val vent: Float
        // Chaque grain suit le vent du décor où il se trouve.
        when (s.decorA(place.toInt())) {
            Decor.NEIGE -> { nombre = 60; couleur = BLANC; chute = 26f; vent = 10f }
            Decor.FORET -> { nombre = 12; couleur = c(0x6fd0a0); chute = 12f; vent = 14f }
            Decor.DESERT -> { nombre = 18; couleur = c(0xffe8b0); chute = 3f; vent = 46f }
            Decor.CHATEAU -> { nombre = 16; couleur = c(0xff9040); chute = -20f; vent = 6f }
            Decor.PRAIRIE -> { nombre = 10; couleur = c(0xffc0d8); chute = 11f; vent = 16f }
            Decor.GOTHIQUE -> { nombre = 9; couleur = c(0xb090e0); chute = -7f; vent = 9f }
            else -> continue
        }
        if (k >= nombre) continue
        val x = place - defile(v, 0.7f * fond, l) - v.temps * vent * fond + sin(v.temps + k) * 5
        val y = hasard(k, 33) * h + v.temps * chute * fond
        val cote = if (fond > 1) 2 else 1
        t.rect(x.mod(l).toInt(), y.mod(h).toInt(), cote, cote, couleur)
    }
    // Pluie : des traits penchés par la course ; dans la neige, des flocons de plus.
    val gouttes = (v.ciel.pluie * l * 0.36f * (h / Toile.HAUTEUR).coerceAtLeast(1f)).toLong()
    val eau = melanger(c(0x5a6a98), c(0xb8d0f0), v.jour + v.lueur)
    for (k in 0L until gouttes) {
        val fond = 0.7f + hasard(k, 35) * 0.6f
        val y = (hasard(k, 36) * h + v.temps * 330 * fond).mod(h)
        val x = (hasard(k, 37) * l - defile(v, 0.9f * fond, l) - v.temps * 40 - y * 0.25f).mod(l).toInt()
        val d = s.decorA(x)
        if (d == Decor.NEIGE) {
            t.rect(x, (hasard(k, 36) * h + v.temps * 60 * fond).mod(h).toInt(), 2, 2, BLANC)
        } else if (d.dehors) {
            for (j in 0 until (3 + fond * 4).toInt()) t.point(x - j / 4, y.toInt() + j, eau)
        }
    }
}

private fun defile(v: Vue, vitesse: Float, l: Float): Float = (v.chemin * vitesse).mod(l.toDouble()).toFloat()

/** Tuyau d'où l'on sort plus haut quand le temps frappe. */
internal fun tuyau(t: Toile, x: Int, y: Int, haut: Int, couleur: Int) {
    morceauDeTuyau(t, x + 2, y + 9, 23, haut - 9, couleur)
    morceauDeTuyau(t, x, y, 27, 10, couleur)
}

private fun morceauDeTuyau(t: Toile, x: Int, y: Int, l: Int, h: Int, couleur: Int) {
    t.rect(x, y, l, h, ENCRE)
    for (i in 1 until l - 1) {
        val k = i / l.toFloat()
        val teinte = when {
            k < 0.12f -> melanger(couleur, ENCRE, 0.25f)
            k < 0.30f -> melanger(couleur, BLANC, 0.55f)
            k < 0.62f -> couleur
            else -> melanger(couleur, ENCRE, 0.18f + (k - 0.62f) * 0.9f)
        }
        t.rect(x + i, y + 1, 1, h - if (h > 10) 1 else 2, teinte)
    }
}

/** Enceinte : jaune avant le choc, grise après. */
internal fun enceinte(t: Toile, x: Int, y: Int, cote: Int, allumee: Boolean) {
    val caisse = if (allumee) c(0xffc83a) else c(0xa08a78)
    t.cadre(x, y, cote, cote, caisse)
    t.rect(x + 1, y + 1, cote - 2, 1, melanger(caisse, BLANC, 0.6f))
    t.point(x + 2, y + 2, ENCRE)
    t.point(x + cote - 3, y + 2, ENCRE)
    t.point(x + 2, y + cote - 3, ENCRE)
    t.point(x + cote - 3, y + cote - 3, ENCRE)
    val m = cote / 2
    t.disque(x + m, y + m, m - 3, ENCRE)
    t.disque(x + m, y + m, m - 4, if (allumee) c(0xfff4d0) else c(0xc8b8a8))
    t.disque(x + m, y + m, (m - 6).coerceAtLeast(1), if (allumee) c(0xe04858) else c(0x80706a))
}

internal fun eclats(t: Toile, x: Int, y: Int, depuis: Float, couleur: Int) {
    if (depuis >= 0.8f) return
    val r = 4 + depuis * 20
    for (i in 0 until 6) {
        val a = i * TOUR / 6 + 0.4f
        t.rect(x + (cos(a) * r).toInt(), y + (sin(a) * r).toInt(), 2, 2, if (i % 2 == 0) couleur else BLANC)
    }
}

internal const val TOUR = 2 * PI.toFloat()
