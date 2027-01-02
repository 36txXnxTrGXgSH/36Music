package com.music36.app.analyse

import kotlin.math.abs
import kotlin.math.exp

/** Au-dessus, un passage suit la grille des temps ; en dessous, les événements. */
const val TEMPO_SUR = 0.55f

/** Durée jugée d'un bloc, et pas entre deux jugements, en secondes. */
internal const val DUREE_JUGEE = 10f
internal const val PAS_JUGE = 5f

/**
 * Confiance dans la grille des temps, tranche par tranche, de 0 à 1. Repris de 36MusicPC (`rhythm.rs`).
 *
 * Quatre indices : une bande au moins frappe plus fort sur les temps qu'ailleurs ; elle le fait mieux que
 * deux grilles arbitraires ; le son se répète à cette cadence ; et la batterie tombe dessus ([accord]).
 *
 * [courbes] : attaques de toutes les bandes, puis des graves, des médiums et des aigus. −1 pour un passage
 * trop calme pour en juger.
 */
internal fun confiances(
    courbes: Array<FloatArray>, temps: IntArray, fps: Float, accord: (Int, Int) -> Float
): FloatArray {
    val tout = courbes[0]
    val long = (fps * DUREE_JUGEE).toInt()
    val pas = (fps * PAS_JUGE).toInt().coerceAtLeast(1)
    val combien = (tout.size / pas).coerceAtLeast(1)
    if (temps.size < 2) return FloatArray(combien)
    val periode = (temps.last() - temps.first()) / (temps.size - 1f)
    val autres = floatArrayOf(0.84f, 1.19f).map { suivreLesTemps(tout, periode * it) }

    fun relief(t: IntArray, a: Int, b: Int): Float {
        val de = premierApres(t.size) { t[it] > a }
        val vers = premierApres(t.size) { t[it] + 2 >= b }
        var mieux = 0f
        for ((i, c) in courbes.withIndex()) {
            var sur = 0f
            for (k in de until vers) {
                val x = t[k]
                sur += maxOf(c[x - 1], c[x], c[x + 1])
            }
            var moyenne = 0f
            for (k in a until b) moyenne += c[k]
            moyenne = (moyenne / (b - a).coerceAtLeast(1)).coerceAtLeast(2e-3f)
            // Les aigus ressortent toujours davantage : un charleston est bref, entouré de silence.
            mieux = maxOf(mieux, sur / (vers - de).coerceAtLeast(1) / moyenne - if (i == 3) 1.5f else 0f)
        }
        return mieux
    }

    return FloatArray(combien) { i ->
        // La dernière tranche recule pour garder toute sa durée.
        val b = minOf(tout.size, i * pas + long)
        val a = maxOf(0, b - long)
        val n = (b - a).coerceAtLeast(1)
        var moyenne = 0f
        for (k in a until b) moyenne += tout[k]
        moyenne /= n
        var energie = 0f
        for (k in a until b) energie += (tout[k] - moyenne) * (tout[k] - moyenne)
        energie /= n
        if (energie < 1e-7f) return@FloatArray -1f
        fun repete(l: Int): Float {
            var s = 0f
            for (k in a until b - l) s += (tout[k + l] - moyenne) * (tout[k] - moyenne)
            return s / n / energie
        }
        fun pres(k: Float): Float {
            val l = periode * k
            var mieux = 0f
            for (d in (l * 0.985f).toInt()..(l * 1.015f).toInt() + 1) if (d * 2 < n) mieux = maxOf(mieux, repete(d))
            return mieux
        }
        val clair = (pres(1f) + pres(2f) + pres(4f)) / 3f
        val propre = relief(temps, a, b)
        val hasard = autres.maxOf { relief(it, a, b) }.coerceAtLeast(0.5f)
        // Poids réglés sur 73 morceaux de tous styles.
        val z = 2f * (propre.coerceAtMost(3.9f) - 3.2f) + 8f * (propre / hasard - 1.12f) +
            4f * (clair - 0.24f) + 0.8f * accord(a, b) - 0.3f
        1f / (1f + exp(-z))
    }
}

/** La batterie tombe-t-elle sur les temps, ou entre deux, plus souvent qu'au hasard ? Instants en ms. */
internal fun accordAvecLaBatterie(temps: List<Int>, batterie: List<Int>): Float {
    if (temps.size < 2 || batterie.size < 8) return 0f
    val pres = 24f
    val periode = (temps.last() - temps.first()) / (temps.size - 1f)
    var entiers = 0f
    var demis = 0f
    var vus = 0f
    for (d in batterie) {
        val i = premierApres(temps.size) { temps[it] > d }
        if (i == 0 || i == temps.size) continue
        vus++
        val apres = (d - temps[i - 1]).toFloat()
        val avant = (temps[i] - d).toFloat()
        val ecart = minOf(apres, avant)
        if (ecart < pres) entiers++
        if (ecart < pres || abs(apres - avant) * 0.5f < pres) demis++
    }
    fun auDela(n: Float, pas: Float): Float {
        val hasard = (2f * pres / pas).coerceAtMost(0.95f)
        return (n / vus.coerceAtLeast(1f) - hasard) / (1f - hasard)
    }
    return auDela(demis, periode * 0.5f) * 0.6f + auDela(entiers, periode) * 0.4f
}
