package com.music36.app.visuels

import android.opengl.GLES30.*
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.ShortBuffer

/**
 * Les mots sur la carte graphique : leurs lettres, leurs données, et les photos qui en portent un.
 *
 * ⚠️ À n'utiliser que sur le fil d'OpenGL.
 */
internal class Presse {
    private class Feuille(val texture: Int, var vue: Long)
    /** Une photo et le mot posé dessus. [sale] : la partie à remettre à neuf ; `null`, toute l'image. */
    private class Encree(val texture: Int, val cadre: Int, val l: Int, val h: Int) { var sale: IntArray? = null }

    private val feuilles = HashMap<Planche, Feuille>()
    private val encrees = HashMap<Long, Encree>()
    private val donnees = ByteBuffer.allocateDirect(Ecrit.OCTETS).order(ByteOrder.nativeOrder())
    private var tampon = 0
    private var source = 0
    private var vide = 0

    private fun lettres(p: Planche): Int {
        val ici = System.nanoTime()
        feuilles[p]?.let { it.vue = ici; return it.texture }
        // Un mot parti depuis longtemps rend sa place.
        val restes = feuilles.entries.iterator()
        while (restes.hasNext()) {
            val f = restes.next()
            if (ici - f.value.vue < OUBLI) continue
            glDeleteTextures(1, intArrayOf(f.value.texture), 0)
            restes.remove()
        }
        val t = Toile.texture(true, GL_CLAMP_TO_EDGE)
        val b = ByteBuffer.allocateDirect(p.distances.size * 2).order(ByteOrder.nativeOrder()).asShortBuffer()
        b.put(p.distances).position(0)
        envoyer(p, b)
        feuilles[p] = Feuille(t, ici)
        return t
    }

    private fun envoyer(p: Planche, b: ShortBuffer) {
        // Deux octets par point : sans cela, une largeur impaire décalerait chaque ligne.
        glPixelStorei(GL_UNPACK_ALIGNMENT, 2)
        glTexImage2D(GL_TEXTURE_2D, 0, GL_R16F, p.largeur, p.hauteur, 0, GL_RED, GL_HALF_FLOAT, b)
        glPixelStorei(GL_UNPACK_ALIGNMENT, 4)
    }

    private fun rien(): Int {
        if (vide == 0) {
            vide = Toile.texture(true, GL_CLAMP_TO_EDGE)
            glTexStorage2D(GL_TEXTURE_2D, 1, GL_RGBA8, 1, 1)
        }
        return vide
    }

    /** Branche un mot : ses lettres, le contour du sujet, ce qu'il y a dessous, et ses données. */
    fun brancher(e: Ecrit, format: Float, contour: Int = 0, dessous: Int = 0) {
        val f = lettres(e.planche)
        Toile.brancher(0, f)
        Toile.brancher(3, if (contour != 0) contour else rien())
        Toile.brancher(4, if (dessous != 0) dessous else rien())
        if (tampon == 0) tampon = IntArray(1).also { glGenBuffers(1, it, 0) }[0]
        e.ranger(donnees, format)
        glBindBuffer(GL_UNIFORM_BUFFER, tampon)
        glBufferData(GL_UNIFORM_BUFFER, Ecrit.OCTETS, donnees, GL_STREAM_DRAW)
        glBindBufferBase(GL_UNIFORM_BUFFER, Atelier.BLOC_DES_MOTS, tampon)
    }

    /**
     * Pose le mot dans une copie de la photo, derrière son sujet : tous les effets du diaporama le montrent
     * alors avec elle, déformé et découpé comme le reste.
     */
    fun encrer(e: Ecrit, p: Photo, image: Int, contour: Int, programme: Programme) {
        val neuve = encrees[p.id] == null
        val i = encrees.getOrPut(p.id) {
            val t = Toile.texture(true, GL_CLAMP_TO_EDGE)
            glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR_MIPMAP_LINEAR)
            val niveaux = 32 - Integer.numberOfLeadingZeros(maxOf(p.largeur, p.hauteur))
            glTexStorage2D(GL_TEXTURE_2D, niveaux, GL_RGBA8, p.largeur, p.hauteur)
            val c = IntArray(1).also { glGenFramebuffers(1, it, 0) }[0]
            glBindFramebuffer(GL_FRAMEBUFFER, c)
            glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, t, 0)
            Encree(t, c, p.largeur, p.hauteur)
        }
        val z = e.zone(p.format).let {
            intArrayOf((it[0] * i.l).toInt(), (it[1] * i.h).toInt(),
                kotlin.math.ceil(it[2] * i.l).toInt(), kotlin.math.ceil(it[3] * i.h).toInt())
        }
        // Une photo neuve se copie en entier ; ensuite, seulement ce qui a bougé.
        val s = i.sale
        val r = if (neuve || s == null) intArrayOf(0, 0, i.l, i.h) else
            intArrayOf(minOf(s[0], z[0]), minOf(s[1], z[1]), maxOf(s[2], z[2]), maxOf(s[3], z[3]))
        i.sale = z
        if (source == 0) source = IntArray(1).also { glGenFramebuffers(1, it, 0) }[0]
        glDisable(GL_SCISSOR_TEST)
        glBindFramebuffer(GL_READ_FRAMEBUFFER, source)
        glFramebufferTexture2D(GL_READ_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, image, 0)
        glBindFramebuffer(GL_DRAW_FRAMEBUFFER, i.cadre)
        glBlitFramebuffer(r[0], r[1], r[2], r[3], r[0], r[1], r[2], r[3], GL_COLOR_BUFFER_BIT, GL_NEAREST)
        glBindFramebuffer(GL_FRAMEBUFFER, i.cadre)
        glViewport(0, 0, i.l, i.h)
        if (z[2] > z[0] && z[3] > z[1]) {
            glEnable(GL_SCISSOR_TEST)
            glScissor(z[0], z[1], z[2] - z[0], z[3] - z[1])
            glEnable(GL_BLEND)
            glBlendFunc(GL_ONE, GL_ONE_MINUS_SRC_ALPHA)
            glUseProgram(programme.numero)
            brancher(e, p.format, contour, image)
            glDrawArrays(GL_TRIANGLES, 0, 3)
            glDisable(GL_BLEND)
            glDisable(GL_SCISSOR_TEST)
        }
        Toile.brancher(0, i.texture)
        glGenerateMipmap(GL_TEXTURE_2D)
    }

    /** La photo avec son mot, ou 0 si elle n'en porte pas. */
    fun encree(id: Long): Int = encrees[id]?.texture ?: 0

    /** Oublie les photos qui ne sont plus à l'écran, et celles dont le mot est parti. */
    fun garder(voulue: (Long) -> Boolean) {
        if (encrees.isEmpty()) return
        val restes = encrees.entries.iterator()
        while (restes.hasNext()) {
            val e = restes.next()
            if (voulue(e.key)) continue
            glDeleteTextures(1, intArrayOf(e.value.texture), 0)
            glDeleteFramebuffers(1, intArrayOf(e.value.cadre), 0)
            restes.remove()
        }
    }

    private companion object { const val OUBLI = 8_000_000_000L }
}
