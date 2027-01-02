package com.music36.app.visuels

import android.opengl.GLES30.*
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.sign
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Le rideau de scène : deux pans d'étoffe simulés point par point, comme dans 36MusicPC. Chaque rang est un
 * ruban vu d'en haut, de longueur fixe : tiré par le bord, il se plisse de lui-même. Le rang du haut suit la
 * tringle ; les autres y pendent, avec leur poids, et arrivent en retard.
 *
 * Aucune carte graphique ici : [releve] donne le relief que lira le shader.
 */
class Etoffe {
    /** Un pan, compté du milieu vers le côté : places, et places d'avant. */
    private class Pan {
        val x = FloatArray(COLS * RANGS)
        val z = FloatArray(COLS * RANGS)
        val ax = FloatArray(COLS * RANGS)
        val az = FloatArray(COLS * RANGS)
        /** Chaque rang, lissé. */
        val lx = FloatArray(LISSE * RANGS)
        val lz = FloatArray(LISSE * RANGS)
    }

    private val pans = Array(2) { Pan() }
    private var retard = 0f
    private var horloge = 0f
    private val anneau = FloatArray(2)
    private val rx = FloatArray(LISSE)
    private val rz = FloatArray(LISSE)
    private val ligne = FloatArray(LARGEUR * 4)

    init { neuf() }

    /** L'étoffe repart fermée : chaque image a son lever de rideau. */
    fun neuf() {
        retard = 0f
        horloge = 0f
        for (p in pans) for (i in 0 until COLS) {
            accrocher(i, 0f)
            for (j in 0 until RANGS) {
                val k = j * COLS + i
                p.x[k] = anneau[0]; p.ax[k] = anneau[0]
                p.z[k] = anneau[1]; p.az[k] = anneau[1]
            }
        }
    }

    /** La place d'un anneau de la tringle. Ce que l'étoffe perd en largeur, elle le prend en profondeur. */
    private fun accrocher(i: Int, ouvert: Float) {
        val dernier = (COLS - 1).toFloat()
        val bord = ouvert * (DEMI - RAMASSE) - 0.012f * (1f - ouvert)
        fun place(k: Float) = maxOf(-0.012f + k / dernier * (DEMI + 0.012f), bord + k * RAMASSE / dernier)
        val ecart = (place((i + 1f).coerceAtMost(dernier)) - place((i - 1f).coerceAtLeast(0f))) * 0.5f
        val profond = sqrt((MAILLE * MAILLE - ecart * ecart).coerceAtLeast(0f))
        // Un pli toutes les quatre mailles ; aucun n'a tout à fait la même ampleur.
        val inegal = 0.86f + 0.14f * sin(i / 4 * 2.4f)
        anneau[0] = place(i.toFloat())
        anneau[1] = profond * inegal * PLI[i % 4]
    }

    /**
     * Avance jusqu'à [age], secondes depuis l'arrivée de l'image. [part] : ce qu'elle a déjà passé de son
     * temps ; [grave] : souffle des basses. Le temps arrêté, rien ne bouge.
     */
    fun avancer(dt: Float, age: Float, part: Float, grave: Float) {
        retard = (retard + dt).coerceAtMost(0.10f)
        while (retard >= PAS) {
            retard -= PAS
            horloge = (horloge + PAS) % 3_600f
            val ouvert = ouverture(age - retard, part)
            for ((cote, p) in pans.withIndex()) simuler(p, ouvert, grave, horloge + cote * 1.7f)
        }
    }

