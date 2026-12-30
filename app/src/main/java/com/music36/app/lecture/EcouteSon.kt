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
 * Le son qui sort d'**un** lecteur, gardé jusqu'à ce qu'il soit entendu.
 *
 * Il y en a deux le temps d'un fondu enchaîné. [EcouteSon] désigne celle que l'on regarde.
 */
class Ecoute {
    /** Le son d'une même fréquence d'échantillonnage. */
    private class Troncon(val frequence: Int, val debutUs: Long) {
        @Volatile var anneau = FloatArray(Integer.highestOneBit(maxOf(frequence, 8_000) * SECONDES) * 2)
            private set
        @Volatile var ecrits = 0L
        @Volatile var finUs = debutUs

        /**
         * Fait de la place pour [trames] de plus sans effacer ce qui n'a pas encore été entendu.
         *
         * ⚠️ L'avance du lecteur dépend de l'appareil et de la sortie : 2 à 6 s selon le tampon
         * que réclame Android. Une taille fixe, un peu trop courte, effaçait chaque son juste avant qu'il
         * ne sorte : plus aucune animation ne bougeait, sur ces appareils-là seulement.
         */
        fun prevoir(trames: Int, entenduUs: Long) {
            val enAttente = if (entenduUs == INCONNUE) ecrits
            else ((finUs - entenduUs) * frequence / 1_000_000).coerceIn(0, ecrits)
            val besoin = enAttente + trames + MARGE
            val plafond = maxOf(frequence, 8_000).toLong() * SECONDES_AU_PLUS
            var taille = anneau.size
            while (taille < besoin && taille < plafond) taille *= 2
            if (taille == anneau.size) return
            val ancien = anneau
            val neuf = FloatArray(taille)
            for (p in maxOf(0, ecrits - ancien.size) until ecrits) {
                neuf[(p and (taille - 1L)).toInt()] = ancien[(p and (ancien.size - 1L)).toInt()]
            }
            // Posé d'un coup, et plein : l'écran peut lire pendant ce temps.
            anneau = neuf
        }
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

    @Volatile private var positionUs = INCONNUE
    @Volatile private var positionA = 0L
    @Volatile private var avance = false

    /** L'effacement général le plus récent dont on a tenu compte. */
    private var epoque = 0

    /** Combien d'échantillons la réserve peut tenir. */
    internal val tenueEnMemoire: Int get() = courant?.anneau?.size ?: 0

    internal fun recevoir(donnees: ByteBuffer, encodage: Int, canaux: Int, frequence: Int, us: Long) {
        val octets = octetsDe(encodage)
        if (octets == 0 || canaux <= 0 || frequence <= 0) return
        // On a cessé de regarder entre-temps : ce qui précède aurait un trou au milieu.
        if (epoque != EcouteSon.epoque) {
            epoque = EcouteSon.epoque
            vider()
        }
        val sortie = courant?.takeIf { it.frequence == frequence } ?: Troncon(frequence, us).also {
            precedent = courant
            courant = it
        }
        val vue = donnees.duplicate().order(ByteOrder.nativeOrder())
        val trames = vue.remaining() / octets / canaux
        sortie.prevoir(trames, positionUs)
        val anneau = sortie.anneau
        val masque = anneau.size - 1L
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
        // Après une recherche, la position d'avant ne dit plus rien du son qui arrive.
        positionUs = INCONNUE
    }

