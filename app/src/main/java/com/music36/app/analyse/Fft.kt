package com.music36.app.analyse

import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Une transformée de Fourier réelle, fenêtre de Hann comprise.
 *
 * Tout est alloué à la construction : elle tourne à chaque image d'une animation, où la moindre
 * allocation finirait en à-coup.
 */
class Fft(val taille: Int) {
    init { require(taille >= 8 && taille and (taille - 1) == 0) { "taille : puissance de deux" } }

    private val moitie = taille / 2
    private val fenetre = FloatArray(taille) { (0.5 - 0.5 * cos(2 * PI * it / taille)).toFloat() }
    private val cosinus = FloatArray(moitie) { cos(2 * PI * it / taille).toFloat() }
    private val sinus = FloatArray(moitie) { -sin(2 * PI * it / taille).toFloat() }
    private val rangs = IntArray(moitie) {
        Integer.reverse(it) ushr (32 - Integer.numberOfTrailingZeros(moitie))
    }
    private val re = FloatArray(moitie)
    private val im = FloatArray(moitie)

    /** Puissance par raie. Une sinusoïde pleine échelle vaut à peu près 1 en tout. */
    val puissance = FloatArray(moitie)

    /**
     * Les échantillons pairs et impairs voyagent ensemble, en parties réelle et imaginaire : une
     * transformée deux fois plus courte suffit, puis on démêle.
     *
     * ⚠️ Tout tient dans une seule fonction, sur des tableaux locaux : appelée vingt mille fois par
     * morceau, elle décide à elle seule de la durée d'une analyse.
     */
    fun calculer(source: FloatArray, debut: Int = 0) {
        val re = re
        val im = im
        val fenetre = fenetre
        val cosinus = cosinus
        val sinus = sinus
        val m = moitie
        for (i in 0 until m) {
            val r = rangs[i]
            re[r] = source[debut + 2 * i] * fenetre[2 * i]
            im[r] = source[debut + 2 * i + 1] * fenetre[2 * i + 1]
        }
        var demi = 1
        while (demi < m) {
            val saut = m / demi
            var base = 0
            while (base < m) {
                var k = 0
                var a = base
                val fin = base + demi
                while (a < fin) {
                    val b = a + demi
                    val c = cosinus[k]
                    val s = sinus[k]
                    val rb = re[b]
                    val ib = im[b]
                    val x = rb * c - ib * s
                    val y = rb * s + ib * c
                    val ra = re[a]
                    val ia = im[a]
                    re[b] = ra - x
                    im[b] = ia - y
                    re[a] = ra + x
                    im[a] = ia + y
                    k += saut
                    a++
                }
                base += 2 * demi
            }
            demi *= 2
        }
        // La fenêtre de Hann étale une sinusoïde sur trois raies : 8/3 rend leur somme à 1.
        val echelle = (32.0 / 3.0 / (taille.toDouble() * taille)).toFloat()
        for (i in 0 until m) {
            val j = (m - i) and (m - 1)
            val pr = 0.5f * (re[i] + re[j])
            val pi = 0.5f * (im[i] - im[j])
            val ir = 0.5f * (im[i] + im[j])
            val ii = 0.5f * (re[j] - re[i])
            val x = pr + ir * cosinus[i] - ii * sinus[i]
            val y = pi + ir * sinus[i] + ii * cosinus[i]
            puissance[i] = (x * x + y * y) * echelle
        }
    }

    /** Énergie entre deux fréquences, raies partagées au prorata : les graves n'ont pas de trou. */
    fun energie(echantillonnage: Float, bas: Float, haut: Float): Float {
        val pas = echantillonnage / taille
        val a = (bas / pas).coerceIn(0f, puissance.size.toFloat())
        val b = (haut / pas).coerceIn(a, puissance.size.toFloat())
        var somme = 0f
        var i = a.toInt()
        while (i < b && i < puissance.size) {
            somme += puissance[i] * (minOf(b, i + 1f) - maxOf(a, i.toFloat()))
            i++
        }
        return somme
    }
}
