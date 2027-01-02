package com.music36.app.lecture.platine

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioDeviceInfo
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTimestamp
import android.media.AudioTrack
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.os.Process
import android.os.SystemClock
import android.util.Log
import com.music36.app.lecture.EcouteSon
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow

/** Ce que le service prête à la platine. Tout se passe sur le fil principal. */
interface PontLecteur {
    /** Ce qui jouait au moment où la main s'est posée. */
    class Prise(
        val uri: String, val position: Long, val duree: Long, val jouait: Boolean, val vitesse: Float,
        val hauteur: Float, val volume: Float, /** 0 : aucun effet à partager. */ val sessionAudio: Int, val sortie: AudioDeviceInfo?
    )

    /** Fait taire le lecteur, net, et dit où il en était. `null` s'il n'y a rien à prendre. */
    fun prendre(): Prise?
    /** Reprend le titre à [position] : en marche mais **muet**, le temps de se caler, ou à l'arrêt. */
    fun reprendre(position: Long, jouer: Boolean)
    /** C'est à lui de se faire entendre. */
    fun monter()
    /** Remet en marche et se fait entendre, sans se déplacer : la main a lâché parce que le titre a changé. */
    fun relancer()
    /** Où en est le lecteur, si l'on entend vraiment quelque chose. */
    fun entendu(): Long?
}

/**
 * Le disque du lecteur, que l'on prend à la main.
 *
 * Tant que personne n'y touche, rien ne change : la musique sort du lecteur, sans un échantillon de
 * différence. Quand la main se pose, le lecteur se tait et la platine rend elle-même le son, à l'allure du
 * geste. Au lâcher, la feutrine ramène le disque à la vitesse normale. Le lecteur repart alors sans bruit,
 * les deux se calent, et la platine s'efface sous lui.
 */
class Platine(private val contexte: Context) {
    @Volatile var pont: PontLecteur? = null

    private val _enMain = MutableStateFlow(false)
    /** La platine a la musique : de la main posée jusqu'au retour du lecteur. */
    val enMain: StateFlow<Boolean> = _enMain
    /** Elle l'a, et la musique reprendra : l'écran ne doit pas montrer une pause. */
    val coupee: Boolean get() = enMain.value && (disque.coupe || disque.ferme)
    private val _affiche = MutableStateFlow(false)
    /** Un disque est à l'écran, prêt à être pris. */
    val affiche: StateFlow<Boolean> = _affiche
    val enMarche: Boolean get() = enMain.value && moteur != 0f

    private val poignee = Handler(Looper.getMainLooper())
    private val frequence = AudioTrack.getNativeOutputSampleRate(AudioManager.STREAM_MUSIC)
        .takeIf { it in 8_000..192_000 } ?: 48_000
    private val disque = Disque(frequence)
    private var rouleau: Rouleau? = null
    private var uri: String? = null
    private var fil: Rendu? = null
    private var allureNormale = 1f
    @Volatile private var moteur = 1f
    /** Change à chaque prise : un retour préparé pour la précédente ne vaut plus rien. */
    @Volatile private var prise = 0
    /** Ce que met le lecteur à se faire entendre après un déplacement ; il s'apprend. */
    private var retard = 150.0
    private var viePrevue: Runnable? = null

    val position: Long get() = (disque.vue * 1_000).toLong()
    val vitesse: Float get() = if (enMain.value) disque.vitesse else 1f
    val tenu: Boolean get() = enMain.value && disque.tenu
    /** Où en est le disque, en tours. */
    val tours: Double get() = disque.vue / SECONDES_PAR_TOUR

    // --------------------------------------------------------------------- le disque est à l'écran

    /** Un disque est affiché : on garde un peu de son sous la main. */
    fun approcher(uri: String, position: Long) {
        viePrevue?.let(poignee::removeCallbacks)
        _affiche.value = true
        if (this.uri == uri && rouleau != null) return
        rouleau?.fermer()
        this.uri = uri
        rouleau = Rouleau(contexte, Uri.parse(uri)).also { it.demarrer(position / 1_000.0) }
    }

    /** Plus de disque à l'écran. Si la main le tenait, il est lâché, et l'on range après. */
    fun eloigner() {
        if (tenu) lacher()
        _affiche.value = false
        val ranger = object : Runnable {
            override fun run() {
                if (enMain.value) poignee.postDelayed(this, 300) else ranger()
            }
        }
        viePrevue?.let(poignee::removeCallbacks)
        viePrevue = ranger
        // Tourner l'écran l'enlève et le remet : inutile de tout rouvrir.
        poignee.postDelayed(ranger, 600)
    }

