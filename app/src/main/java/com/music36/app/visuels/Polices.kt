package com.music36.app.visuels

import android.content.Context
import android.graphics.Paint
import android.graphics.Typeface

/**
 * Une police des mots animés. [fichier] : livrée avec l'application, dans `assets/polices` ; sinon [famille],
 * que tout Android connaît. [grossi] épaissit chaque lettre, en cadratins, ce qui arrondit ses angles ;
 * [ecart] les éloigne.
 */
class Police(
    val nom: String, private val fichier: String? = null, private val graisse: Int = 0,
    private val famille: String = "sans-serif", private val gras: Boolean = false,
    val grossi: Float = 0f, val ecart: Float = 0.02f, private val penche: Float = 0f
) {
    private fun ouvrir(c: Context): Typeface = runCatching {
        val f = fichier ?: return@runCatching null
        Typeface.Builder(c.assets, "polices/$f.ttf").apply {
            if (graisse > 0) setFontVariationSettings("'wght' $graisse")
        }.build()
    }.getOrNull() ?: Typeface.create(famille, if (gras || fichier != null) Typeface.BOLD else Typeface.NORMAL)

    /** De quoi tracer ses lettres, à [CORPS] points par cadratin. */
    fun pinceau(c: Context) = Paint(Paint.ANTI_ALIAS_FLAG or Paint.LINEAR_TEXT_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
        typeface = ouvrir(c)
        textSize = CORPS
        textSkewX = penche
        hinting = Paint.HINTING_OFF
    }

    companion object { const val CORPS = 512f }
}

/** ⚠️ Les réglages gardent le rang d'une police : les nouvelles s'ajoutent à la fin. */
val POLICES = listOf(
    Police("Épaisse", "ArchivoBlack"),
    Police("Affiche", "Anton"),
    Police("Technique", "SpaceGrotesk", 600),
    Police("Gravée", "Cinzel", 800, ecart = 0.05f),
    Police("Livre", famille = "serif", gras = true),
    Police("Console", "JetBrainsMono", 700),
    Police("Tube", "SpaceGrotesk", 300, ecart = 0.09f),
    Police("Arrondie", "SpaceGrotesk", 500, grossi = 0.052f, ecart = 0.04f),
    Police("Penchée", "ArchivoBlack", penche = -0.2f),
    Police("Étroite", famille = "sans-serif-condensed", gras = true),
    Police("Pinceau", famille = "cursive", gras = true, grossi = 0.012f),
    Police("Feutre", famille = "casual", gras = true, grossi = 0.014f),
    Police("Machine à écrire", famille = "serif-monospace", gras = true, grossi = 0.008f),
    Police("Mélange")
)

internal const val EPAISSE = 0
internal const val AFFICHE = 1
internal const val TECHNIQUE = 2
internal const val GRAVEE = 3
internal const val LIVRE = 4
internal const val CONSOLE = 5
internal const val TUBE = 6
internal const val ARRONDIE = 7
internal const val PENCHEE = 8
internal const val ETROITE = 9
internal const val PINCEAU = 10

/** « Mélange » : chaque lettre prend une autre police. */
internal const val MELANGE = 13
private val MELEES = intArrayOf(EPAISSE, ETROITE, GRAVEE, TECHNIQUE, PENCHEE, LIVRE, AFFICHE, PINCEAU, CONSOLE)

internal fun policeDeLaLettre(police: Int, rang: Int): Int =
    if (police == MELANGE) MELEES[rang * 4 % MELEES.size] else police.coerceIn(0, MELANGE - 1)
