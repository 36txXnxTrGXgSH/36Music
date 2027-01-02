package com.music36.app

import android.graphics.Bitmap
import android.graphics.LinearGradient
import android.graphics.Shader
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import com.music36.app.ui.retro.DessinsAuDessus
import com.music36.app.visuels.Couche
import com.music36.app.visuels.Dessus
import com.music36.app.visuels.Instant
import com.music36.app.visuels.Son
import com.music36.app.visuels.Visuel
import java.io.File
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.sin
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

/** Les deux vinyles des grandes animations : leur disque, et ce que la musique y change. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class VinyleTest {
    private val largeur = 540
    private val hauteur = 620

    private val pochette = Bitmap.createBitmap(200, 200, Bitmap.Config.ARGB_8888).apply {
        android.graphics.Canvas(this).drawPaint(android.graphics.Paint().apply {
            shader = LinearGradient(0f, 0f, 200f, 200f, 0xFFE8A15B.toInt(), 0xFF7A3E9D.toInt(), Shader.TileMode.CLAMP)
        })
    }

    private fun Son.fort() = apply {
        for (i in bandes.indices) bandes[i] = 0.85f - 0.5f * i / 63f + 0.12f * sin(i * 0.9f)
        grave = 0.8f; energie = 0.6f; temps = 1f
    }

    private fun dessin(visuel: Visuel, variante: Int, fort: Boolean): Bitmap {
        val e = Instant().apply {
            this.variante = variante
            enLecture = true
            position = 70.0
            duree = 180.0
            couleurs[0] = 0xF2A65A; couleurs[1] = 0x9B5DE5; couleurs[2] = 0x17121F
            if (fort) son.fort()
        }
        val image = Bitmap.createBitmap(largeur, hauteur, Bitmap.Config.ARGB_8888)
        val dessins = DessinsAuDessus()
        val d = Dessus(Couche(visuel, variante), visuel, e, 1f, auFond = true)
        // Le bras met un instant à se poser.
        repeat(120) {
            CanvasDrawScope().draw(
                Density(1f), LayoutDirection.Ltr, Canvas(android.graphics.Canvas(image)),
                Size(largeur.toFloat(), hauteur.toFloat())
            ) { dessins.run { dessiner(d, pochette, 1f / 30f) } }
        }
        System.getenv("MUSIC36_CAPTURES")?.let { dossier ->
            File(dossier).mkdirs()
            File(dossier, "vinyle-${visuel.id}-$variante-${if (fort) "fort" else "muet"}.png").outputStream()
                .use { image.compress(Bitmap.CompressFormat.PNG, 100, it) }
        }
        return image
    }

    private fun ecart(a: Int, b: Int) = listOf(0, 8, 16).sumOf { abs((a shr it and 0xFF) - (b shr it and 0xFF)) }

    @Test
    fun `les vinyles s'allument avec la musique, sillons et lueur`() {
        for (v in listOf(Visuel.VINYLE, Visuel.VINYLE_NU)) for (variante in v.proposees) {
            val muet = dessin(v, variante, fort = false)
            val fort = dessin(v, variante, fort = true)
            val d = Dessus(Couche(v, variante), v, Instant(), 1f, auFond = true)
            val place = DessinsAuDessus.disqueDans(
                DessinsAuDessus.zoneDe(d, Size(largeur.toFloat(), hauteur.toFloat())), d
            )
            fun change(de: Float, vers: Float): Int {
                var n = 0
                for (y in 0 until hauteur step 2) for (x in 0 until largeur step 2) {
                    val r = hypot(x - place.centre.x, y - place.centre.y) / place.rayon
                    if (r in de..vers && ecart(muet.getPixel(x, y), fort.getPixel(x, y)) > 24) n++
                }
                return n
            }
            assertTrue("$v $variante : les sillons", change(0.45f, 0.95f) > 400)
            assertTrue("$v $variante : la lueur", change(1.04f, 1.2f) > 400)
        }
    }

    @Test
    fun `sans platine, le disque est plus grand, entier, et n'a pas de meuble`() {
        val taille = Size(largeur.toFloat(), hauteur.toFloat())
        fun place(v: Visuel) = Dessus(Couche(v), v, Instant(), 1f, auFond = true)
            .let { DessinsAuDessus.disqueDans(DessinsAuDessus.zoneDe(it, taille), it) }
        val nu = place(Visuel.VINYLE_NU)
        assertTrue(nu.rayon > place(Visuel.VINYLE).rayon * 1.2f)
        assertTrue(nu.centre.x - nu.rayon >= 0f && nu.centre.x + nu.rayon <= largeur)
        // Un coin où la platine a son meuble montre ici le fond.
        val image = dessin(Visuel.VINYLE_NU, 0, fort = false)
        assertEquals(0xFF17121F.toInt(), image.getPixel(40, 120))
    }
}
