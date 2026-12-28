package com.music36.app.ui.retro

import android.opengl.GLES30.*
import android.opengl.GLSurfaceView
import android.opengl.Matrix
import android.util.Log
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.LongState
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.remember
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.LifecycleStartEffect
import java.nio.ByteBuffer
import java.nio.ByteOrder
import javax.microedition.khronos.egl.EGL10
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.egl.EGLDisplay
import javax.microedition.khronos.opengles.GL10
import kotlin.math.cos
import kotlin.math.sin

/**
 * Les dernières secondes du son, rang par rang : la matière des animations en relief.
 *
 * Remplie sur le fil de l'écran, lue par celui de la carte graphique, sous son propre verrou.
 */
internal class SceneAnimation {
    /** Un octet par bande : le format de la texture. */
    val rangs = ByteArray(RANGS * MoteurAnimation.BARRES)
    /** Le rang en cours, avec sa fraction : le relief avance sans à-coup. */
    var tete = 0f
        private set
    var grave = 0f
        private set
    var temps = 0f
        private set

    @Synchronized fun avancer(m: MoteurAnimation, dt: Float) {
        temps += dt
        grave = m.grave
        val avant = tete.toInt()
        tete += dt * RANGS_PAR_SECONDE
        // Un trou de plusieurs rangs se comble avec le son du moment : jamais un vieux passage.
        for (r in avant..tete.toInt() + 1) {
            val place = Math.floorMod(r, RANGS) * MoteurAnimation.BARRES
            for (b in 0 until MoteurAnimation.BARRES) rangs[place + b] = (m.barres[b] * 255f).toInt().toByte()
        }
        // Un tour complet de texture : l'image ne bouge pas, et la fraction reste précise.
        if (tete > RANGS * 64f) tete -= RANGS * 64f
    }

    companion object {
        const val RANGS = 96
        const val RANGS_PAR_SECONDE = 26f
    }
}

@Composable
internal fun VueReliefAnime(
    genre: AnimationRetro, scene: SceneAnimation, image: LongState,
    vif: Color, second: Color, fond: Color, surEchec: () -> Unit, modifier: Modifier
) {
    val contexte = LocalContext.current
    val vue = remember(scene) {
        GLSurfaceView(contexte).apply {
            setEGLContextClientVersion(3)
            setEGLConfigChooser(ChoixLisse)
            preserveEGLContextOnPause = true
            val rendu = RenduAnime(scene) { post(surEchec) }
            tag = rendu
            setRenderer(rendu)
            renderMode = GLSurfaceView.RENDERMODE_WHEN_DIRTY
            // Le doigt va à l'écran de lecture : c'est lui qui change d'animation.
            isClickable = false
            importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO
        }
    }
    SideEffect {
        (vue.tag as RenduAnime).regler(genre, vif, second, fond)
        vue.requestRender()
    }
    LaunchedEffect(vue) { snapshotFlow { image.longValue }.collect { vue.requestRender() } }
    LifecycleStartEffect(vue) {
        vue.onResume()
        vue.requestRender()
        onStopOrDispose { vue.onPause() }
    }
    AndroidView({ vue }, modifier)
}

/** Des bords lissés si la carte graphique le propose, nus sinon. */
private object ChoixLisse : GLSurfaceView.EGLConfigChooser {
    override fun chooseConfig(egl: EGL10, ecran: EGLDisplay): EGLConfig {
        val trouvees = arrayOfNulls<EGLConfig>(1)
        val combien = IntArray(1)
        for (lissage in intArrayOf(4, 2, 0)) {
            val voulu = intArrayOf(
                EGL10.EGL_RED_SIZE, 8, EGL10.EGL_GREEN_SIZE, 8, EGL10.EGL_BLUE_SIZE, 8,
                EGL10.EGL_DEPTH_SIZE, 16, EGL10.EGL_RENDERABLE_TYPE, 0x40,
                EGL10.EGL_SAMPLE_BUFFERS, if (lissage > 0) 1 else 0, EGL10.EGL_SAMPLES, lissage,
                EGL10.EGL_NONE
            )
            if (egl.eglChooseConfig(ecran, voulu, trouvees, 1, combien) && combien[0] > 0) {
                return trouvees[0]!!
            }
        }
        error("aucune surface OpenGL ES 3")
    }
}

