package com.music36.app.ui.retro

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.LongState
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.media3.common.util.UnstableApi
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Fft
import com.music36.app.lecture.EcouteSon
import com.music36.app.lecture.EtatLecture
import com.music36.app.ui.LocalActions
import kotlin.math.PI
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt
import kotlinx.coroutines.delay

/** Où se tient la pochette quand elle accompagne une animation. */
internal enum class PlacePochette {
    /** Devant l'animation, au milieu. */
    CENTRE,
    /** Devant l'animation, en haut : le bas reste libre. */
    CIEL,
    /** Au-dessus de l'animation, qui garde le reste pour elle. */
    DESSUS,
    /** Elle fait partie du dessin. */
    INTEGREE
}

/**
 * Les animations du lecteur. Toucher l'écran passe de l'une à l'autre.
 *
 * ⚠️ Enregistrées par leur rang : toute nouvelle animation s'ajoute **à la fin**.
 */
enum class AnimationRetro(
    val libelle: String, val detail: String, internal val pochette: PlacePochette,
    /** Dessinée en volume par la carte graphique. */
    val relief: Boolean = false
) {
    SPECTRE("Spectre", "Une barre par bande, des graves aux aigus", PlacePochette.CIEL),
    HALO("Halo", "Le son rayonne autour de la pochette", PlacePochette.INTEGREE),
    ONDES("Ondes", "La vibration elle-même", PlacePochette.CIEL),
    VINYLE("Vinyle sans platine", "Le disque tourne, le bras avance", PlacePochette.INTEGREE),
    AIGUILLES("Aiguilles", "Deux cadrans : graves et aigus", PlacePochette.DESSUS),
    PLATEFORME("Plateforme", "Un coureur saute en mesure", PlacePochette.DESSUS),
    PAYSAGE("Paysage 3D", "Un relief né du son, qui vient vers vous", PlacePochette.CIEL, true),
    TUNNEL("Tunnel 3D", "On traverse la musique", PlacePochette.CENTRE, true),
    COURONNE("Couronne 3D", "Des vagues partent du centre", PlacePochette.CIEL, true),
    /** Celles de 36MusicPC : laquelle, c'est `EtatReglages.visuel` qui le dit. */
    VISUEL("Grandes animations", "Scènes, 3D, diaporama, époques et jeux", PlacePochette.INTEGREE, true);

    companion object {
        fun de(index: Int) = entries[Math.floorMod(index, entries.size)]
        fun disponibles(relief: Boolean) = if (relief) entries.toList() else entries.filter { !it.relief }
        /** Celles du dossier « Autour de la pochette ». Le vinyle est dans « Classiques », s'il y en a un. */
        fun petites(relief: Boolean) = disponibles(relief).filter { it != VISUEL && !(relief && it == VINYLE) }
    }
}

/** Ce que les animations lisent du son, mis à jour une fois par image et sans rien allouer. */
internal class MoteurAnimation {
    val onde = FloatArray(TAILLE)
    val barres = FloatArray(BARRES)
    val pics = FloatArray(BARRES)
    var grave = 0f
        private set
    var aigu = 0f
        private set
    /** Le disque de Vinyle : il tourne tant que la musique avance, ou sous la main. */
    val disque = DisqueVu()
    val angle: Float get() = disque.angle * 180f / PI.toFloat()
    var calme = true
        private set

    private val fft = Fft(TAILLE)
    private val chutes = FloatArray(BARRES)

    fun avancer(dt: Float, enLecture: Boolean, platine: com.music36.app.lecture.platine.Platine? = null) {
        val present = EcouteSon.fenetre(onde) && enLecture
        if (present) fft.calculer(onde)
        val f = EcouteSon.echantillonnage.toFloat()
        var plus = 0f
        for (b in 0 until BARRES) {
            val vise = if (!present) 0f else {
                val e = fft.energie(f, LIMITES[b], LIMITES[b + 1])
                // Les aigus portent moins d'énergie : on les remonte pour que l'œil les voie.
                val db = 10f * log10(e + 1e-9f) + b * 0.45f
                ((db + 52f) / 48f).coerceIn(0f, 1f)
            }
            barres[b] = glisser(barres[b], vise, dt)
            if (barres[b] >= pics[b]) {
                pics[b] = barres[b]
                chutes[b] = 0f
            } else {
                chutes[b] += dt * 1.6f
                pics[b] = maxOf(barres[b], pics[b] - chutes[b] * dt)
            }
            plus = maxOf(plus, pics[b])
        }
        grave = glisser(grave, if (present) aiguille(fft.energie(f, 20f, 250f)) else 0f, dt)
        aigu = glisser(aigu, if (present) aiguille(fft.energie(f, 2_000f, 12_000f) * 12f) else 0f, dt)
        disque.avancer(dt, enLecture, platine)
        calme = plus < 0.004f && grave < 0.004f && aigu < 0.004f
    }