    private fun simuler(p: Pan, ouvert: Float, grave: Float, t: Float) {
        for (i in 0 until COLS) {
            accrocher(i, ouvert)
            p.x[i] = anneau[0]; p.ax[i] = anneau[0]
            p.z[i] = anneau[1]; p.az[i] = anneau[1]
        }
        // Chaque point pend à celui du dessus et retient ceux du dessous.
        val tire = POIDS / HAUTEUR_DE_RANG
        for (j in 1 until RANGS) {
            val dessus = (RANGS - j).toFloat()
            val dessous = (RANGS - 1 - j).toFloat()
            for (i in 0 until COLS) {
                val k = j * COLS + i
                val bas = if (j + 1 < RANGS) k + COLS else k
                val air = (grave * 0.10f * sin(i * 0.35f - t * 2.6f + j * 0.3f) +
                    0.018f * sin(i * 0.21f + t * 0.9f)) * j / RANGS
                val x = p.x[k]
                val z = p.z[k]
                val fx = tire * (dessus * (p.x[k - COLS] - x) - dessous * (x - p.x[bas]))
                val fz = tire * (dessus * (p.z[k - COLS] - z) - dessous * (z - p.z[bas])) + air
                // L'air freine : un lourd velours se pose en deux ou trois balancements.
                p.x[k] = x + (x - p.ax[k]) * 0.982f + fx * PAS * PAS
                p.z[k] = z + (z - p.az[k]) * 0.982f + fz * PAS * PAS
                p.ax[k] = x
                p.az[k] = z
            }
        }
        // Le tissu ne s'étire pas : chaque maille retrouve sa longueur.
        repeat(3) {
            for (j in 1 until RANGS) {
                for (i in 1 until COLS) {
                    val b = j * COLS + i
                    val a = b - 1
                    val dx = p.x[b] - p.x[a]
                    val dz = p.z[b] - p.z[a]
                    val long = hypot(dx, dz).coerceAtLeast(1e-5f)
                    // Plus long que le tissu, il résiste ; plus court, il plie.
                    val k = (long - MAILLE) / long * if (long > MAILLE) 0.5f else 0.08f
                    p.x[a] += dx * k; p.z[a] += dz * k
                    p.x[b] -= dx * k; p.z[b] -= dz * k
                }
                // Le côté reste cloué au mur.
                p.x[j * COLS + COLS - 1] = DEMI
            }
        }
    }

    /**
     * Le relief vu de la salle, de gauche à droite et de haut en bas : pente, profondeur, place dans le
     * tissu, distance au bord libre (négative hors du tissu).
     */
    fun releve(vers: java.nio.FloatBuffer) {
        for (p in pans) for (j in 0 until RANGS) lisser(p, j)
        for (j in 0 until HAUTEUR) {
            for (i in 0 until LARGEUR) {
                ligne[i * 4] = 0f; ligne[i * 4 + 1] = -1f; ligne[i * 4 + 2] = 0f; ligne[i * 4 + 3] = -9f
            }
            val y = (j + 0.5f) / HAUTEUR * (RANGS - 1)
            val k = y.toInt()
            val f = y - k
            for ((cote, p) in pans.withIndex()) {
                val a = k * LISSE
                val b = (k + 1).coerceAtMost(RANGS - 1) * LISSE
                for (i in 0 until LISSE) {
                    rx[i] = p.lx[a + i] + (p.lx[b + i] - p.lx[a + i]) * f
                    rz[i] = p.lz[a + i] + (p.lz[b + i] - p.lz[a + i]) * f
                }
                plier(if (cote == 0) -1f else 1f)
            }
            etendre()
            vers.put(ligne)
        }
    }

    /** Quatre points par maille, sur une courbe qui passe par ses voisines. */
    private fun lisser(p: Pan, rang: Int) {
        val d = rang * COLS
        for (k in 0 until LISSE) {
            val i = k / 4
            val t = (k % 4) / 4f
            val a = d + (i - 1).coerceAtLeast(0)
            val b = d + i
            val c = d + (i + 1).coerceAtMost(COLS - 1)
            val e = d + (i + 2).coerceAtMost(COLS - 1)
            p.lx[rang * LISSE + k] = courbe(p.x[a], p.x[b], p.x[c], p.x[e], t)
            p.lz[rang * LISSE + k] = courbe(p.z[a], p.z[b], p.z[c], p.z[e], t)
        }
    }

    private fun courbe(a: Float, b: Float, c: Float, e: Float, t: Float) =
        b + 0.5f * t * (c - a + t * (2f * a - 5f * b + 4f * c - e + t * (3f * (b - c) + e - a)))

    /** Pose un ruban sur une ligne du relief : là où il se recouvre, le pli de devant l'emporte. */
    private fun plier(sens: Float) {
        var bord = Float.MAX_VALUE
        for (x in rx) bord = minOf(bord, x)
        fun colonne(x: Float) = (x * sens / DEMI * 0.5f + 0.5f) * LARGEUR - 0.5f
        for (k in 0 until LISSE - 1) {
            val dx = rx[k + 1] - rx[k]
            val dz = rz[k + 1] - rz[k]
            val long = hypot(dx, dz).coerceAtLeast(1e-6f)
            // La pente se voit du côté de la salle, même quand le tissu revient sur lui-même.
            val pente = -dz / long * sign(dx) * sens
            val ca = colonne(rx[k])
            val cb = colonne(rx[k + 1])
            val de = minOf(ca, cb).coerceAtLeast(0f).toInt()
            val a = (maxOf(ca, cb) + 1f).coerceIn(0f, LARGEUR - 1f).toInt()
            val plat = abs(cb - ca) < 1e-3f
            for (i in de..a) {
                val t = if (plat) 0.5f else ((i - ca) / (cb - ca)).coerceIn(0f, 1f)
                val z = rz[k] + dz * t
                val o = i * 4
                if (z > ligne[o + 1]) {
                    ligne[o] = pente
                    ligne[o + 1] = z
                    ligne[o + 2] = (k + t) / (LISSE - 1) * sens
                }
            }
        }
        for (i in 0 until LARGEUR) {
            val x = ((i + 0.5f) / LARGEUR * 2f - 1f) * DEMI * sens
            ligne[i * 4 + 3] = maxOf(ligne[i * 4 + 3], x - bord)
        }
    }

