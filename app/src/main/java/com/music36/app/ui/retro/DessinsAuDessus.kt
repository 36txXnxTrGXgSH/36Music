package com.music36.app.ui.retro

import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Shader
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import com.music36.app.visuels.Dessus
import com.music36.app.visuels.Instant
import com.music36.app.visuels.Visuel
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.sin

private const val TOUR = 2f * PI.toFloat()

private fun couleur(rgb: Int) = Color(rgb or 0xFF000000.toInt())
private fun gris(v: Int) = Color(v, v, v)
private fun DrawScope.trait(a: Offset, b: Offset, c: Color, large: Float) =
    drawLine(c, a, b, large, StrokeCap.Round)

/**
 * Les animations que dessine le processeur, au-dessus de celles de la carte graphique : platine,
 * aiguilles, visage et plateforme, reprises de 36MusicPC.
 */
internal class DessinsAuDessus(private val enMain: com.music36.app.lecture.platine.Platine? = null) {
    private val platine = Platine()
    private val cadrans = Cadrans()
    private val visage = Visage()
    private val pinceauPixels = Paint().apply { isFilterBitmap = false }

    fun DrawScope.dessiner(d: Dessus, pochette: Bitmap?, dt: Float) {
        if (d.opacite <= 0.003f) return
        val zone = zoneDe(d, size)
        val toile = drawContext.canvas.nativeCanvas
        val calque = d.opacite < 0.999f
        if (calque) toile.saveLayerAlpha(0f, 0f, size.width, size.height, (d.opacite * 255).toInt())
        when (d.visuel) {
            Visuel.VINYLE, Visuel.VINYLE_NU -> platine.run { dessiner(zone, d, pochette, dt, enMain) }
            Visuel.VUMETRES -> cadrans.run { dessiner(zone, d.instant, dt) }
            Visuel.VISAGE -> visage.run { dessiner(zone, d, dt) }
            Visuel.PLATEFORME -> d.pixels?.let { image ->
                toile.drawBitmap(
                    image, null,
                    android.graphics.RectF(zone.left, zone.top, zone.right, zone.bottom), pinceauPixels
                )
            }
            else -> Unit
        }
        if (calque) toile.restore()
    }

    companion object {
        /** La place d'une couche : décalée et réduite, sauf quand elle est seule. */
        fun zoneDe(d: Dessus, taille: Size): Rect {
            val k = if (d.auFond) 1f else d.couche.agrandi
            val c = Offset(taille.width * (0.5f + d.couche.decalage * 0.5f), taille.height * 0.5f)
            return Rect(c - Offset(taille.width, taille.height) * (k / 2f), taille * k)
        }

        /** Le disque dans sa zone : c'est là que la main le prend. */
        fun disqueDans(zone: Rect, d: Dessus): PlaceDuDisque {
            if (d.visuel == Visuel.VINYLE_NU) {
                return PlaceDuDisque(zone.center, minOf(zone.width, zone.height) * 0.47f)
            }
            if (!d.auFond) return PlaceDuDisque(zone.center, minOf(zone.width, zone.height) * 0.44f)
            val large = minOf(zone.height * 1.28f, zone.width * 0.96f)
            val haut = large / 1.28f * 0.94f
            return PlaceDuDisque(Offset(zone.center.x - large * 0.08f, zone.center.y), haut * 0.44f)
        }
    }
}

/** La pochette sert d'étiquette, le bras suit la lecture. */
private class Platine {
    private val vu = DisqueVu()
    private val angle get() = vu.angle
    private var bras = 0f
    private val pinceau = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    private val matrice = Matrix()
    private var image: Bitmap? = null

    private fun DrawScope.etiquette(centre: Offset, rayon: Float, pochette: Bitmap) {
        if (image !== pochette) {
            image = pochette
            pinceau.shader = BitmapShader(pochette, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP)
        }
        val k = 2f * rayon / minOf(pochette.width, pochette.height)
        matrice.setTranslate(-pochette.width / 2f, -pochette.height / 2f)
        matrice.postScale(k, k)
        matrice.postRotate(angle * 360f / TOUR)
        matrice.postTranslate(centre.x, centre.y)
        pinceau.shader.setLocalMatrix(matrice)
        drawContext.canvas.nativeCanvas.drawCircle(centre.x, centre.y, rayon, pinceau)
    }