    private fun aiguille(energie: Float) = ((20f * log10(sqrt(energie) + 1e-6f) + 40f) / 40f).coerceIn(0f, 1f)

    /** Monte vite, redescend en douceur, à la même allure quel que soit l'écran. */
    private fun glisser(ici: Float, vise: Float, dt: Float): Float =
        ici + (vise - ici) * (1f - exp(-dt * if (vise > ici) 38f else 9f))

    companion object {
        const val TAILLE = 2_048
        const val BARRES = 32
        private val LIMITES = FloatArray(BARRES + 1) { 45f * (15_000f / 45f).pow(it / BARRES.toFloat()) }
    }
}

/**
 * Une horloge d'images, à soixante par seconde au plus.
 *
 * ⚠️ Beaucoup de téléphones affichent 120 images par seconde : dessiner à cette allure doublerait la
 * consommation sans que l'œil gagne rien ici. Et quand rien ne bouge plus, elle s'arrête.
 *
 * [auMoins] : les images données d'office à chaque départ. Le fil d'OpenGL ne dit qu'il bouge qu'après avoir
 * vu la demande ; arrêtée avant, l'horloge laisserait l'ancienne image à l'écran.
 */
@Composable
internal fun horlogeDImages(
    vararg cles: Any?, imagesParSeconde: Int = 60, auMoins: Int = 1, avancer: (Float) -> Boolean
): LongState {
    // Deux millisecondes de marge : l'écran ne tombe jamais pile sur la cadence voulue.
    val ecart = 1_000_000_000L / imagesParSeconde - 2_600_000L
    val image = remember { mutableLongStateOf(0L) }
    LaunchedEffect(*cles, imagesParSeconde) {
        var avant = 0L
        var continuer = true
        var restent = auMoins
        // Sous cinquante images par seconde, on dort entre deux : attendre chaque battement de l'écran
        // réveillait le fil principal jusqu'à 120 fois par seconde pour rien.
        val sommeil = if (imagesParSeconde < 50) 1_000L / imagesParSeconde - 14L else 0L
        while (continuer) {
            if (sommeil > 0L && avant != 0L) delay(sommeil)
            withFrameNanos { t ->
                if (avant == 0L) avant = t - 16_000_000L
                if (t - avant >= ecart) {
                    continuer = avancer(((t - avant) / 1e9f).coerceAtMost(0.1f)) || --restent > 0
                    avant = t
                    image.longValue = t
                }
            }
        }
    }
    return image
}

/** L'économie d'énergie d'Android est allumée. */
@Composable
internal fun economieDEnergie(): Boolean {
    val contexte = LocalContext.current
    val energie = remember {
        contexte.getSystemService(android.content.Context.POWER_SERVICE) as android.os.PowerManager
    }
    var economie by remember { mutableStateOf(energie.isPowerSaveMode) }
    DisposableEffect(contexte) {
        val ecoute = object : android.content.BroadcastReceiver() {
            override fun onReceive(c: android.content.Context?, i: android.content.Intent?) {
                economie = energie.isPowerSaveMode
            }
        }
        androidx.core.content.ContextCompat.registerReceiver(
            contexte, ecoute,
            android.content.IntentFilter(android.os.PowerManager.ACTION_POWER_SAVE_MODE_CHANGED),
            androidx.core.content.ContextCompat.RECEIVER_NOT_EXPORTED
        )
        onDispose { contexte.unregisterReceiver(ecoute) }
    }
    return economie
}

/**
 * Demande un écran à soixante images par seconde tant qu'une animation est affichée.
 *
 * ⚠️ Sans cela un écran à 120 Hz se réveille deux fois pour chaque image dessinée : le processeur,
 * la composition et la dalle travaillent pour rien.
 */
