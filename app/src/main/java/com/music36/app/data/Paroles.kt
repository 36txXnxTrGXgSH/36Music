package com.music36.app.data

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Une ligne de paroles, et l'instant où elle se chante (en millisecondes). */
data class LigneParoles(val instant: Long, val texte: String)

/**
 * Les paroles d'un morceau.
 *
 * [synchronisees] dit si les instants veulent dire quelque chose : un simple texte se lit, il ne
 * se suit pas.
 */
data class Paroles(val synchronisees: Boolean, val lignes: List<LigneParoles>) {

    /** La ligne chantée à cet instant, ou −1 avant la première. */
    fun ligneA(position: Long): Int {
        if (!synchronisees) return -1
        var bas = 0
        var haut = lignes.size
        while (bas < haut) {
            val milieu = (bas + haut) ushr 1
            if (lignes[milieu].instant <= position) bas = milieu + 1 else haut = milieu
        }
        return bas - 1
    }

    companion object {
        /** Au-delà, ce n'est pas un fichier de paroles : on ne le charge pas en mémoire. */
        const val TAILLE_MAXIMALE = 1 shl 20
        private const val LIGNES_MAXIMALES = 20_000

        private val REPERE = Regex("""^\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?]""")
        private val ETIQUETTE = Regex("""^\[([a-zA-Z#]+):(.*)]$""")
        private val MOT = Regex("""<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>""")

        /**
         * Lit un `.lrc`, ou un texte ordinaire.
         *
         * Une même ligne peut porter plusieurs repères (un refrain) : elle est alors répétée à
         * chacun. Les repères **par mot** (`<01:02.3>`) sont acceptés et effacés du texte.
         */
        fun lire(texte: String): Paroles? {
            val datees = ArrayList<LigneParoles>()
            val simples = ArrayList<LigneParoles>()
            var decalage = 0L
            for (brute in texte.removePrefix("\uFEFF").lineSequence().take(LIGNES_MAXIMALES)) {
                var reste = brute.trim()
                val etiquette = ETIQUETTE.find(reste)
                if (etiquette != null) {
                    if (etiquette.groupValues[1].equals("offset", ignoreCase = true)) {
                        decalage = etiquette.groupValues[2].trim().toLongOrNull() ?: 0L
                    }
                    continue
                }
                val instants = ArrayList<Long>(1)
                while (true) {
                    val repere = REPERE.find(reste) ?: break
                    val (minutes, secondes, fraction) = repere.destructured
                    val ms = if (fraction.isEmpty()) 0L
                    else fraction.padEnd(3, '0').toLong()
                    instants += minutes.toLong() * 60_000 + secondes.toLong() * 1_000 + ms
                    reste = reste.substring(repere.range.last + 1).trimStart()
                }
                val propre = MOT.replace(reste, "").trim()
                if (instants.isEmpty()) simples += LigneParoles(0, propre)
                instants.forEach { if (datees.size < LIGNES_MAXIMALES) datees += LigneParoles(it, propre) }
            }
            if (datees.isNotEmpty()) {
                // ⚠️ Un décalage positif **avance** les paroles : c'est la convention du format.
                return Paroles(
                    synchronisees = true,
                    lignes = datees.map { it.copy(instant = (it.instant - decalage).coerceAtLeast(0)) }
                        .sortedBy { it.instant }
                )
            }
            val utiles = simples.dropWhile { it.texte.isEmpty() }.dropLastWhile { it.texte.isEmpty() }
            return if (utiles.isEmpty()) null else Paroles(synchronisees = false, lignes = utiles)
        }

        /**
         * Décode les octets d'un `.lrc` ou d'un `.m3u` : UTF-8, sinon l'encodage Windows des vieux fichiers.
         *
         * ⚠️ Décidé **ligne par ligne** : une seule ligne ajoutée par un vieux logiciel faisait relire tout le
         * fichier en codage Windows, et la playlist perdait tous ses titres accentués.
         */
        fun decoder(octets: ByteArray): String = when {
            octets.size >= 2 && octets[0] == 0xFF.toByte() && octets[1] == 0xFE.toByte() ->
                String(octets, 2, octets.size - 2, Charsets.UTF_16LE)
            octets.size >= 2 && octets[0] == 0xFE.toByte() && octets[1] == 0xFF.toByte() ->
                String(octets, 2, octets.size - 2, Charsets.UTF_16BE)
            else -> enUtf8(octets) ?: buildString {
                var debut = 0
                while (debut < octets.size) {
                    var fin = debut
                    while (fin < octets.size && octets[fin] != '\n'.code.toByte()) fin++
                    val ligne = octets.copyOfRange(debut, minOf(fin + 1, octets.size))
                    append(enUtf8(ligne) ?: String(ligne, charset("windows-1252")))
                    debut = fin + 1
                }
            }
        }

        private fun enUtf8(octets: ByteArray): String? = runCatching {
            Charsets.UTF_8.newDecoder().decode(java.nio.ByteBuffer.wrap(octets)).toString()
        }.getOrNull()

        /** `Musique/Album/01 Titre.flac` → `Musique/Album/01 Titre.lrc`. */
        fun documentsVoisins(documentId: String): List<String> {
            val nom = documentId.substringAfterLast('/')
            val base = if ('.' in nom) documentId.substringBeforeLast('.') else documentId
            return listOf("$base.lrc", "$base.LRC", "$base.txt")
        }
    }
}

/**
 * Cherche les paroles posées **à côté** du fichier : même dossier, même nom, extension `.lrc`.
 *
 * Aucune recherche sur internet : l'application n'a pas de permission réseau. Lecture seule, et
 * dans les seuls dossiers que l'utilisateur a autorisés.
 */
suspend fun parolesVoisines(contexte: Context, piste: Piste): Paroles? = withContext(Dispatchers.IO) {
    val uri = Uri.parse(piste.uri)
    val document = runCatching { DocumentsContract.getDocumentId(uri) }.getOrNull()
        ?: return@withContext null
    Paroles.documentsVoisins(document).firstNotNullOfOrNull { voisin ->
        runCatching {
            val cible = DocumentsContract.buildDocumentUriUsingTree(uri, voisin)
            contexte.contentResolver.openInputStream(cible)?.use { flux ->
                val octets = flux.readNBytesCompat(Paroles.TAILLE_MAXIMALE + 1)
                if (octets.size > Paroles.TAILLE_MAXIMALE) null
                else Paroles.lire(Paroles.decoder(octets))
            }
        }.getOrNull()
    }
}

/** `InputStream.readNBytes` n'existe qu'à partir d'Android 13. */
internal fun java.io.InputStream.readNBytesCompat(maximum: Int): ByteArray {
    val sortie = java.io.ByteArrayOutputStream()
    val tampon = ByteArray(8_192)
    while (sortie.size() < maximum) {
        val lus = read(tampon, 0, minOf(tampon.size, maximum - sortie.size()))
        if (lus < 0) break
        sortie.write(tampon, 0, lus)
    }
    return sortie.toByteArray()
}
