package com.music36.app.visuels.plateforme

import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

internal const val OPAQUE = -0x1000000
internal const val ENCRE = 0x1c1630 or OPAQUE
internal const val BLANC = 0xffffff or OPAQUE

/** Couleur opaque, de 0xRRGGBB. */
@Suppress("NOTHING_TO_INLINE")
internal inline fun c(hex: Int): Int = hex or OPAQUE

/** Mélange deux couleurs ; [t] de 0 à 1. */
internal fun melanger(a: Int, b: Int, t: Float): Int {
    val k = t.coerceIn(0f, 1f)
    val r = voie(a shr 16 and 255, b shr 16 and 255, k)
    val v = voie(a shr 8 and 255, b shr 8 and 255, k)
    return OPAQUE or (r shl 16) or (v shl 8) or voie(a and 255, b and 255, k)
}

private fun voie(a: Int, b: Int, t: Float) = (a + (b - a) * t + 0.5f).toInt()

/** Toile en gros pixels, rangée du haut en premier. */
internal class Toile(val l: Int, val h: Int) {
    val px = IntArray(l * h)

    /** Lumière du moment, sur 256 : elle teinte tout ce qui est dessiné. */
    var rouge = 256
    var vert = 256
    var bleu = 256

    /** Hauteur en plus de celle d'une image couchée : le ciel la prend, le décor reste en bas. */
    val rab: Int get() = max(0, h - HAUTEUR)

    fun teinter(r: Int, v: Int, b: Int) { rouge = r; vert = v; bleu = b }

    /** Plein jour : les couleurs telles quelles. */
    fun sansTeinte() = teinter(256, 256, 256)

    fun eclairee(couleur: Int): Int {
        if (rouge == 256 && vert == 256 && bleu == 256) return couleur
        val r = min((couleur shr 16 and 255) * rouge shr 8, 255)
        val v = min((couleur shr 8 and 255) * vert shr 8, 255)
        val b = min((couleur and 255) * bleu shr 8, 255)
        return OPAQUE or (r shl 16) or (v shl 8) or b
    }

    /** Dessine sans la teinte du moment : ce qui éclaire par soi-même. */
    inline fun luire(dessin: () -> Unit) {
        val r = rouge
        val v = vert
        val b = bleu
        sansTeinte()
        dessin()
        teinter(r, v, b)
    }

    /** Éclaire un point déjà dessiné ; le vide reste transparent. */
    fun lustrer(x: Int, y: Int, couleur: Int, k: Float) {
        if (x < 0 || x >= l || y < 0 || y >= h) return
        val i = y * l + x
        if (px[i] != 0) px[i] = melanger(px[i], couleur, k)
    }

    fun point(x: Int, y: Int, couleur: Int) {
        if (x in 0 until l && y in 0 until h) px[y * l + x] = eclairee(couleur)
    }

    fun rect(x: Int, y: Int, large: Int, haut: Int, couleur: Int) {
        val a = x.coerceIn(0, l)
        val b = (x + large).coerceIn(0, l)
        if (a >= b) return
        val teinte = eclairee(couleur)
        for (j in y.coerceIn(0, h) until (y + haut).coerceIn(0, h)) {
            val rang = j * l
            for (i in rang + a until rang + b) px[i] = teinte
        }
    }

    /** Rectangle cerné. */
    fun cadre(x: Int, y: Int, large: Int, haut: Int, couleur: Int) {
        rect(x, y, large, haut, ENCRE)
        rect(x + 1, y + 1, large - 2, haut - 2, couleur)
    }

    fun disque(x: Int, y: Int, r: Int, couleur: Int) {
        for (dy in -r..r) {
            val moitie = sqrt(max(0, r * r + r - dy * dy).toDouble()).toInt()
            rect(x - moitie, y + dy, moitie * 2 + 1, 1, couleur)
        }
    }