@Composable
internal fun EcranASoixante() {
    val contexte = LocalContext.current
    DisposableEffect(contexte) {
        val fenetre = generateSequence(contexte) { (it as? android.content.ContextWrapper)?.baseContext }
            .filterIsInstance<android.app.Activity>().firstOrNull()?.window
        fun demander(images: Float) = fenetre?.run {
            attributes = attributes.apply { preferredRefreshRate = images }
        }
        demander(60f)
        onDispose { demander(0f) }
    }
}

/** Garde l'écran allumé tant que cet écran est affiché et que [actif] est vrai. */
@Composable
internal fun EcranAllume(actif: Boolean) {
    val vue = LocalView.current
    DisposableEffect(vue, actif) {
        val avant = vue.keepScreenOn
        if (actif) vue.keepScreenOn = true
        onDispose { vue.keepScreenOn = avant }
    }
}

/**
 * Une animation, seule ou avec la pochette, dans la place qu'on lui donne.
 *
 * ⚠️ L'écran s'éteint normalement : elle se regarde sur l'écran de lecture, où l'on reste des heures.
 */
@UnstableApi
@Composable
internal fun VueAnimation(
    genre: AnimationRetro, etat: EtatLecture, avecPochette: Boolean, fond: Color, modifier: Modifier,
    /** Ce téléphone n'arrive pas à dessiner le relief. */
    surReliefImpossible: () -> Unit
) {
    val actions = LocalActions.current
    val moteur = remember { MoteurAnimation() }
    val piste = etat.piste
    EcranASoixante()

    // Seule Plateforme a besoin de connaître le morceau d'avance.
    val carte by produceState<CarteMorceau?>(null, piste?.uri, genre) {
        value = null
        if (piste != null && genre == AnimationRetro.PLATEFORME) {
            value = actions.app.cartes.obtenir(piste)
        }
    }
    val platine = actions.app.platine
    val enMain by platine.enMain.collectAsState()
    val vinyle = genre == AnimationRetro.VINYLE
    PlatinePrete(platine, vinyle, piste?.uri, actions.lecteur, carte?.bpm ?: 0f)
    val relief = remember(genre.relief) { if (genre.relief) SceneAnimation() else null }
    val cadence = if (economieDEnergie()) 30 else 60
    val image = horlogeDImages(
        genre, etat.enLecture, enMain, piste?.uri, carte, imagesParSeconde = cadence
    ) { dt ->
        moteur.avancer(dt, etat.enLecture || enMain, platine)
        relief?.avancer(moteur, dt)
        etat.enLecture || enMain || !moteur.calme || moteur.disque.actif
    }

    val prise = if (vinyle) Modifier.scratch(platine) {
        PlaceDuDisque(Offset(it.width / 2f, it.height / 2f), minOf(it.width, it.height) * 0.47f)
    } else Modifier
    BoxWithConstraints(
        modifier.testTag("animation_${genre.name.lowercase()}").then(prise), contentAlignment = Alignment.Center
    ) {
        val largeur = maxWidth
        val hauteur = maxHeight
        val pochette: @Composable (androidx.compose.ui.unit.Dp, Modifier) -> Unit = { cote, place ->
            com.music36.app.ui.Pochette(
                piste?.pochette, place.size(cote).testTag("pochette_animee"), coins = 8.dp
            )
        }
        when (if (avecPochette) genre.pochette else PlacePochette.INTEGREE) {
            PlacePochette.DESSUS -> Column(
                Modifier.fillMaxSize(), horizontalAlignment = Alignment.CenterHorizontally
            ) {
                pochette(minOf(largeur, hauteur * 0.5f), Modifier)
                Dessin(genre, moteur, relief, image, etat, carte, avecPochette, fond,
                    Modifier.fillMaxWidth().weight(1f).padding(top = 8.dp), surReliefImpossible)
            }
            PlacePochette.INTEGREE -> Dessin(
                genre, moteur, relief, image, etat, carte, avecPochette, fond,
                Modifier.fillMaxSize(), surReliefImpossible
            )
            PlacePochette.CENTRE, PlacePochette.CIEL -> {
                Dessin(genre, moteur, relief, image, etat, carte, avecPochette, fond,
                    Modifier.fillMaxSize(), surReliefImpossible)
                val centre = genre.pochette == PlacePochette.CENTRE
                pochette(
                    minOf(maxWidth, maxHeight) * if (centre) 0.44f else 0.54f,
                    if (centre) Modifier else Modifier.align(Alignment.TopCenter).padding(top = 10.dp)
                )
            }
        }
    }
}

