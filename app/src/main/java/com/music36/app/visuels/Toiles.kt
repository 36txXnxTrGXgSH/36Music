package com.music36.app.visuels

import android.opengl.GLES30.*

/** Ce que cette carte graphique sait faire. À créer contexte en place. */
class Capacites {
    private val extensions: String = glGetString(GL_EXTENSIONS).orEmpty()
    private val version: String = glGetString(GL_VERSION).orEmpty()

    /** Dessiner dans des images à virgule : la mémoire des mondes 3D en dépend. */
    val virgule: Boolean =
        "GL_EXT_color_buffer_float" in extensions || version.contains("OpenGL ES 3.2")

    /** Demi-précision : assez pour l'alchimie et les lumières. */
    val demi: Boolean = virgule || "GL_EXT_color_buffer_half_float" in extensions

    /** Des nombres sur 32 bits lisibles avec lissage : jamais indispensable. */
    val lumiere: Int = when {
        virgule && essayer(GL_R11F_G11F_B10F) -> GL_R11F_G11F_B10F
        demi && essayer(GL_RGBA16F) -> GL_RGBA16F
        else -> GL_RGBA8
    }

    val souvenir: Int = if (demi && essayer(GL_RGBA16F)) GL_RGBA16F else GL_RGBA8

    /** Les mondes 3D : mémoire à virgule, lue par les sommets. */
    val mondes: Boolean = virgule && essayer(GL_RGBA32F) && lire(GL_MAX_VERTEX_TEXTURE_IMAGE_UNITS) >= 4

    /** Points lissés par pixel, zéro si l'appareil ne sait pas. */
    val lissage: Int = run {
        val n = IntArray(1)
        glGetInternalformativ(GL_RENDERBUFFER, lumiere, GL_SAMPLES, 1, n, 0)
        if (glGetError() != GL_NO_ERROR) 0 else n[0].coerceAtMost(4)
    }

    /** Chronomètre de la puce, qui mesure sans la faire attendre. */
    val chrono: Boolean = "GL_EXT_disjoint_timer_query" in extensions

    override fun toString() = "$version, ${glGetString(GL_RENDERER)} ; virgule=$virgule demi=$demi " +
        "mondes=$mondes lumière=0x${lumiere.toString(16)} lissage=$lissage chrono=$chrono"

    private fun lire(quoi: Int) = IntArray(1).also { glGetIntegerv(quoi, it, 0) }[0]

    /** Un format annoncé n'est pas toujours accepté : on le vérifie. */
    private fun essayer(format: Int): Boolean {
        while (glGetError() != GL_NO_ERROR) Unit
        val t = Toile(8, 8, format)
        val bon = t.complete && glGetError() == GL_NO_ERROR
        t.rendre()
        return bon
    }
}

/**
 * Le temps que la carte graphique passe sur une image, lu quelques images plus tard.
 *
 * ⚠️ Jamais par `glFinish` : attendre la fin de chaque image endort la puce, et la fait paraître deux à cinq
 * fois plus lente qu'à l'écran.
 */
internal class Chrono(private val present: Boolean) {
    private val requete = IntArray(1)
    private val lu = IntArray(1)
    private var enVol = false

    fun commencer(): Boolean {
        if (!present || enVol) return false
        if (requete[0] == 0) glGenQueries(1, requete, 0)
        // Un arrêt de la puce d'ici là fausserait la durée : on efface l'ancien signalement.
        glGetIntegerv(INTERROMPU, lu, 0)
        glBeginQuery(DUREE, requete[0])
        enVol = true
        return true
    }

    fun finir() = glEndQuery(DUREE)

    /** Des secondes, ou `null` tant que rien n'est prêt. */
    fun lire(): Float? {
        if (!enVol) return null
        glGetQueryObjectuiv(requete[0], GL_QUERY_RESULT_AVAILABLE, lu, 0)
        if (lu[0] == 0) return null
        enVol = false
        glGetQueryObjectuiv(requete[0], GL_QUERY_RESULT, lu, 0)
        val duree = (lu[0].toLong() and 0xFFFFFFFFL) / 1e9f
        glGetIntegerv(INTERROMPU, lu, 0)
        return duree.takeIf { it > 0f && lu[0] == 0 }
    }

    private companion object {
        /** `GL_TIME_ELAPSED_EXT` et `GL_GPU_DISJOINT_EXT`. */
        const val DUREE = 0x88BF
        const val INTERROMPU = 0x8FBB
    }
}

/** Une image de travail : une texture et de quoi y dessiner. Rangée du haut en premier. */
class Toile(
    val largeur: Int, val hauteur: Int, format: Int,
    /** Lecture lissée ; une mémoire se lit case par case. */
    lisse: Boolean = true, miroir: Boolean = false
) {
    val texture = texture(lisse, if (miroir) GL_MIRRORED_REPEAT else GL_CLAMP_TO_EDGE)
    val cadre: Int
    val complete: Boolean

    init {
        glTexStorage2D(GL_TEXTURE_2D, 1, format, largeur, hauteur)
        val f = IntArray(1)
        glGenFramebuffers(1, f, 0)
        cadre = f[0]
        glBindFramebuffer(GL_FRAMEBUFFER, cadre)
        glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, texture, 0)
        complete = glCheckFramebufferStatus(GL_FRAMEBUFFER) == GL_FRAMEBUFFER_COMPLETE
        if (complete) {
            glClearColor(0f, 0f, 0f, 1f)
            glClear(GL_COLOR_BUFFER_BIT)
        }
    }

    /** Prépare le dessin dans cette image. Son contenu d'avant est perdu, sauf si [garder]. */
    fun viser(garder: Boolean = false) {
        glBindFramebuffer(GL_FRAMEBUFFER, cadre)
        glViewport(0, 0, largeur, hauteur)
        if (!garder) glInvalidateFramebuffer(GL_FRAMEBUFFER, 1, COULEUR, 0)
    }

    fun rendre() {
        glDeleteFramebuffers(1, intArrayOf(cadre), 0)
        glDeleteTextures(1, intArrayOf(texture), 0)
    }

    companion object {
        private val COULEUR = intArrayOf(GL_COLOR_ATTACHMENT0)

        fun texture(lisse: Boolean, bord: Int, cible: Int = GL_TEXTURE_2D): Int {
            val t = IntArray(1)
            glGenTextures(1, t, 0)
            glActiveTexture(GL_TEXTURE0)
            glBindTexture(cible, t[0])
            val f = if (lisse) GL_LINEAR else GL_NEAREST
            glTexParameteri(cible, GL_TEXTURE_MIN_FILTER, f)
            glTexParameteri(cible, GL_TEXTURE_MAG_FILTER, f)
            glTexParameteri(cible, GL_TEXTURE_WRAP_S, bord)
            glTexParameteri(cible, GL_TEXTURE_WRAP_T, bord)
            return t[0]
        }

        fun brancher(place: Int, texture: Int, cible: Int = GL_TEXTURE_2D) {
            glActiveTexture(GL_TEXTURE0 + place)
            glBindTexture(cible, texture)
        }
    }
}
