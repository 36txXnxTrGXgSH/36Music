package com.music36.app.ui.retro

import android.view.HapticFeedbackConstants
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import com.music36.app.lecture.Lecteur
import com.music36.app.lecture.platine.CoupeScratch
import com.music36.app.lecture.platine.Platine
import com.music36.app.ui.LocalReglages
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sign
import kotlin.math.sin
import kotlinx.coroutines.delay

/** Où est le disque à l'écran, et de quelle taille. */
internal class PlaceDuDisque(val centre: Offset, val rayon: Float)

/** Un disque est affiché : la platine se tient prête tant qu'il l'est. */
@Composable
internal fun PlatinePrete(platine: Platine, visible: Boolean, uri: String?, lecteur: Lecteur, bpm: Float = 0f) {
    if (!visible || uri == null) return
    val coupe = LocalReglages.current.coupeScratch
    SideEffect { platine.regler(CoupeScratch.de(coupe), bpm) }
    // ⚠️ Lié à l'écran, pas à la vue : écran éteint, la musique continue mais personne ne scratche, et
    // décoder le titre une seconde fois viderait la batterie pour rien.
    val vie = LocalLifecycleOwner.current
    LaunchedEffect(uri, vie) {
        vie.lifecycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            platine.approcher(uri, lecteur.positionExacte())
            try {
                while (true) {
                    platine.suivre(lecteur.positionExacte())
                    delay(100)
                }
            } finally {
                platine.eloigner()
            }
        }
    }
}

/**
 * Prendre le disque du doigt.
 *
 * Un simple toucher reste un toucher : la vue suivante. La main ne se pose vraiment que si le doigt
 * bouge ou s'attarde. Un second doigt, n'importe où sur la vue, ferme alors le curseur de la table de mixage ;
 * posé avant, c'est un toucher à plusieurs doigts, et le disque ne se laisse pas prendre.
 */
internal fun Modifier.scratch(platine: Platine, place: (Size) -> PlaceDuDisque?): Modifier = composed {
    val ou by rememberUpdatedState(place)
    val vue = LocalView.current
    pointerInput(platine) {
        awaitEachGesture {
            val pose = awaitFirstDown(requireUnconsumed = false)
            val disque = ou(Size(size.width.toFloat(), size.height.toFloat())) ?: return@awaitEachGesture
            if ((pose.position - disque.centre).getDistance() > disque.rayon * 1.05f) return@awaitEachGesture
            fun angle(p: Offset) = atan2(p.y - disque.centre.y, p.x - disque.centre.x)
            var avant = angle(pose.position)
            var tenu = false
            var sens = 0
            try {
                while (true) {
                    val evenement = if (tenu) awaitPointerEvent()
                    else withTimeoutOrNull(ATTENTE_DE_LA_MAIN) { awaitPointerEvent() }
                    val doigt = evenement?.changes?.firstOrNull { it.id == pose.id }
                    if (evenement != null && doigt == null) break
                    if (doigt != null && !doigt.pressed) {
                        if (tenu) doigt.consume()
                        break
                    }
                    if (!tenu) {
                        if (evenement != null && evenement.changes.count { it.pressed } > 1) return@awaitEachGesture
                        // Deux doigts ne se posent jamais tout à fait ensemble : le premier a droit à un
                        // petit tremblement en attendant l'autre.
                        val marge = if (doigt != null && doigt.uptimeMillis - pose.uptimeMillis < 60L)
                            viewConfiguration.touchSlop else viewConfiguration.touchSlop / 3f
                        val bouge = doigt != null && (doigt.position - pose.position).getDistance() > marge
                        if (evenement != null && !bouge) continue
                        if (!platine.saisir()) return@awaitEachGesture
                        tenu = true
                        vue.performHapticFeedback(HapticFeedbackConstants.VIRTUAL_KEY)
                    }
                    if (doigt == null || evenement == null) continue
                    platine.couper(evenement.changes.count { it.pressed } > 1)
                    evenement.changes.forEach { it.consume() }
                    val ici = angle(doigt.position)
                    val loin = hypot(doigt.position.x - disque.centre.x, doigt.position.y - disque.centre.y)
                    // Sur l'axe, le moindre tremblement ferait un demi-tour.
                    if (loin > disque.rayon * 0.12f) {
                        val ecart = versPi(ici - avant)
                        platine.tourner((ecart / TOUR_EN_RADIANS).toDouble(), doigt.uptimeMillis)
                        if (abs(ecart) > 0.01f && sign(ecart).toInt() != sens) {
                            if (sens != 0) vue.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                            sens = sign(ecart).toInt()
                        }
                    }
                    avant = ici
                }
            } finally {
                if (tenu) {
                    platine.couper(false)
                    platine.lacher()
                }
            }
        }
    }
}

