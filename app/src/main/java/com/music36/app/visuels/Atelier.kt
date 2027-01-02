package com.music36.app.visuels

import android.content.Context
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLContext
import android.opengl.EGLDisplay
import android.opengl.EGLExt
import android.opengl.EGLSurface
import android.opengl.GLES30.*
import android.os.Process
import android.util.Log
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.LinkedBlockingQueue

internal const val JOURNAL = "36Music/Visuels"

/** Un shader construit, avec ses images branchées une fois pour toutes. */
class Programme(val numero: Int)

/**
 * Construit les shaders à part : l'image en cours ne s'arrête jamais pour en attendre un.
 *
 * Un second contexte, qui partage ses objets avec celui de l'écran, compile sur son propre fil. Le
 * résultat est gardé dans le cache de l'appareil : la seconde ouverture est immédiate.
 *
 * ⚠️ À créer sur le fil d'OpenGL, contexte en place.
 */
class Atelier(private val contexte: Context) {
    private val prets = ConcurrentHashMap<String, Programme>()
    private val rates: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private val demandes: MutableSet<String> = ConcurrentHashMap.newKeySet()
    private val file = LinkedBlockingQueue<String>()
    private val puce = glGetString(GL_RENDERER).orEmpty() + glGetString(GL_VERSION).orEmpty()
    private val dossier = File(contexte.cacheDir, "visuels").apply { mkdirs() }
    private val gardable = IntArray(1).also { glGetIntegerv(GL_NUM_PROGRAM_BINARY_FORMATS, it, 0) }[0] > 0
    @Volatile private var fini = false
    private var fil: Thread? = null

    /** Durée de chaque construction, en millisecondes : pour les essais. */
    val durees = ConcurrentHashMap<String, Long>()
    val erreurs = ConcurrentHashMap<String, String>()

    init {
        val ecran = EGL14.eglGetCurrentDisplay()
        val ici = EGL14.eglGetCurrentContext()
        val partage = runCatching { partager(ecran, ici) }.getOrNull()
        if (partage != null) {
            fil = Thread({
                Process.setThreadPriority(Process.THREAD_PRIORITY_DEFAULT + 2)
                if (EGL14.eglMakeCurrent(ecran, partage.second, partage.second, partage.first)) {
                    while (!fini) {
                        val nom = file.take()
                        if (nom.isEmpty()) break
                        construire(nom)
                    }
                    EGL14.eglMakeCurrent(
                        ecran, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_SURFACE, EGL14.EGL_NO_CONTEXT
                    )
                }
                EGL14.eglDestroySurface(ecran, partage.second)
                EGL14.eglDestroyContext(ecran, partage.first)
            }, "36Music-shaders").apply { isDaemon = true; start() }
        }
    }

