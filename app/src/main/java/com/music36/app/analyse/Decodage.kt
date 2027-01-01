package com.music36.app.analyse

import android.content.Context
import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.util.Log
import androidx.annotation.RequiresApi
import com.music36.app.lecture.alac.ConfigAlac
import com.music36.app.lecture.alac.DecodeurAlac
import java.nio.ByteBuffer
import java.nio.ByteOrder
import java.util.ArrayDeque
import java.util.concurrent.LinkedBlockingQueue
import java.util.concurrent.TimeUnit

/**
 * Décode un fichier de bout en bout, aussi vite que le téléphone le peut.
 *
 * Rien ne sort par les haut-parleurs et la lecture en cours n'en sait rien : c'est une seconde
 * ouverture du fichier, en lecture seule.
 */
internal object Decodage {

    /**
     * [recevoir] prend les échantillons entrelacés et leur nombre de trames. [ouvrir] est appelé
     * avant, avec la fréquence et le nombre de canaux. Rend `false` si le fichier ne se lit pas ou
     * si [actif] est devenu faux.
     *
     * [depuisUs] : où commencer. Le fichier ne se prend qu'à certains endroits : [auDepart] dit lequel.
     */
    fun decoder(
        contexte: Context,
        uri: Uri,
        actif: () -> Boolean,
        ouvrir: (Int, Int) -> Unit,
        recevoir: (FloatArray, Int) -> Unit,
        depuisUs: Long = 0,
        auDepart: (Long) -> Unit = {}
    ): Boolean {
        val extracteur = MediaExtractor()
        try {
            extracteur.setDataSource(contexte, uri, null)
            val piste = (0 until extracteur.trackCount).firstOrNull {
                extracteur.getTrackFormat(it).getString(MediaFormat.KEY_MIME)
                    ?.startsWith("audio/") == true
            } ?: return false
            extracteur.selectTrack(piste)
            if (depuisUs > 0) {
                extracteur.seekTo(depuisUs, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
                auDepart(extracteur.sampleTime.coerceAtLeast(0))
            }
            val format = extracteur.getTrackFormat(piste)
            val sortie = Sortie(ouvrir, recevoir)
            return when (format.getString(MediaFormat.KEY_MIME)) {
                "audio/raw" -> brut(extracteur, format, sortie, actif)
                "audio/alac" -> alac(extracteur, format, sortie, actif)
                else -> {
                    if (Build.VERSION.SDK_INT >= 35) {
                        try {
                            return codecParLots(extracteur, format, sortie, actif)
                        } catch (erreur: IllegalStateException) {
                            // Un décodeur qui refuse les lots : on repart du début, trame par trame.
                            if (sortie.pret) throw erreur
                            Log.w("36Music/Analyse", "Décodage par lots refusé", erreur)
                            extracteur.seekTo(depuisUs, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
                        }
                    }
                    codec(extracteur, extracteur.getTrackFormat(piste), sortie, actif)
                }
            }
        } finally {
            extracteur.release()
        }
    }

    /** Ramène toutes les écritures du PCM à des nombres entre −1 et 1. */
    private class Sortie(
        val ouvrir: (Int, Int) -> Unit,
        val recevoir: (FloatArray, Int) -> Unit
    ) {
        private var canaux = 0
        private var encodage = AudioFormat.ENCODING_PCM_16BIT
        private var tampon = FloatArray(0)
        private var courts = ShortArray(0)

        fun regler(format: MediaFormat) {
            val frequence = format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
            val nombre = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
            encodage = if (format.containsKey(MediaFormat.KEY_PCM_ENCODING)) {
                format.getInteger(MediaFormat.KEY_PCM_ENCODING)
            } else AudioFormat.ENCODING_PCM_16BIT
            // Certains décodeurs annoncent deux fois le même format : une seule mesure.
            if (canaux == 0) ouvrir(frequence, nombre) else check(nombre == canaux)
            canaux = nombre
        }

        val pret get() = canaux > 0

        fun pousser(donnees: ByteBuffer) {
            donnees.order(ByteOrder.LITTLE_ENDIAN)
            val octets = when (encodage) {
                AudioFormat.ENCODING_PCM_8BIT -> 1
                AudioFormat.ENCODING_PCM_16BIT -> 2
                AudioFormat.ENCODING_PCM_24BIT_PACKED -> 3
                else -> 4
            }
            val trames = donnees.remaining() / octets / canaux
            val n = trames * canaux
            if (tampon.size < n) tampon = FloatArray(n)
            when (encodage) {
                AudioFormat.ENCODING_PCM_FLOAT -> donnees.asFloatBuffer().get(tampon, 0, n)
                AudioFormat.ENCODING_PCM_16BIT -> {
                    // D'un bloc puis converti : lire un `ShortBuffer` nombre par nombre coûte dix
                    // fois plus cher, et il y en a des millions.
                    if (courts.size < n) courts = ShortArray(n)
                    donnees.asShortBuffer().get(courts, 0, n)
                    val source = courts
                    val cible = tampon
                    for (i in 0 until n) cible[i] = source[i] * (1f / 32_768f)
                }
                AudioFormat.ENCODING_PCM_24BIT_PACKED -> {
                    val p = donnees.position()
                    for (i in 0 until n) {
                        val o = p + i * 3
                        val v = (donnees.get(o).toInt() and 0xFF) or
                            ((donnees.get(o + 1).toInt() and 0xFF) shl 8) or
                            (donnees.get(o + 2).toInt() shl 16)
                        tampon[i] = v / 8_388_608f
                    }
                }
                AudioFormat.ENCODING_PCM_8BIT -> {
                    val p = donnees.position()
                    for (i in 0 until n) {
                        tampon[i] = ((donnees.get(p + i).toInt() and 0xFF) - 128) / 128f
                    }
                }
                else -> {
                    val entiers = donnees.asIntBuffer()
                    for (i in 0 until n) tampon[i] = entiers.get(i) / 2_147_483_648f
                }
            }
            recevoir(tampon, trames)
        }

        fun pousser(courts: ShortArray, n: Int) {
            if (tampon.size < n) tampon = FloatArray(n)
            for (i in 0 until n) tampon[i] = courts[i] / 32_768f
            recevoir(tampon, n / canaux)
        }
    }

    private const val TRAMES_PAR_LOT = 32

    private fun tailleMax(format: MediaFormat, defaut: Int): Int =
        if (format.containsKey(MediaFormat.KEY_MAX_INPUT_SIZE)) {
            maxOf(format.getInteger(MediaFormat.KEY_MAX_INPUT_SIZE), defaut)
        } else defaut

    /** Un WAV : rien à décoder. */
    private fun brut(
        extracteur: MediaExtractor, format: MediaFormat, sortie: Sortie, actif: () -> Boolean
    ): Boolean {
        sortie.regler(format)
        val tampon = ByteBuffer.allocateDirect(tailleMax(format, 256 * 1024))
        while (actif()) {
            tampon.clear()
            val lus = extracteur.readSampleData(tampon, 0)
            if (lus < 0) return true
            tampon.position(0).limit(lus)
            sortie.pousser(tampon)
            extracteur.advance()
        }
        return false
    }

    /** L'ALAC passe par le décodeur embarqué, comme à la lecture. */
    private fun alac(
        extracteur: MediaExtractor, format: MediaFormat, sortie: Sortie, actif: () -> Boolean
    ): Boolean {
        val entete = format.getByteBuffer("csd-0") ?: return false
        val cookie = ByteArray(entete.remaining()).also { entete.get(it) }
        val config = ConfigAlac.lire(cookie)?.takeIf { it.priseEnCharge } ?: return false
        val moteur = DecodeurAlac(config)
        sortie.regler(
            MediaFormat.createAudioFormat("audio/raw", config.echantillonnage, config.canaux)
        )
        val tampon = ByteBuffer.allocateDirect(tailleMax(format, maxOf(config.maxFrameBytes, 64 * 1024)))
        val trame = ByteArray(tampon.capacity())
        val courts = ShortArray(config.frameLength * maxOf(config.canaux, 1))
        while (actif()) {
            tampon.clear()
            val lus = extracteur.readSampleData(tampon, 0)
            if (lus < 0) return true
            tampon.position(0)
            tampon.get(trame, 0, lus)
            sortie.pousser(courts, moteur.decoder(trame, lus, courts) * config.canaux)
            extracteur.advance()
        }
        return false
    }

    /**
     * Le même décodeur, nourri de trente-deux trames à la fois.
     *
     * ⚠️ Chaque trame remise au décodeur du système coûte un aller-retour de quatre millisecondes
     * environ, quel que soit le format : trente secondes d'attente pour un MP3 de trois minutes,
     * pendant lesquelles le processeur ne fait rien. Par lots, le même fichier passe en deux
     * secondes et rend exactement les mêmes échantillons. Android ne le permet qu'à partir de la
     * version 15, et seulement en mode asynchrone.
     */
    @RequiresApi(35)
    private fun codecParLots(
        extracteur: MediaExtractor, format: MediaFormat, sortie: Sortie, actif: () -> Boolean
    ): Boolean {
        format.setInteger(MediaFormat.KEY_BUFFER_BATCH_MAX_OUTPUT_SIZE, 512 * 1024)
        format.setInteger(MediaFormat.KEY_BUFFER_BATCH_THRESHOLD_OUTPUT_SIZE, 200 * 1024)
        format.setInteger(MediaFormat.KEY_MAX_INPUT_SIZE, 256 * 1024)
        // Les rappels ne font que déposer : tout le travail reste sur le fil d'analyse.
        val evenements = LinkedBlockingQueue<() -> Boolean>()
        // ⚠️ Le décodeur d'abord : s'il n'existe pas, le fil des rappels resterait en vie derrière lui.
        val codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        val rappels = HandlerThread("36Music-decodeur").apply { start() }
        try {
            val trame = ByteBuffer.allocateDirect(256 * 1024)
            var fini = false

            fun nourrir(i: Int) {
                if (fini) return
                val entree = codec.getInputBuffer(i) ?: return
                entree.clear()
                val lot = ArrayDeque<MediaCodec.BufferInfo>()
                var place = 0
                while (lot.size < TRAMES_PAR_LOT) {
                    trame.clear()
                    val lus = extracteur.readSampleData(trame, 0)
                    if (lus < 0) {
                        fini = true
                        break
                    }
                    if (place + lus > entree.capacity()) break
                    trame.position(0).limit(lus)
                    entree.position(place)
                    entree.put(trame)
                    lot.add(MediaCodec.BufferInfo().apply { set(place, lus, extracteur.sampleTime, 0) })
                    place += lus
                    extracteur.advance()
                }
                if (lot.isEmpty()) {
                    fini = true
                    codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                } else {
                    if (fini) lot.last().flags = MediaCodec.BUFFER_FLAG_END_OF_STREAM
                    codec.queueInputBuffers(i, lot)
                }
            }

            fun vider(i: Int, infos: Collection<MediaCodec.BufferInfo>): Boolean {
                var dernier = false
                val donnees = codec.getOutputBuffer(i)
                for (info in infos) {
                    if (info.size > 0 && donnees != null) {
                        if (!sortie.pret) sortie.regler(codec.outputFormat)
                        donnees.clear()
                        donnees.position(info.offset).limit(info.offset + info.size)
                        sortie.pousser(donnees)
                    }
                    if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) dernier = true
                }
                codec.releaseOutputBuffer(i, false)
                return dernier
            }

            codec.setCallback(object : MediaCodec.Callback() {
                override fun onInputBufferAvailable(c: MediaCodec, i: Int) {
                    evenements.add { nourrir(i); false }
                }

                override fun onOutputBufferAvailable(c: MediaCodec, i: Int, info: MediaCodec.BufferInfo) {
                    evenements.add { vider(i, listOf(info)) }
                }

                override fun onOutputBuffersAvailable(
                    c: MediaCodec, i: Int, infos: ArrayDeque<MediaCodec.BufferInfo>
                ) {
                    evenements.add { vider(i, infos) }
                }

                override fun onOutputFormatChanged(c: MediaCodec, nouveau: MediaFormat) {
                    evenements.add { sortie.regler(nouveau); false }
                }

                override fun onError(c: MediaCodec, erreur: MediaCodec.CodecException) {
                    evenements.add { throw erreur }
                }
            }, Handler(rappels.looper))
            codec.configure(format, null, null, 0)
            codec.start()
            var silences = 0
            while (actif()) {
                val evenement = evenements.poll(100, TimeUnit.MILLISECONDS)
                if (evenement == null) {
                    // Un décodeur qui ne rend plus rien ne doit pas retenir le fil pour toujours.
                    if (++silences > 50) return false
                } else {
                    silences = 0
                    if (evenement()) return true
                }
            }
            return false
        } finally {
            codec.release()
            rappels.quitSafely()
        }
    }

    /** Une trame par aller-retour : la seule façon de faire avant Android 15. */
    private fun codec(
        extracteur: MediaExtractor, format: MediaFormat, sortie: Sortie, actif: () -> Boolean
    ): Boolean {
        val codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        try {
            codec.configure(format, null, null, 0)
            codec.start()
            val infos = MediaCodec.BufferInfo()
            var fini = false
            var rienDepuis = 0
            while (actif()) {
                // Tout ce que le décodeur accepte, d'un coup et sans attendre : c'est la sortie
                // qu'on attend, jamais les deux.
                while (!fini) {
                    val i = codec.dequeueInputBuffer(0)
                    if (i < 0) break
                    run {
                        val lus = extracteur.readSampleData(codec.getInputBuffer(i)!!, 0)
                        if (lus < 0) {
                            fini = true
                            codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                        } else {
                            codec.queueInputBuffer(i, 0, lus, extracteur.sampleTime, 0)
                            extracteur.advance()
                        }
                    }
                }
                var o = codec.dequeueOutputBuffer(infos, 5_000)
                // Un décodeur qui ne rend plus rien ne doit pas occuper un cœur pour toujours.
                if (o == MediaCodec.INFO_TRY_AGAIN_LATER && ++rienDepuis > 1_000) return false
                while (o != MediaCodec.INFO_TRY_AGAIN_LATER) {
                    rienDepuis = 0
                    if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) sortie.regler(codec.outputFormat)
                    if (o >= 0) {
                        if (infos.size > 0) {
                            if (!sortie.pret) sortie.regler(codec.outputFormat)
                            val donnees = codec.getOutputBuffer(o)!!
                            donnees.position(infos.offset).limit(infos.offset + infos.size)
                            sortie.pousser(donnees)
                        }
                        codec.releaseOutputBuffer(o, false)
                        if (infos.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return true
                    }
                    o = codec.dequeueOutputBuffer(infos, 0)
                }
            }
            return false
        } finally {
            codec.release()
        }
    }
}
