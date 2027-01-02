package com.music36.app.visuels

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Matrix
import android.graphics.Paint
import android.media.ExifInterface
import android.net.Uri
import android.opengl.GLES30.*
import android.opengl.GLUtils
import java.io.File
import java.io.InputStream
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicInteger
import java.util.concurrent.atomic.AtomicLong
import kotlin.math.pow

/** Une image du diaporama, prête pour la carte graphique. */
class Photo(@Volatile var image: Bitmap?, val silhouette: Silhouette, val dominante: Int) {
    val id = PROCHAIN.incrementAndGet()
    val largeur = image!!.width
    val hauteur = image!!.height
    val format = largeur / hauteur.toFloat()

    private companion object { val PROCHAIN = AtomicLong() }
}

/** Lit et prépare les images. Tout se passe hors de l'écran et du son. */
class LecteurDImages(contexte: Context, private val cote: Int) {
    private val app = contexte.applicationContext
    private val fil = Executors.newSingleThreadExecutor { t ->
        Thread(t, "36Music-images").apply { isDaemon = true; priority = Thread.NORM_PRIORITY - 1 }
    }

    fun lancer(tache: () -> Unit) { runCatching { fil.execute { runCatching(tache) } } }
    fun fermer() { fil.shutdownNow() }

    /** Les pochettes sont rangées en `file://`, les images d'un dossier choisi en `content://`. */
    private fun ouvrir(source: String): InputStream? =
        if ("://" in source) app.contentResolver.openInputStream(Uri.parse(source))
        else File(source).takeIf { it.isFile }?.inputStream()

