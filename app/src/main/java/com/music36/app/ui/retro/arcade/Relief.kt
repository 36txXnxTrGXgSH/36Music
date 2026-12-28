package com.music36.app.ui.retro.arcade

import android.graphics.Bitmap
import android.opengl.GLES30.*
import android.opengl.GLSurfaceView
import android.opengl.GLUtils
import android.opengl.Matrix
import android.util.Log
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.key
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.LifecycleStartEffect
import com.music36.app.jeux.arcade.Allure
import com.music36.app.jeux.arcade.CENTRE
import com.music36.app.jeux.arcade.EPAISSEUR_RAQUETTE
import com.music36.app.jeux.arcade.EtapeArcade
import com.music36.app.jeux.arcade.HAUTEUR_BRIQUES
import com.music36.app.jeux.arcade.HAUT_RAQUETTE
import com.music36.app.jeux.arcade.LARGEUR
import com.music36.app.jeux.arcade.LIGNE_BOUCLIER
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.jeux.arcade.RAYON_BALLE
import com.music36.app.jeux.arcade.RAYON_NOYAU
import com.music36.app.jeux.arcade.RAYON_RAQUETTE
import com.music36.app.jeux.arcade.angleCourt
import com.music36.app.jeux.arcade.planches
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.nio.FloatBuffer
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Le même jeu, en volume.
 *
 * ⚠️ Rien n'est calculé ici : la partie avance sur le fil principal, en coordonnées logiques, et
 * remplit une [SceneRelief] que ce rendu recopie. Passer du plat au relief ne change donc ni un
 * rebond, ni un score.
 */
@Composable
internal fun VueRelief(
    session: SessionArcade, palette: PaletteArcade, image: ImageBitmap?,
    surEchec: () -> Unit, modifier: Modifier
) {
    val contexte = LocalContext.current
    val scene = remember(session) { SceneRelief() }
    val vue = remember(session, palette) {
        GLSurfaceView(contexte).apply {
            setEGLContextClientVersion(3)
            setEGLConfigChooser(8, 8, 8, 0, 0, 0)
            preserveEGLContextOnPause = true
            val rendu = RenduRelief(scene, palette, session.partie.mode) { post { surEchec() } }
            rendu.surCadence = { session.cadenceRelief = it }
            tag = rendu
            setRenderer(rendu)
            renderMode = GLSurfaceView.RENDERMODE_WHEN_DIRTY
        }
    }
    LaunchedEffect(vue, image) {
        (vue.tag as RenduRelief).image = image?.asAndroidBitmap()
        vue.requestRender()
    }
    DisposableEffect(vue) {
        scene.remplir(session, palette)
        session.apresImage = {
            scene.remplir(session, palette)
            vue.requestRender()
        }
        onDispose { session.apresImage = null }
    }
    LifecycleStartEffect(vue) {
        vue.onResume()
        vue.requestRender()
        onStopOrDispose { vue.onPause() }
    }
    key(vue) { AndroidView({ vue }, modifier) }
}

/** Une image du jeu, prête à dessiner. Remplie sur un fil, lue sur l'autre, sous son propre verrou. */
internal class SceneRelief {
    val boites = FloatArray(BOITES * PAR_BOITE)
    var nBoites = 0
        private set
    val sprites = FloatArray(SPRITES * PAR_SPRITE)
    var nSprites = 0
        private set
    /** Où se tient la raquette, de −1 à 1 en travers et en hauteur : la caméra s'en écarte un peu. */
    var regardX = 0f
        private set
    var regardY = 0f
        private set
    var temps = 0f
        private set
    var alerte = 0f
        private set

    private fun boite(
        a: Float, b: Float, c: Float, d: Float, couleur: Color, h0: Float, h1: Float,
        eclat: Float = 0f
    ) {
        if (nBoites == BOITES) return
        var i = nBoites++ * PAR_BOITE
        boites[i++] = a; boites[i++] = b; boites[i++] = c; boites[i++] = d
        boites[i++] = couleur.red; boites[i++] = couleur.green; boites[i++] = couleur.blue
        boites[i++] = eclat
        boites[i++] = h0; boites[i] = h1
    }

    private fun sprite(
        x: Float, y: Float, h: Float, rayon: Float, couleur: Color, genre: Float,
        alpha: Float = 1f
    ) {
        if (nSprites == SPRITES) return
        var i = nSprites++ * PAR_SPRITE
        sprites[i++] = x; sprites[i++] = y; sprites[i++] = h; sprites[i++] = rayon
        sprites[i++] = couleur.red; sprites[i++] = couleur.green; sprites[i++] = couleur.blue
        sprites[i++] = alpha; sprites[i] = genre
    }