    /**
     * Copie dans [cible] les derniers échantillons **entendus**, pas les derniers décodés : le
     * lecteur prend plusieurs secondes d'avance, et l'image serait en avance d'autant.
     *
     * Rend `false`, et du silence, quand il n'y a rien à montrer.
     */
    fun fenetre(cible: FloatArray): Boolean {
        val situee = positionUs
        val depuis = (SystemClock.elapsedRealtimeNanos() - positionA) / 1_000
        val ici = situee + if (avance) depuis.coerceIn(0, 100_000) else 0
        val neuf = courant
        val source = precedent?.takeIf { neuf != null && ici < neuf.debutUs } ?: neuf
        if (situee == INCONNUE || source == null || source.ecrits == 0L) {
            cible.fill(0f)
            return false
        }
        val f = source.frequence
        val total = source.ecrits
        // Lu après le compte : ce tableau contient au moins ces échantillons-là.
        val anneau = source.anneau
        val fin = total - (source.finUs - ici) * f / 1_000_000
        val debut = fin - cible.size
        if (fin > total + f / 4 || fin <= 0 || debut < total - anneau.size) {
            cible.fill(0f)
            return false
        }
        echantillonnage = f
        val masque = anneau.size - 1L
        for (i in cible.indices) {
            val p = debut + i
            // Avant le début ou après la fin : du silence, pas un reste d'un autre passage.
            cible[i] = if (p in 0 until total) anneau[(p and masque).toInt()] else 0f
        }
        return true
    }

    private companion object {
        /** Ce que l'on garde au départ : au moins quatre secondes. */
        const val SECONDES = 4
        /** Jamais plus : au-delà, c'est la position qui manque, pas la place. */
        const val SECONDES_AU_PLUS = 16
        /** Le son déjà entendu que l'on garde encore : de quoi remplir une image, même en retard. */
        const val MARGE = 49_152
        const val INCONNUE = Long.MIN_VALUE
    }
}

/**
 * Ce que l'on entend en ce moment, pour les animations.
 *
 * ⚠️ Rien n'est recopié si personne ne regarde ([actif]) : ni la vue Rétro à l'écran, ni animation
 * choisie. Et le son n'est que **lu** au passage, jamais modifié — aucune permission de micro n'est
 * donc nécessaire.
 */
object EcouteSon {
    /** Celle du lecteur que l'on entend le mieux : elle change au milieu d'un fondu enchaîné. */
    @Volatile var entendue = Ecoute()

    /** Change à chaque effacement général : chaque [Ecoute] s'y accorde quand du son lui arrive. */
    @Volatile internal var epoque = 0
        private set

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
        if (!actif) toutEffacer()
    }

    @Synchronized fun garder(oui: Boolean) {
        garde = oui
        if (!actif) toutEffacer()
    }

    private fun toutEffacer() {
        epoque++
        entendue.vider()
    }

    /** La platine quand elle a la musique : c'est elle que l'on entend, pas le lecteur. */
    @Volatile private var platine: ((FloatArray) -> Boolean)? = null
    @Volatile private var frequencePlatine = 0

    fun remplacer(source: (FloatArray) -> Boolean, frequence: Int) {
        frequencePlatine = frequence
        platine = source
    }

    fun rendre(source: (FloatArray) -> Boolean) { if (platine === source) platine = null }

    val echantillonnage: Int get() = if (platine != null) frequencePlatine else entendue.echantillonnage
    fun fenetre(cible: FloatArray): Boolean = platine?.invoke(cible) ?: entendue.fenetre(cible)
}

/** La sortie d'ExoPlayer, écoutée au passage. Chaque tampon est transmis tel quel. */
@UnstableApi
class SortieEcoutee(sortie: AudioSink, private val ecoute: Ecoute) : ForwardingAudioSink(sortie) {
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
            ecoute.recevoir(tampon, f.pcmEncoding, f.channelCount, f.sampleRate, instantUs)
        }
        return super.handleBuffer(tampon, instantUs, unites)
    }

    override fun getCurrentPositionUs(finDeSource: Boolean): Long =
        super.getCurrentPositionUs(finDeSource).also {
            if (EcouteSon.actif && it != AudioSink.CURRENT_POSITION_NOT_SET) ecoute.situer(it)
        }

    override fun flush() {
        dernierUs = C.TIME_UNSET
        ecoute.vider()
        super.flush()
    }
}
