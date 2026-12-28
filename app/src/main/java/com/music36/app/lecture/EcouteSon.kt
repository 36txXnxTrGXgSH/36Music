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
 * ⚠️ Rien n'est recopié si personne ne regarde ([actif]) : ni la vue Rétro à l'écran, ni animation
 * choisie. Et le son n'est que **lu** au passage, jamais modifié — aucune permission de micro n'est
 * donc nécessaire.
 */
object EcouteSon {
    /** L'avance que le lecteur peut prendre, avec de la marge : près de trois secondes. */
    private const val SECONDES = 4

    /** Le son d'une même fréquence d'échantillonnage. */
    private class Troncon(val frequence: Int, val debutUs: Long) {
        val anneau = FloatArray(Integer.highestOneBit(maxOf(frequence, 8_000) * SECONDES) * 2)
        @Volatile var ecrits = 0L
        @Volatile var finUs = debutUs
    }

    @Volatile private var courant: Troncon? = null
    /**
     * Celui d'avant, encore à l'oreille quand le titre suivant est déjà décodé.
     *
     * ⚠️ Sans lui, passer d'un titre à 44,1 kHz à un titre à 48 figeait l'image près de trois secondes.
     */
    @Volatile private var precedent: Troncon? = null

    /** La fréquence du son rendu par la dernière [fenetre]. */
    @Volatile var echantillonnage = 0
        private set

    @Volatile private var positionUs = 0L
    @Volatile private var positionA = 0L
    @Volatile private var avance = false

    /** Combien d'écrans regardent. */
    @Volatile private var lecteurs = 0
    /** Une animation est choisie : on garde le son même écran éteint, pour la retrouver en marche. */
    @Volatile private var garde = false
    val actif: Boolean get() = lecteurs > 0 || garde

    @Synchronized fun commencer() {
        lecteurs++
    }

    @Synchronized fun arreter() {
        lecteurs = maxOf(0, lecteurs - 1)
        if (!actif) vider()
    }

    @Synchronized fun garder(oui: Boolean) {
        garde = oui
        if (!actif) vider()
    }

    internal fun recevoir(donnees: ByteBuffer, encodage: Int, canaux: Int, frequence: Int, us: Long) {
        val octets = octetsDe(encodage)
        if (octets == 0 || canaux <= 0 || frequence <= 0) return
        val sortie = courant?.takeIf { it.frequence == frequence } ?: Troncon(frequence, us).also {
            precedent = courant
            courant = it
        }
        val anneau = sortie.anneau
        val masque = anneau.size - 1L
        val vue = donnees.duplicate().order(ByteOrder.nativeOrder())
        val trames = vue.remaining() / octets / canaux
        var place = sortie.ecrits
        when (encodage) {
            C.ENCODING_PCM_16BIT -> {
                val s = vue.asShortBuffer()
                for (i in 0 until trames) {
                    var somme = 0
                    for (c in 0 until canaux) somme += s.get(i * canaux + c)
                    anneau[(place++ and masque).toInt()] = somme / (32_768f * canaux)
                }
            }
            C.ENCODING_PCM_FLOAT -> {
                val s = vue.asFloatBuffer()
                for (i in 0 until trames) {
                    var somme = 0f
                    for (c in 0 until canaux) somme += s.get(i * canaux + c)
                    anneau[(place++ and masque).toInt()] = somme / canaux
                }
            }
            else -> {
                // Les WAV et AIFF en haute résolution arrivent tels quels : 24 ou 32 bits entiers.
                val grosBout = encodage == C.ENCODING_PCM_16BIT_BIG_ENDIAN ||
                    encodage == C.ENCODING_PCM_24BIT_BIG_ENDIAN ||
                    encodage == C.ENCODING_PCM_32BIT_BIG_ENDIAN
                var o = vue.position()
                for (i in 0 until trames) {
                    var somme = 0f
                    repeat(canaux) {
                        var v = 0
                        for (k in 0 until octets) {
                            val lu = vue.get(o + if (grosBout) k else octets - 1 - k).toInt() and 0xFF
                            v = v or (lu shl (24 - 8 * k))
                        }
                        // En 8 bits seulement, le silence vaut 128.
                        if (octets == 1) v = v xor Int.MIN_VALUE
                        somme += v / 2_147_483_648f
                        o += octets
                    }
                    anneau[(place++ and masque).toInt()] = somme / canaux
                }
            }
        }
        sortie.finUs = us + trames * 1_000_000L / frequence
        sortie.ecrits = place
    }

    private fun octetsDe(encodage: Int) = when (encodage) {
        C.ENCODING_PCM_8BIT -> 1
        C.ENCODING_PCM_16BIT, C.ENCODING_PCM_16BIT_BIG_ENDIAN -> 2
        C.ENCODING_PCM_24BIT, C.ENCODING_PCM_24BIT_BIG_ENDIAN -> 3
        C.ENCODING_PCM_32BIT, C.ENCODING_PCM_32BIT_BIG_ENDIAN, C.ENCODING_PCM_FLOAT -> 4
        else -> 0
    }

    internal fun situer(us: Long) {
        // Une position qui ne bouge plus : la lecture est en pause.
        avance = us != positionUs
        positionUs = us
        positionA = SystemClock.elapsedRealtimeNanos()
    }

    internal fun vider() {
        courant = null
        precedent = null
    }

    /**
     * Copie dans [cible] les derniers échantillons **entendus**, pas les derniers décodés : le
     * lecteur prend jusqu'à trois secondes d'avance, et l'image serait en avance d'autant.
     *
     * Rend `false`, et du silence, quand il n'y a rien à montrer.
     */
    fun fenetre(cible: FloatArray): Boolean {
        val depuis = (SystemClock.elapsedRealtimeNanos() - positionA) / 1_000
        val ici = positionUs + if (avance) depuis.coerceIn(0, 100_000) else 0
        val neuf = courant
        val source = precedent?.takeIf { neuf != null && ici < neuf.debutUs } ?: neuf
        if (source == null || source.ecrits == 0L) {
            cible.fill(0f)
            return false
        }
        val f = source.frequence
        val total = source.ecrits
        val fin = total - (source.finUs - ici) * f / 1_000_000
        val debut = fin - cible.size
        if (fin > total + f / 4 || fin <= 0 || debut < total - source.anneau.size) {
            cible.fill(0f)
            return false
        }
        echantillonnage = f
        val masque = source.anneau.size - 1L
        for (i in cible.indices) {
            val p = debut + i
            // Avant le début ou après la fin : du silence, pas un reste d'un autre passage.
            cible[i] = if (p in 0 until total) source.anneau[(p and masque).toInt()] else 0f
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