    @Synchronized
    fun remplir(session: SessionArcade, c: PaletteArcade) {
        val p = session.partie
        val rond = p.mode.rond
        val k = p.alpha
        nBoites = 0
        nSprites = 0
        temps = p.horloge
        alerte = session.alerte

        val haut = if (rond) 0.10f else if (p.mode == ModeArcade.BIBLIOTHEQUE) 0.20f else 0.11f
        for (q in p.briques) {
            if (q.reste <= 0) continue
            val choc = (1f - (p.horloge - q.touchee) / 0.16f).coerceIn(0f, 1f)
            // Plus elle est solide, plus elle dépasse : cela se voit avant d'y envoyer la balle.
            boite(q.a, q.b, q.c, q.d, c.teintes[q.teinte], 0f, haut * (0.75f + 0.25f * q.reste), choc)
        }
        if (!rond) {
            boite(-26f, -26f, 0f, HAUTEUR_BRIQUES, c.grille, 0f, 0.14f)
            boite(LARGEUR, -26f, LARGEUR + 26f, HAUTEUR_BRIQUES, c.grille, 0f, 0.14f)
            boite(0f, -26f, LARGEUR, 0f, c.grille, 0f, 0.14f)
            if (p.mode == ModeArcade.BIBLIOTHEQUE) planches(p.niveau).forEach {
                boite(8f, it, LARGEUR - 8f, it + 9f, BOIS, 0f, 0.06f)
            }
        }
        val place = p.raquetteAvant + (if (rond) angleCourt(p.raquette - p.raquetteAvant)
        else p.raquette - p.raquetteAvant) * k
        val couleur = if (p.aimant) c.teintes[3] else c.raquette
        if (rond) {
            boite(RAYON_RAQUETTE, place - p.demi, RAYON_RAQUETTE + EPAISSEUR_RAQUETTE, place + p.demi,
                couleur, 0f, 0.045f, 0.15f)
            if (p.bouclier) boite(RAYON_RAQUETTE + 40f, 0f, RAYON_RAQUETTE + 46f, 2f * PI.toFloat(),
                c.teintes[4], 0f, 0.03f, 0.3f)
            regardX = cos(place)
            regardY = sin(place)
        } else {
            boite(place - p.demi, HAUT_RAQUETTE, place + p.demi, HAUT_RAQUETTE + EPAISSEUR_RAQUETTE,
                couleur, 0f, 0.09f, 0.15f)
            if (p.bouclier) boite(0f, LIGNE_BOUCLIER, LARGEUR, LIGNE_BOUCLIER + 7f, c.teintes[4],
                0f, 0.05f, 0.3f)
            regardX = (place - CENTRE) / CENTRE
            regardY = 0f
        }

        if (rond) sprite(CENTRE, CENTRE, 0f, RAYON_NOYAU, c.encre, NOYAU)
        for (b in p.balles) {
            val x = b.avantX + (b.x - b.avantX) * k
            val y = b.avantY + (b.y - b.avantY) * k
            sprite(x, y, 0f, RAYON_BALLE * 1.7f, Color.Black, OMBRE, 0.55f)
        }
        for (chute in p.chutes) {
            val x = chute.avantX + (chute.x - chute.avantX) * k
            val y = chute.avantY + (chute.y - chute.avantY) * k
            val i = chute.genre.ordinal
            sprite(x, y, 0f, 40f, Color.Black, OMBRE, 0.5f)
            sprite(x, y, HAUTEUR_BALLE, 30f, c.teintes[i], SPHERE)
            sprite(x, y, HAUTEUR_BALLE + 0.01f, 21f, Color.White, SIGNE + i)
        }
        for (b in p.balles) {
            val x = b.avantX + (b.x - b.avantX) * k
            val y = b.avantY + (b.y - b.avantY) * k
            val voile = if (b.fantome) 0.5f else 1f
            if (session.etape == EtapeArcade.DECOMPTE) for (i in 1..5)
                sprite(x + b.vx * i * 34f, y + b.vy * i * 34f, HAUTEUR_BALLE, 9f, c.balle, LUEUR, 0.9f - i * 0.13f)
            else if (b.collee == null) for (i in 1..4) sprite(
                x - b.vx * i * 14f, y - b.vy * i * 14f, HAUTEUR_BALLE, RAYON_BALLE * (1.3f - i * 0.15f),
                c.raquette, LUEUR, voile * (0.6f - i * 0.12f)
            )
            sprite(x, y, HAUTEUR_BALLE, RAYON_BALLE * 2.4f, c.raquette, LUEUR, 0.5f * voile)
            sprite(x, y, HAUTEUR_BALLE, RAYON_BALLE, c.balle, SPHERE, voile)
        }
        val e = session.etincelles
        for (i in 0 until Etincelles.MAX) if (e.vie[i] > 0f) sprite(
            e.x[i], e.y[i], HAUTEUR_BALLE + (1f - e.vie[i]) * 0.12f, 6f + 9f * e.vie[i],
            couleurDe(e.teinte[i], c), LUEUR, e.vie[i]
        )
    }

    companion object {
        const val BOITES = 160
        const val PAR_BOITE = 10
        const val SPRITES = 280
        const val PAR_SPRITE = 9
        const val HAUTEUR_BALLE = 0.045f
        const val SPHERE = 0f
        const val LUEUR = 1f
        const val OMBRE = 2f
        const val NOYAU = 3f
        const val SIGNE = 4f
        private val BOIS = Color(0xFF6B4527)
    }
}