@UnstableApi
@Composable
private fun Dessin(
    genre: AnimationRetro, moteur: MoteurAnimation, relief: SceneAnimation?, image: LongState,
    etat: EtatLecture, carte: CarteMorceau?, avecPochette: Boolean, plan: Color, modifier: Modifier,
    surReliefImpossible: () -> Unit
) {
    val lecteur = LocalActions.current.lecteur
    val piste = etat.piste
    val vif = MaterialTheme.colorScheme.primary
    val second = MaterialTheme.colorScheme.tertiary
    val fond = MaterialTheme.colorScheme.surfaceContainerHighest
    val encre = MaterialTheme.colorScheme.onSurface

    if (relief != null) {
        VueReliefAnime(genre, relief, image, vif, second, plan, surReliefImpossible, modifier)
        return
    }
    BoxWithConstraints(modifier, contentAlignment = Alignment.Center) {
        val cote = minOf(maxWidth, maxHeight)
        when (genre) {
            AnimationRetro.SPECTRE -> Canvas(Modifier.fillMaxSize()) {
                image.longValue
                dessinerSpectre(moteur, vif, second)
            }

            AnimationRetro.HALO -> {
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    dessinerHalo(moteur, vif, second, plein = !avecPochette)
                }
                if (avecPochette) Box(
                    Modifier.size(cote * 0.46f).graphicsLayer {
                        image.longValue
                        val e = 1f + moteur.grave * 0.08f
                        scaleX = e
                        scaleY = e
                    }.clip(CircleShape)
                ) { com.music36.app.ui.Pochette(piste?.pochette, Modifier.fillMaxSize()) }
            }

            AnimationRetro.ONDES -> Canvas(Modifier.fillMaxSize()) {
                image.longValue
                // Sous la pochette quand elle est là, au milieu sinon.
                dessinerOndes(moteur, vif, second, fond, if (avecPochette) 0.79f else 0.5f)
            }

            AnimationRetro.VINYLE -> {
                val place = { t: Size -> PlaceDuDisque(Offset(t.width / 2f, t.height / 2f), minOf(t.width, t.height) * 0.47f) }
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    moteur.disque.run { salle(place(size), cadre = false) }
                }
                // Le décor ne lit pas l'horloge : dessiné une fois, il ne coûte plus rien.
                Canvas(Modifier.fillMaxSize().enTexture()) { dessinerDisque() }
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    dessinerRepere(moteur.angle, second)
                }
                val rond = Modifier.size(cote * 0.34f)
                    .graphicsLayer {
                        image.longValue
                        rotationZ = moteur.angle
                        compositingStrategy = CompositingStrategy.Offscreen
                    }
                    .clip(CircleShape)
                if (avecPochette) Box(rond) {
                    com.music36.app.ui.Pochette(piste?.pochette, Modifier.fillMaxSize())
                } else Canvas(rond) {
                    drawCircle(vif)
                    drawCircle(second, size.width * 0.36f, style = Stroke(size.width * 0.05f))
                    drawRect(encre.copy(alpha = 0.6f), Offset(size.width * 0.3f, size.height * 0.2f),
                        Size(size.width * 0.4f, size.height * 0.05f))
                }
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    val duree = etat.duree.coerceAtLeast(1)
                    dessinerBras((etat.position.toFloat() / duree).coerceIn(0f, 1f), encre)
                    moteur.disque.run { eclats(place(size), cadre = false) }
                }
            }

            AnimationRetro.AIGUILLES -> {
                Canvas(Modifier.fillMaxSize().enTexture()) {
                    cadrans { pied, zone -> dessinerCadran(pied, zone, second, encre, fond) }
                }
                Canvas(Modifier.fillMaxSize()) {
                    image.longValue
                    var graves = true
                    cadrans { pied, zone ->
                        dessinerAiguille(pied, zone, if (graves) moteur.grave else moteur.aigu, vif, encre)
                        graves = false
                    }
                }
            }

            AnimationRetro.PLATEFORME -> Canvas(Modifier.fillMaxSize().clipToBounds()) {
                image.longValue
                dessinerPlateforme(carte, lecteur.positionExacte(), moteur, vif, second, fond, encre)
            }

            else -> Unit
        }
    }
}

