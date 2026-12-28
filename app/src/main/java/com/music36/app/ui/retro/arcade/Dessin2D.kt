package com.music36.app.ui.retro.arcade

import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import com.music36.app.jeux.arcade.Balle
import com.music36.app.jeux.arcade.Brique
import com.music36.app.jeux.arcade.CENTRE
import com.music36.app.jeux.arcade.EPAISSEUR_RAQUETTE
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.HAUTEUR_BRIQUES
import com.music36.app.jeux.arcade.HAUT_RAQUETTE
import com.music36.app.jeux.arcade.LARGEUR
import com.music36.app.jeux.arcade.LIGNE_BOUCLIER
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.jeux.arcade.PartieArcade
import com.music36.app.jeux.arcade.RAYON_BALLE
import com.music36.app.jeux.arcade.RAYON_NOYAU
import com.music36.app.jeux.arcade.RAYON_RAQUETTE
import com.music36.app.jeux.arcade.angleCourt
import com.music36.app.jeux.arcade.planches
import com.music36.app.ui.retro.melanger
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/** Passe en unités logiques : dans [bloc], la largeur vaut toujours 1080. */
internal inline fun DrawScope.enLogique(hauteur: Float, crossinline bloc: DrawScope.() -> Unit) {
    val cadre = Cadre(size.width, size.height, hauteur)
    withTransform({
        translate(cadre.gauche, cadre.haut)
        scale(cadre.echelle, cadre.echelle, Offset.Zero)
    }) { bloc() }
}

private fun degres(a: Float) = a * 180f / PI.toFloat()

/**
 * Ce qui ne change qu'à chaque brique touchée : le décor et le mur.
 *
 * ⚠️ Gardé en texture par l'appelant. Refaits à chaque image, soixante arcs occuperaient à eux seuls
 * un cœur entier.
 */
internal fun DrawScope.dessinerLeDecor(partie: PartieArcade, c: PaletteArcade, image: ImageBitmap?) {
    drawRect(
        Brush.radialGradient(
            listOf(c.lueur, c.fond), Offset(size.width / 2f, size.height * 0.42f),
            size.maxDimension * 0.75f
        )
    )
    if (image != null) {
        // L'image remplit tout, recadrée, puis s'assombrit : les briques doivent rester devant.
        val k = maxOf(size.width / image.width, size.height / image.height)
        val l = (size.width / k).toInt().coerceIn(1, image.width)
        val h = (size.height / k).toInt().coerceIn(1, image.height)
        drawImage(
            image, IntOffset((image.width - l) / 2, (image.height - h) / 2), IntSize(l, h),
            dstSize = IntSize(size.width.toInt(), size.height.toInt())
        )
        drawRect(c.fond.copy(alpha = 0.52f))
        drawRect(
            Brush.radialGradient(
                0.45f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.75f),
                center = center, radius = size.maxDimension * 0.7f
            )
        )
    }
    enLogique(partie.mode.hauteur) {
        when (partie.mode) {
            ModeArcade.VORTEX -> puits(c)
            else -> {
                if (image == null) quadrillage(c)
                // Le terrain s'arrête là : sur un écran large, il faut voir les murs.
                val bord = c.grille.copy(alpha = 0.9f)
                drawLine(bord, Offset(0f, 0f), Offset(0f, HAUTEUR_BRIQUES), 4f)
                drawLine(bord, Offset(LARGEUR, 0f), Offset(LARGEUR, HAUTEUR_BRIQUES), 4f)
                drawLine(bord, Offset(0f, 0f), Offset(LARGEUR, 0f), 4f)
            }
        }
        val livres = partie.mode == ModeArcade.BIBLIOTHEQUE
        if (livres) planches(partie.niveau).forEach { y ->
            drawRect(c.encre.copy(alpha = 0.28f), Offset(12f, y), Size(LARGEUR - 24f, 6f))
        }
        partie.briques.forEach { q ->
            if (q.reste > 0) {
                val teinte = c.teintes[q.teinte]
                if (q.rond) arc(q, teinte) else brique(q, teinte, livres)
            }
        }
    }
}

