package com.music36.app.visuels

import android.content.Context
import android.net.Uri
import android.provider.DocumentsContract

/** Le dossier d'images choisi pour le diaporama, lu par le sélecteur d'Android : aucune permission. */
object DossierDImages {
    private const val LE_PLUS = 3_000
    private const val PROFONDEUR = 4

    /** Les images du dossier et de ses sous-dossiers, mêlées. Vide s'il n'est plus accessible. */
    fun lister(contexte: Context, dossier: String): List<String> {
        val arbre = Uri.parse(dossier)
        val images = ArrayList<String>()
        fun lire(id: String, profondeur: Int) {
            val sous = ArrayList<String>()
            runCatching {
                contexte.contentResolver.query(
                    DocumentsContract.buildChildDocumentsUriUsingTree(arbre, id),
                    arrayOf(
                        DocumentsContract.Document.COLUMN_DOCUMENT_ID,
                        DocumentsContract.Document.COLUMN_MIME_TYPE
                    ), null, null, null
                )?.use { c ->
                    while (c.moveToNext() && images.size < LE_PLUS) {
                        val enfant = c.getString(0)
                        val sorte = c.getString(1).orEmpty()
                        if (sorte == DocumentsContract.Document.MIME_TYPE_DIR) sous += enfant
                        else if (sorte.startsWith("image/") && !sorte.contains("svg")) images +=
                            DocumentsContract.buildDocumentUriUsingTree(arbre, enfant).toString()
                    }
                }
            }
            if (profondeur < PROFONDEUR) for (s in sous) if (images.size < LE_PLUS) lire(s, profondeur + 1)
        }
        runCatching { lire(DocumentsContract.getTreeDocumentId(arbre), 0) }
        return images.shuffled()
    }

    /** Son nom, pour le menu. */
    fun nom(dossier: String): String = runCatching {
        DocumentsContract.getTreeDocumentId(Uri.parse(dossier)).substringAfter(':').substringAfterLast('/')
    }.getOrNull()?.ifBlank { null } ?: "dossier choisi"
}