/** Les deux cadrans : côte à côte si la place est large, l'un sur l'autre sinon. */
private inline fun DrawScope.cadrans(dessiner: DrawScope.(Offset, Size) -> Unit) {
    if (size.width > size.height * 1.15f) {
        val zone = Size(size.width / 2f, size.height)
        dessiner(Offset(zone.width * 0.5f, zone.height * 0.86f), zone)
        dessiner(Offset(zone.width * 1.5f, zone.height * 0.86f), zone)
    } else {
        val zone = Size(size.width, size.height / 2f)
        dessiner(Offset(size.width / 2f, zone.height * 0.92f), zone)
        dessiner(Offset(size.width / 2f, zone.height * 1.92f), zone)
    }
}

private fun DrawScope.dessinerSpectre(m: MoteurAnimation, vif: Color, second: Color) {
    val pas = size.width / MoteurAnimation.BARRES
    val sol = size.height * 0.80f
    for (b in 0 until MoteurAnimation.BARRES) {
        val x = b * pas + pas * 0.14f
        val l = pas * 0.72f
        val h = m.barres[b] * sol * 0.92f
        val couleur = lerp(vif, second, m.barres[b])
        drawRect(couleur, Offset(x, sol - h), Size(l, h))
        // Le reflet, comme sur un meuble verni.
        drawRect(couleur.copy(alpha = 0.18f), Offset(x, sol + 4f), Size(l, h * 0.2f))
        drawRect(second, Offset(x, sol - m.pics[b] * sol * 0.92f - 5f), Size(l, 4f))
    }
}

private fun DrawScope.dessinerHalo(m: MoteurAnimation, vif: Color, second: Color, plein: Boolean) {
    val cote = minOf(size.width, size.height)
    val interieur = cote * 0.27f
    val n = MoteurAnimation.BARRES
    // Sans pochette, un astre bat à sa place.
    if (plein) {
        val r = cote * (0.17f + 0.07f * m.grave)
        drawCircle(vif.copy(alpha = 0.18f), r * 1.35f)
        drawCircle(lerp(vif, second, m.grave), r)
    }
    // Les deux moitiés se répondent : graves en bas, aigus en haut.
    for (i in 0 until n * 2) {
        val b = if (i < n) i else 2 * n - 1 - i
        val a = PI.toFloat() / 2f + (i + 0.5f) * PI.toFloat() / n
        val long = cote * 0.02f + m.barres[b] * cote * 0.2f
        val sens = Offset(cos(a), sin(a))
        drawLine(
            lerp(vif, second, m.barres[b]), center + sens * interieur,
            center + sens * (interieur + long), strokeWidth = cote * 0.016f, cap = StrokeCap.Round
        )
    }
}

/** Garde le dessin en texture : il n'est refait que s'il change, pas à chaque image. */
private fun Modifier.enTexture() =
    graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }

private const val POINTS_ONDE = 275
private val segments = FloatArray((POINTS_ONDE - 1) * 4)
private val pinceau = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
    strokeCap = android.graphics.Paint.Cap.ROUND
}

private fun DrawScope.dessinerOndes(
    m: MoteurAnimation, vif: Color, second: Color, fond: Color, hauteur: Float
) {
    val milieu = size.height * hauteur
    val ampleur = minOf(milieu, size.height - milieu)
    for (k in -1..1) {
        val y = milieu + k * ampleur / 2f
        drawLine(fond, Offset(0f, y), Offset(size.width, y), 1.5f)
    }
    // Calé sur un passage à zéro en montant : la courbe tient en place au lieu de trembler.
    var debut = 0
    while (debut < 900 && !(m.onde[debut] <= 0f && m.onde[debut + 1] > 0f)) debut++
    if (debut >= 900) debut = 0
    for (couche in 2 downTo 0) {
        // ⚠️ Des segments, pas un `Path` : un tracé qui change à chaque image est calculé par le
        // processeur, et cette seule animation occupait alors deux cœurs.
        var x0 = 0f
        var y0 = 0f
        var s = 0
        for (i in 0 until POINTS_ONDE) {
            val x = size.width * i / (POINTS_ONDE - 1)
            val y = milieu - (m.onde[debut + i * 4] * (1.25f - couche * 0.3f)).coerceIn(-1f, 1f) * ampleur
            if (i > 0) {
                segments[s++] = x0
                segments[s++] = y0
                segments[s++] = x
                segments[s++] = y
            }
            x0 = x
            y0 = y
        }
        // Opaque, mêlé au fond : là où deux segments se touchent, une transparence ferait des perles.
        pinceau.color = lerp(lerp(vif, second, couche / 2f), fond, couche * 0.35f).toArgb()
        pinceau.strokeWidth = 6f - couche * 1.5f
        drawContext.canvas.nativeCanvas.drawLines(segments, pinceau)
    }
}