    private fun partager(ecran: EGLDisplay, ici: EGLContext): Pair<EGLContext, EGLSurface>? {
        val lu = IntArray(1)
        EGL14.eglQueryContext(ecran, ici, EGL14.EGL_CONFIG_ID, lu, 0)
        val trouvees = arrayOfNulls<EGLConfig>(1)
        val voulu = intArrayOf(
            EGL14.EGL_RENDERABLE_TYPE, EGLExt.EGL_OPENGL_ES3_BIT_KHR,
            EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT, EGL14.EGL_NONE
        )
        if (!EGL14.eglChooseConfig(ecran, voulu, 0, trouvees, 0, 1, lu, 0) || lu[0] == 0) return null
        val c = EGL14.eglCreateContext(
            ecran, trouvees[0], ici, intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 3, EGL14.EGL_NONE), 0
        )
        if (c == null || c == EGL14.EGL_NO_CONTEXT) return null
        val s = EGL14.eglCreatePbufferSurface(
            ecran, trouvees[0], intArrayOf(EGL14.EGL_WIDTH, 1, EGL14.EGL_HEIGHT, 1, EGL14.EGL_NONE), 0
        )
        if (s == null || s == EGL14.EGL_NO_SURFACE) {
            EGL14.eglDestroyContext(ecran, c)
            return null
        }
        return c to s
    }

    /** Ce shader ne se construit pas sur cet appareil. */
    fun impossible(nom: String) = nom in rates

    fun pret(nom: String): Programme? = prets[nom]

    /** Le demande s'il manque. Rend le programme dès qu'il est là. */
    fun demander(nom: String): Programme? {
        prets[nom]?.let { return it }
        if (nom in rates) return null
        if (demandes.add(nom)) {
            // Sans second contexte, on construit ici : une seule fois, à la première apparition.
            if (fil?.isAlive == true) file.put(nom) else construire(nom)
        }
        return prets[nom]
    }

    /** « sommets|fragments », ou les fragments seuls sur un plein écran. */
    private fun construire(nom: String) {
        val debut = System.nanoTime()
        runCatching {
            val v = nom.substringBefore('|', "plein.vert")
            val f = nom.substringAfter('|')
            val sources = sommets(v) to lire(f)
            val garde = File(dossier, "%016x.bin".format(empreinte(puce + VERSION + sources.first + sources.second)))
            val p = relire(garde) ?: compiler(sources.first, sources.second).also { enregistrer(it, garde) }
            brancher(p)
            glFinish()
            prets[nom] = Programme(p)
        }.onFailure {
            rates += nom
            erreurs[nom] = it.message.orEmpty()
            Log.w(JOURNAL, "$nom : ${it.message}")
        }
        durees[nom] = (System.nanoTime() - debut) / 1_000_000
    }

    private fun lire(nom: String) = contexte.assets.open("visuels/$nom").bufferedReader().use { it.readText() }

    private fun sommets(nom: String): String {
        // L'écran se lit de bas en haut, les images de travail de haut en bas.
        if (nom != ECRAN) return lire(nom)
        return lire("plein.vert").replace("vec2(-gl_Position.y", "vec2(gl_Position.y")
    }

    private fun compiler(v: String, f: String): Int {
        val etat = IntArray(1)
        fun un(sorte: Int, source: String): Int {
            val n = glCreateShader(sorte)
            glShaderSource(n, source)
            glCompileShader(n)
            glGetShaderiv(n, GL_COMPILE_STATUS, etat, 0)
            if (etat[0] == 0) {
                val dit = glGetShaderInfoLog(n)
                glDeleteShader(n)
                error(dit.take(600))
            }
            return n
        }
        val a = un(GL_VERTEX_SHADER, v)
        val b = un(GL_FRAGMENT_SHADER, f)
        val p = glCreateProgram()
        if (gardable) glProgramParameteri(p, GL_PROGRAM_BINARY_RETRIEVABLE_HINT, GL_TRUE)
        glAttachShader(p, a)
        glAttachShader(p, b)
        glLinkProgram(p)
        glDeleteShader(a)
        glDeleteShader(b)
        glGetProgramiv(p, GL_LINK_STATUS, etat, 0)
        if (etat[0] == 0) {
            val dit = glGetProgramInfoLog(p)
            glDeleteProgram(p)
            error(dit.take(600))
        }
        return p
    }

    private fun relire(garde: File): Int? {
        if (!gardable || !garde.exists()) return null
        val octets = runCatching { garde.readBytes() }.getOrNull()?.takeIf { it.size > 4 } ?: return null
        val b = ByteBuffer.allocateDirect(octets.size).order(ByteOrder.nativeOrder())
        b.put(octets).flip()
        val format = b.int
        val p = glCreateProgram()
        glProgramBinary(p, format, b, octets.size - 4)
        val etat = IntArray(1)
        glGetProgramiv(p, GL_LINK_STATUS, etat, 0)
        while (glGetError() != GL_NO_ERROR) Unit
        if (etat[0] != 0) return p
        // Une mise à jour du système rend l'ancien inutilisable : on recommence.
        glDeleteProgram(p)
        garde.delete()
        return null
    }

    private fun enregistrer(p: Int, garde: File) {
        if (!gardable) return
        val n = IntArray(1)
        glGetProgramiv(p, GL_PROGRAM_BINARY_LENGTH, n, 0)
        if (n[0] <= 0) return
        val b = ByteBuffer.allocateDirect(n[0]).order(ByteOrder.nativeOrder())
        val format = IntArray(1)
        glGetProgramBinary(p, n[0], n, 0, format, 0, b)
        if (glGetError() != GL_NO_ERROR) return
        val octets = ByteArray(n[0])
        b.position(0)
        b.get(octets)
        runCatching {
            val neuf = File(garde.path + ".tmp")
            neuf.outputStream().use {
                it.write(ByteBuffer.allocate(4).order(ByteOrder.nativeOrder()).putInt(format[0]).array())
                it.write(octets)
            }
            neuf.renameTo(garde)
        }
    }

    /** Le numéro d'une image vient de son nom : `_group_1_binding_3_fs`. */
    private fun brancher(p: Int) {
        glUseProgram(p)
        val n = IntArray(1)
        glGetProgramiv(p, GL_ACTIVE_UNIFORM_BLOCKS, n, 0)
        // Les données communes, et celles d'un mot quand le shader en dessine un.
        for (i in 0 until n[0]) {
            val mots = glGetActiveUniformBlockName(p, i).startsWith("Words")
            glUniformBlockBinding(p, i, if (mots) BLOC_DES_MOTS else 0)
        }
        glGetProgramiv(p, GL_ACTIVE_UNIFORMS, n, 0)
        val taille = IntArray(1)
        val sorte = IntArray(1)
        for (i in 0 until n[0]) {
            val nom = glGetActiveUniform(p, i, taille, 0, sorte, 0)
            val m = NOM.find(nom) ?: continue
            val place = placeDe(m.groupValues[1].toInt(), m.groupValues[2].toInt())
            glUniform1i(glGetUniformLocation(p, nom), place)
        }
        glUseProgram(0)
    }

    /** ⚠️ Ne touche pas aux programmes : ils partent avec le contexte de l'écran. */
    fun fermer() {
        fini = true
        file.put("")
    }

    companion object {
        /** Sommets d'un plein écran tourné pour l'écran. */
        const val ECRAN = "ecran.vert"
        private const val VERSION = 1
        /** Où se branchent les données d'un mot. */
        const val BLOC_DES_MOTS = 1
        private val NOM = Regex("^_group_(\\d)_binding_(\\d+)_[fv]s$")
        /** Seize places au plus. Le groupe 0 porte le cube de brume et l'étoffe, que tout effet peut lire. */
        fun placeDe(groupe: Int, rang: Int) = when (groupe) {
            0 -> 12 + rang
            2 -> 9 + rang
            else -> rang
        }

        private fun empreinte(s: String): Long {
            var h = -0x340d631b7bdddcdbL
            for (c in s) h = (h xor c.code.toLong()) * 0x100000001b3L
            return h
        }
    }
}