    fun DrawScope.dessiner(
        zone: Rect, d: Dessus, pochette: Bitmap?, dt: Float, enMain: com.music36.app.lecture.platine.Platine?
    ) {
        val e = d.instant
        vu.avancer(dt, e.enLecture, enMain)
        val avance = if (e.duree > 0) (e.position / e.duree).toFloat().coerceIn(0f, 1f) else 0f
        bras += ((if (e.enLecture) 0.25f + 0.75f * avance else 0f) - bras) * (dt * 2.5f).coerceAtMost(1f)

        val vif = couleur(e.couleurs[0])
        val fond = couleur(e.couleurs[2])
        val bois = lerp(fond, gris(70), 0.35f)
        val large = minOf(zone.height * 1.28f, zone.width * 0.96f)
        val haut = large / 1.28f * 0.94f
        val coin = zone.center - Offset(large / 2, haut / 2)
        // Posé sur une scène, le disque flotte : ni meuble ni bras.
        val nu = d.visuel == Visuel.VINYLE_NU
        if (d.auFond) drawRect(fond, zone.topLeft, zone.size)
        if (d.auFond && !nu) {
            drawRoundRect(bois, coin, Size(large, haut), CornerRadius(haut * 0.04f))
            drawRoundRect(lerp(bois, Color.White, 0.2f), coin, Size(large, haut),
                CornerRadius(haut * 0.04f), Stroke(3f))
        }
        val place = DessinsAuDessus.disqueDans(zone, d)
        val centre = place.centre
        val rayon = place.rayon
        lueur(centre, rayon, e, vif)
        vu.run { salle(place) }
        drawCircle(Color.Black.copy(alpha = 0.43f), rayon * 1.045f, centre + Offset(0f, rayon * 0.02f))
        drawCircle(lerp(gris(120), bois, 0.3f), rayon * 1.03f, centre)
        val colore = e.variante == 1
        drawCircle(if (colore) lerp(vif, Color.Black, 0.25f) else gris(14), rayon, centre)
        val illustre = e.variante == 2 && pochette != null
        val milieu = rayon * if (illustre) 0.985f else 0.36f
        if (illustre) etiquette(centre, milieu, pochette!!)
        for (i in 0 until 34) {
            val g = if (i % 9 == 0) 34 else 22
            val sillon = if (e.variante == 0) gris(g) else Color.Black.copy(alpha = (g + 14) / 255f)
            drawCircle(sillon, rayon * (0.42f + 0.56f * i / 34f), centre, style = Stroke(rayon * 0.004f))
        }
        spectre(centre, rayon, e, if (illustre) 0.45f else 0.8f)
        // Reflets fixes : c'est le disque qui tourne, pas la lumière.
        for (a in floatArrayOf(-0.9f, 2.24f)) {
            val b = Brush.sweepGradient(
                0f to Color.Transparent, 0.15f to Color.White.copy(alpha = 0.10f), 0.3f to Color.Transparent,
                center = centre
            )
            val debut = (a - 0.3f) * 360f / TOUR
            rotation(debut, centre) {
                drawArc(b, 0f, 0.3f * 360f, false, centre - Offset(rayon, rayon) * 0.69f,
                    Size(rayon, rayon) * 1.38f, style = Stroke(rayon * 0.585f))
            }
        }
        if (!illustre && pochette != null) etiquette(centre, milieu, pochette)
        if (pochette == null) {
            drawCircle(vif, milieu, centre)
            drawCircle(bois, milieu * 0.09f, centre + Offset(cos(angle), sin(angle)) * (milieu * 0.6f))
        }
        drawCircle(Color.Black.copy(alpha = 0.47f), milieu, centre, style = Stroke(rayon * 0.006f))
        drawCircle(gris(215), rayon * 0.022f, centre)
        vu.run { eclats(place) }
        if (!d.auFond) return

        // Bras : pivot en haut à droite, pointe posée sur le sillon courant.
        val pivot = if (nu) centre + Offset(rayon, -rayon) * 0.93f
        else Offset(coin.x + large * 0.89f, coin.y + haut * 0.17f)
        val repos = if (nu) centre + Offset(rayon, rayon * 0.5f)
        else Offset(coin.x + large * 0.90f, coin.y + haut * 0.86f)
        fun sillon(t: Float) = centre + Offset(cos(0.30f), sin(0.30f)) * (rayon * (0.95f - 0.50f * t))
        val pointe = if (bras < 0.25f) repos + (sillon(0f) - repos) * (bras / 0.25f)
        else sillon((bras - 0.25f) / 0.75f)
        val coude = pointe + (pivot - pointe) * 0.16f + Offset(rayon * 0.035f, 0f)
        val gros = rayon * 0.028f
        for (ombre in booleanArrayOf(true, false)) {
            val o = if (ombre) Offset(gros * 0.8f, gros * 1.2f) else Offset.Zero
            val c = if (ombre) Color.Black.copy(alpha = 0.27f) else gris(205)
            trait(pivot + o, coude + o, c, gros)
            trait(coude + o, pointe + o, c, gros * 2.1f)
        }
        drawCircle(lerp(bois, Color.Black, 0.35f), rayon * 0.115f, pivot)
        drawCircle(gris(170), rayon * 0.075f, pivot)
        drawCircle(gris(90), rayon * 0.035f, pivot)
        if (!nu) drawCircle(
            if (e.enLecture) vif else lerp(bois, Color.White, 0.25f), rayon * 0.028f,
            Offset(coin.x + large * 0.045f, coin.y + haut * 0.94f)
        )
    }