    /** L'image, réduite à [plusGrand] de côté et remise droite. `null` si elle ne se lit pas. */
    fun lire(source: String, plusGrand: Int): Bitmap? = try {
        val o = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        ouvrir(source)?.use { BitmapFactory.decodeStream(it, null, o) }
        val long = maxOf(o.outWidth, o.outHeight)
        if (long <= 0) null else {
            var saut = 1
            while (long / (saut * 2) >= plusGrand) saut *= 2
            val brut = ouvrir(source)?.use {
                BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply {
                    inSampleSize = saut
                    inPreferredConfig = Bitmap.Config.ARGB_8888
                })
            }
            brut?.let { redresser(it, tournee(source), plusGrand) }
        }
    } catch (_: OutOfMemoryError) {
        null
    } catch (_: Exception) {
        null
    }

    /** Une photo d'appareil porte son sens de prise de vue à part. */
    private fun tournee(source: String): Int = runCatching {
        ouvrir(source)?.use {
            when (ExifInterface(it).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1)) {
                3 -> 180
                6 -> 90
                8 -> 270
                else -> 0
            }
        }
    }.getOrNull() ?: 0

    private fun redresser(b: Bitmap, angle: Int, plusGrand: Int): Bitmap {
        val k = (plusGrand / maxOf(b.width, b.height).toFloat()).coerceAtMost(1f)
        if (angle == 0 && k == 1f) return b
        val m = Matrix().apply { postScale(k, k); postRotate(angle.toFloat()) }
        return Bitmap.createBitmap(b, 0, 0, b.width, b.height, m, true).also { if (it !== b) b.recycle() }
    }

    fun photo(source: String): Photo? {
        val brute = lire(source, cote) ?: return null
        val k = (Silhouette.COTE / maxOf(brute.width, brute.height).toFloat()).coerceAtMost(1f)
        val l = (brute.width * k).toInt().coerceAtLeast(16)
        val h = (brute.height * k).toInt().coerceAtLeast(16)
        val petite = Bitmap.createScaledBitmap(brute, l, h, true)
        val points = IntArray(l * h)
        petite.getPixels(points, 0, l, 0, 0, l, h)
        if (petite !== brute) petite.recycle()
        return Photo(aplatir(brute), Silhouette.chercher(points, l, h), dominante(points))
    }

    /** Une image détourée se pose sur un fond sombre. */
    private fun aplatir(b: Bitmap): Bitmap {
        if (!b.hasAlpha()) return b
        val neuve = Bitmap.createBitmap(b.width, b.height, Bitmap.Config.ARGB_8888)
        Canvas(neuve).apply { drawColor(Color.rgb(22, 22, 30)); drawBitmap(b, 0f, 0f, null) }
        b.recycle()
        return neuve
    }

    /** Le milieu d'une image, carré. En hauteur, il est pris un peu plus haut : les visages y sont. */
    fun vignette(source: String): Bitmap? {
        val b = lire(source, Pile.COTE * 2) ?: return null
        val c = minOf(b.width, b.height)
        val neuve = Bitmap.createBitmap(Pile.COTE, Pile.COTE, Bitmap.Config.ARGB_8888)
        val x = (b.width - c) / 2
        val y = (b.height - c) / 3
        Canvas(neuve).apply {
            drawColor(Color.rgb(22, 22, 30))
            drawBitmap(
                b, android.graphics.Rect(x, y, x + c, y + c),
                android.graphics.Rect(0, 0, Pile.COTE, Pile.COTE), Paint(Paint.FILTER_BITMAP_FLAG)
            )
        }
        b.recycle()
        return neuve
    }

    companion object {
        /** La couleur qui frappe le plus : la plus vive parmi les plus présentes. */
        fun dominante(points: IntArray): Int {
            val poids = FloatArray(4096)
            val r = FloatArray(4096)
            val g = FloatArray(4096)
            val b = FloatArray(4096)
            var i = 0
            while (i < points.size) {
                val p = points[i]
                val cr = p ushr 16 and 0xFF
                val cg = p ushr 8 and 0xFF
                val cb = p and 0xFF
                val k = (cr shr 4 shl 8) or (cg shr 4 shl 4) or (cb shr 4)
                val haut = maxOf(cr, cg, cb) / 255f
                val vif = if (haut == 0f) 0f else 1f - minOf(cr, cg, cb) / 255f / haut
                val w = 0.06f + vif * haut
                poids[k] += w
                r[k] += cr * w
                g[k] += cg * w
                b[k] += cb * w
                i += 3
            }
            var m = 0
            for (k in 1 until 4096) if (poids[k] > poids[m]) m = k
            val w = poids[m].coerceAtLeast(1e-6f)
            return ((r[m] / w).toInt() shl 16) or ((g[m] / w).toInt() shl 8) or (b[m] / w).toInt()
        }

        /** Deux couleurs lumineuses tirées d'une image, même très sombre. */
        fun paire(c: Int): IntArray {
            val r = c ushr 16 and 0xFF
            val g = c ushr 8 and 0xFF
            val b = c and 0xFF
            val haut = maxOf(r, g, b, 1).toFloat()
            // Image grise : un bleu glacé et un doré se voient là où du blanc se perdrait.
            if ((haut - minOf(r, g, b)) / haut < 0.12f) return intArrayOf(0x78C8FF, 0xFFC478)
            fun vive(v: Int) = ((v / haut).pow(1.4f) * 255f).toInt()
            val a = intArrayOf(vive(r), vive(g), vive(b))
            // Voisine sur le cercle des teintes : contraste sans discordance.
            fun mele(x: Int, y: Int) = (x + (y - x) * 0.55f).toInt()
            return intArrayOf(
                a[0] shl 16 or (a[1] shl 8) or a[2],
                mele(a[0], a[2]) shl 16 or (mele(a[1], a[0]) shl 8) or mele(a[2], a[1])
            )
        }
    }
}

/** Seize vignettes du dossier, pour les effets qui montrent plusieurs images à la fois. */
class Pile(private val lecteur: LecteurDImages, sources: List<String>, premiere: Int) {
    val id = PROCHAIN.incrementAndGet()
    private val attente = ConcurrentLinkedQueue<Pair<Int, Bitmap>>()
    private val lues = AtomicInteger()
    val pretes: Int get() = lues.get()
    @Volatile var fermee = false

    init {
        val pas = (sources.size / NOMBRE).coerceAtLeast(1)
        lecteur.lancer { lireUne(sources, premiere, pas, 0, 0) }
    }

