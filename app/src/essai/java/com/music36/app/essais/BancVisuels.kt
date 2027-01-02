package com.music36.app.essais

import android.app.Activity
import android.app.Instrumentation
import android.graphics.Bitmap
import android.opengl.EGL14
import android.opengl.EGLConfig
import android.opengl.EGLExt
import android.opengl.GLES30.*
import android.os.Bundle
import com.music36.app.visuels.AnalyseVisuelle
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Moteur
import com.music36.app.visuels.SCENES
import com.music36.app.visuels.Toile
import com.music36.app.visuels.Visuel
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * Le banc d'essai des animations, sans rien afficher : la vraie carte graphique du téléphone, une
 * musique fabriquée, et des images rangées dans le dossier de l'application d'essai.
 *
 * `am instrument -w -e quoi shaders|images|vitesse [-e seul <début du nom>] [-e taille 540x960]
 * com.music36.app.essai/com.music36.app.essais.BancVisuels`
 */
class BancVisuels : Instrumentation() {
    private lateinit var args: Bundle

    override fun onCreate(arguments: Bundle?) {
        super.onCreate(arguments)
        args = arguments ?: Bundle()
        start()
    }

    private fun dire(texte: String) = sendStatus(0, Bundle().apply { putString("dit", texte) })

    override fun onStart() {
        super.onStart()
        val erreur = runCatching {
            ouvrirOpenGl()
            when (args.getString("quoi")) {
                "images" -> images()
                "suite" -> suite()
                "vitesse" -> vitesse()
                "analyse" -> analyse()
                else -> shaders()
            }
        }.exceptionOrNull()
        dire(if (erreur == null) "FINI" else "ERREUR ${erreur.stackTraceToString().take(1500)}")
        finish(Activity.RESULT_OK, Bundle())
    }

    /** Le temps d'écoute d'un morceau entier, sans son décodage : trois minutes, en stéréo. */
    private fun analyse() {
        val f = 44_100
        val bloc = FloatArray(f * 2)
        var graine = 1
        repeat(3) { essai ->
            val a = com.music36.app.analyse.AnalyseurSon(f, 2)
            var passe = 0L
            for (s in 0 until 180) {
                for (i in 0 until f) {
                    val t = s + i / f.toDouble()
                    val p = t % 0.5
                    graine = graine * 1_664_525 + 1_013_904_223
                    val bruit = graine / 2.147e9
                    val caisse = sin(2 * PI * 55 * p) * exp(-18 * p) * if (s % 60 < 20) 0.1 else 0.7
                    val voix = 0.15 * sin(2 * PI * 440 * t + 9 * sin(2 * PI * 5.5 * t))
                    val nappe = 0.1 * sin(2 * PI * 262 * t)
                    bloc[2 * i] = (caisse + voix + nappe + bruit * exp(-60 * p) * 0.2).toFloat()
                    bloc[2 * i + 1] = (caisse + voix - nappe + bruit * exp(-60 * p) * 0.2).toFloat()
                }
                val debut = System.nanoTime()
                a.ajouter(bloc, f)
                passe += System.nanoTime() - debut
            }
            val debut = System.nanoTime()
            val c = a.terminer()!!
            val fin = System.nanoTime() - debut
            dire(
                "analyse $essai : écoute ${passe / 1_000_000} ms, bilan ${fin / 1_000_000} ms, ${c.bpm} bpm, " +
                    "${c.style}, ${c.evenements.map { "${it.genre} ${it.ms / 1000}" }.filter { "CONTRE" !in it }}, " +
                    "confiance ${c.passages.map { it.confiance }}"
            )
        }
    }

    private fun ouvrirOpenGl() {
        val ecran = EGL14.eglGetDisplay(EGL14.EGL_DEFAULT_DISPLAY)
        EGL14.eglInitialize(ecran, IntArray(1), 0, IntArray(1), 0)
        val c = arrayOfNulls<EGLConfig>(1)
        EGL14.eglChooseConfig(
            ecran, intArrayOf(
                EGL14.EGL_RED_SIZE, 8, EGL14.EGL_GREEN_SIZE, 8, EGL14.EGL_BLUE_SIZE, 8,
                EGL14.EGL_RENDERABLE_TYPE, EGLExt.EGL_OPENGL_ES3_BIT_KHR,
                EGL14.EGL_SURFACE_TYPE, EGL14.EGL_PBUFFER_BIT, EGL14.EGL_NONE
            ), 0, c, 0, 1, IntArray(1), 0
        )
        val ctx = EGL14.eglCreateContext(
            ecran, c[0], EGL14.EGL_NO_CONTEXT, intArrayOf(EGL14.EGL_CONTEXT_CLIENT_VERSION, 3, EGL14.EGL_NONE), 0
        )
        val s = EGL14.eglCreatePbufferSurface(
            ecran, c[0], intArrayOf(EGL14.EGL_WIDTH, 16, EGL14.EGL_HEIGHT, 16, EGL14.EGL_NONE), 0
        )
        check(EGL14.eglMakeCurrent(ecran, s, s, ctx)) { "pas d'OpenGL" }
    }

