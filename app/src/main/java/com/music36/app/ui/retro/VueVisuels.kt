package com.music36.app.ui.retro

import android.content.Context
import android.graphics.Bitmap
import android.opengl.GLSurfaceView
import android.os.Build
import android.os.PowerManager
import android.util.Log
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleStartEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import androidx.media3.common.util.UnstableApi
import com.music36.app.analyse.CarteMorceau
import com.music36.app.data.Particules
import com.music36.app.lecture.EcouteSon
import com.music36.app.lecture.EtatLecture
import com.music36.app.data.Paroles
import com.music36.app.ui.LocalActions
import com.music36.app.ui.LocalReglages
import com.music36.app.visuels.AnalyseVisuelle
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Dessus
import com.music36.app.visuels.DossierDImages
import com.music36.app.visuels.Entree
import com.music36.app.visuels.JOURNAL
import com.music36.app.visuels.LecteurDImages
import com.music36.app.visuels.Moteur
import com.music36.app.visuels.SCENES
import com.music36.app.visuels.Visuel
import javax.microedition.khronos.egl.EGLConfig
import javax.microedition.khronos.opengles.GL10
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.withContext

/** Fait tourner le moteur sur le fil d'OpenGL, à la demande de l'horloge de l'écran. */
private class RenduVisuels(
    private val contexte: Context, private val surEchec: () -> Unit
) : GLSurfaceView.Renderer {
    val entree = Entree()
    @Volatile var moteur: Moteur? = null
        private set
    private var largeur = 1
    private var hauteur = 1
    private var avant = 0L
    private var echec = false

    val bouge: Boolean get() = moteur?.bouge ?: true
    val images: Int get() = moteur?.images ?: 60

    override fun onSurfaceCreated(gl: GL10?, config: EGLConfig?) = tenter {
        // Le contexte est neuf : tout ce qui vivait sur la carte graphique est à refaire.
        moteur?.fermer()
        moteur = Moteur(contexte, AnalyseVisuelle(EcouteSon::fenetre) { EcouteSon.echantillonnage }, entree)
        Log.i(JOURNAL, moteur!!.puce.toString())
    }

    override fun onSurfaceChanged(gl: GL10?, l: Int, h: Int) {
        largeur = l
        hauteur = h
    }

    override fun onDrawFrame(gl: GL10?) = tenter {
        val ici = System.nanoTime()
        val dt = if (avant == 0L) 1f / 60f else ((ici - avant) / 1e9f).coerceIn(0.001f, 0.1f)
        avant = ici
        val m = moteur ?: return@tenter
        m.dessiner(largeur, hauteur, 0, true, dt)
        if (m.echec) abandonner(m.atelier.erreurs.entries.firstOrNull()?.toString() ?: "shaders")
    }

    private inline fun tenter(quoi: () -> Unit) {
        if (echec) return
        try {
            quoi()
        } catch (e: Exception) {
            abandonner(e.toString())
        } catch (e: OutOfMemoryError) {
            abandonner(e.toString())
        }
    }

    private fun abandonner(raison: String) {
        if (echec) return
        echec = true
        Log.w(JOURNAL, "animations abandonnées : $raison")
        surEchec()
    }

    fun fermer() {
        moteur?.fermer()
    }
}

/** La pochette réduite, et la couleur qui y frappe le plus. */
private class PochetteLue(val image: Bitmap, val dominante: Int)

private fun lirePochette(contexte: Context, chemin: String): PochetteLue? {
    val lecteur = LecteurDImages(contexte, 512)
    val b = lecteur.lire(chemin, 512)
    lecteur.fermer()
    b ?: return null
    val petite = Bitmap.createScaledBitmap(b, 96, 96, true)
    val points = IntArray(96 * 96)
    petite.getPixels(points, 0, 96, 0, 0, 96, 96)
    return PochetteLue(b, LecteurDImages.dominante(points))
}

/**
 * Les images du diaporama : celles du dossier choisi, sinon les pochettes de la bibliothèque, celle du
 * morceau en tête. `null` tant que le dossier se lit, ou si elles ne sont pas [utile]s.
 */