    /** Une à la fois : la grande image suivante passe entre deux vignettes. */
    private fun lireUne(sources: List<String>, premiere: Int, pas: Int, essai: Int, trouvees: Int) {
        if (fermee || trouvees >= NOMBRE || essai >= maxOf(sources.size, NOMBRE) * 2) return
        val source = sources[(premiere + essai * pas + essai / maxOf(1, sources.size / pas)) % sources.size]
        val v = lecteur.vignette(source)
        if (v != null) {
            attente.add(trouvees to v)
            lues.set(trouvees + 1)
        }
        lecteur.lancer { lireUne(sources, premiere, pas, essai + 1, trouvees + if (v != null) 1 else 0) }
    }

    /** Une image qui vient de quitter l'écran remplace une vignette. */
    fun renouveler(place: Int, source: String) {
        if (pretes < NOMBRE) return
        lecteur.lancer { lecteur.vignette(source)?.let { attente.add(place to it) } }
    }

    fun prendre(): Pair<Int, Bitmap>? = attente.poll()

    companion object {
        const val NOMBRE = 16
        /** Côté d'une vignette : sur un écran de téléphone ou de tablette, le double ne se verrait pas. */
        const val COTE = 512
        private val PROCHAIN = AtomicLong()
    }
}

/** Les images du diaporama présentes sur la carte graphique. À n'utiliser que sur le fil d'OpenGL. */
class ImagesEnTexture {
    private class Paire(val image: Int, val champ: Int)

    private val presentes = LinkedHashMap<Long, Paire>()
    private var pile = 0
    private var idPile = -1L
    private var vide = 0
    private var gardee: Toile? = null
    private var cleGardee = 0L to 0L
    /** L'image que montrait la dernière image de travail, si le diaporama y était seul. */
    private var montree = 0L

    private fun envoyer(p: Photo): Paire? {
        presentes[p.id]?.let { return it }
        val b = p.image ?: return null
        val t = Toile.texture(true, GL_CLAMP_TO_EDGE)
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR_MIPMAP_LINEAR)
        GLUtils.texImage2D(GL_TEXTURE_2D, 0, b, 0)
        glGenerateMipmap(GL_TEXTURE_2D)
        val s = p.silhouette
        val c = Toile.texture(true, GL_CLAMP_TO_EDGE)
        // En demi-précision : tous les appareils savent la lisser.
        glTexImage2D(
            GL_TEXTURE_2D, 0, GL_RGBA16F, s.largeur, s.hauteur, 0, GL_RGBA, GL_FLOAT,
            ByteBuffer.allocateDirect(s.champ.size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()
                .apply { put(s.champ).position(0) }
        )
        // La mémoire de l'image revient aussitôt : elle vit maintenant sur la carte graphique.
        p.image = null
        b.recycle()
        return Paire(t, c).also { presentes[p.id] = it }
    }

    fun oublierLaMontree() { montree = 0L }

    /**
     * Garde l'écran tel qu'il était au moment où l'image change, pour en partir sans à-coup. Vrai s'il
     * est gardé.
     */
    fun retenir(maintenant: Photo, avant: Photo, continu: Boolean, derniere: Toile?): Boolean {
        val cle = maintenant.id to avant.id
        if (maintenant.id == avant.id || continu) {
            gardee?.rendre()
            gardee = null
        } else if (gardee == null || cleGardee != cle) {
            gardee?.rendre()
            gardee = null
            if (derniere != null && montree == avant.id) {
                val t = Toile(derniere.largeur, derniere.hauteur, GL_RGB10_A2)
                glBindFramebuffer(GL_READ_FRAMEBUFFER, derniere.cadre)
                glBindFramebuffer(GL_DRAW_FRAMEBUFFER, t.cadre)
                glBlitFramebuffer(
                    0, 0, t.largeur, t.hauteur, 0, 0, t.largeur, t.hauteur, GL_COLOR_BUFFER_BIT, GL_NEAREST
                )
                gardee = t
                cleGardee = cle
            }
        }
        montree = if (derniere != null) maintenant.id else 0L
        return gardee != null
    }

