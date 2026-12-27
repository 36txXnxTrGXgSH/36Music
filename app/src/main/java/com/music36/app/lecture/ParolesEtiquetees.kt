package com.music36.app.lecture

import androidx.media3.common.Metadata
import androidx.media3.common.Tracks
import androidx.media3.common.util.UnstableApi
import androidx.media3.extractor.metadata.id3.BinaryFrame
import androidx.media3.extractor.metadata.id3.TextInformationFrame
import androidx.media3.extractor.metadata.vorbis.VorbisComment
import com.music36.app.data.Paroles
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * Les paroles rangées **dans** le fichier audio, relevées au passage par le lecteur.
 *
 * ⚠️ Elles ne se lisent que depuis le service : un `MediaController` reçoit les pistes sans leurs
 * étiquettes. D'où ce relais, sur le modèle de [SortieAudio].
 */
@UnstableApi
object ParolesEtiquetees {
    private val _texte = MutableStateFlow<Pair<String, String>?>(null)

    /** L'URI du morceau, et le texte trouvé dans ses étiquettes. */
    val texte: StateFlow<Pair<String, String>?> = _texte.asStateFlow()

    fun relever(uri: String?, pistes: Tracks) {
        if (uri == null) return
        val trouve = pistes.groups.firstNotNullOfOrNull { groupe ->
            (0 until groupe.length).firstNotNullOfOrNull { i ->
                groupe.getTrackFormat(i).metadata?.let(::parolesDe)
            }
        } ?: return
        _texte.value = uri to trouve
    }

    internal fun parolesDe(etiquettes: Metadata): String? =
        (0 until etiquettes.length()).firstNotNullOfOrNull { i ->
            when (val entree = etiquettes.get(i)) {
                is VorbisComment -> entree.value.takeIf {
                    entree.key.uppercase() in setOf("LYRICS", "SYNCEDLYRICS", "UNSYNCEDLYRICS")
                }
                is TextInformationFrame ->
                    entree.values.firstOrNull()?.takeIf { entree.id == "USLT" }
                is BinaryFrame -> if (entree.id == "USLT") decoderUslt(entree.data) else null
                else -> null
            }?.takeIf { it.isNotBlank() && it.length <= Paroles.TAILLE_MAXIMALE }
        }

    /** Cadre ID3 « USLT » : encodage, langue sur trois lettres, description, puis le texte. */
    internal fun decoderUslt(octets: ByteArray): String? {
        if (octets.size < 5) return null
        val large = octets[0].toInt() == 1 || octets[0].toInt() == 2
        val jeu = when (octets[0].toInt()) {
            1 -> Charsets.UTF_16
            2 -> Charsets.UTF_16BE
            3 -> Charsets.UTF_8
            else -> Charsets.ISO_8859_1
        }
        val pas = if (large) 2 else 1
        var i = 4
        while (i + pas <= octets.size) {
            if (octets[i].toInt() == 0 && (!large || octets[i + 1].toInt() == 0)) {
                val debut = i + pas
                return String(octets, debut, octets.size - debut, jeu).trim('\u0000').trim()
            }
            i += pas
        }
        return null
    }
}
