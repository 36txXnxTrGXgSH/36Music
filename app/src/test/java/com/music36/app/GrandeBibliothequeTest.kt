package com.music36.app

import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.BaseMusique
import com.music36.app.data.M3u
import com.music36.app.data.Piste
import com.music36.app.data.Tri
import com.music36.app.data.enAlbums
import com.music36.app.data.enArtistes
import com.music36.app.data.rechercher
import com.music36.app.data.trier
import kotlin.system.measureTimeMillis
import kotlinx.coroutines.runBlocking
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * Cinquante mille titres : dix fois une grosse bibliothèque.
 *
 * Les plafonds sont larges — un ordinateur chargé ne doit pas faire échouer la suite — mais un
 * parcours devenu quadratique les dépasserait de cent fois. Les durées s'impriment.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34], application = android.app.Application::class)
class GrandeBibliothequeTest {

    private val pistes = List(50_000) { i ->
        Piste(
            uri = "content://x/tree/m/document/m%2F$i", racine = "content://x", dossier = "Musique/D${i / 500}",
            nomFichier = "Titre ${i % 40_000}.mp3", titre = "Été numéro $i", artiste = "Artiste ${i % 3_000}",
            album = "Album ${i / 12}", artisteAlbum = "Artiste ${i / 12 % 3_000}", genre = "Rock",
            annee = 1960 + i % 60, numeroPiste = i % 12, disque = 1, duree = 200_000, taille = 5_000_000,
            dateFichier = i.toLong(), dateAjout = i.toLong(), format = "MP3", debit = 320,
            echantillonnage = 44_100, bits = 0, canaux = 2
        )
    }

    private fun <T> sousLeSeuil(quoi: String, plafond: Long, bloc: () -> T): T {
        var rendu: T
        val ms = measureTimeMillis { rendu = bloc() }
        println("GRANDE BIBLIOTHEQUE | $quoi | $ms ms")
        assertTrue("$quoi : $ms ms", ms < plafond)
        return rendu
    }

    @Test
    fun `chercher, trier et regrouper cinquante mille titres`() {
        val trouves = sousLeSeuil("recherche", 3_000) { pistes.rechercher("ete 49999") }
        assertEquals(1, trouves.size)
        sousLeSeuil("tri par titre", 6_000) { pistes.trier(Tri.entries.first(), true) }
        assertEquals(3_000, sousLeSeuil("artistes", 6_000) { pistes.enArtistes() }.size)
        sousLeSeuil("albums", 6_000) { pistes.enAlbums() }
    }

    @Test
    fun `une playlist de dix mille lignes se rapproche des titres`() {
        val texte = buildString { for (i in 0 until 10_000) appendLine("D${i / 500}/Titre $i.mp3") }
        val uris = sousLeSeuil("m3u de 10 000 lignes", 3_000) { M3u.resoudre(texte, pistes) }
        assertEquals(10_000, uris.size)
        // Les noms portés par deux dossiers se départagent par le chemin.
        assertEquals(pistes[42].uri, uris[42])
    }

    @Test
    fun `la base avale et rend cinquante mille titres`() = runBlocking {
        val base = Room.inMemoryDatabaseBuilder(
            ApplicationProvider.getApplicationContext(), BaseMusique::class.java
        ).allowMainThreadQueries().build()
        try {
            sousLeSeuil("insertion par lots de 200", 30_000) {
                runBlocking { pistes.chunked(200).forEach { base.pistes().inserer(it) } }
            }
            assertEquals(50_000, sousLeSeuil("lecture complète", 15_000) {
                runBlocking { base.pistes().toutesMaintenant() }
            }.size)
            sousLeSeuil("empreintes d'une racine", 10_000) {
                runBlocking { base.pistes().empreintes("content://x") }
            }
            for (requete in listOf(
                "SELECT uri, dateFichier, taille, dateAjout FROM piste WHERE racine = 'x'",
                "SELECT * FROM piste WHERE uri = 'x'",
                "SELECT * FROM playlist_piste WHERE playlistId = 1 ORDER BY position"
            )) {
                val plan = base.openHelper.readableDatabase.query("EXPLAIN QUERY PLAN $requete").use {
                    it.moveToFirst()
                    it.getString(it.columnCount - 1)
                }
                println("GRANDE BIBLIOTHEQUE | plan | $plan")
                assertTrue("$requete : $plan", "INDEX" in plan)
            }
        } finally {
            base.close()
        }
    }
}
