package com.music36.app.ui.retro

import android.os.SystemClock
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.PointerId
import androidx.compose.ui.input.pointer.pointerInput
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import androidx.media3.common.util.UnstableApi
import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Fft
import com.music36.app.data.Piste
import com.music36.app.lecture.EcouteSon
import com.music36.app.ui.LocalActions
import com.music36.app.visuels.Defile
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive

/**
 * Deux ou trois doigts posés sans glisser. Un doigt seul passe son chemin : c'est un toucher ordinaire, que
 * reçoit ce qui se trouve dessous.
 *
 * ⚠️ Posé **avant** les autres gestes, et il regarde le premier (`Initial`) : dès le deuxième doigt il garde
 * tout pour lui, sinon le même geste compterait aussi comme un toucher simple. [occupe] : la main tient le
 * disque, où un second doigt a déjà un rôle.
 *
 * ⚠️ Trois doigts agissent en se posant, sans attendre qu'ils se lèvent : certains téléphones prennent alors
 * la main pour une capture d'écran, et le geste n'arriverait jamais au bout.
 */
internal fun Modifier.plusieursDoigts(occupe: () -> Boolean, agir: (Toucher) -> Unit): Modifier = composed {
    val tenu by rememberUpdatedState(occupe)
    val suite by rememberUpdatedState(agir)
    pointerInput(Unit) {
        awaitEachGesture {
            val poses = HashMap<PointerId, Offset>()
            awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                .let { poses[it.id] = it.position }
            var plus = 1
            var glisse = false
            var fait = false
            while (true) {
                val evenement = awaitPointerEvent(PointerEventPass.Initial)
                if (tenu()) return@awaitEachGesture
                val doigts = evenement.changes.filter { it.pressed }
                for (d in evenement.changes) {
                    val depart = poses.getOrPut(d.id) { d.position }
                    if ((d.position - depart).getDistance() > viewConfiguration.touchSlop * 2f) glisse = true
                }
                plus = maxOf(plus, doigts.size)
                if (plus > 1) evenement.changes.forEach { it.consume() }
                if (plus == 3 && !glisse && !fait) {
                    fait = true
                    suite(Toucher.HASARD)
                }
                if (doigts.isEmpty()) break
            }
            if (plus == 2 && !glisse) suite(Toucher.DOSSIER)
        }
    }
}

/**
 * Le mode aléatoire : appelle [changer] quand le morceau s'y prête. [vue] : ce qui est à l'écran ; un
 * changement demandé du doigt compte aussi, et laisse à la nouvelle animation le temps d'être vue.
 */
@UnstableApi
@Composable
internal fun DefilementAuHasard(piste: Piste, enLecture: Boolean, vue: String, changer: () -> Unit) {
    val actions = LocalActions.current
    val carte by produceState<CarteMorceau?>(null, piste.uri) {
        value = null
        value = actions.app.cartes.obtenir(piste)
    }
    val defile = remember { Defile() }
    val joue by rememberUpdatedState(enLecture)
    val suite by rememberUpdatedState(changer)
    LaunchedEffect(vue) { defile.repartir() }
    val cycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(cycle) {
        val onde = FloatArray(MoteurAnimation.TAILLE)
        val fft = Fft(MoteurAnimation.TAILLE)
        // ⚠️ Application cachée, `delay` continuerait pendant des heures de musique.
        cycle.repeatOnLifecycle(Lifecycle.State.STARTED) {
            var avant = SystemClock.elapsedRealtime()
            while (isActive) {
                delay(50)
                val t = SystemClock.elapsedRealtime()
                val dt = ((t - avant) / 1_000f).coerceAtMost(0.5f)
                avant = t
                if (!joue) continue
                // La carte du morceau connaît ses temps forts ; sans elle, on écoute les basses.
                val graves = if (carte?.auto?.isNotEmpty() == true || !EcouteSon.fenetre(onde)) 0f else {
                    fft.calculer(onde)
                    fft.energie(EcouteSon.echantillonnage.toFloat(), 20f, 150f)
                }
                if (defile.avancer(dt, carte, actions.lecteur.positionExacte() / 1_000.0, graves)) suite()
            }
        }
    }
}
