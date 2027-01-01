package com.music36.app.data

import android.content.ContentResolver
import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract
import java.io.File
import kotlinx.coroutines.sync.Mutex

/**
 * Une seule main à la fois sur les playlists.
 *
 * ⚠️ L'analyse et l'utilisateur les modifient chacun de leur côté, en relisant puis en réécrivant la liste
 * entière : sans tour de parole, le dernier à écrire effaçait ce que l'autre venait d'ajouter.
 */
internal val verrouPlaylists = Mutex()

/**
 * Le fichier d'une playlist, tel qu'il était avant une réécriture **qui n'a pas abouti**.
 *
 * ⚠️ Écrire vide d'abord le fichier : téléphone plein ou batterie retirée au mauvais moment, il n'en
 * restait que la moitié, que l'analyse suivante prenait pour une modification de l'utilisateur. Tant que
 * cette copie existe, la base fait foi et l'écriture est à refaire.
 */
internal fun copieAvantEcriture(contexte: Context, id: Long) =
    File(contexte.filesDir, "playlists-en-cours/$id")

/** Les octets d'une playlist, ou `null` si elle ne se lit pas ou ne ressemble pas à une playlist. */
internal fun ContentResolver.lireOctetsPlaylist(uri: Uri): ByteArray? =
    openInputStream(uri)?.use { it.readNBytesCompat(M3u.TAILLE_MAXIMALE + 1) }
        ?.takeIf { it.size <= M3u.TAILLE_MAXIMALE }

/** Le texte d'une playlist : en UTF-8, ou dans le codage de Windows des vieux `.m3u`. */
internal fun ContentResolver.lirePlaylist(uri: Uri): String? =
    lireOctetsPlaylist(uri)?.let(Paroles::decoder)

/** Le document répond-il à cette adresse-là ? */
internal fun ContentResolver.repond(uri: Uri): Boolean = runCatching {
    query(uri, arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID), null, null, null)
        ?.use { it.moveToFirst() } ?: false
}.getOrDefault(false)

/** Le dossier par lequel passe cette adresse est-il autorisé en écriture ? */
internal fun ContentResolver.peutEcrire(uri: Uri): Boolean = runCatching {
    val arbre = DocumentsContract.getTreeDocumentId(uri)
    persistedUriPermissions.any {
        it.isWritePermission && it.uri.authority == uri.authority &&
            DocumentsContract.isTreeUri(it.uri) && DocumentsContract.getTreeDocumentId(it.uri) == arbre
    }
}.getOrDefault(false)
