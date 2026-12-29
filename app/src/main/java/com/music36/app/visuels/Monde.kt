package com.music36.app.visuels

import android.opengl.GLES30.*
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.sqrt

/**
 * La mémoire d'un monde 3D et sa caméra. Le relief garde les rangées déjà passées, la nuée ses
 * grains, l'objet et la grille les dernières secondes du spectre : tout vit sur la carte graphique.
 */
class Monde(val visuel: Visuel) {
    private val camera = CameraDuMonde()
    private val avant = Cadrage()
    private var vu = false
    private var chemin = 0.0
    private var rangee = 0.0
    private var faitPour = 0L

    // Grains : place et vitesse, en deux exemplaires. Les autres : une seule image.
    private val images = IntArray(4)
    private val cadres = IntArray(2)
    private var recent = 0
    private val largeur: Int
    private val hauteur: Int

    init {
        val (l, h) = when (visuel) {
            Visuel.MONDE -> 192 to 256
            Visuel.NUEE -> GRAINS_PAR_RANGEE to GRAINS_PAR_RANGEE
            else -> 16 to 128
        }
        largeur = l
        hauteur = h
        val nuee = visuel == Visuel.NUEE
        glGenFramebuffers(if (nuee) 2 else 1, cadres, 0)
        for (c in 0 until if (nuee) 2 else 1) {
            glBindFramebuffer(GL_FRAMEBUFFER, cadres[c])
            for (k in 0 until if (nuee) 2 else 1) {
                val t = Toile.texture(false, GL_CLAMP_TO_EDGE)
                glTexStorage2D(GL_TEXTURE_2D, 1, GL_RGBA32F, l, h)
                images[c * 2 + k] = t
                glFramebufferTexture2D(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0 + k, GL_TEXTURE_2D, t, 0)
            }
            if (nuee) glDrawBuffers(2, intArrayOf(GL_COLOR_ATTACHMENT0, GL_COLOR_ATTACHMENT0 + 1), 0)
            glClearColor(0f, 0f, 0f, 0f)
            glClear(GL_COLOR_BUFFER_BIT)
        }
    }

    /** Place la caméra et dit au shader ce qu'il reste à construire du monde. */
    fun placer(u: FloatArray, nouveauChemin: Double) {
        val format = u[0] / u[1].coerceAtLeast(1f)
        val c = camera.suivre(visuel, u)
        val cle = u[Bloc36.LOOK].toLong() shl 32 or u[Bloc36.MORCEAU].toRawBits().toLong().and(0xFFFFFFFFL)
        val aNeuf = !vu || faitPour != cle || nouveauChemin < chemin
        val base: Double
        val reste: Double
        val derniere: Double
        if (visuel == Visuel.MONDE) {
            base = floor(nouveauChemin / PAS) - DERRIERE
            reste = nouveauChemin - base * PAS
            derniere = base + RANGEES
        } else {
            val tics = u[Bloc36.TEMPS] * 60.0
            base = floor(tics)
            reste = tics - base
            derniere = base + 1.0
        }
        // Le relief défile sous une caméra fixe : son image d'avant se voit de plus loin.
        if (aNeuf) avant.copier(c) else if (visuel == Visuel.MONDE) {
            val pas = (nouveauChemin - chemin).toFloat()
            avant.oeil[2] += pas
            avant.vise[2] += pas
        }
        u[Bloc36.SOL] = base.toFloat()
        u[Bloc36.SOL + 1] = reste.toFloat()
        u[Bloc36.SOL + 2] = (if (aNeuf) base else rangee).toFloat()
        u[Bloc36.SOL + 3] = if (aNeuf) 1f else 0f
        u[Bloc36.ALLER + 3] = camera.pousse
        c.oeil.copyInto(u, Bloc36.OEIL)
        u[Bloc36.OEIL + 3] = c.distance
        c.ranger(u, format, Bloc36.VUE, axes = true)
        avant.ranger(u, format, Bloc36.AVANT, axes = false)
        avant.copier(c)
        vu = true
        chemin = nouveauChemin
        rangee = derniere
        faitPour = cle
    }

    private fun brancherLaMemoire() {
        if (visuel == Visuel.NUEE) Toile.brancher(0, images[recent * 2 + 1])
        Toile.brancher(1, images[recent * 2])
    }

