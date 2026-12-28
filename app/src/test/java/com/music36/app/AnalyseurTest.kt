package com.music36.app

import android.content.ContentProvider
import android.content.ContentValues
import android.content.Intent
import android.database.Cursor
import android.database.MatrixCursor
import android.net.Uri
import android.os.ParcelFileDescriptor
import android.provider.DocumentsContract
import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.Analyseur
import com.music36.app.data.BaseMusique
import com.music36.app.data.EtatReglages
import com.music36.app.data.Racine
import com.music36.app.data.aDisparu
import com.music36.app.data.estSous
import com.music36.app.data.resumeAnalyse
import java.io.File
import java.io.FileNotFoundException
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.Robolectric
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Une carte SD de papier : des fichiers par identifiant, que l'on peut retirer d'un geste. */
class FausseCarte : ContentProvider() {
    /** Identifiant → (contenu, date). Un dossier a un contenu nul. */
    val fichiers = sortedMapOf<String, Pair<String?, Long>>()
    var retiree = false
    val muets = mutableSetOf<String>()

    override fun query(
        uri: Uri, colonnes: Array<out String>?, s: String?, a: Array<out String>?, t: String?
    ): Cursor {
        val id = DocumentsContract.getDocumentId(uri)
        if (retiree || id in muets) throw FileNotFoundException(id).let { IllegalArgumentException(it) }
        val voulus = colonnes!!.toList().toTypedArray()
        val curseur = MatrixCursor(voulus)
        fun ajouter(cle: String) {
            val (contenu, date) = fichiers.getValue(cle)
            curseur.addRow(voulus.map {
                when (it) {
                    DocumentsContract.Document.COLUMN_DOCUMENT_ID -> cle
                    DocumentsContract.Document.COLUMN_DISPLAY_NAME -> cle.substringAfterLast('/')
                    DocumentsContract.Document.COLUMN_MIME_TYPE ->
                        if (contenu == null) DocumentsContract.Document.MIME_TYPE_DIR else "application/octet-stream"
                    DocumentsContract.Document.COLUMN_SIZE -> contenu?.length?.toLong() ?: 0L
                    else -> date
                }
            })
        }
        if (uri.lastPathSegment == "children") {
            if (id !in fichiers) throw IllegalArgumentException("$id n'existe pas")
            fichiers.keys.filter { it.substringBeforeLast('/', "") == id }.forEach(::ajouter)
        } else {
            if (id !in fichiers) throw IllegalArgumentException("$id n'existe pas")
            ajouter(id)
        }
        return curseur
    }

    override fun openFile(uri: Uri, mode: String): ParcelFileDescriptor {
        val contenu = fichiers[DocumentsContract.getDocumentId(uri)]?.first
        if (retiree || contenu == null) throw FileNotFoundException("$uri")
        val copie = File.createTempFile("carte", null, context!!.cacheDir).apply { writeText(contenu) }
        return ParcelFileDescriptor.open(copie, ParcelFileDescriptor.MODE_READ_ONLY)
    }

    override fun onCreate() = true
    override fun getType(uri: Uri): String? = null
    override fun insert(uri: Uri, v: ContentValues?): Uri? = null
    override fun delete(uri: Uri, s: String?, a: Array<out String>?) = 0
    override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<out String>?) = 0
}