@UnstableApi
@Composable
internal fun imagesDuDiaporama(utile: Boolean, dossier: String, pochette: String?): List<String>? {
    val actions = LocalActions.current
    val contexte = LocalContext.current
    val duDossier by produceState<List<String>?>(null, utile, dossier) {
        value = null
        if (utile && dossier.isNotEmpty()) {
            value = withContext(Dispatchers.IO) { DossierDImages.lister(contexte, dossier) }
        }
    }
    val pistes by actions.depot.pistes.collectAsState()
    val pochettes by produceState<List<String>>(emptyList(), utile, dossier, pistes) {
        value = if (!utile || dossier.isNotEmpty()) emptyList() else withContext(Dispatchers.Default) {
            pistes.mapNotNull { it.pochette }.distinct().shuffled().take(400)
        }
    }
    return remember(utile, duDossier, pochettes, dossier, pochette) {
        if (!utile) null else if (dossier.isNotEmpty()) duDossier
        else listOfNotNull(pochette) + pochettes.filter { it != pochette }
    }
}

/** Les animations de 36MusicPC, dans toute la place qu'on leur donne. */
@UnstableApi
@Composable
internal fun VueVisuels(
    demande: Demande, etat: EtatLecture, paroles: Paroles?, modifier: Modifier,
    /** Ce téléphone ne sait rien en dessiner. */
    surImpossible: () -> Unit
) {
    val actions = LocalActions.current
    val reglages = LocalReglages.current
    val contexte = LocalContext.current
    val piste = etat.piste
    // Le disque de Vinyle se prend à la main.
    val platine = actions.app.platine
    val enMain by platine.enMain.collectAsState()
    val carte by produceState<CarteMorceau?>(null, piste?.uri) {
        value = null
        if (piste != null) value = actions.app.cartes.obtenir(piste)
    }
    val pochette by produceState<PochetteLue?>(null, piste?.pochette) {
        val chemin = piste?.pochette
        value = if (chemin == null) null else withContext(Dispatchers.IO) { lirePochette(contexte, chemin) }
    }
    val images = imagesDuDiaporama(montreDesImages(demande), reglages.dossierDiaporama, piste?.pochette)
    val economie = economieDEnergie()
    val vif = MaterialTheme.colorScheme.primary.toArgb()
    val second = MaterialTheme.colorScheme.tertiary.toArgb()
    EcranASoixante()

    val vue = remember {
        GLSurfaceView(contexte).apply {
            setEGLContextClientVersion(3)
            setEGLConfigChooser(8, 8, 8, 0, 0, 0)
            preserveEGLContextOnPause = true
            val rendu = RenduVisuels(contexte.applicationContext) { post(surImpossible) }
            tag = rendu
            setRenderer(rendu)
            renderMode = GLSurfaceView.RENDERMODE_WHEN_DIRTY
            isClickable = false
            importantForAccessibility = android.view.View.IMPORTANT_FOR_ACCESSIBILITY_NO
        }
    }
    val rendu = vue.tag as RenduVisuels
    DisposableEffect(vue) { onDispose { rendu.fermer() } }
    SideEffect {
        rendu.entree.apply {
            this.demande = demande
            enLecture = etat.enLecture || enMain
            duree = etat.duree / 1_000.0
            this.carte = carte
            titre = piste?.titre.orEmpty()
            artiste = piste?.artisteAffiche.orEmpty()
            annee = piste?.annee ?: 0
            genre = piste?.genre.orEmpty().lowercase()
            this.images = images
            secondesParImage = reglages.diaporamaSecondes.toFloat()
            auRythme = reglages.diaporamaAuRythme
            particules = if (reglages.diaporamaParticules) Particules.de(reglages.styleParticules) else Particules.AUCUNE
            this.economie = economie
            reactions = reglages.reactionsAuMorceau
            mots = reglages.mots
            val dominante = pochette?.dominante
            this.dominante = dominante ?: -1
            couleurs = if (dominante != null) {
                val c = LecteurDImages.paire(dominante)
                intArrayOf(c[0], c[1], Moteur.mele(dominante, 0, 0.9f))
            } else intArrayOf(vif and 0xFFFFFF, second and 0xFFFFFF, Moteur.mele(vif, 0, 0.92f))
        }
    }
    // Un appareil qui chauffe calcule moins finement : il refroidit sans que l'animation s'arrête.
    if (Build.VERSION.SDK_INT >= 29) {
        val energie = remember { contexte.getSystemService(Context.POWER_SERVICE) as PowerManager }
        ReleveRegulier { rendu.entree.chaleur = energie.currentThermalStatus }
    }

    var cadence by remember { mutableIntStateOf(60) }
    var dessus by remember { mutableStateOf(emptyList<Dessus>()) }
    var sansImage by remember { mutableStateOf(false) }
    var prepare by remember { mutableStateOf(false) }
    val pas = remember { floatArrayOf(0f) }
    // Au retour dans l'application, le contexte d'OpenGL peut être neuf : tout est à redessiner.
    var retours by remember { mutableIntStateOf(0) }
    val image = horlogeDImages(
        demande, etat.enLecture, enMain, piste?.uri, carte, images, pochette, retours,
        imagesParSeconde = cadence, auMoins = 15
    ) { dt ->
        rendu.entree.position = actions.lecteur.positionExacte() / 1_000.0
        rendu.entree.allure = platine.vitesse.coerceIn(-4f, 4f)
        cadence = rendu.images
        dessus = rendu.moteur?.dessus.orEmpty()
        sansImage = rendu.moteur?.sansImage == true
        prepare = (rendu.moteur?.attente ?: 0f) > 1.2f
        pas[0] = dt
        vue.requestRender()
        etat.enLecture || enMain || rendu.bouge
    }
    LifecycleStartEffect(vue) {
        vue.onResume()
        vue.requestRender()
        retours++
        onStopOrDispose { vue.onPause() }
    }

    val vinyle by remember { derivedStateOf { dessus.any { it.visuel.disque && it.opacite > 0.3f } } }
    PlatinePrete(platine, vinyle, piste?.uri, actions.lecteur, carte?.bpm ?: 0f)
    BoxWithConstraints(
        modifier.clipToBounds().testTag("visuels").scratch(platine) { taille ->
            dessus.lastOrNull { it.visuel.disque && it.opacite > 0.3f }
                ?.let { DessinsAuDessus.disqueDans(DessinsAuDessus.zoneDe(it, taille), it) }
        },
        contentAlignment = Alignment.Center
    ) {
        AndroidView({ vue }, Modifier.fillMaxSize())
        if (dessus.isNotEmpty()) {
            val dessins = remember { DessinsAuDessus(platine) }
            Canvas(Modifier.fillMaxSize()) {
                image.longValue
                for (d in dessus) dessins.run { dessiner(d, pochette?.image, pas[0]) }
            }
            for (d in dessus) if (d.visuel == Visuel.POCHETTE || d.visuel == Visuel.PAROLES) {
                val k = if (d.auFond) 1f else d.couche.agrandi
                val cote = minOf(maxWidth, maxHeight) * (k * 0.78f)
                val zone = Modifier
                    .offset(x = maxWidth * (d.couche.decalage * 0.5f))
                    .size(maxWidth * k, maxHeight * k)
                    .alpha(d.opacite)
                Box(zone, contentAlignment = Alignment.Center) {
                    // Le fond est toujours sombre ici, même avec un thème clair.
                    if (d.visuel == Visuel.PAROLES) MaterialTheme(
                        MaterialTheme.colorScheme.copy(
                            primary = Color(rendu.entree.couleurs[0] or 0xFF000000.toInt()),
                            onSurface = Color.White, onSurfaceVariant = Color.White.copy(alpha = 0.62f)
                        )
                    ) {
                        LignesDeParoles(
                            paroles, null, actions.lecteur::positionExacte, Modifier.fillMaxSize()
                        )
                    } else com.music36.app.ui.Pochette(
                        piste?.pochette,
                        Modifier.size(cote).graphicsLayer {
                            image.longValue
                            val e = 1f + 0.05f * d.instant.son.grave + 0.02f * d.instant.son.temps
                            scaleX = e
                            scaleY = e
                        },
                        coins = 10.dp
                    )
                }
            }
        }
        // La toute première fois, certaines puces mettent quelques secondes à construire le dessin.
        if (prepare && !sansImage) Text(
            "Préparation de l'animation…",
            style = MaterialTheme.typography.bodyMedium, color = Color.White.copy(alpha = 0.8f)
        )
        if (sansImage) Text(
            "Aucune image lisible.\n\nChoisissez un dossier : Animations, Diaporama, Images",
            style = MaterialTheme.typography.bodyMedium, textAlign = TextAlign.Center,
            color = Color.White.copy(alpha = 0.8f)
        )
    }
}

/**
 * [relever], toutes les trois secondes tant que l'application est visible.
 *
 * ⚠️ Application cachée, Compose retient les images mais pas `delay` : les relevés continueraient écran
 * éteint, pendant des heures de musique.
 */
@Composable
internal fun ReleveRegulier(relever: () -> Unit) {
    val cycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(cycle) {
        cycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            while (isActive) {
                relever()
                delay(3_000)
            }
        }
    }
}

internal fun montreDesImages(d: Demande): Boolean = when (d) {
    Demande.Automatique -> SCENES.any { s -> s.couches.any { it.visuel == Visuel.DIAPORAMA } }
    is Demande.Une -> d.visuel == Visuel.DIAPORAMA
    is Demande.UneScene -> d.scene.couches.any { it.visuel == Visuel.DIAPORAMA }
}