    private fun ranger() {
        rouleau?.fermer()
        rouleau = null
        uri = null
        fil?.fermer()
        fil = null
    }

    /** La musique avance sans nous : la bande suit. */
    fun suivre(position: Long) {
        if (!enMain.value) rouleau?.aiguille = position / 1_000.0
    }

    // ----------------------------------------------------------------------------------- la main

    /** La main se pose. Rend faux s'il n'y a rien à saisir. */
    fun saisir(): Boolean {
        val p = pont ?: return false
        if (rouleau?.illisible == true) return false
        val deja = enMain.value
        if (!deja || revient) {
            val pris = p.prendre() ?: return false
            if (!deja) {
                if (pris.uri != uri || rouleau == null) approcher(pris.uri, pris.position)
                allureNormale = pris.vitesse
                moteur = if (pris.jouait) pris.vitesse else 0f
                disque.duree = if (pris.duree > 0) pris.duree / 1_000.0 else Double.MAX_VALUE
                disque.moteur = moteur
                disque.hauteur = pris.hauteur
                disque.poser(pris.position / 1_000.0, if (pris.jouait) pris.hauteur else 0f)
                volume = pris.volume
                val rendu = fil?.takeIf { it.vivant } ?: Rendu().also { fil = it; it.start() }
                rendu.brancher(pris)
            }
        }
        revient = false
        prise++
        disque.saisir(System.nanoTime())
        _enMain.value = true
        fil?.reveiller()
        return true
    }

    /** La main tourne le disque de [tours], à l'heure [instantMs] de l'horloge du système. */
    fun tourner(tours: Double, instantMs: Long = SystemClock.uptimeMillis()) =
        disque.tourner(tours * SECONDES_PAR_TOUR, instantMs * 1_000_000)

    fun lacher() = disque.lacher()

    /** Ferme ou rouvre le curseur de la table de mixage. */
    fun couper(oui: Boolean) { disque.coupe = oui }

    /** La coupe que fait la platine d'elle-même, et le tempo du morceau, qu'elle suit. */
    fun regler(coupe: CoupeScratch, bpm: Float) {
        disque.coupeAuto = coupe
        disque.pulsation = if (bpm > 40f) bpm / 60f * 4f else 8f
    }

    /** Lecture ou pause pendant que la platine a la musique : c'est le moteur qu'on arrête. */
    fun basculerMoteur(marche: Boolean = moteur == 0f) {
        moteur = if (marche) allureNormale else 0f
        disque.moteur = moteur
        if (revient) saisir().also { lacher() }
    }

    /** Un cran de souris ou de bouton rotatif : un petit coup sur le disque. */
    fun donnerUnCoup(sens: Int) {
        if (!tenu && !saisir()) return
        val ici = SystemClock.uptimeMillis()
        for (k in 1..5) poignee.postDelayed({ tourner(sens * 0.016, ici + k * 12L) }, k * 12L)
        coup?.let(poignee::removeCallbacks)
        coup = Runnable { lacher() }.also { poignee.postDelayed(it, 160) }
    }
    private var coup: Runnable? = null

    /** Un autre titre, ou un autre endroit : la platine rend la main sans rien déplacer. */
    fun abandonner() {
        if (!enMain.value) return
        val marchait = moteur != 0f
        finir()
        if (marchait) pont?.relancer()
    }

    // ------------------------------------------------------------------------------- le retour

    @Volatile private var revient = false
    @Volatile private var volume = 1f