    /** Met la mémoire à jour. Données de l'image déjà branchées. */
    fun avancer(p: Programme, part: Float, variante: Int) {
        glDisable(GL_DEPTH_TEST)
        glDisable(GL_BLEND)
        glUseProgram(p.numero)
        if (visuel == Visuel.NUEE) {
            brancherLaMemoire()
            recent = 1 - recent
            // Seules les rangées des grains montrés sont calculées.
            val lignes = ceil(grains(part, variante) / GRAINS_PAR_RANGEE.toFloat()).toInt()
            glEnable(GL_SCISSOR_TEST)
            glScissor(0, 0, largeur, lignes)
        } else {
            // Dessinée ici même : elle ne doit pas être lue en même temps.
            Toile.brancher(0, 0)
            Toile.brancher(1, 0)
        }
        glBindFramebuffer(GL_FRAMEBUFFER, cadres[recent])
        glViewport(0, 0, largeur, hauteur)
        glDrawArrays(GL_TRIANGLES, 0, 3)
        glDisable(GL_SCISSOR_TEST)
    }

    /** Dessine le ciel puis les objets dans le cadre en place, profondeur vidée. */
    fun dessiner(ciel: Programme, objet: Programme, part: Float, variante: Int) {
        brancherLaMemoire()
        glDisable(GL_BLEND)
        glEnable(GL_DEPTH_TEST)
        glDepthMask(false)
        glDepthFunc(GL_ALWAYS)
        glUseProgram(ciel.numero)
        glDrawArrays(GL_TRIANGLES, 0, 3)
        glDepthFunc(GL_LEQUAL)
        val nuee = visuel == Visuel.NUEE
        glDepthMask(!nuee)
        if (nuee) {
            // Les grains s'ajoutent les uns aux autres : leur ordre ne compte pas.
            glEnable(GL_BLEND)
            glBlendFunc(GL_ONE, GL_ONE)
        }
        glUseProgram(objet.numero)
        when (visuel) {
            Visuel.MONDE -> if (variante == 2) glDrawArraysInstanced(GL_TRIANGLES, 0, 42, 38 * 51)
            else glDrawArrays(GL_TRIANGLES, 0, 191 * 255 * 6)
            Visuel.NUEE -> glDrawArraysInstanced(GL_TRIANGLES, 0, 6, grains(part, variante))
            // Les mêmes nombres que `mesh()` dans le shader.
            Visuel.OBJET -> glDrawArraysInstanced(
                GL_TRIANGLES, 0, (if (part < 0.7f) 160 * 80 else 288 * 144) * 6, 2
            )
            else -> glDrawArraysInstanced(GL_TRIANGLES, 0, 18, 96 * 100)
        }
        glDisable(GL_BLEND)
        glDepthMask(true)
        glDisable(GL_DEPTH_TEST)
    }

    fun rendre() {
        glDeleteFramebuffers(cadres.size, cadres, 0)
        glDeleteTextures(images.size, images, 0)
    }

    companion object {
        private const val PAS = 0.55
        private const val RANGEES = 256.0
        /** Rangées de relief derrière la caméra. */
        private const val DERRIERE = 8.0
        private const val GRAINS_PAR_RANGEE = 400

        private fun grains(part: Float, variante: Int): Int {
            val n = if (variante == 0) 45_000 else if (variante == 2) 30_000 else 160_000
            return (n * part.coerceIn(0.1f, 1f)).toInt().coerceAtLeast(1_000)
        }

        fun programmes(v: Visuel): List<String> = listOf(
            "${v.fichier}_avance.frag", "${v.fichier}_ciel.frag",
            "${v.fichier}_objet.vert|${v.fichier}_objet.frag",
            "${v.fichier}_reduit.frag", "${v.fichier}_fin.frag"
        )
    }
}

/** Les images où se dessine un monde, partagées par tous : lissées, puis à plat, puis réduites. */
class ToilesDuMonde(largeurVoulue: Int, hauteurVoulue: Int, private val puce: Capacites) {
    val largeur: Int
    val hauteur: Int
    private val lisse: Int
    private val points = IntArray(2)
    private val plat: Toile
    private val profondeur: Int
    private val petites: List<Toile>
    private val cadreLisse = IntArray(1)
    val complet: Boolean