/** L'analyse des dossiers : ce qu'elle relit, ce qu'elle garde, et surtout ce qu'elle n'efface pas. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class AnalyseurTest {

    private val contexte get() = ApplicationProvider.getApplicationContext<android.app.Application>()
    private lateinit var carte: FausseCarte
    private lateinit var base: BaseMusique
    private lateinit var analyseur: Analyseur
    private val arbre = DocumentsContract.buildTreeDocumentUri(AUTORITE, "1A2B-3C4D:Music")

    @Before
    fun preparer() = runBlocking<Unit> {
        carte = Robolectric.buildContentProvider(FausseCarte::class.java).create(AUTORITE).get()
        carte.fichiers["1A2B-3C4D:Music"] = null to 1L
        carte.fichiers["1A2B-3C4D:Music/Live"] = null to 1L
        carte.fichiers["1A2B-3C4D:Music/a.mp3"] = "aaa" to 10L
        carte.fichiers["1A2B-3C4D:Music/b.flac"] = "bbbb" to 10L
        carte.fichiers["1A2B-3C4D:Music/Live/c.ogg"] = "cc" to 10L
        carte.fichiers["1A2B-3C4D:Music/Liste.m3u"] = "\uFEFFa.mp3\nLive/c.ogg\n" to 10L
        contexte.contentResolver.takePersistableUriPermission(arbre, Intent.FLAG_GRANT_READ_URI_PERMISSION)
        base = Room.inMemoryDatabaseBuilder(contexte, BaseMusique::class.java).allowMainThreadQueries().build()
        base.racines().ajouter(Racine(uri = arbre.toString(), nom = "Carte", dateAjout = 1))
        analyseur = Analyseur(contexte, base)
        scanner()
    }

    @After
    fun fermer() = base.close()

    private suspend fun scanner() = analyseur.analyser(EtatReglages(dureeMinimale = 0)).let { analyseur.etat.value }
    private suspend fun noms() = base.pistes().toutesMaintenant().map { it.nomFichier }.sorted()

    @Test
    fun `la premiere analyse trouve les titres, les sous-dossiers et la playlist`() = runBlocking<Unit> {
        assertEquals(listOf("a.mp3", "b.flac", "c.ogg"), noms())
        val liste = base.playlists().toutesMaintenant().single()
        assertEquals("Liste", liste.nom)
        assertEquals(2, base.playlists().liens(liste.id).size)
    }

    @Test
    fun `une seconde analyse ne relit que ce qui a change`() = runBlocking<Unit> {
        carte.fichiers["1A2B-3C4D:Music/a.mp3"] = "plus long" to 20L
        carte.fichiers["1A2B-3C4D:Music/d.mp3"] = "d" to 20L
        val bilan = scanner()
        assertEquals("un fichier modifié et un nouveau", 2, bilan.fichiersLus)
        assertEquals(1, bilan.ajoutees)
        assertEquals(0, bilan.retirees)
        assertEquals(0, scanner().fichiersLus)
    }

    @Test
    fun `un fichier vraiment efface quitte la bibliotheque`() = runBlocking<Unit> {
        carte.fichiers.remove("1A2B-3C4D:Music/b.flac")
        carte.fichiers.remove("1A2B-3C4D:Music/Liste.m3u")
        val bilan = scanner()
        assertEquals(1, bilan.retirees)
        assertEquals(1, bilan.playlistsRetirees)
        assertEquals(listOf("a.mp3", "c.ogg"), noms())
    }

    @Test
    fun `retirer la carte SD n'efface ni les titres ni les playlists`() = runBlocking<Unit> {
        val avant = base.pistes().toutesMaintenant().associate { it.uri to it.dateAjout }
        carte.retiree = true
        val bilan = scanner()
        assertEquals(avant, base.pistes().toutesMaintenant().associate { it.uri to it.dateAjout })
        assertEquals("Liste", base.playlists().toutesMaintenant().single().nom)
        assertEquals(0, bilan.retirees)
        assertTrue(resumeAnalyse(bilan), "titres gardés : Carte" in resumeAnalyse(bilan))
        // La carte revient : rien à relire, rien en double.
        carte.retiree = false
        assertEquals(0, scanner().fichiersLus)
        assertEquals(3, noms().size)
    }

    @Test
    fun `un sous-dossier muet garde les siens, le reste se met a jour`() = runBlocking<Unit> {
        carte.muets += "1A2B-3C4D:Music/Live"
        carte.fichiers.remove("1A2B-3C4D:Music/a.mp3")
        assertEquals(1, scanner().retirees)
        assertEquals(listOf("b.flac", "c.ogg"), noms())
    }

    @Test
    fun `on ne dit disparu que si le support repond`() {
        val liste = DocumentsContract.buildDocumentUriUsingTree(arbre, "1A2B-3C4D:Music/Liste.m3u")
        // Une playlist créée par « Enregistrer sous » n'a pas d'arbre dans son adresse.
        val seule = DocumentsContract.buildDocumentUri(AUTORITE, "1A2B-3C4D:Music/Liste.m3u")
        val r = contexte.contentResolver
        assertFalse(r.aDisparu(liste) || r.aDisparu(seule))
        carte.retiree = true
        assertFalse("carte retirée : on ne sait pas", r.aDisparu(liste) || r.aDisparu(seule))
        carte.retiree = false
        carte.fichiers.remove("1A2B-3C4D:Music/Liste.m3u")
        assertTrue(r.aDisparu(liste) && r.aDisparu(seule))
    }

    @Test
    fun `un dossier contient les siens, pas son voisin au nom plus long`() {
        assertTrue(estSous("X:Music/a.mp3", "X:Music"))
        assertTrue(estSous("X:a.mp3", "X:"))
        assertFalse(estSous("X:Musiques/a.mp3", "X:Music"))
        assertFalse(estSous("Y:a.mp3", "X:"))
    }

    private companion object {
        const val AUTORITE = "com.music36.fausse.carte"
    }
}
