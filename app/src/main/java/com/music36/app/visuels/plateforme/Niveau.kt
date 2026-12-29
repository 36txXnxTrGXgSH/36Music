package com.music36.app.visuels.plateforme

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Humeur

/** Hauteur d'une marche, en pixels. */
internal const val MARCHE = 16

private const val PHI = -0x61c8864680b583ebL
private const val SEL = -0x2917014799a6026dL
private const val BRASSE1 = -0x40a7b892e31b1a47L
private const val BRASSE2 = -0x6b2fb644ecceee15L

/** Tirage fixe de 0 à 1 : mêmes nombres, même résultat. */
internal fun tirage(graine: Long, i: Long, sel: Long): Float {
    var z = graine xor i * PHI xor sel * SEL
    z = (z xor (z ushr 30)) * BRASSE1
    z = (z xor (z ushr 27)) * BRASSE2
    return ((z xor (z ushr 31)) ushr 40).toFloat() / (1 shl 24)
}

/** [NOTES] : alignées, à ramasser en courant. [ENCEINTE] : à cogner. [REBOND] : on retombe dessus. */
internal enum class Sorte { COURSE, NOTES, METRONOME, CROCHE, TUYAU, TROU, ENCEINTE, REBOND }

/** [debut], [fin] : hauteur du sol au début de la case, puis au milieu. [haut] : hauteur du saut. */
internal data class Etape(val sorte: Sorte, val debut: Int, val fin: Int, val saute: Boolean, val haut: Float)

/**
 * Le parcours d'un morceau, une case par temps : le héros quitte le sol et retombe toujours sur un
 * temps. Une même case est toujours la même, où que l'on se place.
 */
internal class Niveau(var graine: Long = 0, var carte: CarteMorceau? = null) {
    /** Carte dont les temps peuvent servir. */
    private val battue: CarteMorceau? get() = carte?.takeIf { it.temps.size > 1 }

    /** Rang, dans la mesure, de la première case. */
    private fun decalage(c: CarteMorceau) = (4 - c.premierTemps % 4) % 4

    /** Temps écoulés à cet instant : les mesures commencent aux multiples de quatre. */
    fun temps(secondes: Double): Double {
        val c = battue ?: return secondes * 2
        val ms = secondes * 1000
        val dernier = c.temps.size - 1
        var i = 0
        var fin = c.temps.size
        while (i < fin) {
            val m = (i + fin) ushr 1
            if (c.temps[m] <= ms) i = m + 1 else fin = m
        }
        val de = if (i == 0) 0 else if (i > dernier) dernier - 1 else i - 1
        val a = c.temps[de].toDouble()
        return decalage(c) + de + (ms - a) / (c.temps[de + 1] - a).coerceAtLeast(120.0)
    }

    /** Instant d'une case, en secondes. */
    fun secondes(case: Long): Double {
        val c = battue ?: return case / 2.0
        val i = (case - decalage(c)).coerceIn(0, c.temps.size - 1L).toInt()
        return c.temps[i] / 1000.0
    }

    fun humeur(case: Long): Humeur {
        val c = carte ?: return Humeur.MONTEE
        return c.passages.getOrNull(passage(case))?.humeur ?: Humeur.CALME
    }

    /** Passage du morceau où se trouve la case. */
    fun passage(case: Long): Int {
        val c = carte ?: return (case.coerceAtLeast(0) / 64).toInt()
        val ms = ((secondes(case) + 0.05).coerceAtLeast(0.0) * 1000).toInt()
        return c.passages.indexOfLast { it.debutMs <= ms }.coerceAtLeast(0)
    }

    private fun hauteur(case: Long): Int {
        val mesure = Math.floorDiv(case, 4L)
        val base = (tirage(graine, mesure, 1) * 3.4f).toInt()
        // Un palier au milieu de certaines mesures.
        val palier = Math.floorMod(case, 4L) == 2L && tirage(graine, mesure, 2) < 0.4f
        return (base + if (palier) 1 else 0) * MARCHE
    }

    private fun souhait(case: Long): Sorte {
        val rempli = when (humeur(case)) {
            Humeur.CALME -> 0.35f
            Humeur.MONTEE -> 0.6f
            Humeur.PLEIN -> 0.85f
            Humeur.RELACHE -> 0.45f
        }
        val r = tirage(graine, case, 3)
        if (tirage(graine, case, 4) > rempli) return if (r < 0.55f) Sorte.NOTES else Sorte.COURSE
        return when {
            r < 0.17f -> Sorte.METRONOME
            r < 0.28f -> Sorte.CROCHE
            r < 0.44f -> Sorte.TUYAU
            r < 0.60f -> Sorte.TROU
            r < 0.82f -> Sorte.ENCEINTE
            else -> Sorte.REBOND
        }
    }

    private fun sorte(case: Long): Sorte {
        val s = souhait(case)
        return when (s) {
            Sorte.COURSE, Sorte.TROU -> s
            // Pas deux fois de suite : le héros doit d'abord retoucher le sol.
            Sorte.REBOND -> if (souhait(case - 1) == Sorte.REBOND) Sorte.COURSE else s
            // Une marche suffit à elle seule ; un trou s'y accorde bien.
            else -> if (hauteur(case) != hauteur(case + 1)) Sorte.COURSE else s
        }
    }

    fun etape(i: Long): Etape {
        val s = sorte(i)
        val debut = hauteur(i)
        val fin = hauteur(i + 1)
        val obstacle = s != Sorte.COURSE && s != Sorte.NOTES
        val haut = when (s) {
            Sorte.TUYAU -> 52f
            Sorte.ENCEINTE, Sorte.CROCHE -> 40f
            Sorte.TROU -> 42f
            else -> 34f
        }
        return Etape(s, debut, fin, obstacle || sorte(i - 1) == Sorte.REBOND || debut != fin, haut)
    }
}