private const val ATTENTE_DE_LA_MAIN = 130L
private const val TOUR_EN_RADIANS = 2f * PI.toFloat()

private fun versPi(a: Float): Float {
    var r = a
    while (r > PI) r -= TOUR_EN_RADIANS
    while (r < -PI) r += TOUR_EN_RADIANS
    return r
}

/**
 * Le disque tel qu'il se voit, et ce que le scratch change autour de lui : la salle s'assombrit, des
 * faisceaux partent du disque et tournent avec la main — chauds en avant, froids en arrière —, les sillons
 * s'allument, et chaque changement de sens jette un éclat.
 */
internal class DisqueVu {
    /** En radians. */
    var angle = 0f
        private set
    private var elan = 0f
    private var tours = 0.0
    private var enMain = false

    /** De 0, la salle éclairée, à 1, le scratch. */
    var force = 0f
        private set
    private var allure = 0f
    private var chaleur = 1f
    private var eclat = 0f
    private var sens = 0
    private var coupe = 0f

    private val x = FloatArray(GRAINS)
    private val y = FloatArray(GRAINS)
    private val vx = FloatArray(GRAINS)
    private val vy = FloatArray(GRAINS)
    private val vie = FloatArray(GRAINS)
    private var suivant = 0
    private val faisceau = Path()

    val actif: Boolean get() = force > 0.004f

    fun avancer(dt: Float, enLecture: Boolean, platine: Platine?) {
        val pris = platine?.enMain?.value == true
        if (pris) {
            val ici = platine!!.tours
            if (enMain) angle += ((ici - tours) * TOUR_EN_RADIANS).toFloat()
            tours = ici
            allure = platine.vitesse
            elan = 1f
        } else {
            // Inertie du plateau : il démarre et s'arrête en douceur.
            if (enMain) elan = if (enLecture) 1f else 0f
            elan += ((if (enLecture) 1f else 0f) - elan) * (dt * 2.2f).coerceAtMost(1f)
            angle += elan * dt * TOUR_EN_RADIANS * 33.333f / 60f
            allure = elan
        }
        enMain = pris
        angle %= TOUR_EN_RADIANS

        val vise = if (platine?.tenu == true) 1f else 0f
        force += (vise - force) * (dt * if (vise > force) 9f else 2.6f).coerceAtMost(1f)
        coupe += ((if (platine?.coupee == true) 1f else 0f) - coupe) * (dt * 30f).coerceAtMost(1f)
        val ici = if (abs(allure) < 0.15f) sens else sign(allure).toInt()
        if (pris && ici != sens && sens != 0) {
            eclat = 1f
            jaillir()
        }
        sens = ici
        chaleur += ((if (sens < 0) 0f else 1f) - chaleur) * (dt * 14f).coerceAtMost(1f)
        eclat = (eclat - dt * 2.8f).coerceAtLeast(0f)
        for (i in 0 until GRAINS) if (vie[i] > 0f) {
            vie[i] -= dt * 1.7f
            x[i] += vx[i] * dt
            y[i] += vy[i] * dt
            vy[i] += dt * 0.9f
        }
    }

    /** Des étincelles à la pointe, là où elle change de sens. */
    private fun jaillir() {
        repeat(9) { k ->
            val i = suivant
            suivant = (suivant + 1) % GRAINS
            x[i] = cos(POINTE) * 0.72f
            y[i] = sin(POINTE) * 0.72f
            val a = POINTE + (k - 4) * 0.33f
            val v = 0.5f + 0.13f * ((k * 7) % 5)
            vx[i] = cos(a) * v
            vy[i] = sin(a) * v - 0.3f
            vie[i] = 1f
        }
    }