    /** Autour du disque, une lueur qui gonfle avec les graves et frappe sur les temps. */
    private fun DrawScope.lueur(centre: Offset, rayon: Float, e: Instant, vif: Color) {
        val force = (0.55f * e.son.grave + 0.35f * e.son.temps * e.son.energie).coerceIn(0f, 0.8f)
        if (force < 0.01f) return
        val loin = rayon * (1.18f + 0.30f * e.son.grave)
        drawCircle(
            Brush.radialGradient(
                0f to vif.copy(alpha = force), rayon / loin * 0.97f to vif.copy(alpha = force),
                1f to Color.Transparent, center = centre, radius = loin
            ), loin, centre
        )
    }

    /** Chaque sillon s'allume avec sa note : les graves au bord, les aigus près de l'étiquette. */
    private fun DrawScope.spectre(centre: Offset, rayon: Float, e: Instant, force: Float) {
        val dehors = lerp(couleur(e.couleurs[0]), Color.White, 0.25f)
        val dedans = lerp(couleur(e.couleurs[1]), Color.White, 0.25f)
        for (i in 0 until 34) {
            val v = e.son.bandes[(33 - i) * 63 / 33]
            val a = v * v * force
            if (a < 0.02f) continue
            drawCircle(
                lerp(dedans, dehors, i / 33f).copy(alpha = a.coerceAtMost(1f)),
                rayon * (0.42f + 0.56f * i / 34f), centre, style = Stroke(rayon * 0.007f)
            )
        }
    }

    private inline fun DrawScope.rotation(degres: Float, autour: Offset, dessin: DrawScope.() -> Unit) {
        val toile = drawContext.canvas
        toile.save()
        drawContext.transform.rotate(degres, autour)
        dessin()
        toile.restore()
    }
}