    /** La texture d'une photo et celle du contour de son sujet. */
    fun textures(p: Photo): Pair<Int, Int>? = envoyer(p)?.let { it.image to it.champ }

    /** Branche tout ce que lit un effet du diaporama. [encree] : la photo avec le mot qu'elle porte, ou 0. */
    fun brancher(p: Diaporama.Vue, encree: (Long) -> Int) {
        val a = envoyer(p.maintenant) ?: return
        val apres = p.apres?.let(::envoyer) ?: a
        val avecMot = encree(p.avant.id)
        val avant = gardee?.texture ?: if (avecMot != 0) avecMot else envoyer(p.avant)?.image ?: a.image
        remplirLaPile(p.pile)
        Toile.brancher(0, encree(p.maintenant.id).let { if (it != 0) it else a.image })
        Toile.brancher(1, avant)
        Toile.brancher(2, a.champ)
        Toile.brancher(4, apres.image)
        Toile.brancher(5, if (pile != 0) pile else rien(), GL_TEXTURE_2D_ARRAY)
    }

    /**
     * Rend la place des photos dont le diaporama n'a plus besoin.
     *
     * ⚠️ D'après ce qu'il tient, pas d'après ce qui vient d'être dessiné : pendant un fondu, deux effets se
     * partagent les photos, et l'image d'origine n'est plus en mémoire pour en renvoyer une.
     */
    fun trier(tenue: (Long) -> Boolean) {
        val restes = presentes.entries.iterator()
        while (restes.hasNext()) {
            val e = restes.next()
            if (tenue(e.key)) continue
            glDeleteTextures(2, intArrayOf(e.value.image, e.value.champ), 0)
            restes.remove()
        }
    }

    private fun rien(): Int {
        if (vide == 0) {
            vide = Toile.texture(true, GL_CLAMP_TO_EDGE, GL_TEXTURE_2D_ARRAY)
            glTexStorage3D(GL_TEXTURE_2D_ARRAY, 1, GL_RGBA8, 1, 1, 1)
        }
        return vide
    }

    private fun remplirLaPile(p: Pile?) {
        if (p == null || p.id != idPile) {
            if (pile != 0) glDeleteTextures(1, intArrayOf(pile), 0)
            pile = 0
            idPile = p?.id ?: -1L
            if (p == null) return
            pile = Toile.texture(true, GL_CLAMP_TO_EDGE, GL_TEXTURE_2D_ARRAY)
            glTexParameteri(GL_TEXTURE_2D_ARRAY, GL_TEXTURE_MIN_FILTER, GL_LINEAR_MIPMAP_LINEAR)
            val niveaux = 32 - Integer.numberOfLeadingZeros(Pile.COTE)
            glTexStorage3D(GL_TEXTURE_2D_ARRAY, niveaux, GL_RGBA8, Pile.COTE, Pile.COTE, Pile.NOMBRE)
        }
        // Une vignette par image affichée : aucune ne fait attendre l'écran.
        val (place, b) = p.prendre() ?: return
        val octets = ByteBuffer.allocateDirect(b.byteCount)
        b.copyPixelsToBuffer(octets)
        octets.position(0)
        glActiveTexture(GL_TEXTURE0 + 5)
        glBindTexture(GL_TEXTURE_2D_ARRAY, pile)
        glTexSubImage3D(
            GL_TEXTURE_2D_ARRAY, 0, 0, 0, place, Pile.COTE, Pile.COTE, 1, GL_RGBA, GL_UNSIGNED_BYTE, octets
        )
        glGenerateMipmap(GL_TEXTURE_2D_ARRAY)
        b.recycle()
    }

    /** Rend toute la mémoire. Vrai s'il y en avait. */
    fun rendre() {
        for (p in presentes.values) glDeleteTextures(2, intArrayOf(p.image, p.champ), 0)
        presentes.clear()
        if (pile != 0) glDeleteTextures(1, intArrayOf(pile), 0)
        pile = 0
        idPile = -1L
        gardee?.rendre()
        gardee = null
        montree = 0L
    }
}