    /** Dégradé tramé, comme sur les vieilles consoles. */
    fun degrade(haut: Int, bas: Int) {
        for (y in 0 until h) {
            val k = y * PALIERS * 4 / h
            val palier = k / 4
            val part = k % 4
            val b = melanger(haut, bas, min(palier + 1, PALIERS) / PALIERS.toFloat())
            val rang = y * l
            px.fill(melanger(haut, bas, palier / PALIERS.toFloat()), rang, rang + l)
            // La trame se densifie en approchant de la bande suivante.
            val pas = if (part == 0) 0 else if (part == 1) 4 else 2
            if (pas > 0 && (part == 3 || y % 2 == 0)) {
                var x = y % 2
                while (x < l) { px[rang + x] = b; x += pas }
            }
        }
    }

    /**
     * Dessin posé par son coin haut gauche, écrasé ou retourné à volonté. [vive] habille le héros ;
     * [uni] : tout d'une couleur ; [cerne] : garde le trait.
     */
    fun poser(
        d: Array<String>, x: Int, y: Int, vive: Int, large: Float = 1f, haut: Float = 1f,
        retourne: Boolean = false, uni: Int = 0, cerne: Boolean = true
    ) {
        val w = d[0].length
        val n = d.size
        val ow = (w * large).roundToInt()
        val oh = (n * haut).roundToInt()
        for (j in 0 until oh) {
            val rang = d[j * n / oh]
            for (i in 0 until ow) {
                val u = i * w / ow
                val k = rang[if (retourne) w - 1 - u else u]
                if (k == '.' || (!cerne && k == 'K')) continue
                point(x + i + (w - ow) / 2, y + j + n - oh, if (uni != 0) uni else encre(k, vive))
            }
        }
    }

    companion object {
        /** Hauteur d'une image couchée, en gros pixels. */
        const val HAUTEUR = 216
        private const val PALIERS = 14
    }
}

/** Couleurs communes ; [vive] habille le héros. 0 : lettre inconnue. */
internal fun encre(k: Char, vive: Int): Int = when (k) {
    'K' -> ENCRE
    'H' -> c(0x5a3f8f)
    'h' -> c(0x8c6fd0)
    'S' -> c(0xf6cfa4)
    's' -> c(0xd99a6c)
    'O' -> c(0xff5d5d)
    'W' -> BLANC
    'C' -> vive
    'c' -> melanger(vive, ENCRE, 0.35f)
    'P' -> c(0x3b62b5)
    'p' -> c(0x2a4585)
    'B' -> c(0xa35a2f)
    'b' -> c(0x7a3f22)
    'Y' -> c(0xffcf3f)
    'y' -> c(0xe0912a)
    'V' -> c(0x8f56d8)
    'v' -> c(0x6a3aa8)
    'G' -> c(0x54c45a)
    else -> 0
}

private val TETE = arrayOf(
    "....KKKKKK......",
    "...KHHHHHHKK....",
    "..KHhhHHHHHHK...",
    "..KHhHHHHHHHHK..",
    ".KOOKHHHSSSHHK..",
    ".KOWOKHSSKSKSK..",
    ".KOWOKSSSKSKSK..",
    ".KOOOKSSSSSSSK..",
    "..KKKSSSSSsSK...",
    "...KKKSSSSKK...."
)