    /**
     * Hors du tissu, la carte graphique lit encore ses voisins pour lisser : le bord s'y prolonge. La pente
     * se fond sur trois colonnes, sans quoi chaque facette se verrait.
     */
    private fun etendre() {
        for (pas in intArrayOf(1, -1)) {
            var i = LARGEUR / 2
            while (i in 0 until LARGEUR && ligne[i * 4 + 1] < 0f) i += pas
            if (i !in 0 until LARGEUR) continue
            var source = i * 4
            i = LARGEUR / 2
            while (i in 0 until LARGEUR) {
                val o = i * 4
                if (ligne[o + 1] < 0f) for (c in 0..2) ligne[o + c] = ligne[source + c]
                source = o
                i += pas
            }
        }
        var avant = ligne[0]
        for (i in 1 until LARGEUR - 1) {
            val ici = ligne[i * 4]
            ligne[i * 4] = (avant + ici * 2f + ligne[i * 4 + 4]) * 0.25f
            avant = ici
        }
    }

    /** Le bord libre d'un pan, à ce rang : pour les essais. */
    fun bord(cote: Int, rang: Int): Float =
        (0 until COLS).minOf { pans[cote].x[rang * COLS + it] }

    companion object {
        /** Taille du relief : assez large pour les plis ramassés, peu de lignes, car elles varient peu. */
        const val LARGEUR = 640
        const val HAUTEUR = 48
        /** Points par rang, à raison de quatre par pli, et rangs de haut en bas. */
        private const val COLS = 53
        const val RANGS = 13
        private const val LISSE = (COLS - 1) * 4 + 1
        /** Demi-largeur de la scène, en hauteurs d'image. */
        const val DEMI = 1f
        /** Largeur d'un pan ramassé sur le côté. */
        const val RAMASSE = 0.185f
        /** Pesanteur, pour une scène haute de huit mètres. */
        private const val POIDS = 1.25f
        private const val PAS = 1f / 120f
        /** Il y a 1,75 fois la largeur de la scène : le reste part dans les plis. */
        private const val MAILLE = DEMI * 1.75f / (COLS - 1)
        private const val HAUTEUR_DE_RANG = 0.97f / (RANGS - 1)
        private val PLI = floatArrayOf(0f, 1f, 2f, 1f)

        private fun adoucir(a: Float, b: Float, x: Float): Float {
            val t = ((x - a) / (b - a)).coerceIn(0f, 1f)
            return t * t * t * (t * (t * 6f - 15f) + 10f)
        }

        /** Part d'ouverture : il hésite, puis file, et se referme avant l'image suivante. */
        fun ouverture(age: Float, part: Float): Float {
            val fin = if (part > 0.001f) adoucir(0.90f, 0.985f, part) else 0f
            return (0.10f * adoucir(0.45f, 1.05f, age) + 0.90f * adoucir(0.95f, 3.1f, age)) * (1f - fin)
        }
    }
}

/** Le relief du rideau, sur la carte graphique. À n'utiliser que sur le fil d'OpenGL. */
internal class EtoffeEnTexture {
    private var texture = 0
    private val octets = ByteBuffer.allocateDirect(Etoffe.LARGEUR * Etoffe.HAUTEUR * 16)
        .order(ByteOrder.nativeOrder())
    private val nombres = octets.asFloatBuffer()

    fun brancher(e: Etoffe) {
        if (texture == 0) {
            texture = Toile.texture(true, GL_CLAMP_TO_EDGE)
            glTexStorage2D(GL_TEXTURE_2D, 1, GL_RGBA16F, Etoffe.LARGEUR, Etoffe.HAUTEUR)
        }
        nombres.position(0)
        e.releve(nombres)
        octets.position(0)
        Toile.brancher(Atelier.placeDe(0, 3), texture)
        glTexSubImage2D(
            GL_TEXTURE_2D, 0, 0, 0, Etoffe.LARGEUR, Etoffe.HAUTEUR, GL_RGBA, GL_FLOAT, octets
        )
    }

    fun rendre() {
        if (texture != 0) glDeleteTextures(1, intArrayOf(texture), 0)
        texture = 0
    }
}