/** Deux aiguilles, avec la lenteur des appareils d'époque : les graves et les aigus. */
private class Cadrans {
    private val aiguille = FloatArray(2)
    private val elan = FloatArray(2)
    private val lampe = FloatArray(2)
    private val lettre = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }

    /** Position de l'aiguille, de 0 à 1, pour un niveau en VU ; l'échelle finit à +3. */
    private fun place(vu: Float) = 10f.pow((vu - 3f) / 20f).coerceIn(0f, 1.08f)

    fun DrawScope.dessiner(zone: Rect, e: Instant, dt: Float) {
        val vif = couleur(e.couleurs[0])
        val (papier, encre, rouge, lueur) = when (e.variante) {
            1 -> listOf(Color(8, 34, 74), Color(150, 214, 255), Color(255, 92, 84), Color(40, 130, 255))
            2 -> listOf(Color(14, 40, 22), Color(160, 255, 170), Color(255, 120, 70), Color(50, 220, 90))
            3 -> listOf(lerp(vif, Color.Black, 0.82f), lerp(vif, Color.White, 0.45f), couleur(e.couleurs[1]), vif)
            else -> listOf(Color(244, 226, 182), Color(52, 38, 24), Color(196, 42, 28), Color(255, 170, 60))
        }
        val fer = if (e.variante == 0) Color(20, 14, 10) else lerp(encre, Color.White, 0.5f)
        drawRect(Color(24, 20, 17), zone.topLeft, zone.size)
        val cote = zone.width > zone.height * 1.3f
        val case = if (cote) Size(zone.width / 2, zone.height) else Size(zone.width, zone.height / 2)
        val pas = dt.coerceAtMost(0.05f)
        for (c in 0..1) {
            val niveau = e.son.niveau1[if (c == 0) 0 else 2]
            val vu = -20f + 24f * niveau
            // Ressort amorti : environ 300 ms pour atteindre la valeur.
            elan[c] += (((if (niveau > 0.01f) place(vu) else 0f) - aiguille[c]) * 190f - elan[c] * 21f) * pas
            aiguille[c] = (aiguille[c] + elan[c] * pas).coerceIn(-0.02f, 1.1f)
            lampe[c] = if (vu > 0f) 1f else (lampe[c] - pas * 2.5f).coerceAtLeast(0f)
            val origine = zone.topLeft + if (cote) Offset(case.width * c, 0f) else Offset(0f, case.height * c)
            val marge = case.width * 0.05f
            val h = minOf(case.height - 2 * marge, (case.width - 2 * marge) / 1.6f)
            val l = h * 1.6f
            val coin = origine + Offset((case.width - l) / 2, (case.height - h) / 2)
            val bord = h * 0.03f
            drawRoundRect(Color(58, 48, 40), coin - Offset(bord, bord), Size(l + 2 * bord, h + 2 * bord),
                CornerRadius(bord * 1.7f))
            drawRoundRect(papier, coin, Size(l, h), CornerRadius(bord))
            // Éclairage chaud venant du bas.
            drawRoundRect(
                Brush.verticalGradient(
                    listOf(lueur.copy(alpha = 0f), lueur.copy(alpha = 0.18f)), coin.y, coin.y + h
                ), coin, Size(l, h), CornerRadius(bord)
            )
            val pivot = Offset(coin.x + l / 2, coin.y + h * 1.22f)
            val long = h * 0.98f
            fun a(t: Float, r: Float): Offset {
                val angle = (-47f + 94f * t) * PI.toFloat() / 180f
                return pivot + Offset(sin(angle), -cos(angle)) * (long * r)
            }
            fun ecrire(texte: String, ou: Offset, taille: Float, teinte: Color) {
                lettre.textSize = h * taille
                lettre.color = teinte.toArgb()
                drawContext.canvas.nativeCanvas.drawText(texte, ou.x, ou.y + h * taille * 0.35f, lettre)
            }
            for (v in GRADUATIONS) {
                val t = place(v)
                val teinte = if (v > 0f) rouge else encre
                drawLine(teinte, a(t, 0.90f), a(t, 0.97f), h * 0.008f)
                ecrire(abs(v).toInt().toString(), a(t, 1.04f), 0.065f, teinte)
            }
            fun arc(de: Float, vers: Float, teinte: Color, gros: Float) = drawArc(
                teinte, -90f - 47f + 94f * de, 94f * (vers - de), false,
                pivot - Offset(long, long) * 0.9f, Size(long, long) * 1.8f, style = Stroke(gros)
            )
            arc(0f, place(0f), encre, h * 0.008f)
            arc(place(0f), 1f, rouge, h * 0.028f)
            ecrire("VU", coin + Offset(l / 2, h * 0.62f), 0.13f, encre)
            ecrire(if (c == 0) "GRAVES" else "AIGUS", coin + Offset(l * 0.12f, h * 0.92f), 0.055f, encre)
            clipRect(coin.x, coin.y, coin.x + l, coin.y + h) {
                val pointe = a(aiguille[c], 0.95f)
                val pied = a(aiguille[c], 0.2f)
                val o = Offset(h * 0.015f, h * 0.018f)
                drawLine(Color.Black.copy(alpha = 0.2f), pied + o, pointe + o, h * 0.008f)
                drawLine(fer, pied, pointe, h * 0.010f)
                drawCircle(Color(40, 32, 26), h * 0.09f, Offset(coin.x + l / 2, coin.y + h))
            }
            drawCircle(lerp(Color(92, 30, 22), Color(255, 64, 40), lampe[c]), h * 0.028f,
                coin + Offset(l * 0.94f, h * 0.1f))
            drawRoundRect(Color.Black.copy(alpha = 0.55f), coin, Size(l, h), CornerRadius(bord), Stroke(3f))
        }
    }

    private companion object {
        val GRADUATIONS = floatArrayOf(-20f, -10f, -7f, -5f, -3f, -2f, -1f, 0f, 1f, 2f, 3f)
    }
}

