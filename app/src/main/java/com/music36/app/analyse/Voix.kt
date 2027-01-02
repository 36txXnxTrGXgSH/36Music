package com.music36.app.analyse

import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.ln
import kotlin.math.log10
import kotlin.math.log2
import kotlin.math.pow
import kotlin.math.sqrt

/**
 * Repère la voix pour l'écarter : les animations suivent les instruments.
 *
 * Repris de 36MusicPC (`voice.rs`). Aucun modèle : deux indices la trahissent. Elle est presque toujours au
 * centre de l'image stéréo, et sa hauteur glisse sans cesse, quand un instrument tient ses notes. Les poids
 * viennent de titres comparés à leur version instrumentale : 88 % des instants bien classés. C'est un
 * filtre, pas une séparation des sources.
 *
 * [taille] : longueur de la fenêtre des spectres reçus.
 */
internal class Voix(taille: Int, cadence: Float) {
    private val pas = cadence / taille
    private val derniere = taille / 2 - 1
    private val cases = IntArray(POINTS)
    private val restes = FloatArray(POINTS)
    private val passees = Array(RECUL) { FloatArray(POINTS) }
    private val ligne = FloatArray(POINTS)
    private val sommes = FloatArray(POINTS + 1)
    private var appels = 0
    /** Glissement, part de trames qui glissent, centre, médiums, ressemblance, deux pentes et leurs carrés. */
    private val moyennes = FloatArray(9)
    private val ici = FloatArray(9)

    /** De 0 (instruments seuls) à 1 (voix au premier plan). */
    var presence = 0f
        private set

    init {
        for (i in 0 until POINTS) {
            val k = (400f * 2f.pow(i / 120f) / pas).coerceAtMost(derniere - 1f)
            cases[i] = k.toInt()
            restes[i] = k - k.toInt()
        }
    }

    private fun case(hz: Float) = (hz / pas).toInt().coerceIn(1, derniere)
    private val milieuBas = case(300f)
    private val milieuHaut = case(3_400f)
    private val toutBas = case(30f)
    private val toutHaut = case(10_000f)
    private val parts = intArrayOf(case(300f), case(700f), case(1_400f), case(2_600f))

    /** [centre] et [cote] : énergies de la somme et de la différence des deux voies, par case. */
    fun ecouter(centre: FloatArray, cote: FloatArray, dt: Float): Float {
        fun total(p: FloatArray, a: Int, b: Int): Float {
            var s = 0f
            for (k in a until b) s += p[k]
            return s
        }
        fun auCentre(k: Int) = (centre[k] - cote[k]).coerceAtLeast(0f) + centre[k] * 0.01f
        val tout = total(centre, toutBas, toutHaut)
        val m = total(centre, milieuBas, milieuHaut)
        val s = total(cote, milieuBas, milieuHaut)
        if (tout < 1e-7f) {
            presence *= exp(-dt * 4f)
            return presence
        }
        // Logarithmes ramenés à leur entourage : restent les sommets, donc la hauteur des notes.
        var haut = -1e9f
        for (i in 0 until POINTS) {
            val k = cases[i]
            val l = ln(auCentre(k) * (1f - restes[i]) + auCentre(k + 1) * restes[i] + 1e-10f)
            ligne[i] = l
            if (l > haut) haut = l
        }
        for (i in 0 until POINTS) {
            if (ligne[i] < haut - 9f) ligne[i] = haut - 9f
            sommes[i + 1] = sommes[i] + ligne[i]
        }
        for (i in 0 until POINTS) {
            val a = maxOf(0, i - 40)
            val b = minOf(POINTS, i + 41)
            ligne[i] -= (sommes[b] - sommes[a]) / (b - a)
        }
        val vieille = passees[appels % RECUL]
        val n = POINTS - 2 * PORTEE
        var propre = 0f
        for (i in 0 until n) propre += ligne[i + PORTEE] * ligne[i + PORTEE]
        var glisse = 0f
        var pareil = 0f
        for (d in 0..2 * PORTEE) {
            var xy = 0f
            var yy = 1e-6f
            for (i in 0 until n) {
                val b = vieille[d + i]
                xy += ligne[i + PORTEE] * b
                yy += b * b
            }
            val v = xy / sqrt(propre * yy).coerceAtLeast(1e-6f)
            if (v > pareil) {
                pareil = v
                glisse = abs(d - PORTEE).toFloat()
            }
        }
        ligne.copyInto(vieille)
        appels++
        fun part(i: Int): Float {
            var e = 1e-9f
            for (k in parts[i] until parts[i + 1]) e += auCentre(k)
            return 10f * log10(e)
        }
        val a = part(0)
        val b = part(1)
        val c = part(2)
        ici[0] = glisse * pareil
        ici[1] = if (glisse >= 1f && pareil > 0.4f) 1f else 0f
        // Un enregistrement en mono est tout entier au centre : cet indice ne dit alors rien.
        ici[2] = if (s < m * 1e-4f) 0.55f else ((m - s).coerceAtLeast(0f) + m * 0.01f) / (m + s)
        ici[3] = (m / tout).coerceAtMost(1f)
        ici[4] = pareil
        ici[5] = b - a
        ici[6] = c - b
        ici[7] = (b - a) * (b - a)
        ici[8] = (c - b) * (c - b)
        val k = if (appels <= RECUL) 1f else (dt / MEMOIRE).coerceAtMost(1f)
        for (i in moyennes.indices) moyennes[i] += (ici[i] - moyennes[i]) * k
        val y = moyennes
        fun varie(i: Int) = sqrt((y[i + 2] - y[i] * y[i]).coerceAtLeast(0f))
        val z = -5.106f + 2.822f * y[0] + 4.583f * y[1] + 8.319f * y[2] - 1.636f * y[3] +
            0.168f * (varie(5) + varie(6)) - 1.210f * y[4]
        presence = 1f / (1f + exp(-z))
        return presence
    }

    companion object {
        /** Points du spectre comparé, dix cents chacun, à partir de 400 Hz : trois octaves. */
        private const val POINTS = 360
        /** Écart entre les deux spectres comparés, en appels, et plus grand glissement cherché. */
        private const val RECUL = 3
        private const val PORTEE = 6
        /** Durée de l'oubli des mesures, en secondes. */
        private const val MEMOIRE = 0.6f

        /**
         * Emprise de la voix sur une fréquence, de 0 à 0,95 : rien dans les graves, où sont la grosse caisse
         * et la basse, ni dans l'extrême aigu.
         */
        fun emprise(hz: Float): Float =
            0.95f * log2(hz / 150f).coerceIn(0f, 1f) * log2(9_000f / hz).coerceIn(0f, 1f)
    }
}