private fun DrawScope.puits(c: PaletteArcade) {
    val milieu = Offset(CENTRE, CENTRE)
    for (i in 1..7) {
        val r = RAYON_NOYAU + (RAYON_RAQUETTE - RAYON_NOYAU) * (i / 7f) * (i / 7f)
        drawCircle(c.grille.copy(alpha = 0.16f + 0.03f * i), r, milieu, style = Stroke(2f))
    }
    for (i in 0 until 24) {
        val a = i * PI.toFloat() / 12f
        val d = Offset(cos(a), sin(a))
        drawLine(c.grille.copy(alpha = 0.18f), milieu + d * RAYON_NOYAU, milieu + d * RAYON_RAQUETTE, 2f)
    }
    drawCircle(
        Brush.radialGradient(listOf(c.encre, c.grille, c.fond), milieu, RAYON_NOYAU),
        RAYON_NOYAU, milieu
    )
    drawCircle(c.encre.copy(alpha = 0.8f), RAYON_NOYAU, milieu, style = Stroke(4f))
    drawCircle(
        c.grille.copy(alpha = 0.5f), RAYON_RAQUETTE + EPAISSEUR_RAQUETTE / 2f, milieu,
        style = Stroke(2f)
    )
}

private fun DrawScope.quadrillage(c: PaletteArcade) {
    val trait = c.grille.copy(alpha = 0.16f)
    var x = 90f
    while (x < LARGEUR) { drawLine(trait, Offset(x, 0f), Offset(x, HAUTEUR_BRIQUES), 2f); x += 90f }
    var y = 60f
    while (y < HAUTEUR_BRIQUES) { drawLine(trait, Offset(0f, y), Offset(LARGEUR, y), 2f); y += 90f }
}

private fun DrawScope.brique(q: Brique, teinte: Color, livre: Boolean) {
    val place = Offset(q.a, q.b)
    val taille = Size(q.c - q.a, q.d - q.b)
    val coin = CornerRadius(if (livre) 4f else 8f)
    drawRoundRect(
        Brush.verticalGradient(
            listOf(melanger(teinte, Color.White, 0.12f), melanger(teinte, Color.Black, 0.35f)),
            q.b, q.d
        ),
        place, taille, coin
    )
    if (livre) {
        // Les filets d'une reliure.
        val filet = Color.White.copy(alpha = 0.45f)
        drawRect(filet, Offset(q.a + 5f, q.b + 16f), Size(taille.width - 10f, 3f))
        drawRect(filet, Offset(q.a + 5f, q.d - 22f), Size(taille.width - 10f, 3f))
    }
    drawRoundRect(melanger(teinte, Color.White, 0.55f), place, taille, coin, style = Stroke(3f))
    // Un cadre de plus par choc encore à donner.
    for (i in 1 until q.reste) drawRoundRect(
        Color.White.copy(alpha = 0.9f), place + Offset(8f * i, 8f * i),
        Size(taille.width - 16f * i, taille.height - 16f * i), CornerRadius(3f), style = Stroke(3f)
    )
}

private fun tranche(q: Brique, marge: Float = 0f): Path {
    val centre = Offset(CENTRE, CENTRE)
    val dedans = q.a + marge
    val dehors = q.c - marge
    val jeu = marge / ((q.a + q.c) / 2f)
    val debut = degres(q.b + jeu)
    val balayage = degres(q.d - q.b - 2f * jeu)
    return Path().apply {
        arcTo(Rect(centre, dehors), debut, balayage, true)
        arcTo(Rect(centre, dedans), debut + balayage, -balayage, false)
        close()
    }
}

private fun DrawScope.arc(q: Brique, teinte: Color) {
    val forme = tranche(q)
    drawPath(
        forme, Brush.radialGradient(
            listOf(melanger(teinte, Color.Black, 0.4f), melanger(teinte, Color.White, 0.1f)),
            Offset(CENTRE, CENTRE), q.c
        )
    )
    drawPath(forme, melanger(teinte, Color.White, 0.55f), style = Stroke(3f))
    for (i in 1 until q.reste)
        drawPath(tranche(q, 8f * i), Color.White.copy(alpha = 0.9f), style = Stroke(3f))
}