/** Héros : course en trois images, puis saut. */
internal val HEROS: Array<Array<String>> = arrayOf(
    TETE + arrayOf(
        "..KCCCKKKKCK....",
        ".KCCCCCCCCCKK...",
        ".KcCCCCcCCKSSK..",
        "..KcCCCcCKKSSK..",
        "..KKccccKK.KK...",
        "..KPPPPPPPK.....",
        ".KPPPPKPPPPK....",
        ".KPPKK.KKPPPK...",
        "KBBK.....KBBBK..",
        "KBBBK....KBBK...",
        ".KKK......KK...."
    ),
    TETE + arrayOf(
        "..KCCCKKKKCK....",
        "..KCCCCCCCCK....",
        "..KcCCSSCCCK....",
        "..KcCCSSCCK.....",
        "...KcccccK......",
        "...KPPPPPPK.....",
        "...KPPPPPPK.....",
        "....KPPPPK......",
        "....KBBBBK......",
        "....KBBBBBK.....",
        ".....KKKKK......"
    ),
    TETE + arrayOf(
        "..KCCCKKKKCK....",
        ".KCCCCCCCCCK....",
        "KSSCCCCcCCCK....",
        "KSSKcCCcCCK.....",
        ".KKKccccKK......",
        "..KPPPPPPPK.....",
        "..KPPPKPPPK.....",
        ".KPPPK.KPPPK....",
        ".KBBK...KBBK....",
        ".KBBBK..KBBBK...",
        "..KKK....KKK...."
    ),
    TETE + arrayOf(
        "..KCCCKKKKCKSSK.",
        ".KCCCCCCCCCCSSK.",
        ".KcCCCCcCCCCKK..",
        "..KcCCCcCCKK....",
        "..KKccccKK......",
        "..KPPPPPPPKKK...",
        ".KPPPPPPPPPBBK..",
        "KBBKPPPKKPPBBK..",
        "KBBBKKK..KKKK...",
        ".KKK............",
        "................"
    )
)

/** Métronome sur pattes : deux pas. */
internal val METRONOME = arrayOf(
    arrayOf(
        ".......KK.......",
        "......KYYK......",
        ".....KYYYYK.....",
        ".....KYYYYK.....",
        "....KYYYYYYK....",
        "....KWWKYWWK....",
        "...KYWKKYWKKK...",
        "...KYWWWYWWWK...",
        "..KYYYYYYYYYYK..",
        "..KYYKKKKKKYYK..",
        ".KYYYYYYYYYYYYK.",
        ".KbbbbbbbbbbbbK.",
        ".KKKKKKKKKKKKKK.",
        "..KBBK....KBBK..",
        ".KBBBK....KBBBK.",
        ".KKKK......KKKK."
    ),
    arrayOf(
        ".......KK.......",
        "......KYYK......",
        ".....KYYYYK.....",
        ".....KYYYYK.....",
        "....KYYYYYYK....",
        "....KWWKYWWK....",
        "...KYWKKYWKKK...",
        "...KYWWWYWWWK...",
        "..KYYYYYYYYYYK..",
        "..KYYKKKKKKYYK..",
        ".KYYYYYYYYYYYYK.",
        ".KbbbbbbbbbbbbK.",
        ".KKKKKKKKKKKKKK.",
        "....KBBKKBBK....",
        "...KBBBKKBBBK...",
        "...KKKK..KKKK..."
    )
)

/** Croche volante : ailes hautes, ailes basses. */
internal val CROCHE = arrayOf(
    arrayOf(
        "K..............K",
        "KK....KKKK....KK",
        "KVK..KVVVVK..KVK",
        "KVVKKVVVVVVKKVVK",
        "KvVVVWKVVWKVVVvK",
        ".KvVVWKVVWKVVvK.",
        "..KKVVVVVVVVKK..",
        "....KVKKKKVK....",
        ".....KKVVKK.....",
        ".......KK......."
    ),
    arrayOf(
        "......KKKK......",
        ".....KVVVVK.....",
        "..KKKVVVVVVKKK..",
        ".KVVVWKVVWKVVVK.",
        "KVVVVWKVVWKVVVVK",
        "KVvKVVVVVVVVKvVK",
        "KvK.KVKKKKVK.KvK",
        "KK...KKVVKK...KK",
        "K......KK......K",
        "................"
    )
)

internal val NOTE = arrayOf(
    "....KKKKK.",
    "....KYYYYK",
    "....KYWYYK",
    "....KYKKYK",
    "....KYK.KK",
    "....KYK...",
    ".KKKKYK...",
    "KYYYYYK...",
    "KYWYYyK...",
    "KYYYyK....",
    ".KKKK....."
)