/**
 * Une seule grille, pliée de trois façons par la carte graphique : une plaine, un tube, une couronne.
 *
 * Le processeur n'envoie que trente-deux octets par rang de son ; tout le reste se calcule sur la
 * carte graphique. C'est ce qui rend ces animations moins coûteuses que celles à plat.
 */
private class RenduAnime(
    private val scene: SceneAnimation, private val surEchec: () -> Unit
) : GLSurfaceView.Renderer {
    @Volatile private var genre = AnimationRetro.PAYSAGE
    @Volatile private var vif = Color.White
    @Volatile private var second = Color.White
    @Volatile private var fond = Color.Black

    fun regler(genre: AnimationRetro, vif: Color, second: Color, fond: Color) {
        this.genre = genre
        this.vif = vif
        this.second = second
        this.fond = fond
    }

    private var programme = 0
    private var texture = 0
    private var indices = 0
    private var grille = 0
    private var format = 1f
    private var echec = false
    private val projection = FloatArray(16)
    private val camera = FloatArray(16)
    private val vue = FloatArray(16)
    private val octets = ByteBuffer.allocateDirect(scene.rangs.size).order(ByteOrder.nativeOrder())
    private val lieux = HashMap<String, Int>()

    private fun abandonner(raison: String) {
        if (echec) return
        echec = true
        Log.w("36Music/Relief", "Animation à plat : $raison")
        surEchec()
    }

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        runCatching {
            lieux.clear()
            programme = compiler()
            val t = IntArray(1)
            glGenTextures(1, t, 0)
            texture = t[0]
            glBindTexture(GL_TEXTURE_2D, texture)
            glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR)
            glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR)
            glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE)
            // Le temps boucle : le plus ancien rang voisine avec le plus neuf.
            glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_REPEAT)
            glPixelStorei(GL_UNPACK_ALIGNMENT, 1)
            glTexImage2D(
                GL_TEXTURE_2D, 0, GL_R8, MoteurAnimation.BARRES, SceneAnimation.RANGS, 0,
                GL_RED, GL_UNSIGNED_BYTE, null
            )
            tisser()
        }.onFailure { abandonner(it.message ?: "initialisation") }
    }

    override fun onSurfaceChanged(gl: GL10?, l: Int, h: Int) {
        glViewport(0, 0, l, h)
        format = l.toFloat() / h.coerceAtLeast(1)
    }

    override fun onDrawFrame(gl: GL10?) {
        val f = fond
        glClearColor(f.red, f.green, f.blue, 1f)
        glClear(GL_COLOR_BUFFER_BIT or GL_DEPTH_BUFFER_BIT)
        if (echec) return
        val tete: Float
        val grave: Float
        val temps: Float
        synchronized(scene) {
            octets.clear()
            octets.put(scene.rangs).flip()
            tete = scene.tete
            grave = scene.grave
            temps = scene.temps
        }
        glEnable(GL_DEPTH_TEST)
        glUseProgram(programme)
        glActiveTexture(GL_TEXTURE0)
        glBindTexture(GL_TEXTURE_2D, texture)
        glTexSubImage2D(
            GL_TEXTURE_2D, 0, 0, 0, MoteurAnimation.BARRES, SceneAnimation.RANGS,
            GL_RED, GL_UNSIGNED_BYTE, octets
        )
        poserLaCamera(temps, grave)
        glUniformMatrix4fv(lieu("uVue"), 1, false, vue, 0)
        glUniform1i(lieu("uSon"), 0)
        glUniform1i(lieu("uGenre"), genre.ordinal - AnimationRetro.PAYSAGE.ordinal)
        glUniform1f(lieu("uTete"), tete)
        glUniform1f(lieu("uTemps"), temps)
        couleur("uVif", vif)
        couleur("uSecond", second)
        couleur("uFond", f)
        glBindVertexArray(grille)
        glDrawElements(GL_TRIANGLES, indices, GL_UNSIGNED_SHORT, 0)
        glBindVertexArray(0)
        // La profondeur ne servira plus : inutile que la puce la recopie en mémoire.
        glInvalidateFramebuffer(GL_FRAMEBUFFER, 1, intArrayOf(GL_DEPTH), 0)
    }

    private fun poserLaCamera(temps: Float, grave: Float) {
        // L'angle suit le petit côté : rien ne se coupe en écran étroit.
        val ouverture = if (format < 1f) 62f / format.coerceAtLeast(0.62f) else 58f
        Matrix.perspectiveM(projection, 0, ouverture.coerceAtMost(88f), format, 0.05f, 30f)
        val derive = sin(temps * 0.23f)
        when (genre) {
            AnimationRetro.TUNNEL -> Matrix.setLookAtM(
                camera, 0, derive * 0.12f, cos(temps * 0.31f) * 0.10f, 0.1f,
                0f, 0f, -3f, sin(temps * 0.11f) * 0.35f, 1f, 0f
            )
            AnimationRetro.COURONNE -> {
                val a = temps * 0.12f
                val r = 2.75f - 0.12f * grave
                Matrix.setLookAtM(camera, 0, sin(a) * r, 1.75f, cos(a) * r, 0f, 0.28f, 0f, 0f, 1f, 0f)
            }
            else -> Matrix.setLookAtM(
                camera, 0, derive * 0.35f, 1.02f + 0.05f * grave, 1.05f,
                derive * 0.1f, 0.42f, -3f, derive * 0.04f, 1f, 0f
            )
        }
        Matrix.multiplyMM(vue, 0, projection, 0, camera, 0)
    }

    private fun lieu(nom: String) = lieux.getOrPut(nom) { glGetUniformLocation(programme, nom) }
    private fun couleur(nom: String, c: Color) = glUniform3f(lieu(nom), c.red, c.green, c.blue)

    private fun tisser() {
        val points = FloatArray((COLONNES + 1) * (LIGNES + 1) * 2)
        var i = 0
        for (l in 0..LIGNES) for (c in 0..COLONNES) {
            points[i++] = c / COLONNES.toFloat()
            points[i++] = l / LIGNES.toFloat()
        }
        val suite = ShortArray(COLONNES * LIGNES * 6)
        i = 0
        for (l in 0 until LIGNES) for (c in 0 until COLONNES) {
            val a = l * (COLONNES + 1) + c
            val d = a + COLONNES + 1
            for (s in intArrayOf(a, a + 1, d, a + 1, d + 1, d)) suite[i++] = s.toShort()
        }
        indices = suite.size
        val v = IntArray(1)
        val t = IntArray(2)
        glGenVertexArrays(1, v, 0)
        glGenBuffers(2, t, 0)
        grille = v[0]
        glBindVertexArray(grille)
        glBindBuffer(GL_ARRAY_BUFFER, t[0])
        glBufferData(
            GL_ARRAY_BUFFER, points.size * 4,
            ByteBuffer.allocateDirect(points.size * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()
                .apply { put(points).position(0) }, GL_STATIC_DRAW
        )
        glEnableVertexAttribArray(0)
        glVertexAttribPointer(0, 2, GL_FLOAT, false, 0, 0)
        glBindBuffer(GL_ELEMENT_ARRAY_BUFFER, t[1])
        glBufferData(
            GL_ELEMENT_ARRAY_BUFFER, suite.size * 2,
            ByteBuffer.allocateDirect(suite.size * 2).order(ByteOrder.nativeOrder()).asShortBuffer()
                .apply { put(suite).position(0) }, GL_STATIC_DRAW
        )
        glBindVertexArray(0)
    }

    private fun compiler(): Int {
        fun nuanceur(sorte: Int, source: String): Int {
            val n = glCreateShader(sorte)
            glShaderSource(n, source)
            glCompileShader(n)
            val etat = IntArray(1)
            glGetShaderiv(n, GL_COMPILE_STATUS, etat, 0)
            check(etat[0] != 0) { "nuanceur : ${glGetShaderInfoLog(n)}" }
            return n
        }
        val p = glCreateProgram()
        glAttachShader(p, nuanceur(GL_VERTEX_SHADER, SOMMETS))
        glAttachShader(p, nuanceur(GL_FRAGMENT_SHADER, FRAGMENTS))
        glLinkProgram(p)
        val etat = IntArray(1)
        glGetProgramiv(p, GL_LINK_STATUS, etat, 0)
        check(etat[0] != 0) { "programme : ${glGetProgramInfoLog(p)}" }
        return p
    }

    private companion object {
        const val COLONNES = 64
        const val LIGNES = 80

        /** `aPlace.x` court le long des bandes, `aPlace.y` du présent vers le passé. */
        const val SOMMETS = """#version 300 es
precision highp float;
layout(location = 0) in vec2 aPlace;
uniform mat4 uVue;
uniform sampler2D uSon;
uniform highp int uGenre;
uniform float uTete;
uniform float uTemps;
out vec2 vMaille;
out float vSon;
out float vLoin;
void main() {
    float u = aPlace.x;
    float v = aPlace.y;
    // Le rang neuf naît au bord et recule : la maille avance avec lui, elle ne tremble pas.
    float rang = uTete - v * 80.0;
    float miroir = abs(u * 2.0 - 1.0);
    // Les graves au milieu de la plaine ; ailleurs, le cercle se referme sans couture.
    float bande = (0.5 + miroir * 31.0) / 32.0;
    float son = texture(uSon, vec2(bande, (rang + 0.5) / 96.0)).r;
    vec3 p;
    if (uGenre == 0) {
        // Une vallée au centre, pour que l'on passe.
        float h = son * son * 1.15 * smoothstep(0.02, 0.45, miroir) + son * 0.10;
        p = vec3((u - 0.5) * 6.4, h, 0.6 - v * 8.5);
    } else if (uGenre == 1) {
        float a = u * 6.2831853;
        float r = 1.25 - son * 0.72;
        p = vec3(sin(a) * r, cos(a) * r, 0.2 - v * 9.0);
        p.x += sin(v * 4.0 + uTemps * 0.4) * v * v * 1.3;
        p.y += cos(v * 3.0 + uTemps * 0.3) * v * v * 0.8;
    } else {
        float a = u * 6.2831853;
        float r = 0.34 + v * 2.1;
        float h = son * (1.0 - v) * (0.95 - v * 0.35);
        p = vec3(sin(a) * r, h, cos(a) * r);
    }
    vMaille = vec2(u * 64.0, rang * 0.5);
    vSon = son;
    vLoin = v;
    gl_Position = uVue * vec4(p, 1.0);
}
"""
        const val FRAGMENTS = """#version 300 es
precision highp float;
uniform highp int uGenre;
uniform vec3 uVif;
uniform vec3 uSecond;
uniform vec3 uFond;
in vec2 vMaille;
in float vSon;
in float vLoin;
out vec4 couleur;
float ligne(float x) {
    float f = fwidth(x);
    float d = abs(fract(x - 0.5) - 0.5);
    // Trop serrées pour l'écran, les lignes se fondent au lieu de scintiller.
    return mix(1.0 - smoothstep(f * 0.7, f * 1.9, d), 0.35, smoothstep(0.3, 0.7, f));
}
void main() {
    vec3 teinte = mix(uVif, uSecond, smoothstep(0.15, 0.85, vSon));
    float maille = max(ligne(vMaille.x * 0.5), ligne(vMaille.y));
    vec3 c = mix(uFond, teinte, 0.10 + 0.45 * vSon);
    c = mix(c, teinte + 0.25 * vSon, maille * (0.55 + 0.45 * vSon));
    // Le lointain se perd dans le fond choisi : aucun bord visible.
    float voile = uGenre == 2 ? smoothstep(0.55, 1.0, vLoin) : smoothstep(0.45, 0.98, vLoin);
    couleur = vec4(mix(c, uFond, voile), 1.0);
}
"""
    }
}