    init {
        val k = sqrt(LE_PLUS / (largeurVoulue.toFloat() * hauteurVoulue)).coerceAtMost(1f)
        largeur = (largeurVoulue * k).toInt().coerceAtLeast(16)
        hauteur = (hauteurVoulue * k).toInt().coerceAtLeast(16)
        plat = Toile(largeur, hauteur, puce.lumiere)
        profondeur = Toile.texture(false, GL_CLAMP_TO_EDGE)
        glTexStorage2D(GL_TEXTURE_2D, 1, GL_DEPTH_COMPONENT24, largeur, hauteur)
        glBindFramebuffer(GL_FRAMEBUFFER, plat.cadre)
        glFramebufferTexture2D(GL_FRAMEBUFFER, GL_DEPTH_ATTACHMENT, GL_TEXTURE_2D, profondeur, 0)
        var bon = glCheckFramebufferStatus(GL_FRAMEBUFFER) == GL_FRAMEBUFFER_COMPLETE
        var n = puce.lissage
        if (n > 1) {
            glGenRenderbuffers(2, points, 0)
            glGenFramebuffers(1, cadreLisse, 0)
            glBindFramebuffer(GL_FRAMEBUFFER, cadreLisse[0])
            glBindRenderbuffer(GL_RENDERBUFFER, points[0])
            glRenderbufferStorageMultisample(GL_RENDERBUFFER, n, puce.lumiere, largeur, hauteur)
            glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_RENDERBUFFER, points[0])
            glBindRenderbuffer(GL_RENDERBUFFER, points[1])
            glRenderbufferStorageMultisample(GL_RENDERBUFFER, n, GL_DEPTH_COMPONENT24, largeur, hauteur)
            glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_DEPTH_ATTACHMENT, GL_RENDERBUFFER, points[1])
            if (glCheckFramebufferStatus(GL_FRAMEBUFFER) != GL_FRAMEBUFFER_COMPLETE ||
                glGetError() != GL_NO_ERROR
            ) n = 0
        }
        lisse = n
        petites = intArrayOf(4, 8, 16, 32).map {
            Toile((largeur / it).coerceAtLeast(2), (hauteur / it).coerceAtLeast(2), puce.lumiere)
        }
        bon = bon && petites.all { it.complete }
        complet = bon
    }

    fun commencer() {
        glBindFramebuffer(GL_FRAMEBUFFER, if (lisse > 1) cadreLisse[0] else plat.cadre)
        glViewport(0, 0, largeur, hauteur)
        glDepthMask(true)
        glClearColor(0f, 0f, 0f, 1f)
        glClearDepthf(1f)
        glClear(GL_COLOR_BUFFER_BIT or GL_DEPTH_BUFFER_BIT)
    }

    /** Lisse les bords, réduit pour le halo, puis dessine l'image finie dans [vers]. */
    fun finir(reduit: Programme, fin: Programme, effets: Boolean, vers: Toile) {
        if (lisse > 1) {
            glBindFramebuffer(GL_READ_FRAMEBUFFER, cadreLisse[0])
            glBindFramebuffer(GL_DRAW_FRAMEBUFFER, plat.cadre)
            glBlitFramebuffer(
                0, 0, largeur, hauteur, 0, 0, largeur, hauteur,
                GL_COLOR_BUFFER_BIT or GL_DEPTH_BUFFER_BIT, GL_NEAREST
            )
            glInvalidateFramebuffer(GL_READ_FRAMEBUFFER, 2, TOUT, 0)
        }
        // La mémoire du monde n'est plus lue : ces places servent maintenant aux images.
        if (effets) {
            glUseProgram(reduit.numero)
            var source = plat.texture
            for (t in petites) {
                t.viser()
                Toile.brancher(3, source)
                glDrawArrays(GL_TRIANGLES, 0, 3)
                source = t.texture
            }
        }
        vers.viser()
        glUseProgram(fin.numero)
        Toile.brancher(3, plat.texture)
        Toile.brancher(4, profondeur)
        for (i in petites.indices) Toile.brancher(5 + i, petites[i].texture)
        glDrawArrays(GL_TRIANGLES, 0, 3)
    }

    fun rendre() {
        plat.rendre()
        petites.forEach { it.rendre() }
        glDeleteTextures(1, intArrayOf(profondeur), 0)
        glDeleteRenderbuffers(2, points, 0)
        glDeleteFramebuffers(1, cadreLisse, 0)
    }

    private companion object {
        const val LE_PLUS = 1920f * 1080f
        val TOUT = intArrayOf(GL_COLOR_ATTACHMENT0, GL_DEPTH_ATTACHMENT)
    }
}