private class RenduRelief(
    private val scene: SceneRelief, private val palette: PaletteArcade, private val mode: ModeArcade,
    private val surEchec: () -> Unit
) : GLSurfaceView.Renderer {
    @Volatile var image: Bitmap? = null
    var surCadence: (Float) -> Unit = {}
    private var imagePosee: Bitmap? = null

    private val allure = Allure()
    private var avant = 0L
    private var echec = false

    private var largeur = 1
    private var hauteur = 1
    private var fines = 1
    private var finesH = 1
    private var echantillons = 0

    private var pBoite = 0
    private var pSprite = 0
    private var pDecor = 0
    private var pFlou = 0
    private var pFin = 0

    private val vaos = IntArray(4)
    private val tampons = IntArray(5)
    private var sommetsCube = 0
    private var sommetsDecor = 0
    private val textures = IntArray(6)   // scène, lueur a, lueur b, signes, image, vide
    private val cadres = IntArray(4)     // lissé, scène, lueur a, lueur b
    private val memoires = IntArray(2)   // couleur, profondeur

    private val boites = tampon(SceneRelief.BOITES * SceneRelief.PAR_BOITE)
    private val sprites = tampon(SceneRelief.SPRITES * SceneRelief.PAR_SPRITE)
    private val projection = FloatArray(16)
    private val camera = FloatArray(16)
    private val vue = FloatArray(16)
    private val brute = FloatArray(16)
    private var ajusteX = 1f
    private var ajusteY = 1f
    private var decaleX = 0f
    private var decaleY = 0f
    private var regardX = 0f
    private var regardY = 0f

    private fun tampon(n: Int): FloatBuffer =
        ByteBuffer.allocateDirect(n * 4).order(ByteOrder.nativeOrder()).asFloatBuffer()

    private fun abandonner(raison: String) {
        if (echec) return
        echec = true
        Log.w("36Music/Relief", "Retour au dessin à plat : $raison")
        surEchec()
    }

    // --------------------------------------------------------------------------- préparation

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) {
        runCatching {
            pBoite = programme(BOITE_S, BOITE_F)
            pSprite = programme(SPRITE_S, SPRITE_F)
            pDecor = programme(DECOR_S, DECOR_F)
            pFlou = programme(PLEIN_S, FLOU_F)
            pFin = programme(PLEIN_S, FIN_F)
            // Un contexte neuf : rien de ce qui existait n'y est plus.
            imagePosee = null
            lieux.clear()
            cadres.fill(0)
            memoires.fill(0)
            glGenVertexArrays(4, vaos, 0)
            glGenBuffers(5, tampons, 0)
            glGenTextures(6, textures, 0)
            maillages()
            poserImage(textures[3], signesDesBonus())
            val max = IntArray(1)
            glGetIntegerv(GL_MAX_SAMPLES, max, 0)
            echantillons = if (max[0] >= 4) 4 else 0
        }.onFailure { abandonner(it.message ?: "initialisation") }
    }

    override fun onSurfaceChanged(gl: GL10?, l: Int, h: Int) {
        largeur = l.coerceAtLeast(1)
        hauteur = h.coerceAtLeast(1)
        if (echec) return
        runCatching {
            cadrer()
            surfaces()
        }.onFailure { abandonner(it.message ?: "surfaces") }
    }

    private fun programme(sommets: String, fragments: String): Int {
        fun nuanceur(genre: Int, source: String): Int {
            val n = glCreateShader(genre)
            glShaderSource(n, source.trimStart())
            glCompileShader(n)
            val etat = IntArray(1)
            glGetShaderiv(n, GL_COMPILE_STATUS, etat, 0)
            check(etat[0] != 0) { "nuanceur : ${glGetShaderInfoLog(n)}" }
            return n
        }
        val p = glCreateProgram()
        glAttachShader(p, nuanceur(GL_VERTEX_SHADER, sommets))
        glAttachShader(p, nuanceur(GL_FRAGMENT_SHADER, fragments))
        glLinkProgram(p)
        val etat = IntArray(1)
        glGetProgramiv(p, GL_LINK_STATUS, etat, 0)
        check(etat[0] != 0) { "programme : ${glGetProgramInfoLog(p)}" }
        return p
    }

    private fun maillages() {
        // Un cube sans fond, découpé en long pour épouser le cylindre.
        val cube = ArrayList<Float>()
        fun sommet(x: Float, y: Float, z: Float, u: Float, v: Float, f: Float) {
            cube += listOf(x, y, z, u, v, f)
        }
        fun face(genre: Float, x0: Float, x1: Float, place: (Float, Float) -> FloatArray) {
            for ((u, v) in listOf(x0 to 0f, x1 to 0f, x1 to 1f, x0 to 0f, x1 to 1f, x0 to 1f)) {
                val q = place(u, v)
                sommet(q[0], q[1], q[2], u, v, genre)
            }
        }
        val n = 10
        for (i in 0 until n) {
            val a = i / n.toFloat()
            val b = (i + 1) / n.toFloat()
            face(0f, a, b) { u, v -> floatArrayOf(u, v, 1f) }
            face(2f, a, b) { u, v -> floatArrayOf(u, 0f, v) }
            face(2f, a, b) { u, v -> floatArrayOf(u, 1f, v) }
        }
        face(1f, 0f, 1f) { u, v -> floatArrayOf(0f, u, v) }
        face(1f, 0f, 1f) { u, v -> floatArrayOf(1f, u, v) }
        sommetsCube = cube.size / 6
        val f = 4

        glBindVertexArray(vaos[0])
        remplir(tampons[0], cube.toFloatArray())
        attribut(0, 3, 6 * f, 0)
        attribut(1, 3, 6 * f, 3 * f)
        instances(tampons[1], boites.capacity())
        attribut(2, 4, SceneRelief.PAR_BOITE * f, 0, 1)
        attribut(3, 4, SceneRelief.PAR_BOITE * f, 4 * f, 1)
        attribut(4, 2, SceneRelief.PAR_BOITE * f, 8 * f, 1)

        glBindVertexArray(vaos[1])
        remplir(tampons[2], floatArrayOf(-1f, -1f, 1f, -1f, -1f, 1f, 1f, 1f))
        attribut(0, 2, 2 * f, 0)
        instances(tampons[3], sprites.capacity())
        attribut(1, 4, SceneRelief.PAR_SPRITE * f, 0, 1)
        attribut(2, 4, SceneRelief.PAR_SPRITE * f, 4 * f, 1)
        attribut(3, 1, SceneRelief.PAR_SPRITE * f, 8 * f, 1)

        // Le puits en anneaux, ou un simple plan sous le terrain.
        val decor = ArrayList<Float>()
        if (mode.rond) {
            val tours = 48
            val rayons = List(26) { i ->
                RAYON_NOYAU * 0.9f * Math.pow(2_000.0 / (RAYON_NOYAU * 0.9), i / 25.0).toFloat()
            }
            for (i in 0 until rayons.size - 1) for (j in 0 until tours) {
                fun coin(r: Int, t: Int) {
                    val a = t / tours.toFloat()
                    decor += listOf(
                        CENTRE + rayons[r] * cos(a * 2f * PI.toFloat()),
                        CENTRE + rayons[r] * sin(a * 2f * PI.toFloat()), a, CENTRE / rayons[r]
                    )
                }
                coin(i, j); coin(i + 1, j); coin(i + 1, j + 1)
                coin(i, j); coin(i + 1, j + 1); coin(i, j + 1)
            }
        } else {
            val g = -1_400f
            val d = LARGEUR + 1_400f
            val h = -1_600f
            val b = HAUTEUR_BRIQUES + 1_400f
            for ((x, y) in listOf(g to h, d to h, d to b, g to h, d to b, g to b))
                decor += listOf(x, y, x, y)
        }
        sommetsDecor = decor.size / 4
        glBindVertexArray(vaos[2])
        remplir(tampons[4], decor.toFloatArray())
        attribut(0, 4, 4 * f, 0)
        glBindVertexArray(0)
    }

    private fun remplir(tampon: Int, donnees: FloatArray) {
        glBindBuffer(GL_ARRAY_BUFFER, tampon)
        val b = tampon(donnees.size).apply { put(donnees); position(0) }
        glBufferData(GL_ARRAY_BUFFER, donnees.size * 4, b, GL_STATIC_DRAW)
    }

    private fun instances(tampon: Int, flottants: Int) {
        glBindBuffer(GL_ARRAY_BUFFER, tampon)
        glBufferData(GL_ARRAY_BUFFER, flottants * 4, null, GL_DYNAMIC_DRAW)
    }

    private fun attribut(i: Int, taille: Int, pas: Int, decalage: Int, diviseur: Int = 0) {
        glEnableVertexAttribArray(i)
        glVertexAttribPointer(i, taille, GL_FLOAT, false, pas, decalage)
        glVertexAttribDivisor(i, diviseur)
    }

    private fun lisser(texture: Int) {
        glBindTexture(GL_TEXTURE_2D, texture)
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_LINEAR)
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_LINEAR)
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_S, GL_CLAMP_TO_EDGE)
        glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_WRAP_T, GL_CLAMP_TO_EDGE)
    }

    private fun poserImage(texture: Int, source: Bitmap) {
        lisser(texture)
        GLUtils.texImage2D(GL_TEXTURE_2D, 0, source, 0)
    }

    /** Les surfaces de travail, à la finesse du moment. */
    private fun surfaces() {
        fines = (largeur * allure.echelle).toInt().coerceAtLeast(8)
        finesH = (hauteur * allure.echelle).toInt().coerceAtLeast(8)
        if (cadres[0] != 0) {
            glDeleteFramebuffers(4, cadres, 0)
            glDeleteRenderbuffers(2, memoires, 0)
        }
        glGenFramebuffers(4, cadres, 0)
        glGenRenderbuffers(2, memoires, 0)

        glBindRenderbuffer(GL_RENDERBUFFER, memoires[0])
        glRenderbufferStorageMultisample(GL_RENDERBUFFER, echantillons, GL_RGBA8, fines, finesH)
        glBindRenderbuffer(GL_RENDERBUFFER, memoires[1])
        glRenderbufferStorageMultisample(
            GL_RENDERBUFFER, echantillons, GL_DEPTH_COMPONENT24, fines, finesH
        )
        glBindFramebuffer(GL_FRAMEBUFFER, cadres[0])
        glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_RENDERBUFFER, memoires[0])
        glFramebufferRenderbuffer(GL_FRAMEBUFFER, GL_DEPTH_ATTACHMENT, GL_RENDERBUFFER, memoires[1])
        verifier()
        cible(1, 0, fines, finesH)
        cible(2, 1, (fines / 4).coerceAtLeast(2), (finesH / 4).coerceAtLeast(2))
        cible(3, 2, (fines / 4).coerceAtLeast(2), (finesH / 4).coerceAtLeast(2))
    }

    private fun cible(cadre: Int, texture: Int, l: Int, h: Int) {
        lisser(textures[texture])
        glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA8, l, h, 0, GL_RGBA, GL_UNSIGNED_BYTE, null)
        glBindFramebuffer(GL_FRAMEBUFFER, cadres[cadre])
        glFramebufferTexture2D(
            GL_FRAMEBUFFER, GL_COLOR_ATTACHMENT0, GL_TEXTURE_2D, textures[texture], 0
        )
        verifier()
    }

    private fun verifier() = check(
        glCheckFramebufferStatus(GL_FRAMEBUFFER) == GL_FRAMEBUFFER_COMPLETE
    ) { "surface de rendu refusée" }

    // ------------------------------------------------------------------------------- la caméra

    /**
     * Dans le puits, un cylindre de rayon 1 vu dans l'axe à la profondeur 540/r se projette
     * exactement au rayon logique r : le relief tombe sur le jeu, au pixel près.
     */
    private fun cadrer() {
        val cadre = Cadre(largeur.toFloat(), hauteur.toFloat(), mode.hauteur)
        val proche = 0.05f
        val loin = 40f
        projection.fill(0f)
        val demiLogique = LARGEUR / 2f * cadre.echelle
        projection[0] = demiLogique / (largeur / 2f)
        projection[5] = demiLogique / (hauteur / 2f)
        projection[10] = -(loin + proche) / (loin - proche)
        projection[11] = -1f
        projection[14] = -2f * loin * proche / (loin - proche)
        ajusteX = 1f; ajusteY = 1f; decaleX = 0f; decaleY = 0f
        if (mode.rond) return

        // Le terrain incliné : on mesure ce qu'il occupe, puis on l'ajuste à la place disponible.
        poserLaCamera(0f, 0f)
        var gauche = 9f; var droiteX = -9f; var bas = 9f; var haut = -9f
        val coin = FloatArray(4)
        val h = HAUTEUR_BRIQUES / LARGEUR
        for (x in floatArrayOf(-1.06f, 1.06f)) for (y in floatArrayOf(-h, h + 0.06f)) {
            for (z in floatArrayOf(0f, 0.14f)) {
                Matrix.multiplyMV(coin, 0, vue, 0, floatArrayOf(x, y, z, 1f), 0)
                val px = coin[0] / coin[3]
                val py = coin[1] / coin[3]
                gauche = minOf(gauche, px); droiteX = maxOf(droiteX, px)
                bas = minOf(bas, py); haut = maxOf(haut, py)
            }
        }
        // Même agrandissement dans les deux sens, en pixels : rien ne se déforme.
        val k = minOf(1.96f / (droiteX - gauche), 1.96f / (haut - bas))
        ajusteX = k; ajusteY = k
        decaleX = -k * (gauche + droiteX) / 2f
        decaleY = -k * (bas + haut) / 2f
    }

    private fun poserLaCamera(dx: Float, dy: Float) {
        if (mode.rond) {
            // Un pas de côté dans le puits, à l'opposé de la raquette : la profondeur se sent.
            Matrix.setLookAtM(camera, 0, -dx * 0.05f, dy * 0.05f, 0f, -dx * 0.02f, dy * 0.02f, -4f, 0f, 1f, 0f)
        } else {
            Matrix.setLookAtM(camera, 0, dx * 0.32f, -0.85f, 3.3f, dx * 0.05f, -0.05f, 0f, 0f, 1f, 0f)
        }
        Matrix.multiplyMM(brute, 0, projection, 0, camera, 0)
        // L'ajustement se fait après la perspective : il se multiplie par w.
        for (i in 0 until 4) {
            val w = brute[i * 4 + 3]
            vue[i * 4] = brute[i * 4] * ajusteX + w * decaleX
            vue[i * 4 + 1] = brute[i * 4 + 1] * ajusteY + w * decaleY
            vue[i * 4 + 2] = brute[i * 4 + 2]
            vue[i * 4 + 3] = w
        }
    }

    // -------------------------------------------------------------------------------- l'image

    override fun onDrawFrame(gl: GL10?) {
        if (echec) {
            glBindFramebuffer(GL_FRAMEBUFFER, 0)
            glClearColor(palette.fond.red, palette.fond.green, palette.fond.blue, 1f)
            glClear(GL_COLOR_BUFFER_BIT)
            return
        }
        val maintenant = System.nanoTime()
        val dt = if (avant == 0L) 0f else (maintenant - avant) / 1e9f
        avant = maintenant
        if (allure.image(dt)) runCatching { surfaces() }.onFailure { abandonner("surfaces") }
        surCadence(allure.cadence)
        if (allure.depassee) return abandonner("%.0f images par seconde".format(allure.cadence))

        val nBoites: Int
        val nSprites: Int
        val temps: Float
        val alerte: Float
        synchronized(scene) {
            nBoites = scene.nBoites
            nSprites = scene.nSprites
            boites.clear(); boites.put(scene.boites, 0, nBoites * SceneRelief.PAR_BOITE).flip()
            sprites.clear(); sprites.put(scene.sprites, 0, nSprites * SceneRelief.PAR_SPRITE).flip()
            temps = scene.temps
            alerte = scene.alerte
            val suivi = (dt * 5f).coerceIn(0f, 1f)
            regardX += (scene.regardX - regardX) * suivi
            regardY += (scene.regardY - regardY) * suivi
        }
        poserLaCamera(regardX, regardY)
        val nouvelle = image
        if (nouvelle != null && nouvelle !== imagePosee) {
            poserImage(textures[4], nouvelle)
            imagePosee = nouvelle
        }

        glBindFramebuffer(GL_FRAMEBUFFER, cadres[0])
        glViewport(0, 0, fines, finesH)
        glClearColor(palette.fond.red, palette.fond.green, palette.fond.blue, 1f)
        glClear(GL_COLOR_BUFFER_BIT or GL_DEPTH_BUFFER_BIT)
        glEnable(GL_DEPTH_TEST)
        glDepthMask(true)
        glDisable(GL_BLEND)

        glUseProgram(pDecor)
        commun(pDecor)
        glUniform1f(lieu(pDecor, "uTemps"), temps)
        couleur(pDecor, "uFond", palette.fond)
        couleur(pDecor, "uLueur", palette.lueur)
        couleur(pDecor, "uGrille", palette.grille)
        val avecImage = imagePosee != null && mode == ModeArcade.BIBLIOTHEQUE
        glUniform1f(lieu(pDecor, "uImage"), if (avecImage) 1f else 0f)
        glUniform1f(
            lieu(pDecor, "uFormat"), imagePosee?.let { it.width / it.height.toFloat() } ?: 1f
        )
        glActiveTexture(GL_TEXTURE0)
        glBindTexture(GL_TEXTURE_2D, textures[4])
        glUniform1i(lieu(pDecor, "uPhoto"), 0)
        glBindVertexArray(vaos[2])
        glDrawArrays(GL_TRIANGLES, 0, sommetsDecor)

        glUseProgram(pBoite)
        commun(pBoite)
        glBindVertexArray(vaos[0])
        glBindBuffer(GL_ARRAY_BUFFER, tampons[1])
        glBufferSubData(GL_ARRAY_BUFFER, 0, boites.limit() * 4, boites)
        glDrawArraysInstanced(GL_TRIANGLES, 0, sommetsCube, nBoites)

        glEnable(GL_BLEND)
        glBlendFunc(GL_ONE, GL_ONE_MINUS_SRC_ALPHA)
        glDepthMask(false)
        glUseProgram(pSprite)
        commun(pSprite)
        glUniform2f(lieu(pSprite, "uTaille"), projection[0] * ajusteX / CENTRE, projection[5] * ajusteY / CENTRE)
        glBindTexture(GL_TEXTURE_2D, textures[3])
        glUniform1i(lieu(pSprite, "uSignes"), 0)
        glBindVertexArray(vaos[1])
        glBindBuffer(GL_ARRAY_BUFFER, tampons[3])
        glBufferSubData(GL_ARRAY_BUFFER, 0, sprites.limit() * 4, sprites)
        glDrawArraysInstanced(GL_TRIANGLE_STRIP, 0, 4, nSprites)
        glDisable(GL_BLEND)
        glDisable(GL_DEPTH_TEST)

        // Le lissage des bords se résout ici, puis la profondeur se jette sans être écrite.
        glBindFramebuffer(GL_READ_FRAMEBUFFER, cadres[0])
        glBindFramebuffer(GL_DRAW_FRAMEBUFFER, cadres[1])
        glBlitFramebuffer(0, 0, fines, finesH, 0, 0, fines, finesH, GL_COLOR_BUFFER_BIT, GL_NEAREST)
        glInvalidateFramebuffer(
            GL_READ_FRAMEBUFFER, 2, intArrayOf(GL_COLOR_ATTACHMENT0, GL_DEPTH_ATTACHMENT), 0
        )

        glBindVertexArray(vaos[3])
        glUseProgram(pFlou)
        glViewport(0, 0, (fines / 4).coerceAtLeast(2), (finesH / 4).coerceAtLeast(2))
        glUniform1i(lieu(pFlou, "uSource"), 0)
        flou(2, textures[0], 4f / fines, 0f, 0.72f)
        flou(3, textures[1], 0f, 4f / finesH, 0f)

        glBindFramebuffer(GL_FRAMEBUFFER, 0)
        glViewport(0, 0, largeur, hauteur)
        glUseProgram(pFin)
        glUniform1i(lieu(pFin, "uScene"), 0)
        glUniform1i(lieu(pFin, "uHalo"), 1)
        glUniform1f(lieu(pFin, "uAlerte"), alerte)
        glBindTexture(GL_TEXTURE_2D, textures[0])
        glActiveTexture(GL_TEXTURE1)
        glBindTexture(GL_TEXTURE_2D, textures[2])
        glDrawArrays(GL_TRIANGLES, 0, 3)
        glActiveTexture(GL_TEXTURE0)
        glBindVertexArray(0)
    }

    private fun flou(cadre: Int, source: Int, dx: Float, dy: Float, seuil: Float) {
        glBindFramebuffer(GL_FRAMEBUFFER, cadres[cadre])
        glBindTexture(GL_TEXTURE_2D, source)
        glUniform2f(lieu(pFlou, "uPas"), dx, dy)
        glUniform1f(lieu(pFlou, "uSeuil"), seuil)
        glDrawArrays(GL_TRIANGLES, 0, 3)
    }

    private val lieux = HashMap<Int, HashMap<String, Int>>()
    private fun lieu(p: Int, nom: String): Int =
        lieux.getOrPut(p) { HashMap() }.getOrPut(nom) { glGetUniformLocation(p, nom) }

    private fun commun(p: Int) {
        glUniformMatrix4fv(lieu(p, "uVue"), 1, false, vue, 0)
        glUniform1f(lieu(p, "uRond"), if (mode.rond) 1f else 0f)
    }

    private fun couleur(p: Int, nom: String, c: Color) =
        glUniform3f(lieu(p, nom), c.red, c.green, c.blue)

    private companion object {
        /** Du plan logique au monde. Seul endroit où les deux jeux diffèrent. */
        const val MONDE = """
uniform mat4 uVue;
uniform float uRond;
vec3 monde(vec2 p, float h) {
    if (uRond > 0.5) {
        vec2 d = p - 540.0;
        float r = max(length(d), 40.0);
        vec2 u = d / r;
        return vec3(u.x * (1.0 - h), -u.y * (1.0 - h), -540.0 / r);
    }
    return vec3((p.x - 540.0) / 540.0, (600.0 - p.y) / 540.0, h);
}
"""
        const val BOITE_S = """#version 300 es
precision highp float;
layout(location = 0) in vec3 aCoin;
layout(location = 1) in vec3 aFace;
layout(location = 2) in vec4 iPlace;
layout(location = 3) in vec4 iCouleur;
layout(location = 4) in vec2 iHaut;
$MONDE
out vec3 vMonde;
out vec2 vBord;
flat out vec2 vTaille;
flat out vec4 vCouleur;
void main() {
    vec2 p; float l; float t = iPlace.z - iPlace.x;
    if (uRond > 0.5) {
        float a = mix(iPlace.y, iPlace.w, aCoin.x);
        float r = mix(iPlace.x, iPlace.z, aCoin.y);
        p = 540.0 + r * vec2(cos(a), sin(a));
        l = (iPlace.w - iPlace.y) * r;
    } else {
        p = vec2(mix(iPlace.x, iPlace.z, aCoin.x), mix(iPlace.y, iPlace.w, aCoin.y));
        l = iPlace.z - iPlace.x;
        t = iPlace.w - iPlace.y;
    }
    float e = (iHaut.y - iHaut.x) * 540.0;
    vTaille = aFace.z < 0.5 ? vec2(l, t) : (aFace.z < 1.5 ? vec2(t, e) : vec2(l, e));
    vBord = aFace.xy * vTaille;
    vCouleur = iCouleur;
    vMonde = monde(p, mix(iHaut.x, iHaut.y, aCoin.z));
    gl_Position = uVue * vec4(vMonde, 1.0);
}
"""
        const val BOITE_F = """#version 300 es
precision highp float;
uniform float uRond;
in vec3 vMonde;
in vec2 vBord;
flat in vec2 vTaille;
flat in vec4 vCouleur;
out vec4 couleur;
void main() {
    vec3 n = normalize(cross(dFdx(vMonde), dFdy(vMonde)));
    // Une lumière directionnelle et une ambiante ; la face éclairée se lit d'un coup d'œil.
    vec3 lampe = uRond > 0.5 ? normalize(vec3(0.35, 0.75, 0.75)) : normalize(vec3(-0.45, 0.5, 0.85));
    float jour = 0.36 + 0.66 * max(dot(n, lampe), 0.0);
    vec3 c = vCouleur.rgb * jour;
    vec2 d = min(vBord, vTaille - vBord);
    float bord = min(d.x, d.y);
    float fin = max(fwidth(bord), 0.5);
    float arete = 1.0 - smoothstep(2.5, 2.5 + fin * 1.5, bord);
    c = mix(c, min(vCouleur.rgb * 1.25 + 0.22, 1.0), arete * 0.85);
    c = mix(c, vec3(1.0), clamp(vCouleur.a, 0.0, 1.0) * 0.8);
    // Le fond du puits se perd dans l'ombre.
    if (uRond > 0.5) c *= mix(1.0, 0.5, smoothstep(1.2, 5.0, -vMonde.z));
    couleur = vec4(c, 1.0);
}
"""
        const val SPRITE_S = """#version 300 es
precision highp float;
layout(location = 0) in vec2 aCoin;
layout(location = 1) in vec4 iPlace;
layout(location = 2) in vec4 iCouleur;
layout(location = 3) in float iGenre;
$MONDE
uniform vec2 uTaille;
out vec2 vCoin;
flat out vec4 vCouleur;
flat out float vGenre;
void main() {
    vec2 p = iPlace.xy;
    // Soulevée du cylindre, la balle doit rester à la même place à l'écran.
    if (uRond > 0.5) p = 540.0 + (p - 540.0) / (1.0 - iPlace.z);
    vec4 q = uVue * vec4(monde(p, iPlace.z), 1.0);
    float k = uRond > 0.5 ? q.w : 1.0;
    q.xy += aCoin * iPlace.w * uTaille * k;
    q.z -= 0.004 * q.w;
    gl_Position = q;
    vCoin = aCoin;
    vCouleur = iCouleur;
    vGenre = iGenre;
}
"""
        const val SPRITE_F = """#version 300 es
precision highp float;
in vec2 vCoin;
flat in vec4 vCouleur;
flat in float vGenre;
uniform sampler2D uSignes;
out vec4 couleur;
void main() {
    float r = length(vCoin);
    if (vGenre > 3.5) {
        vec2 uv = vec2((vGenre - 4.0 + vCoin.x * 0.5 + 0.5) / 5.0, 0.5 - vCoin.y * 0.5);
        float a = texture(uSignes, uv).a * vCouleur.a;
        couleur = vec4(vec3(0.05, 0.06, 0.1) * a, a);
        return;
    }
    if (r > 1.0) discard;
    if (vGenre < 0.5) {
        vec3 n = vec3(vCoin, sqrt(1.0 - r * r));
        float jour = 0.45 + 0.6 * max(dot(n, normalize(vec3(-0.4, 0.6, 0.7))), 0.0);
        float a = vCouleur.a * (1.0 - smoothstep(0.92, 1.0, r));
        couleur = vec4(min(vCouleur.rgb * jour + pow(max(n.y * 0.6 + n.z * 0.7 - n.x * 0.4, 0.0), 24.0) * 0.4, 1.0) * a, a);
    } else if (vGenre < 1.5) {
        float f = (1.0 - r) * (1.0 - r) * vCouleur.a;
        couleur = vec4(vCouleur.rgb * f, 0.0);
    } else if (vGenre < 2.5) {
        float a = (1.0 - smoothstep(0.25, 1.0, r)) * vCouleur.a;
        couleur = vec4(0.0, 0.0, 0.0, a);
    } else {
        float anneau = smoothstep(0.82, 0.9, r) * (1.0 - smoothstep(0.95, 1.0, r));
        float f = 0.75 * (1.0 - r) + anneau;
        couleur = vec4(vCouleur.rgb * f, 1.0 - smoothstep(0.95, 1.0, r));
    }
}
"""
        const val DECOR_S = """#version 300 es
precision highp float;
layout(location = 0) in vec4 aPlace;
$MONDE
uniform float uImage;
out vec2 vPlace;
void main() {
    vPlace = aPlace.zw;
    // L'image recule derrière le terrain : quand la caméra glisse, elle glisse moins.
    float h = uRond > 0.5 ? 0.0 : (uImage > 0.5 ? -0.6 : 0.0);
    gl_Position = uVue * vec4(monde(aPlace.xy, h), 1.0);
}
"""
        const val DECOR_F = """#version 300 es
precision highp float;
uniform float uRond;
uniform float uImage;
uniform float uFormat;
uniform float uTemps;
uniform vec3 uFond;
uniform vec3 uLueur;
uniform vec3 uGrille;
uniform sampler2D uPhoto;
in vec2 vPlace;
out vec4 couleur;
float ligne(float x) {
    float f = fwidth(x);
    float d = abs(fract(x - 0.5) - 0.5);
    // Trop serrées pour l'écran, les lignes s'effacent au lieu de scintiller.
    return (1.0 - smoothstep(f * 0.6, f * 1.8, d)) * (1.0 - smoothstep(0.25, 0.6, f));
}
void main() {
    if (uRond > 0.5) {
        float loin = smoothstep(0.6, 7.5, vPlace.y);
        vec3 c = mix(uFond, uLueur, 0.25 + 0.75 * loin);
        float g = max(ligne(vPlace.x * 24.0), ligne(vPlace.y * 2.0 + uTemps * 0.5));
        c = mix(c, uGrille, g * mix(0.42, 0.25, loin));
        couleur = vec4(c, 1.0);
        return;
    }
    vec2 p = vPlace;
    float dedans = step(0.0, p.x) * step(p.x, 1080.0) * step(0.0, p.y);
    vec3 c;
    if (uImage > 0.5) {
        // Recadrée pour couvrir le terrain et un peu plus, bords étirés au-delà.
        vec2 q = (p - vec2(540.0, 560.0)) / 1750.0;
        q = (uFormat > 1.0 ? vec2(q.x / uFormat, q.y) : vec2(q.x, q.y * uFormat)) + 0.5;
        c = texture(uPhoto, clamp(q, 0.0, 1.0)).rgb * 0.5;
        c = mix(c, uFond, 0.15);
    } else {
        float centre = 1.0 - smoothstep(100.0, 1100.0, length(p - vec2(540.0, 420.0)));
        c = mix(uFond, uLueur, centre * 0.9);
        float g = max(ligne(p.x / 90.0), ligne((p.y + 30.0) / 90.0));
        c = mix(c, uGrille, g * 0.4);
        c *= mix(0.45, 1.0, dedans);
    }
    couleur = vec4(c, 1.0);
}
"""
        /** Un seul grand triangle : pas de diagonale, donc pas de couture. */
        const val PLEIN_S = """#version 300 es
out vec2 vUv;
void main() {
    vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
    vUv = p * 0.5 + 0.5;
    gl_Position = vec4(p, 0.0, 1.0);
}
"""
        const val FLOU_F = """#version 300 es
precision mediump float;
uniform sampler2D uSource;
uniform vec2 uPas;
uniform float uSeuil;
in vec2 vUv;
out vec4 couleur;
vec3 lire(float i) {
    vec3 c = texture(uSource, vUv + uPas * i).rgb;
    float l = max(c.r, max(c.g, c.b));
    return uSeuil > 0.0 ? c * smoothstep(uSeuil, 1.0, l) : c;
}
void main() {
    vec3 c = lire(0.0) * 0.227 + (lire(1.4) + lire(-1.4)) * 0.316 + (lire(3.2) + lire(-3.2)) * 0.07;
    couleur = vec4(c, 1.0);
}
"""
        const val FIN_F = """#version 300 es
precision mediump float;
uniform sampler2D uScene;
uniform sampler2D uHalo;
uniform float uAlerte;
in vec2 vUv;
out vec4 couleur;
void main() {
    vec3 c = texture(uScene, vUv).rgb + texture(uHalo, vUv).rgb * 0.38;
    vec2 d = vUv - 0.5;
    c *= 1.0 - 0.55 * smoothstep(0.18, 0.55, dot(d, d));
    c = mix(c, vec3(1.0, 0.23, 0.19), uAlerte * 0.28);
    couleur = vec4(c, 1.0);
}
"""
    }
}
