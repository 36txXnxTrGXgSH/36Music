package com.music36.app.ui.retro.arcade

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.Typeface
import androidx.compose.ui.graphics.Color

/** Les quatre habillages. Le jeu garde ses couleurs quel que soit le thème de l'application. */
enum class PaletteArcade(
    val libelle: String,
    val fond: Color, val lueur: Color, val grille: Color,
    val encre: Color, val raquette: Color, val balle: Color,
    val teintes: List<Color>
) {
    NEON(
        "Néon", Color(0xFF060A1C), Color(0xFF14245E), Color(0xFF2B4BB8),
        Color(0xFFEAF2FF), Color(0xFF00E5FF), Color(0xFFFFFFFF),
        listOf(
            Color(0xFF00C8FF), Color(0xFFFF2E93), Color(0xFFFFD83D), Color(0xFF8F73FF),
            Color(0xFF3DFF9E)
        )
    ),
    PHOSPHORE(
        "Phosphore", Color(0xFF020A05), Color(0xFF0B3A1E), Color(0xFF1C7A42),
        Color(0xFFC9FFDD), Color(0xFFB6FF6B), Color(0xFFF2FFE8),
        listOf(
            Color(0xFF2BFF88), Color(0xFF1FB463), Color(0xFF8CFFB8), Color(0xFF17914D),
            Color(0xFFC4F26A)
        )
    ),
    CREPUSCULE(
        "Crépuscule", Color(0xFF150824), Color(0xFF5A1B5E), Color(0xFF8A3A8F),
        Color(0xFFFFEBDD), Color(0xFFFFB347), Color(0xFFFFF6E8),
        listOf(
            Color(0xFFFF5E5B), Color(0xFFFF9F45), Color(0xFFFFD166), Color(0xFFE066C0),
            Color(0xFF9B7BFF)
        )
    ),
    /** Noir pur et teintes qui restent distinctes pour un œil daltonien. */
    CONTRASTE(
        "Contraste", Color(0xFF000000), Color(0xFF1C1C1C), Color(0xFF5C5C5C),
        Color(0xFFFFFFFF), Color(0xFFFFFFFF), Color(0xFFFFFFFF),
        listOf(
            Color(0xFFE69F00), Color(0xFF56B4E9), Color(0xFF00B383), Color(0xFFF0E442),
            Color(0xFFE08FBB)
        )
    );

    companion object {
        fun de(ordinal: Int) = entries[Math.floorMod(ordinal, entries.size)]
    }
}

internal const val COTE_SIGNE = 96

/** Les cinq signes des bonus côte à côte, dans l'ordre de `BonusArcade`. Blancs sur fond vide. */
internal fun signesDesBonus(): Bitmap {
    val image = Bitmap.createBitmap(COTE_SIGNE * 5, COTE_SIGNE, Bitmap.Config.ARGB_8888)
    val toile = Canvas(image)
    val plein = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = -1 }
    val trait = Paint(plein).apply {
        style = Paint.Style.STROKE; strokeWidth = 10f
        strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND
    }
    val lettre = Paint(plein).apply {
        textSize = 58f; textAlign = Paint.Align.CENTER; typeface = Typeface.DEFAULT_BOLD
    }
    fun case(i: Int, dessin: Canvas.() -> Unit) {
        toile.save()
        toile.translate(i * COTE_SIGNE.toFloat(), 0f)
        toile.dessin()
        toile.restore()
    }
    // Élargie : une double flèche.
    case(0) {
        drawLine(18f, 48f, 78f, 48f, trait)
        drawLine(18f, 48f, 32f, 34f, trait); drawLine(18f, 48f, 32f, 62f, trait)
        drawLine(78f, 48f, 64f, 34f, trait); drawLine(78f, 48f, 64f, 62f, trait)
    }
    // Ralentie : un sablier.
    case(1) {
        drawLine(28f, 22f, 68f, 22f, trait); drawLine(28f, 74f, 68f, 74f, trait)
        drawLine(30f, 22f, 66f, 74f, trait); drawLine(66f, 22f, 30f, 74f, trait)
    }
    case(2) { drawText("×2", 48f, 68f, lettre) }
    // Aimant : un fer à cheval.
    case(3) {
        drawArc(24f, 34f, 72f, 82f, 0f, 180f, false, trait)
        drawLine(24f, 58f, 24f, 24f, trait); drawLine(72f, 58f, 72f, 24f, trait)
    }
    // Bouclier : la barre qui barre la route.
    case(4) {
        drawLine(18f, 66f, 78f, 66f, trait)
        drawLine(48f, 20f, 48f, 48f, trait)
        drawLine(48f, 48f, 36f, 36f, trait); drawLine(48f, 48f, 60f, 36f, trait)
    }
    return image
}