private fun DrawScope.dessinerDisque() {
    val r = minOf(size.width, size.height) * 0.47f
    drawCircle(Color(0xFF111113), r)
    for (k in 0..13) {
        drawCircle(Color(0xFF26262A), r * (0.42f + k * 0.04f), style = Stroke(1.5f))
    }
    // Deux reflets fixes : c'est la lumière de la pièce, elle ne tourne pas avec le disque.
    for (a in listOf(-60f, 120f)) {
        drawArc(
            Color.White.copy(alpha = 0.07f), a, 28f, useCenter = true,
            topLeft = center - Offset(r, r), size = Size(r * 2, r * 2)
        )
    }
}

/** Un repère au bord, qui tourne avec le disque. */
private fun DrawScope.dessinerRepere(angle: Float, second: Color) {
    val r = minOf(size.width, size.height) * 0.47f
    val rad = angle * PI.toFloat() / 180f
    drawCircle(second, r * 0.018f, center + Offset(cos(rad), sin(rad)) * (r * 0.95f))
}

private fun DrawScope.dessinerBras(avancement: Float, encre: Color) {
    val r = minOf(size.width, size.height) * 0.47f
    drawCircle(Color(0xFF111113), r * 0.03f)
    val pivot = center + Offset(r * 0.95f, -r * 0.95f)
    // Du bord vers le centre, au fil du morceau.
    val rayon = r * (0.93f - 0.5f * avancement)
    val a = 0.35f + 0.25f * avancement
    val pointe = center + Offset(cos(a), sin(a)) * rayon
    drawLine(encre.copy(alpha = 0.85f), pivot, pointe, strokeWidth = r * 0.025f, cap = StrokeCap.Round)
    drawCircle(encre, r * 0.06f, pivot)
    drawCircle(encre, r * 0.03f, pointe)
}

private fun DrawScope.dessinerCadran(
    pied: Offset, zone: Size, second: Color, encre: Color, fond: Color
) {
    val r = rayonCadran(zone)
    fun point(part: Float, rayon: Float) = pied + versCadran(part) * rayon
    val coin = pied - Offset(r, r)
    drawArc(fond, -140f, 70f, false, coin, Size(r * 2, r * 2), style = Stroke(r * 0.05f))
    drawArc(second, -70f, 30f, false, coin, Size(r * 2, r * 2), style = Stroke(r * 0.05f))
    for (k in 0..10) {
        val c = if (k >= 7) second else encre.copy(alpha = 0.7f)
        drawLine(c, point(k / 10f, r * 0.94f), point(k / 10f, r * if (k % 5 == 0) 0.84f else 0.89f), 3f)
    }
}

private fun rayonCadran(zone: Size) = minOf(zone.height * 0.8f, zone.width * 0.46f)

private fun versCadran(part: Float): Offset {
    val a = (-140f + 100f * part) * PI.toFloat() / 180f
    return Offset(cos(a), sin(a))
}

private fun DrawScope.dessinerAiguille(
    pied: Offset, zone: Size, valeur: Float, vif: Color, encre: Color
) {
    val r = rayonCadran(zone)
    drawLine(vif, pied, pied + versCadran(valeur) * (r * 0.92f), strokeWidth = 7f, cap = StrokeCap.Round)
    drawCircle(encre, r * 0.05f, pied)
}

/** Ce que porte une case du parcours. */
private enum class CaseSol { PLAT, TROU, BLOC }

private fun caseDe(graine: Long, rang: Int): CaseSol {
    if (rang < 4) return CaseSol.PLAT
    var h = graine xor (rang * -0x61c8864680b583ebL)
    h = (h xor (h ushr 30)) * -0x40a7b892e31b1a47L
    return when (((h ushr 40) and 7).toInt()) {
        0, 1 -> CaseSol.TROU
        2, 3, 4 -> CaseSol.BLOC
        else -> CaseSol.PLAT
    }
}

