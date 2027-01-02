package com.music36.app.visuels

import java.text.Normalizer
import kotlin.math.ceil
import kotlin.math.sqrt

/**
 * Le titre, l'artiste et l'année, tels que les shaders les dessinent sur une affiche, un wagon ou un
 * écran : en capitales, six bits par lettre, quatre lettres par nombre.
 */
class Lettres {
    private var titre: String? = null
    private var artiste = ""
    private var annee = 0
    private val nombres = FloatArray(32)

    /** Écrit le texte à sa place dans les données [u]. Il n'est recalculé que s'il change. */
    fun ranger(u: FloatArray, e: Instant) {
        if (titre != e.titre || artiste != e.artiste || annee != e.annee) {
            titre = e.titre
            artiste = e.artiste
            annee = e.annee
            tasser(e.titre, e.artiste, e.annee, nombres)
        }
        nombres.copyInto(u, Bloc36.VUE)
    }

    companion object {
        /** ⚠️ Même ordre que dans `letters.wgsl`. */
        const val ORDRE = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-'.&!?/:()+,"
        /** Lettres par ligne, au plus. */
        const val LIGNE = 16
        private val ACCENTS = Regex("\\p{Mn}+")
        private val VOISINES = mapOf(
            'Æ' to "AE", 'Œ' to "OE", 'ẞ' to "SS", 'ß' to "SS", 'Ø' to "O", 'Đ' to "D", 'Ł' to "L",
            '’' to "'", '‘' to "'", '`' to "'", '´' to "'", '–' to "-", '—' to "-", '_' to "-", '~' to "-",
            '[' to "(", '{' to "(", ']' to ")", '}' to ")", '…' to ".", ';' to ",", '\\' to "/", '|' to "/"
        )

        /**
         * Un texte coupé en [plus] lignes au plus, centrées entre elles, et leur largeur. Aucune ligne si
         * l'alphabet ne sait pas l'écrire.
         */
        fun couper(texte: String, plus: Int): Pair<List<String>, Int> {
            val propre = StringBuilder()
            var perdues = 0
            var gardees = 0
            val nu = Normalizer.normalize(texte, Normalizer.Form.NFD).replace(ACCENTS, "")
            for (brut in nu) {
                val c = brut.uppercaseChar()
                val mis = when {
                    c in ORDRE -> c.toString()
                    c.isWhitespace() -> " "
                    else -> VOISINES[c]
                }
                if (mis == null) perdues++ else {
                    propre.append(mis)
                    if (mis != " ") gardees++
                }
            }
            if (gardees == 0 || perdues > gardees) return emptyList<String>() to 0
            val mots = propre.split(' ').filter { it.isNotEmpty() }
            val long = mots.maxOf { it.length }.coerceAtMost(LIGNE)
            // Des lignes courtes donnent de grandes lettres : on n'élargit que si tout ne tient pas.
            val juste = ceil(sqrt(propre.length * 2f)).toInt()
            var lignes = emptyList<StringBuilder>()
            for (largeur in maxOf(long, juste).coerceAtMost(LIGNE)..LIGNE) {
                val ici = mutableListOf(StringBuilder())
                for (mot in mots) for (part in mot.chunked(largeur)) {
                    if (ici.last().isNotEmpty() && ici.last().length + 1 + part.length > largeur) ici += StringBuilder()
                    if (ici.last().isNotEmpty()) ici.last().append(' ')
                    ici.last().append(part)
                }
                lignes = ici
                if (ici.size <= plus) break
            }
            val rendues = lignes.take(plus).map { it.toString() }.toMutableList()
            if (lignes.size > plus) rendues[plus - 1] = rendues[plus - 1].take(LIGNE - 1) + "."
            val large = rendues.maxOf { it.length }
            return rendues.map { " ".repeat((large - it.length) / 2) + it } to large
        }

        private fun remplir(u: FloatArray, depart: Int, lignes: List<String>) {
            for ((rang, ligne) in lignes.withIndex()) for ((i, quatre) in ligne.chunked(4).withIndex()) {
                var n = 0
                for ((k, c) in quatre.withIndex()) n = n or (ORDRE.indexOf(c).coerceAtLeast(0) shl 6 * k)
                u[depart + rang * LIGNE / 4 + i] = n.toFloat()
            }
        }

        /** Trente-deux nombres : le titre, l'artiste, puis leurs lignes, leurs largeurs et l'année. */
        fun tasser(titre: String, artiste: String, annee: Int, u: FloatArray) {
            u.fill(0f)
            val (t, tl) = couper(titre, 4)
            val (a, al) = couper(artiste, 2)
            remplir(u, 0, t)
            remplir(u, 16, a)
            u[24] = t.size.toFloat()
            u[25] = a.size.toFloat()
            u[26] = tl.toFloat()
            u[27] = al.toFloat()
            u[28] = annee.toFloat()
        }
    }
}