/** Ce qui bouge : refait à chaque image, donc réduit à des formes simples. */
internal fun DrawScope.dessinerLeJeu(session: SessionArcade, c: PaletteArcade, signes: ImageBitmap) {
    val p = session.partie
    enLogique(p.mode.hauteur) {
        val k = p.alpha
        // L'éclat d'une brique touchée qui tient encore.
        for (q in p.briques) {
            val age = p.horloge - q.touchee
            if (q.reste <= 0 || age > 0.14f) continue
            val eclat = Color.White.copy(alpha = 0.7f * (1f - age / 0.14f))
            if (q.rond) drawPath(tranche(q), eclat)
            else drawRect(eclat, Offset(q.a, q.b), Size(q.c - q.a, q.d - q.b))
        }

        if (p.bouclier) {
            if (p.mode.rond) drawCircle(
                c.teintes[4].copy(alpha = 0.75f), RAYON_RAQUETTE + EPAISSEUR_RAQUETTE + 14f,
                Offset(CENTRE, CENTRE), style = Stroke(5f)
            ) else drawLine(
                c.teintes[4], Offset(0f, LIGNE_BOUCLIER), Offset(LARGEUR, LIGNE_BOUCLIER), 6f
            )
        }

        raquette(p, c, k)

        for (chute in p.chutes) {
            val o = Offset(
                chute.avantX + (chute.x - chute.avantX) * k, chute.avantY + (chute.y - chute.avantY) * k
            )
            drawCircle(c.teintes[chute.genre.ordinal], 30f, o)
            drawCircle(Color.White, 30f, o, style = Stroke(3f))
            drawImage(
                signes, IntOffset(chute.genre.ordinal * COTE_SIGNE, 0), IntSize(COTE_SIGNE, COTE_SIGNE),
                IntOffset((o.x - 22f).toInt(), (o.y - 22f).toInt()), IntSize(44, 44),
                colorFilter = SIGNE_SOMBRE
            )
        }

        if (session.etape == EtapeArcade.DECOMPTE) p.balles.forEach { b ->
            // Par où elle va partir.
            for (i in 1..5) drawCircle(
                c.balle.copy(alpha = 0.7f - i * 0.11f), 6f, Offset(b.x + b.vx * i * 34f, b.y + b.vy * i * 34f)
            )
        }
        p.balles.forEach { balle(it, c, k) }

        val e = session.etincelles
        for (i in 0 until Etincelles.MAX) {
            val vie = e.vie[i]
            if (vie <= 0f) continue
            val t = 5f + 7f * vie
            drawRect(couleurDe(e.teinte[i], c).copy(alpha = vie), Offset(e.x[i] - t / 2, e.y[i] - t / 2), Size(t, t))
        }
    }
    if (session.alerte > 0f) drawRect(Color(0xFFFF3B30).copy(alpha = session.alerte * 0.28f))
}

private val SIGNE_SOMBRE = ColorFilter.tint(Color(0xFF10131C))

internal fun couleurDe(teinte: Int, c: PaletteArcade): Color = when (teinte) {
    Etincelles.RAQUETTE -> c.raquette
    Etincelles.ENCRE -> c.encre
    else -> c.teintes[teinte]
}

private fun DrawScope.raquette(p: PartieArcade, c: PaletteArcade, k: Float) {
    val couleur = if (p.aimant) c.teintes[3] else c.raquette
    if (p.mode.rond) {
        val place = p.raquetteAvant + angleCourt(p.raquette - p.raquetteAvant) * k
        val r = RAYON_RAQUETTE + EPAISSEUR_RAQUETTE / 2f
        val coin = Offset(CENTRE - r, CENTRE - r)
        val taille = Size(2 * r, 2 * r)
        val debut = degres(place - p.demi)
        val balayage = degres(2 * p.demi)
        drawArc(couleur.copy(alpha = 0.22f), debut, balayage, false, coin, taille,
            style = Stroke(EPAISSEUR_RAQUETTE * 2.2f, cap = StrokeCap.Round))
        drawArc(couleur, debut, balayage, false, coin, taille,
            style = Stroke(EPAISSEUR_RAQUETTE, cap = StrokeCap.Round))
    } else {
        val x = p.raquetteAvant + (p.raquette - p.raquetteAvant) * k
        val coin = CornerRadius(EPAISSEUR_RAQUETTE / 2f)
        drawRoundRect(couleur.copy(alpha = 0.22f), Offset(x - p.demi - 10f, HAUT_RAQUETTE - 10f),
            Size(2 * p.demi + 20f, EPAISSEUR_RAQUETTE + 20f), CornerRadius(22f))
        drawRoundRect(couleur, Offset(x - p.demi, HAUT_RAQUETTE), Size(2 * p.demi, EPAISSEUR_RAQUETTE), coin)
        drawRoundRect(Color.White.copy(alpha = 0.5f), Offset(x - p.demi + 8f, HAUT_RAQUETTE + 4f),
            Size(2 * p.demi - 16f, 4f), CornerRadius(2f))
    }
}

private fun DrawScope.balle(b: Balle, c: PaletteArcade, k: Float) {
    val o = Offset(b.avantX + (b.x - b.avantX) * k, b.avantY + (b.y - b.avantY) * k)
    val voile = if (b.fantome) 0.45f else 1f
    if (b.collee == null) for (i in 1..4) drawCircle(
        c.balle.copy(alpha = voile * (0.3f - i * 0.06f)), RAYON_BALLE * (1f - i * 0.13f),
        Offset(o.x - b.vx * i * 13f, o.y - b.vy * i * 13f)
    )
    drawCircle(c.raquette.copy(alpha = 0.25f * voile), RAYON_BALLE * 1.9f, o)
    drawCircle(c.balle.copy(alpha = voile), RAYON_BALLE, o)
}
