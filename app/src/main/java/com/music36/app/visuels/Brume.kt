package com.music36.app.visuels

import android.opengl.GLES30.*
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Un cube de bruit où passent les brouillards : 64 points de côté, sans couture. Il se calcule une fois,
 * quelques tranches par image, et sert ensuite à toutes les animations brumeuses.
 */
internal class Brume {
    private var volume = 0
    private var cadre = 0
    private var tampon = 0
    private var faites = 0
    private val nombres = ByteBuffer.allocateDirect(Bloc36.OCTETS).order(ByteOrder.nativeOrder()).asFloatBuffer()

    /** Avance le calcul avec le [programme] de `nuage.frag`. Vrai quand le cube est complet. */
    fun remplir(programme: Programme): Boolean {
        if (faites == COTE) return true
        if (volume == 0) creer()
        glDisable(GL_BLEND)
        glDisable(GL_DEPTH_TEST)
        glDisable(GL_SCISSOR_TEST)
        glBindFramebuffer(GL_FRAMEBUFFER, cadre)
        glViewport(0, 0, COTE, COTE)
        glUseProgram(programme.numero)
        glBindBufferBase(GL_UNIFORM_BUFFER, 0, tampon)
        repeat(TRANCHES) {
            glFramebufferTextureLayer(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, volume, 0, faites)
            nombres.put(Bloc36.LOOK, faites.toFloat())
            nombres.position(0)
            glBufferData(GL_UNIFORM_BUFFER, Bloc36.OCTETS, nombres, GL_STREAM_DRAW)
            glDrawArrays(GL_TRIANGLES, 0, 3)
            faites++
        }
        if (faites < COTE) return false
        glDeleteFramebuffers(1, intArrayOf(cadre), 0)
        glDeleteBuffers(1, intArrayOf(tampon), 0)
        return true
    }

    private fun creer() {
        volume = Toile.texture(true, GL_REPEAT, GL_TEXTURE_3D)
        glTexStorage3D(GL_TEXTURE_3D, 1, GL_RGBA8, COTE, COTE, COTE)
        val n = IntArray(1)
        glGenFramebuffers(1, n, 0)
        cadre = n[0]
        glGenBuffers(1, n, 0)
        tampon = n[0]
    }

    fun brancher() = Toile.brancher(Atelier.placeDe(0, 1), volume, GL_TEXTURE_3D)

    companion object {
        const val FICHIER = "nuage.frag"
        /** Les shaders qui lisent ce cube. */
        val BRUMEUX = setOf("cel.frag", "photo_brouillard.frag", "photo_rideau.frag")
        private const val COTE = 64
        private const val TRANCHES = 8
    }
}