    /** Le disque a repris son allure : le lecteur se remet en marche là où il en est. */
    private fun revenir(numero: Int) {
        if (numero != prise || !enMain.value || disque.tenu) return
        val p = pont ?: return finir()
        val ici = disque.juste * 1_000
        if (moteur == 0f) {
            p.reprendre(ici.toLong(), jouer = false)
            return finir()
        }
        revient = true
        val vers = (ici + retard * moteur).toLong()
        p.reprendre(vers, jouer = true)
        val limite = SystemClock.uptimeMillis() + 3_000
        poignee.post(object : Runnable {
            private var parti = 0L
            private val ecarts = ArrayList<Double>(ECOUTES)
            private var tours = 0

            override fun run() {
                if (numero != prise || !enMain.value) return
                val ici = SystemClock.uptimeMillis()
                val entendu = p.entendu()
                when {
                    // Un appel, un casque débranché : le lecteur s'est tu, la platine aussi.
                    entendu == null && parti != 0L -> return finir()
                    entendu == null || entendu <= vers + 4 && parti == 0L -> {
                        if (ici > limite) return finir()
                        poignee.postDelayed(this, 10)
                        return
                    }
                    parti == 0L -> parti = ici
                }
                // ⚠️ La position qu'annonce le lecteur bouge encore d'un dixième de seconde dans son
                // premier instant : mesurée tout de suite, elle faisait sauter la musique au passage.
                if (ici - parti < ETABLISSEMENT) {
                    poignee.postDelayed(this, ETABLISSEMENT - (ici - parti))
                    return
                }
                if (disque.decalage != 0.0) {
                    poignee.postDelayed(this, 30)
                    return
                }
                ecarts += disque.juste * 1_000 - latence * moteur - entendu!!
                if (ecarts.size < ECOUTES) {
                    poignee.postDelayed(this, 17)
                    return
                }
                ecarts.sort()
                val ecart = ecarts[ECOUTES / 2]
                ecarts.clear()
                if (tours == 0 && ecart in -1_500.0..1_500.0) {
                    retard = (retard + ecart / moteur * 0.5).coerceIn(20.0, 1_500.0)
                }
                Log.i(JOURNAL, "Retour au lecteur : écart ${ecart.toInt()} ms")
                if (kotlin.math.abs(ecart) > JUSTE && kotlin.math.abs(ecart) < 400 && tours++ < 3) {
                    disque.caler(-ecart / 1_000)
                    poignee.postDelayed(this, 60)
                    return
                }
                p.monter()
                disque.sEfface = true
                poignee.postDelayed({ if (numero == prise) finir() }, 90)
            }
        })
    }

    private fun finir() {
        prise++
        revient = false
        disque.lacher()
        disque.sEfface = true
        pont?.monter()
        _enMain.value = false
    }

    /** Ce qui a été rendu mais pas encore entendu, en millisecondes. */
    @Volatile private var latence = 0.0

    /**
     * Le fil qui rend le son. Il dort quand la platine n'a pas la musique, et la piste audio s'arrête avec.
     */
    private inner class Rendu : Thread("36Music-platine") {
        private val verrou = Object()
        @Volatile private var ferme = false
        @Volatile var vivant = true
            private set
        @Volatile private var piste: AudioTrack? = null
        private var branchee: PontLecteur.Prise? = null
        /** Les derniers échantillons rendus, pour que les aiguilles et les scènes suivent le geste. */
        private val anneau = FloatArray(1 shl 14)
        @Volatile private var ecrits = 0L

        init { isDaemon = true }

        fun brancher(p: PontLecteur.Prise) = synchronized(verrou) { branchee = p }
        fun reveiller() = synchronized(verrou) { verrou.notifyAll() }
        fun fermer() {
            ferme = true
            reveiller()
        }

        override fun run() {
            Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO)
            try {
                while (!ferme) {
                    synchronized(verrou) { while (!ferme && !enMain.value) verrou.wait() }
                    if (!ferme) jouer()
                }
            } catch (e: InterruptedException) {
                Unit
            } catch (e: Exception) {
                Log.w(JOURNAL, "La platine se tait", e)
                poignee.post { abandonner() }
            } finally {
                vivant = false
                EcouteSon.rendre(vue)
                piste?.release()
            }
        }

