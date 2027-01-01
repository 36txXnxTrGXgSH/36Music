package com.music36.app

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Intent
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.Bundle
import android.os.ParcelFileDescriptor
import android.provider.DocumentsContract
import java.io.File
import java.io.FileNotFoundException
import java.nio.charset.Charset

/**
 * Une carte SD de papier : des fichiers par identifiant, que l'on peut retirer d'un geste.
 *
 * Elle se comporte comme le fournisseur d'Android là où l'application s'appuie dessus : adresse renvoyée
 * par un déplacement, refus des adresses isolées, droit d'écrire manquant, écriture coupée.
 */
class FausseCarte : ContentProvider() {
    /** Identifiant → (contenu, date). Un dossier a un contenu nul. */
    val fichiers = sortedMapOf<String, Pair<String?, Long>>()
    var retiree = false
    val muets = mutableSetOf<String>()

    /** Le codage des fichiers qui ne sont pas en UTF-8. */
    val codages = mutableMapOf<String, Charset>()

    /** Après un redémarrage ou un changement de nom : seules les adresses passant par un dossier répondent. */
    var adressesIsoleesRefusees = false
    var lectureSeule = false

    /** Une écriture s'arrête après tant de caractères : mémoire pleine, batterie retirée. */
    var coupure: Int? = null
    var ouvertures = 0
    private var horloge = 1_000L

    private val ecritures = mutableMapOf<String, File>()

    /** Un fichier posé depuis l'ordinateur : ce que l'application y avait écrit ne compte plus. */
    fun poser(id: String, contenu: String, date: Long) {
        ecritures.remove(id)
        fichiers[id] = contenu to date
    }

    /** Le contenu d'un fichier, écritures comprises. */
    fun texte(id: String): String? = aJour()[id]?.first

    private fun aJour() = fichiers.also {
        ecritures.forEach { (id, fichier) ->
            val ecrit = fichier.readText().let { t -> coupure?.let(t::take) ?: t }
            if (id in it && it[id]?.first != ecrit) it[id] = ecrit to ++horloge
        }
        if (coupure != null) ecritures.clear()
    }

    private fun verifier(uri: Uri): String {
        if (adressesIsoleesRefusees && !DocumentsContract.isTreeUri(uri)) throw SecurityException("$uri")
        return DocumentsContract.getDocumentId(uri)
    }

    private fun dossierDe(id: String) =
        if ('/' in id) id.substringBeforeLast('/') else id.substringBefore(':') + ":"

    override fun query(
        uri: Uri, colonnes: Array<out String>?, s: String?, a: Array<out String>?, t: String?
    ): Cursor {
        val id = verifier(uri)
        if (retiree || id in muets) throw FileNotFoundException(id).let { IllegalArgumentException(it) }
        val carte = aJour()
        val voulus = colonnes!!.toList().toTypedArray()
        val curseur = MatrixCursor(voulus)
        fun ajouter(cle: String) {
            val (contenu, date) = carte.getValue(cle)
            curseur.addRow(voulus.map {
                when (it) {
                    DocumentsContract.Document.COLUMN_DOCUMENT_ID -> cle
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME -> cle.substringAfterLast('/').substringAfter(':')
                    DocumentsContract.Document.COLUMN_MIME_TYPE ->
                        if (contenu == null) DocumentsContract.Document.MIME_TYPE_DIR else "application/octet-stream"
                    DocumentsContract.Document.COLUMN_SIZE -> contenu?.length?.toLong() ?: 0L
                    else -> date
                }
            })
        }
        if (id !in carte) throw IllegalArgumentException("$id n'existe pas")
        if (uri.lastPathSegment == "children") carte.keys.filter { it != id && dossierDe(it) == id }.forEach(::ajouter)
        else ajouter(id)
        return curseur
    }

    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
        val id = verifier(uri)
        val contenu = aJour()[id]?.first
        if (retiree || contenu == null) throw FileNotFoundException("$uri")
        val copie = File.createTempFile("carte", null, context!!.cacheDir)
        if ('w' in mode) {
            if (lectureSeule) throw SecurityException("lecture seule : $uri")
            // Sans « t », l'ancien contenu reste derrière ce qu'on écrit : c'est ce que fait Android.
            copie.writeText(if ('t' in mode) "" else contenu)
            ecritures[id] = copie
            return ParcelFileDescriptor.open(copie, ParcelFileDescriptor.MODE_READ_WRITE)
        }
        ouvertures++
        copie.writeText(contenu, codages[id] ?: Charsets.UTF_8)
        return ParcelFileDescriptor.open(copie, ParcelFileDescriptor.MODE_READ_ONLY)
    }

    @Suppress("DEPRECATION")
    override fun call(methode: String, arg: String?, extras: Bundle?): Bundle {
        val uri = extras!!.getParcelable<Uri>("uri")!!
        val id = verifier(uri)
        val carte = aJour()
        if (lectureSeule) throw SecurityException("lecture seule : $uri")
        if (id !in carte) throw FileNotFoundException(id).let { IllegalArgumentException(it) }
        fun rendre(nouveau: String) = Bundle().apply {
            putParcelable(
                "uri",
                if (DocumentsContract.isTreeUri(uri)) DocumentsContract.buildDocumentUriUsingTree(uri, nouveau)
                else DocumentsContract.buildDocumentUri(uri.authority, nouveau)
            )
        }
        fun libre(dossier: String, nom: String): String {
            val debut = if (dossier.endsWith(":")) dossier else "$dossier/"
            return generateSequence(0) { it + 1 }
                .map { n -> debut + if (n == 0) nom else "${nom.substringBeforeLast('.')} ($n).${nom.substringAfterLast('.')}" }
                .first { it !in carte }
        }
        fun changer(nouveau: String) = rendre(nouveau).also {
            carte[nouveau] = carte.remove(id)!!
            ecritures.remove(id)?.let { ecritures[nouveau] = it }
        }
        val nom = extras.getString(DocumentsContract.Document.COLUMN_DISPLAY_NAME).orEmpty()
        return when (methode) {
            "android:createDocument" -> rendre(libre(id, nom).also { carte[it] = "" to ++horloge })
            "android:renameDocument" -> changer(libre(dossierDe(id), nom))
            "android:moveDocument" -> {
                // Comme Android : l'arrivée doit être l'adresse d'un document, pas celle d'un dossier choisi.
                val arrivee = DocumentsContract.getDocumentId(
                    extras.getParcelable<Uri>("android.content.extra.TARGET_URI")!!
                )
                changer(libre(arrivee, id.substringAfterLast('/')))
            }
            "android:deleteDocument" -> Bundle().also { carte.remove(id); ecritures.remove(id) }
            else -> throw UnsupportedOperationException(methode)
        }
    }

    /** Autorise ce dossier, comme le sélecteur d'Android. */
    fun autoriser(dossier: String, ecriture: Boolean = true): Uri {
        val arbre = DocumentsContract.buildTreeDocumentUri(AUTORITE, dossier)
        context!!.contentResolver.takePersistableUriPermission(
            arbre,
            Intent.FLAG_GRANT_READ_URI_PERMISSION or
                if (ecriture) Intent.FLAG_GRANT_WRITE_URI_PERMISSION else 0
        )
        return arbre
    }

    override fun onCreate() = true
    override fun getType(uri: Uri): String? = null
    override fun insert(uri: Uri, v: ContentValues?): Uri? = null
    override fun delete(uri: Uri, s: String?, a: Array<out String>?) = 0
    override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<out String>?) = 0

    companion object {
        const val AUTORITE = "com.music36.fausse.carte"
    }
}