    /** Un morceau à 120 temps par minute : grosse caisse, caisse claire, charleston, basse et accords. */
    private class Musique {
        var temps = 0.0
        private var graine = 1
        /** Seize secondes calculées d'avance : le banc mesure l'animation, pas sa musique. */
        private val boucle by lazy { FloatArray(16 * F) { son(it / F.toDouble()) } }
        fun lire(cible: FloatArray): Boolean {
            val fin = (temps * F).toLong()
            for (i in cible.indices) {
                val n = fin - cible.size + i
                cible[i] = if (n < 0) 0f else boucle[(n % boucle.size).toInt()]
            }
            return true
        }

        private fun son(t: Double): Float {
            if (t < 0) return 0f
            val temps = t * 2
            val k = temps - temps.toLong()
            val s = k / 2
            var v = 0.7 * exp(-s * 14) * sin(2 * PI * (48 * s + 3 * (1 - exp(-s * 30))))
            graine = graine * 1103515245 + 12345
            val bruit = (graine ushr 16 and 0x7FFF) / 16384.0 - 1
            if (temps.toLong() % 2 == 1L) v += 0.35 * exp(-s * 18) * bruit
            val h = temps * 2 - (temps * 2).toLong()
            v += 0.12 * exp(-h * 14) * bruit
            val accord = ACCORDS[(temps / 8).toInt() % 4]
            v += 0.16 * sin(2 * PI * accord[0] / 2 * t)
            for (f in accord) v += 0.07 * (sin(2 * PI * f * t) + 0.5 * sin(4 * PI * f * t) + 0.3 * sin(6 * PI * f * t))
            return (v * 0.8).toFloat()
        }

        companion object {
            const val F = 48_000
            val ACCORDS = arrayOf(
                doubleArrayOf(220.0, 261.6, 329.6), doubleArrayOf(174.6, 220.0, 261.6),
                doubleArrayOf(130.8, 164.8, 196.0), doubleArrayOf(196.0, 246.9, 293.7)
            )
        }
    }

    private val musique = Musique()
    private val moteur by lazy {
        Moteur(targetContext, AnalyseVisuelle(musique::lire) { Musique.F }).apply {
            entree.enLecture = true
            entree.duree = 200.0
            entree.titre = args.getString("titre") ?: "Été indien"
            entree.images = File(targetContext.getExternalFilesDir(null), "photos").apply { mkdirs() }.listFiles()
                ?.map { it.path }?.sorted().orEmpty()
            entree.artiste = "Les Essais"
            entree.annee = 1975
            entree.mots = com.music36.app.data.Mots.lire(args.getString("mots"))
            entree.dominante = 0xB4502D
            entree.couleurs = intArrayOf(0xFF7A3C, 0xFFC05A, 0x120A08)
        }
    }

    private fun shaders() {
        dire("puce ${moteur.puce}")
        val tous = Visuel.entries.flatMap(Moteur::shadersDe).distinct() + "ecran.vert|show.frag"
        val debut = System.nanoTime()
        tous.forEach(moteur.atelier::demander)
        while (tous.any { moteur.atelier.pret(it) == null && !moteur.atelier.impossible(it) }) Thread.sleep(50)
        moteur.atelier.durees.entries.sortedByDescending { it.value }.take(12)
            .forEach { dire("durée ${it.key} ${it.value} ms") }
        moteur.atelier.erreurs.forEach { (n, e) -> dire("RATÉ $n : $e") }
        dire("${tous.size} shaders, ${moteur.atelier.erreurs.size} ratés, ${(System.nanoTime() - debut) / 1_000_000} ms")
        moteur.fermer()
    }

    private fun choix(): List<Pair<String, Demande>> {
        val tout = ArrayList<Pair<String, Demande>>()
        for (v in Visuel.entries) if (!v.dessine || v == Visuel.PLATEFORME) {
            for (n in 0 until maxOf(1, v.variantes.size)) {
                if ((v == Visuel.DIAPORAMA || v == Visuel.TEXTE) && n == 0 || v.variantes.getOrNull(n)?.isEmpty() == true) continue
                tout += "${v.id}-%02d".format(n) to Demande.Une(v, n)
            }
        }
        for ((i, s) in SCENES.withIndex()) tout += "scene-%02d".format(i) to Demande.UneScene(s)
        val seul = args.getString("seul") ?: return tout
        return tout.filter { p -> seul.split(',').any { p.first.startsWith(it) } }
    }