    private fun teinte() = lerp(FROID, CHAUD, chaleur)

    /**
     * Sous le disque : la salle et ses faisceaux. Sans [cadre], la vue n'a pas de fond à elle : la pénombre
     * se fond alors dans celui de l'écran, sinon un rectangle noir s'y découperait.
     */
    fun DrawScope.salle(ou: PlaceDuDisque, cadre: Boolean = true) {
        if (!actif) return
        val vif = (abs(allure) / 2.5f).coerceAtMost(1f) * (1f - coupe)
        val c = teinte()
        val loin = if (cadre) maxOf(size.width, size.height) else ou.rayon * 1.75f
        if (cadre) drawRect(Color.Black.copy(alpha = 0.62f * force))
        else drawCircle(
            Brush.radialGradient(
                0.55f to Color.Black.copy(alpha = 0.7f * force), 1f to Color.Transparent,
                center = ou.centre, radius = loin
            ), loin, ou.centre
        )
        val halo = ou.rayon * (if (cadre) 1.7f + 0.5f * vif else 1.25f + 0.2f * vif)
        drawCircle(
            Brush.radialGradient(
                0f to c.copy(alpha = (0.30f + 0.35f * vif) * force), 1f to Color.Transparent,
                center = ou.centre, radius = halo
            ), halo, ou.centre
        )
        faisceau.rewind()
        faisceau.moveTo(ou.centre.x, ou.centre.y)
        faisceau.lineTo(ou.centre.x + loin, ou.centre.y - loin * 0.10f)
        faisceau.lineTo(ou.centre.x + loin, ou.centre.y + loin * 0.10f)
        faisceau.close()
        val lumiere = Brush.radialGradient(
            0f to c.copy(alpha = (0.16f + 0.44f * vif) * force * (1f - coupe)),
            0.95f to Color.Transparent, center = ou.centre, radius = loin
        )
        for (k in 0 until 7) {
            rotate(angle * 180f / PI.toFloat() + k * 360f / 7f, ou.centre) { drawPath(faisceau, lumiere) }
        }
    }

    /** Sur le disque : les sillons allumés, l'éclat et les étincelles. */
    fun DrawScope.eclats(ou: PlaceDuDisque, cadre: Boolean = true) {
        if (!actif) return
        val vif = (abs(allure) / 2f).coerceAtMost(1f) * (1f - coupe)
        val c = teinte()
        val r = ou.rayon
        for (k in 0 until 5) {
            val rr = r * (0.48f + 0.115f * k)
            val depart = angle * 180f / PI.toFloat() + k * 77f
            // La traînée s'allonge avec la vitesse, derrière le mouvement.
            val long = (24f + 150f * vif) * if (allure < 0) 1f else -1f
            drawArc(
                c.copy(alpha = (0.18f + 0.62f * vif) * force), depart, long, false,
                ou.centre - Offset(rr, rr), Size(rr * 2, rr * 2), style = Stroke(r * 0.014f)
            )
        }
        drawCircle(c.copy(alpha = (0.35f + 0.5f * vif) * force), r * 1.015f, ou.centre, style = Stroke(r * 0.018f))
        if (eclat > 0f) {
            drawCircle(
                Color.White.copy(alpha = 0.75f * eclat * eclat * force), r * (1f + (if (cadre) 0.45f else 0.18f) * (1f - eclat)), ou.centre,
                style = Stroke(r * 0.05f * eclat)
            )
        }
        for (i in 0 until GRAINS) if (vie[i] > 0f) {
            drawCircle(
                lerp(c, Color.White, 0.5f).copy(alpha = vie[i].coerceIn(0f, 1f)), r * 0.016f * (0.4f + vie[i]),
                ou.centre + Offset(x[i], y[i]) * r
            )
        }
    }

    private companion object {
        const val GRAINS = 48
        const val POINTE = 0.30f
        val CHAUD = Color(0xFFFF7A2E)
        val FROID = Color(0xFF2EC8FF)
    }
}