/** Un visage simple qui réagit à la musique. */
private class Visage {
    private var paupiere = 0f
    private var bouche = 0f
    private var sourire = 0f
    private var regard = 0f
    private val trace = Path()

    fun DrawScope.dessiner(zone: Rect, d: Dessus, dt: Float) {
        val e = d.instant
        val vif = couleur(e.couleurs[0])
        val fond = couleur(e.couleurs[2])
        if (d.auFond) drawRect(lerp(fond, Color.Black, 0.25f), zone.topLeft, zone.size)
        val t = (e.temps % 3_600.0).toFloat()
        val doux = (dt * 9f).coerceAtMost(1f)
        val joue = e.enLecture
        bouche += ((if (joue) e.son.grave * 0.25f else 0f) - bouche) * doux
        sourire += ((if (joue) 0.35f else 0.15f) - sourire) * doux
        regard += ((if (joue) sin(t * 0.5f) * 0.3f else sin(t * 0.3f) * 0.4f) - regard) * doux
        // Un clignement bref toutes les quatre secondes environ.
        val clin = t * 0.26f
        paupiere = if (clin - floor(clin) < 0.03f) 0.08f
        else paupiere + ((if (joue) 0.75f else 0.85f) - paupiere) * doux

        val r = minOf(zone.width, zone.height) * 0.34f * (1f + 0.02f * e.son.temps)
        val centre = zone.center + Offset(0f, sin(t * 1.3f) * r * 0.02f)
        for (k in 0 until 8) {
            val lueur = (22f - k * 2.5f) * (0.6f + e.son.energie) / 255f
            drawCircle(vif.copy(alpha = lueur.coerceIn(0f, 1f)), r * (1.05f + k * 0.05f), centre)
        }
        drawCircle(lerp(lerp(fond, gris(60), 0.4f), vif, 0.12f), r, centre)
        drawCircle(vif, r, centre, style = Stroke(r * 0.025f))
        for (cote in floatArrayOf(-1f, 1f)) {
            val oeil = centre + Offset(cote * r * 0.36f + regard * r * 0.08f, -r * 0.16f)
            val s = Size(r * 0.2f, r * 0.3f * paupiere.coerceAtLeast(0.06f))
            drawRoundRect(vif, oeil - Offset(s.width / 2, s.height / 2), s,
                CornerRadius(minOf(s.width, s.height) / 2))
        }
        fun courbe(leve: Float) {
            trace.reset()
            val y = centre.y + r * 0.38f
            for (i in 0..20) {
                val x = i / 10f - 1f
                val px = centre.x + x * r * 0.42f
                val py = y + (1f - x * x) * r * leve
                if (i == 0) trace.moveTo(px, py) else trace.lineTo(px, py)
            }
            drawPath(trace, vif, style = Stroke(r * 0.045f, cap = StrokeCap.Round))
        }
        courbe(sourire * 0.3f - bouche * 0.12f)
        if (bouche > 0.03f) courbe(sourire * 0.3f + bouche * 0.4f)
    }
}
