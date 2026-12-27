package com.music36.app

import androidx.media3.common.util.UnstableApi
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.ChampRegle
import com.music36.app.data.OperateurRegle
import com.music36.app.data.OrdreIntelligent
import com.music36.app.data.Piste
import com.music36.app.data.Regle
import com.music36.app.data.ReglesIntelligentes
import android.os.Looper
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.Shadows.shadowOf
import org.robolectric.annotation.Config

/** Une playlist intelligente suit les notes toute seule, et ne se remplit jamais à la main. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
@UnstableApi
class DepotIntelligentTest {

    private fun piste(nom: String) = Piste(
        uri = "content://intelligente/$nom", racine = "content://intelligente", dossier = "M",
        nomFichier = "$nom.flac", titre = nom, artiste = "A", album = "B", artisteAlbum = "A",
        genre = "", annee = 0, numeroPiste = 1, disque = 1, duree = 1_000, taille = 1,
        dateFichier = 1, dateAjout = 1, format = "FLAC", debit = 0, echantillonnage = 44_100,
        bits = 16, canaux = 2
    )

    @Test
    fun `elle se remplit et se vide avec les notes`() = runBlocking {
        val depot = ApplicationProvider.getApplicationContext<Music36App>().depot
        val (x, y) = piste("x") to piste("y")
        depot.base.pistes().inserer(listOf(x, y))
        val regles = ReglesIntelligentes(
            regles = listOf(Regle(ChampRegle.NOTE, OperateurRegle.SUPERIEUR, "3"))
        )
        val id = depot.creerPlaylistIntelligente("Mieux notés", regles)
        val autre = depot.creerPlaylistIntelligente("Mieux notés", regles)
        assertEquals("Mieux notés 2", depot.base.playlists().parId(autre)?.nom)

        // Les flux du dépôt vivent sur le fil principal, celui-là même que le test occupe : il
        // faut lui rendre la main pour qu'ils avancent.
        fun attendre(vararg titres: String) {
            val limite = System.currentTimeMillis() + 10_000
            var vus: List<String>? = null
            while (System.currentTimeMillis() < limite) {
                shadowOf(Looper.getMainLooper()).idle()
                vus = depot.playlists.value.firstOrNull { it.playlist.id == id }
                    ?.pistes?.map { it.titre }
                if (vus == titres.toList()) return
                Thread.sleep(20)
            }
            assertEquals(titres.toList(), vus)
        }
        depot.noter(x.uri, 5)
        depot.noter(y.uri, 3)
        attendre("x")
        depot.noter(y.uri, 4)
        depot.modifierRegles(id) { it.copy(ordre = OrdreIntelligent.MIEUX_NOTES) }
        attendre("x", "y")
        depot.noter(x.uri, 0)
        attendre("y")

        val ajout = depot.ajouterAPlaylist(id, listOf(x.uri))
        assertEquals(0, ajout.ajoutees)
        assertTrue(depot.base.playlists().liens(id).isEmpty())
        // Les titres n'y sont pas « rangés » : ils restent signalés comme sans playlist.
        assertTrue(y.uri !in depot.urisEnPlaylist.value)
    }
}
