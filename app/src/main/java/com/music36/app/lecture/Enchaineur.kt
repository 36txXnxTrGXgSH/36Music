package com.music36.app.lecture

import android.os.Handler
import android.os.SystemClock
import android.util.Log
import androidx.media3.common.C
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.source.MediaSource
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/**
 * Le second lecteur du fondu enchaîné.
 *
 * Quelques secondes avant la fin d'un titre, il reçoit la même file, déjà posée sur le titre suivant.
 * Au moment du relais, **c'est lui qui devient le lecteur** : l'ancien n'a plus qu'à s'éteindre.
 *
 * ⚠️ Pourquoi pas un simple renfort, qui jouerait la fin de l'un ou le début de l'autre ? Parce qu'il
 * faudrait alors reprendre le même titre d'un lecteur à l'autre en pleine musique, à l'échantillon
 * près : cela s'entend toujours. Ici, chaque titre reste du début à la fin dans le même lecteur.
 *
 * Tout se passe sur le fil principal.
 */
@UnstableApi
class Enchaineur(
    private val portee: CoroutineScope,
    private val poignee: Handler,
    private val fabrique: MediaSource.Factory,
    private val construire: () -> ExoPlayer
) {
    /** Celui qui s'éteint, pendant un recouvrement. */
    var sortant: ExoPlayer? = null
        private set

    /** Celui qui attend son tour. */
    var reserve: ExoPlayer? = null
        private set

    /** La file que porte la réserve : si celle du lecteur a changé depuis, elle ne vaut plus rien. */
    private var revisionPrete: Int? = null
    private var indexPret = C.INDEX_UNSET
    private var preparation: Job? = null
    private var tour: Runnable? = null

    /**
     * Copie la file de [lecteur] dans la réserve et charge le titre suivant.
     *
     * ⚠️ Par petits paquets : créer d'un trait les sources de quatre mille titres figerait
     * l'animation à l'écran un instant avant chaque enchaînement.
     */
    fun preparer(lecteur: ExoPlayer, revision: Int) {
        val suivant = lecteur.nextMediaItemIndex
        if (revisionPrete == revision && indexPret == suivant) return
        oublier()
        revisionPrete = revision
        indexPret = suivant
        preparation = portee.launch {
            val debut = SystemClock.elapsedRealtime()
            val total = lecteur.mediaItemCount
            val sources = ArrayList<MediaSource>(total)
            while (sources.size < total) {
                // Vidée ou remplacée pendant la copie : la suite n'existe plus. Le battement recommencera.
                if (lecteur.mediaItemCount != total) return@launch
                repeat(minOf(PAQUET, total - sources.size)) {
                    sources.add(fabrique.createMediaSource(lecteur.getMediaItemAt(sources.size)))
                }
                delay(PAUSE_ENTRE_PAQUETS)
            }
            val neuf = reserve ?: construire().also { reserve = it }
            val pose = SystemClock.elapsedRealtime()
            neuf.playWhenReady = false
            neuf.volume = 0f
            neuf.setMediaSources(sources, suivant, C.TIME_UNSET)
            neuf.prepare()
            val fin = SystemClock.elapsedRealtime()
            Log.i(TAG, "Suivant préparé : $total titres en ${fin - debut} ms, dont ${fin - pose} d'un trait")
        }
    }

    /** La réserve, si elle est prête à prendre le relais de [lecteur] tout de suite. */
    fun prete(lecteur: ExoPlayer, revision: Int): ExoPlayer? = reserve?.takeIf {
        revisionPrete == revision && preparation?.isCompleted == true &&
            it.playbackState == Player.STATE_READY &&
            it.mediaItemCount == lecteur.mediaItemCount &&
            it.currentMediaItemIndex == lecteur.nextMediaItemIndex
    }

    /**
     * La réserve a pris la main : [ancien] s'éteint en [duree] millisecondes.
     *
     * [surAvancement] règle celui qui entre, [auMilieu] passe quand il devient le plus fort.
     */
    fun croiser(
        ancien: ExoPlayer, duree: Long,
        surAvancement: (Float) -> Unit, auMilieu: () -> Unit, aLaFin: () -> Unit
    ) {
        sortant = ancien
        reserve = null
        revisionPrete = null
        val volume = ancien.volume
        val debut = SystemClock.elapsedRealtime()
        var milieuPasse = false
        tour = object : Runnable {
            override fun run() {
                val avancement = ((SystemClock.elapsedRealtime() - debut) / duree.toFloat()).coerceIn(0f, 1f)
                ancien.volume = volume * niveauSortant(avancement)
                surAvancement(avancement)
                if (!milieuPasse && avancement >= 0.5f) {
                    milieuPasse = true
                    auMilieu()
                }
                if (avancement < 1f) {
                    poignee.postDelayed(this, PAS)
                } else {
                    lacher()
                    aLaFin()
                }
            }
        }.also { it.run() }
    }

    /** Fait taire l'ancien lecteur sur-le-champ. Rend vrai s'il y en avait un. */
    fun lacher(): Boolean {
        tour?.let { poignee.removeCallbacks(it) }
        tour = null
        val ancien = sortant ?: return false
        sortant = null
        vider(ancien)
        ancien.pauseAtEndOfMediaItems = false
        // Il resservira pour l'enchaînement d'après : en reconstruire un à chaque titre serait du gâchis.
        if (reserve == null) reserve = ancien else ancien.release()
        return true
    }

    /** Ce qui était préparé ne servira pas. */
    fun oublier() {
        preparation?.cancel()
        preparation = null
        if (revisionPrete == null) return
        revisionPrete = null
        reserve?.let(::vider)
    }

    /** Le réglage est éteint : plus de second lecteur du tout. */
    fun congedier() {
        oublier()
        if (sortant == null) {
            reserve?.release()
            reserve = null
        }
    }

    fun liberer() {
        lacher()
        congedier()
    }

    private fun vider(lecteur: ExoPlayer) {
        lecteur.playWhenReady = false
        lecteur.stop()
        lecteur.clearMediaItems()
    }

    private companion object {
        const val TAG = "36Music/Enchaineur"
        const val PAQUET = 100
        const val PAUSE_ENTRE_PAQUETS = 12L

        /** Le mélangeur d'Android lisse d'un volume à l'autre : trente millisecondes suffisent. */
        const val PAS = 30L
    }
}