    private fun taille(defaut: String): Pair<Int, Int> {
        val t = (args.getString("taille") ?: defaut).split('x')
        return t[0].toInt() to t[1].toInt()
    }

    /** Fait tourner l'animation [secondes] d'horloge fabriquée, une fois ses shaders construits. */
    private fun jouer(d: Demande, secondes: Float, l: Int, h: Int, cadre: Int, dt: Float = 1f / 30f) {
        moteur.entree.demande = d
        var fait = 0f
        val limite = System.nanoTime() + 40_000_000_000L
        while (fait < secondes) {
            avancer(dt, l, h, cadre)
            // La photo et les shaders se préparent à côté : on les attend sans avancer le compte.
            if (moteur.prete) fait += dt else Thread.sleep(5)
            if (System.nanoTime() > limite) error("rien au bout de 40 s")
        }
    }

    private fun avancer(dt: Float, l: Int, h: Int, cadre: Int) {
        musique.temps += dt
        moteur.entree.position = musique.temps
        moteur.dessiner(l, h, cadre, false, dt)
    }

    private fun images() {
        val (l, h) = taille("540x960")
        val toile = Toile(l, h, GL_RGBA8)
        val dossier = File(targetContext.getExternalFilesDir(null), "rendus").apply { mkdirs() }
        val secondes = args.getString("secondes")?.toFloat() ?: 5f
        for ((nom, d) in choix()) {
            val e = runCatching { jouer(d, secondes, l, h, toile.cadre) }.exceptionOrNull()
            val clarte = garder(toile, File(dossier, "$nom.jpg"))
            dire("$nom clarté=$clarte gl=${glGetError()} palier=${moteur.allure.palier.nom} ${e?.message ?: ""}")
        }
        moteur.fermer()
    }

    /** Une image toutes les demi-secondes : un changement de photo ou un fondu se voit en entier. */
    private fun suite() {
        val (l, h) = taille("270x480")
        val toile = Toile(l, h, GL_RGBA8)
        val dossier = File(targetContext.getExternalFilesDir(null), "rendus").apply { mkdirs() }
        moteur.entree.secondesParImage = 3f
        moteur.entree.auRythme = false
        for ((nom, d) in choix()) for (i in 0 until (args.getString("combien")?.toInt() ?: 16)) {
            jouer(d, 0.5f, l, h, toile.cadre)
            garder(toile, File(dossier, "$nom-t%02d.jpg".format(i)))
        }
        moteur.fermer()
    }

    /** Enregistre l'image ; rend sa clarté moyenne. */
    private fun garder(toile: Toile, vers: File): Long {
        val l = toile.largeur
        val h = toile.hauteur
        val octets = ByteBuffer.allocateDirect(l * h * 4).order(ByteOrder.nativeOrder())
        glBindFramebuffer(GL_FRAMEBUFFER, toile.cadre)
        glReadPixels(0, 0, l, h, GL_RGBA, GL_UNSIGNED_BYTE, octets)
        var somme = 0L
        for (i in 0 until l * h step 97) somme += octets.get(i * 4 + 1).toInt() and 0xFF
        octets.position(0)
        val b = Bitmap.createBitmap(l, h, Bitmap.Config.ARGB_8888)
        b.copyPixelsFromBuffer(octets)
        vers.outputStream().use { b.compress(Bitmap.CompressFormat.JPEG, 82, it) }
        b.recycle()
        return somme / (l * h / 97)
    }

    /** Durée d'une image entière, carte graphique comprise, à la taille de l'écran. */
    private fun vitesse() {
        val (l, h) = taille("1220x2200")
        val toile = Toile(l, h, GL_RGBA8)
        val lot = args.getString("lot")?.toInt() ?: 10
        for ((nom, d) in choix()) {
            val e = runCatching {
                jouer(d, 2f, l, h, toile.cadre, 1f / 60f)
                glFinish()
                val debut = System.nanoTime()
                val cpu = android.os.SystemClock.currentThreadTimeMillis()
                var n = 0
                while (System.nanoTime() - debut < 900_000_000L) {
                    // D'affilée, comme à l'écran : attendre chaque image endormirait la puce.
                    repeat(lot) { avancer(1f / 60f, l, h, toile.cadre) }
                    glFinish()
                    n += lot
                }
                val ms = (System.nanoTime() - debut) / 1e6 / n
                dire("%-22s %5.1f ms  processeur %4.1f ms  %s".format(
                    nom, ms, (android.os.SystemClock.currentThreadTimeMillis() - cpu) / n.toDouble(),
                    moteur.allure.palier.nom
                ))
            }.exceptionOrNull()
            if (e != null) dire("$nom RATÉ ${e.message}")
        }
        moteur.fermer()
    }
}
