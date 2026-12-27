package com.music36.app.lecture

import android.os.SystemClock
import androidx.media3.common.C
import androidx.media3.common.Format
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.audio.AudioSink
import androidx.media3.exoplayer.audio.ForwardingAudioSink
import java.nio.ByteBuffer
import java.nio.ByteOrder

/**
 * Ce que l'on entend en ce moment, pour les animations.
 *
 * ⚠️ Rien n'est recopié tant que la vue Rétro n'est pas à l'écran ([actif]) : écran éteint, la
 * lecture ne coûte pas une instruction de plus. Et le son n'est que **lu** au passage, jamais modifié — aucune
 * permission de micro n'est donc nécessaire.
 */
object EcouteSon {
    /** L'avance que le lecteur peut prendre, avec de la marge : près de trois secondes. */
    private const val SECONDES = 4

    @Volatile private var anneau: FloatArray? = null
    @Volatile private var ecrits = 0L
    @Volatile private var finUs = 0L

    @Volatile var echantillonnage = 0
        private set

    @Volatile private var positionUs = 0L
    @Volatile private var positionA = 0L
    @Volatile private var avance = false

    /** Combien d'écrans regardent. */
    @Volatile private var lecteurs = 0
    val actif: Boolean get() = lecteurs > 0

    @Synchronized fun commencer() {
        lecteurs++
    }

    @Synchronized fun arreter() {
        lecteurs = maxOf(0, lecteurs - 1)
        if (lecteurs == 0) {
            anneau = null
            ecrits = 0
        }
    }

    internal fun recevoir(donnees: ByteBuffer, encodage: Int, canaux: Int, frequence: Int, us: Long) {
        val voulue = Integer.highestOneBit(maxOf(frequence, 8_000) * SECONDES) * 2
        val sortie = anneau?.takeIf { it.size == voulue && frequence == echantillonnage }
            ?: FloatArray(voulue).also {
                ecrits = 0
                echantillonnage = frequence
                anneau = it
            }
        val masque = sortie.size - 1L
        val vue = donnees.duplicate().order(ByteOrder.nativeOrder())
        val octets = when (encodage) {
            C.ENCODING_PCM_16BIT -> 2
            C.ENCODING_PCM_FLOAT -> 4
            else -> return
        }
        val trames = vue.remaining() / octets / canaux
        var place = ecrits
        if (octets == 2) {
            val s = vue.asShortBuffer()
            for (i in 0 until trames) {
                var somme = 0
                for (c in 0 until canaux) somme += s.get(i * canaux + c)
                sortie[(place++ and masque).toInt()] = somme / (32_768f * canaux)
            }
        } else {
            val s = vue.asFloatBuffer()
            for (i in 0 until trames) {
                var somme = 0f
                for (c in 0 until canaux) somme += s.get(i * canaux + c)
                sortie[(place++ and masque).toInt()] = somme / canaux
            }
        }
        finUs = us + trames * 1_000_000L / frequence
        ecrits = place
    }

    internal fun situer(us: Long) {
        // Une position qui ne bouge plus : la lecture est en pause.
        avance = us != positionUs
        positionUs = us
        positionA = SystemClock.elapsedRealtimeNanos()
    }

    internal fun vider() { ecrits = 0 }

    /**
     * Copie dans [cible] les derniers échantillons **entendus**, pas les derniers décodés : le
     * lecteur prend jusqu'à une demi-seconde d'avance, et l'image serait en avance d'autant.
     *
     * Rend `false`, et du silence, quand il n'y a rien à montrer.
     */
    fun fenetre(cible: FloatArray): Boolean {
        val source = anneau
        val total = ecrits
        val f = echantillonnage
        if (source == null || total == 0L || f == 0) {
            cible.fill(0f)
            return false
        }
        val depuis = (SystemClock.elapsedRealtimeNanos() - positionA) / 1_000
        val ici = positionUs + if (avance) depuis.coerceIn(0, 100_000) else 0
        val fin = total - (finUs - ici) * f / 1_000_000
        val debut = fin - cible.size
        if (fin > total + f / 4 || debut < maxOf(0L, total - source.size)) {
            cible.fill(0f)
            return false
        }
        val masque = source.size - 1L
        for (i in cible.indices) {
            val p = debut + i
            cible[i] = if (p < total) source[(p and masque).toInt()] else 0f
        }
        return true
    }
}

/** La sortie d'ExoPlayer, écoutée au passage. Chaque tampon est transmis tel quel. */
@UnstableApi
class SortieEcoutee(sortie: AudioSink) : ForwardingAudioSink(sortie) {
    private var format: Format? = null
    private var dernierUs = C.TIME_UNSET

    override fun configure(entree: Format, tailleTampon: Int, canauxSortie: IntArray?) {
        format = entree.takeIf { it.sampleMimeType == MimeTypes.AUDIO_RAW }
        super.configure(entree, tailleTampon, canauxSortie)
    }

    override fun handleBuffer(tampon: ByteBuffer, instantUs: Long, unites: Int): Boolean {
        val f = format
        // ⚠️ Un tampon refusé est représenté tel quel au tour suivant : on ne le compte qu'une fois.
        if (EcouteSon.actif && f != null && instantUs != dernierUs) {
            dernierUs = instantUs
            EcouteSon.recevoir(tampon, f.pcmEncoding, f.channelCount, f.sampleRate, instantUs)
        }
        return super.handleBuffer(tampon, instantUs, unites)
    }

    override fun getCurrentPositionUs(finDeSource: Boolean): Long =
        super.getCurrentPositionUs(finDeSource).also {
            if (EcouteSon.actif && it != AudioSink.CURRENT_POSITION_NOT_SET) EcouteSon.situer(it)
        }

    override fun flush() {
        dernierUs = C.TIME_UNSET
        EcouteSon.vider()
        super.flush()
    }
}
