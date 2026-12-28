package com.music36.app.ui.retro.arcade

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.ImageDecoder
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.Shader
import android.net.Uri
import android.os.Build
import android.util.Log
import com.music36.app.jeux.Des
import java.io.File

/**
 * L'image derrière le jeu « Bibliothèque » : la vôtre, ou une pièce dessinée ici.
 *
 * ⚠️ L'image choisie est **recopiée**, réduite, dans l'application : l'original peut être déplacé ou
 * effacé sans que le jeu s'en aperçoive. Et dans `noBackupFilesDir` : une photo personnelle n'a pas
 * à partir avec la sauvegarde d'Android.
 */
internal object FondBibliotheque {
    private const val COTE_MAX = 1_440

    fun fichier(contexte: Context) = File(contexte.noBackupFilesDir, "fond-bibliotheque.jpg")

    /** Rend faux si le fichier choisi n'est pas une image lisible. */
    fun choisir(contexte: Context, source: Uri): Boolean = runCatching {
        val image = lire(contexte, source) ?: return false
        val brouillon = File(fichier(contexte).path + ".tmp")
        brouillon.outputStream().use { image.compress(Bitmap.CompressFormat.JPEG, 88, it) }
        image.recycle()
        brouillon.renameTo(fichier(contexte))
    }.onFailure { Log.w("36Music/Jeux", "Image de fond illisible", it) }.getOrDefault(false)

    fun retirer(contexte: Context) { fichier(contexte).delete() }

    fun charger(contexte: Context): Bitmap =
        fichier(contexte).takeIf { it.exists() }?.let { BitmapFactory.decodeFile(it.path) }
            ?: dessiner()

    private fun lire(contexte: Context, source: Uri): Bitmap? {
        if (Build.VERSION.SDK_INT >= 28) {
            // Il remet aussi la photo dans le bon sens.
            return ImageDecoder.decodeBitmap(
                ImageDecoder.createSource(contexte.contentResolver, source)
            ) { decodeur, infos, _ ->
                decodeur.allocator = ImageDecoder.ALLOCATOR_SOFTWARE
                val grand = maxOf(infos.size.width, infos.size.height)
                if (grand > COTE_MAX) {
                    val k = COTE_MAX / grand.toFloat()
                    decodeur.setTargetSize(
                        (infos.size.width * k).toInt().coerceAtLeast(1),
                        (infos.size.height * k).toInt().coerceAtLeast(1)
                    )
                }
            }
        }
        val mesure = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        contexte.contentResolver.openInputStream(source)?.use {
            BitmapFactory.decodeStream(it, null, mesure)
        }
        var pas = 1
        while (maxOf(mesure.outWidth, mesure.outHeight) / pas > COTE_MAX) pas *= 2
        return contexte.contentResolver.openInputStream(source)?.use {
            BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = pas })
        }
    }

    /** Des rayonnages le soir, sous une lampe de lecture. */
    fun dessiner(): Bitmap {
        val l = 900
        val h = 1_000
        val image = Bitmap.createBitmap(l, h, Bitmap.Config.ARGB_8888)
        val toile = Canvas(image)
        val p = Paint(Paint.ANTI_ALIAS_FLAG)
        val des = Des(36L)
        toile.drawColor(0xFF1D120B.toInt())
        val reliures = intArrayOf(
            0xFF6E2B24.toInt(), 0xFF2F4A3C.toInt(), 0xFF2B3A5C.toInt(), 0xFF7A5A2C.toInt(),
            0xFF4B2C48.toInt(), 0xFF8A7650.toInt(), 0xFF3A2A20.toInt()
        )
        var bas = 190f
        while (bas < h + 180f) {
            var x = 26f
            while (x < l - 40f) {
                val large = 20f + des.unite() * 30f
                val haut = 105f + des.unite() * 45f
                p.color = reliures[des.tirer() % reliures.size]
                toile.drawRect(x, bas - haut, x + large - 3f, bas, p)
                p.color = 0x30FFFFFF
                toile.drawRect(x, bas - haut, x + 3f, bas, p)
                p.color = 0x66E8C47A
                val filet = bas - haut * (0.72f + des.unite() * 0.12f)
                toile.drawRect(x + 4f, filet, x + large - 7f, filet + 4f, p)
                x += large
                if (des.unite() < 0.05f) x += 34f
            }
            p.color = 0xFF4A2E1A.toInt()
            toile.drawRect(0f, bas, l.toFloat(), bas + 20f, p)
            p.color = 0xFF6B4527.toInt()
            toile.drawRect(0f, bas, l.toFloat(), bas + 5f, p)
            bas += 185f
        }
        p.color = 0xFF4A2E1A.toInt()
        toile.drawRect(0f, 0f, 20f, h.toFloat(), p)
        toile.drawRect(l - 20f, 0f, l.toFloat(), h.toFloat(), p)

        // La nuit, puis la lampe qui la perce.
        p.shader = LinearGradient(
            0f, 0f, 0f, h.toFloat(), 0x55000000, 0xAA000000.toInt(), Shader.TileMode.CLAMP
        )
        toile.drawRect(0f, 0f, l.toFloat(), h.toFloat(), p)
        p.shader = RadialGradient(
            690f, 660f, 560f,
            intArrayOf(0xB0FFC56B.toInt(), 0x40FF9A3C, Color.TRANSPARENT),
            floatArrayOf(0f, 0.4f, 1f), Shader.TileMode.CLAMP
        )
        toile.drawRect(0f, 0f, l.toFloat(), h.toFloat(), p)
        p.shader = null
        p.color = 0xFF120B07.toInt()
        toile.drawRect(684f, 690f, 696f, 960f, p)
        toile.drawRoundRect(620f, 950f, 760f, 975f, 12f, 12f, p)
        p.color = 0xFFFFD591.toInt()
        toile.drawPath(android.graphics.Path().apply {
            moveTo(650f, 600f); lineTo(730f, 600f); lineTo(780f, 700f); lineTo(600f, 700f); close()
        }, p)
        return image
    }
}