        private fun ouvrir(p: PontLecteur.Prise?): AudioTrack {
            val format = AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_FLOAT)
                .setSampleRate(frequence).setChannelMask(AudioFormat.CHANNEL_OUT_STEREO).build()
            val attributs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build()
            val octets = maxOf(
                AudioTrack.getMinBufferSize(frequence, AudioFormat.CHANNEL_OUT_STEREO, AudioFormat.ENCODING_PCM_FLOAT),
                lot * 8 * 4
            )
            return AudioTrack.Builder().setAudioFormat(format).setAudioAttributes(attributs)
                .setBufferSizeInBytes(octets)
                .setTransferMode(AudioTrack.MODE_STREAM)
                .setPerformanceMode(AudioTrack.PERFORMANCE_MODE_LOW_LATENCY)
                // La même session que le lecteur quand l'égaliseur est allumé : il s'entend aussi ici.
                .apply { if (p != null && p.sessionAudio != 0) setSessionId(p.sessionAudio) }
                .build().apply {
                    p?.sortie?.let { preferredDevice = it }
                    setBufferSizeInFrames(lot * 3)
                }
        }

        private val lot = (contexte.getSystemService(Context.AUDIO_SERVICE) as AudioManager)
            .getProperty(AudioManager.PROPERTY_OUTPUT_FRAMES_PER_BUFFER)?.toIntOrNull()?.coerceIn(96, 512) ?: 192

        private fun jouer() {
            val p = synchronized(verrou) { branchee }
            var sortie = piste
            if (sortie == null || sortie.audioSessionId != p?.sessionAudio && p?.sessionAudio != 0 ||
                sortie.preferredDevice?.id != p?.sortie?.id
            ) {
                sortie?.release()
                sortie = ouvrir(p).also { piste = it }
            }
            val son = FloatArray(lot * 2)
            var rendues = 0L
            var coupures = sortie.underrunCount
            var annonce = 0
            sortie.play()
            EcouteSon.remplacer(vue, frequence)
            // Après le retour du lecteur, encore un instant : le temps que la platine s'efface.
            while (!ferme && (enMain.value || !disque.muet)) {
                val ici = rouleau
                ici?.aiguille = disque.position
                disque.rendre(son, lot, ici?.bande, volume, System.nanoTime())
                for (i in 0 until lot) anneau[((ecrits + i) and (anneau.size - 1L)).toInt()] =
                    (son[i * 2] + son[i * 2 + 1]) * 0.5f
                ecrits += lot
                if (sortie.write(son, 0, son.size, AudioTrack.WRITE_BLOCKING) < 0) throw IllegalStateException("sortie audio perdue")
                rendues += lot
                if (rendues % (lot * 16L) == 0L) mesurerLaLatence(sortie, rendues)
                // Un appareil qui n'arrive pas à suivre : un peu plus de réserve, un peu moins de nerf.
                if (sortie.underrunCount > coupures) {
                    coupures = sortie.underrunCount
                    sortie.setBufferSizeInFrames(sortie.bufferSizeInFrames + lot)
                }
                val numero = prise
                if (disque.rejoint && !revient && annonce != numero && enMain.value) {
                    annonce = numero
                    poignee.post { revenir(numero) }
                }
            }
            EcouteSon.rendre(vue)
            Log.i(JOURNAL, "Platine : $frequence Hz, lot $lot, réserve ${sortie.bufferSizeInFrames}, " +
                "latence ${latence.toInt()} ms, $coupures coupures, bande ${rouleau?.bande?.frequence ?: 0} Hz")
            sortie.pause()
            sortie.flush()
        }

        private val instantane = AudioTimestamp()

        /** D'après l'heure où l'appareil a vraiment joué un échantillon, quand il la donne. */
        private fun mesurerLaLatence(sortie: AudioTrack, rendues: Long) {
            val jouees = if (sortie.getTimestamp(instantane) && instantane.framePosition > 0) {
                instantane.framePosition + (System.nanoTime() - instantane.nanoTime) * frequence / 1e9
            } else (sortie.playbackHeadPosition.toLong() and 0xFFFFFFFFL).toDouble()
            val neuve = (rendues - jouees) * 1_000 / frequence
            if (neuve in 0.0..500.0) latence = if (latence == 0.0) neuve else latence + (neuve - latence) * 0.3
        }

        private val vue: (FloatArray) -> Boolean = { fenetre(it) }

        private fun fenetre(cible: FloatArray): Boolean {
            val fin = ecrits - (latence * frequence / 1_000).toLong()
            for (i in cible.indices) {
                val p = fin - cible.size + i
                cible[i] = if (p < 0) 0f else anneau[(p and (anneau.size - 1L)).toInt()]
            }
            return true
        }
    }

    private companion object {
        const val JOURNAL = "36Music/Platine"
        /** Ce qu'il faut au lecteur pour savoir exactement où il en est, en millisecondes. */
        const val ETABLISSEMENT = 1_200L
        const val ECOUTES = 9
        /** Un écart que personne n'entend dans un fondu de cinquante millisecondes. */
        const val JUSTE = 5.0
    }
}