/**
 * Un petit coureur traverse le morceau : une case par temps, et chaque saut retombe sur un temps.
 *
 * Le parcours vient de l'empreinte du son : le même morceau donne toujours le même.
 */
private fun DrawScope.dessinerPlateforme(
    carte: CarteMorceau?, position: Long, m: MoteurAnimation,
    vif: Color, second: Color, fond: Color, encre: Color
) {
    val ms = position.toInt()
    val rythme = carte?.takeIf { it.enRythme }
    val rang = rythme?.rangDuTemps(ms) ?: -1
    // Sans rythme sûr, il court à deux pas par seconde.
    val avance: Float = if (rythme == null || rang < 0 || rang + 1 >= rythme.temps.size) {
        ms / 500f
    } else {
        val a = rythme.temps[rang]
        rang + (ms - a) / (rythme.temps[rang + 1] - a).coerceAtLeast(1).toFloat()
    }
    val graine = carte?.graine ?: 36L
    val fort = (carte?.force(ms) ?: 0f) > 0.86f
    // Peu de hauteur, sous la pochette : des cases plus petites, que le saut reste dans l'image.
    val case = minOf(size.width / 7f, size.height / 3.4f)
    val sol = size.height * 0.74f
    val heros = size.width * 0.28f

    // Collines lointaines, au pas des graves.
    for (k in -1..5) {
        val x = k * size.width / 4f - (avance * case * 0.25f) % (size.width / 4f)
        drawCircle(fond.copy(alpha = 0.6f), size.width * (0.2f + 0.02f * m.grave), Offset(x, sol + size.width * 0.06f))
    }
    val premier = floor(avance - heros / case - 0.5f).toInt()
    for (i in premier..premier + ceil(size.width / case).toInt() + 3) {
        val x = heros + (i - avance) * case - case / 2f
        val genre = caseDe(graine, i)
        if (genre != CaseSol.TROU) {
            drawRect(fond, Offset(x, sol), Size(case + 1f, size.height - sol))
            drawRect(vif.copy(alpha = 0.8f), Offset(x, sol), Size(case + 1f, case * 0.1f))
        }
        if (genre == CaseSol.BLOC) {
            val c = case * 0.5f
            drawRect(second, Offset(x + case / 2 - c / 2, sol - c), Size(c, c))
            drawRect(encre.copy(alpha = 0.25f), Offset(x + case / 2 - c / 2, sol - c), Size(c, c * 0.18f))
        }
    }
    // Le saut couvre un obstacle, d'un temps au suivant : il part et retombe pile dessus.
    val prochain = floor(avance + 0.5f).toInt()
    val dans = avance - (prochain - 0.5f)
    val saut = if (caseDe(graine, prochain) != CaseSol.PLAT) sin(dans * PI.toFloat()) * case * 1.15f
    else sin(dans * PI.toFloat()) * case * 0.12f
    val pied = sol - saut
    if (fort) for (k in 1..6) {
        drawRect(
            Color.hsv((avance * 60f + k * 40f) % 360f, 0.7f, 1f, alpha = 0.6f - k * 0.08f),
            Offset(heros - k * case * 0.16f, pied - case * 0.55f), Size(case * 0.16f, case * 0.4f)
        )
    }
    val corps = if (fort) Color.hsv((avance * 90f) % 360f, 0.6f, 1f) else vif
    val p = case / 8f
    fun pixel(x: Float, y: Float, l: Float, h: Float, c: Color) =
        drawRect(c, Offset(heros + (x - 3f) * p, pied - y * p), Size(l * p, h * p))
    pixel(1f, 8f, 4f, 3f, encre)
    pixel(3.6f, 7.2f, 0.9f, 0.9f, Color(0xFF111113))
    pixel(0.4f, 8.4f, 5.2f, 1f, corps)
    pixel(0.8f, 5f, 4.4f, 3f, corps)
    val pas = if (saut > case * 0.3f) 1f else if ((avance * 4).toInt() % 2 == 0) 0.6f else 0f
    pixel(1f - pas, 2f, 1.5f, 2f, encre)
    pixel(3.4f + pas, 2f, 1.5f, 2f, encre)
}
