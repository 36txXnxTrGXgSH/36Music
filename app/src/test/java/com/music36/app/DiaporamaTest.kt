package com.music36.app

import android.content.ContentProvider
import android.content.ContentValues
import android.database.Cursor
import android.database.MatrixCursor
import android.graphics.Bitmap
import android.net.Uri
import android.provider.DocumentsContract
import androidx.activity.ComponentActivity
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.LocalActions
import com.music36.app.ui.retro.imagesDuDiaporama
import com.music36.app.visuels.Bloc36
import com.music36.app.visuels.Diaporama
import com.music36.app.visuels.Instant
import com.music36.app.visuels.LecteurDImages
import java.io.File
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowContentResolver

/** Le diaporama devant un dossier réel : lent à lire, ou mêlé de fichiers qu'Android ne sait pas ouvrir. */
@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34])
@UnstableApi
class DiaporamaTest {
    @get:Rule val regle = createAndroidComposeRule<ComponentActivity>()
    private val app get() = ApplicationProvider.getApplicationContext<Music36App>()

    @Before
    fun couperLeService() {
        org.robolectric.Shadows.shadowOf(ApplicationProvider.getApplicationContext<android.app.Application>())
            .declareActionUnbindable("androidx.media3.session.MediaSessionService")
    }

    private fun image(nom: String) = File(app.cacheDir, nom).also { f ->
        f.outputStream().use {
            Bitmap.createBitmap(32, 32, Bitmap.Config.ARGB_8888).compress(Bitmap.CompressFormat.PNG, 100, it)
        }
    }.path

    @Test
    fun `des images illisibles dans le dossier n'arretent pas le diaporama`() {
        val lecteur = LecteurDImages(app, 64)
        val diaporama = Diaporama(lecteur).apply { secondes = 1f; auRythme = false }
        diaporama.ouvrir(listOf(image("un.png"), File(app.cacheDir, "absente.tiff").path, image("deux.png")))
        val e = Instant().apply { dt = 0.25f; variante = 1 }
        val u = FloatArray(Bloc36.NOMBRES)
        val vues = LinkedHashSet<Long>()
        val limite = System.currentTimeMillis() + 15_000
        // Deux images par tour, un raté : douze changements passent par six ratés.
        while (vues.size < 12 && System.currentTimeMillis() < limite) {
            diaporama.avancer(e, u, false) { true }?.let { vues += it.maintenant.id }
            Thread.sleep(2)
        }
        lecteur.fermer()
        assertEquals("changements d'image", 12, vues.size)
    }

    @Test
    fun `aucune image ne se dit qu'une fois le dossier lu`() {
        val lecteur = LecteurDImages(app, 64)
        val diaporama = Diaporama(lecteur)
        diaporama.ouvrir(null)
        assertFalse("le dossier se lit", diaporama.vide)
        diaporama.ouvrir(emptyList())
        assertTrue("le dossier est vide", diaporama.vide)
        lecteur.fermer()
    }

    /** Un dossier qui ne répond que lorsqu'on le laisse faire. */
    private class DossierLent(private val reponse: CountDownLatch) : ContentProvider() {
        override fun onCreate() = true
        override fun query(u: Uri, p: Array<out String>?, s: String?, a: Array<out String>?, t: String?): Cursor {
            reponse.await(10, TimeUnit.SECONDS)
            return MatrixCursor(
                arrayOf(DocumentsContract.Document.COLUMN_DOCUMENT_ID, DocumentsContract.Document.COLUMN_MIME_TYPE)
            ).apply { addRow(arrayOf("photos/a.jpg", "image/jpeg")) }
        }
        override fun getType(uri: Uri): String? = null
        override fun insert(uri: Uri, v: ContentValues?): Uri? = null
        override fun delete(uri: Uri, s: String?, a: Array<out String>?) = 0
        override fun update(uri: Uri, v: ContentValues?, s: String?, a: Array<out String>?) = 0
    }

    @Test
    fun `un dossier qu'on lit encore n'est pas un dossier sans image`() {
        val reponse = CountDownLatch(1)
        ShadowContentResolver.registerProviderInternal("essai.lent", DossierLent(reponse))
        val dossier = DocumentsContract.buildTreeDocumentUri("essai.lent", "photos").toString()
        var images: List<String>? = listOf("pas encore composé")
        regle.setContent {
            CompositionLocalProvider(LocalActions provides ActionsUi(app, {}, {}, {}, {})) {
                images = imagesDuDiaporama(true, dossier, null)
            }
        }
        regle.waitForIdle()
        assertNull("on ne sait pas encore", images)
        reponse.countDown()
        regle.waitUntil(10_000) { images?.size == 1 }
        assertTrue(images!!.single().endsWith("a.jpg"))
    }
}
