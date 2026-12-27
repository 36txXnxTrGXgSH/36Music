package com.music36.app

import androidx.room.Room
import androidx.test.core.app.ApplicationProvider
import com.music36.app.data.BaseMusique
import com.music36.app.data.MIGRATIONS
import com.music36.app.data.Playlist
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.runBlocking
import org.junit.After
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Before
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/**
 * Les migrations de la base.
 *
 * ⚠️ L'application employait `fallbackToDestructiveMigration` : la moindre montée de version
 * effaçait **playlists, favoris et compteurs d'écoute** — les seules données qu'aucune réanalyse
 * ne reconstruit. Le filet est désormais ici : une version sans sa migration fait échouer les
 * tests, pas la bibliothèque de l'utilisateur.
 */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class MigrationBaseTest {

    private lateinit var base: BaseMusique

    @Before
    fun ouvrir() {
        base = Room.inMemoryDatabaseBuilder(
            ApplicationProvider.getApplicationContext(),
            BaseMusique::class.java
        ).addMigrations(*MIGRATIONS).allowMainThreadQueries().build()
    }

    @After
    fun fermer() = base.close()

    @Test
    fun `chaque version a sa migration`() {
        // La version N exige N-1 migrations : 1 vers 2, 2 vers 3, et ainsi de suite.
        val version = base.openHelper.readableDatabase.version
        assertEquals(
            "version $version : il manque une migration dans MIGRATIONS",
            version - 1, MIGRATIONS.size
        )
    }

    @Test
    fun `les migrations s'enchainent sans trou`() {
        MIGRATIONS.sortedBy { it.startVersion }.forEachIndexed { index, migration ->
            assertEquals("migration ${index + 1} mal chaînée", index + 1, migration.startVersion)
            assertEquals("migration ${index + 1} mal chaînée", index + 2, migration.endVersion)
        }
    }

    @Test
    fun `l'empreinte d'une playlist se conserve`() = runBlocking {
        // C'est elle qui empêche l'analyse d'écraser une playlist modifiée dans l'application.
        val id = base.playlists().creer(
            Playlist(nom = "Route", dateCreation = 1, source = "content://x", empreinte = "10:20")
        )
        assertEquals("10:20", base.playlists().parId(id)?.empreinte)

        base.playlists().marquerEmpreinte(id, null)
        assertNull(base.playlists().parId(id)?.empreinte)
    }

    /**
     * Une base de la 5.4, avec ses vraies tables, ouverte par la version d'aujourd'hui.
     *
     * Room compare le schéma migré au schéma attendu et lève s'ils diffèrent d'une virgule :
     * ouvrir suffit donc à prouver la migration, et relire prouve que rien ne s'est perdu.
     */
    @Test
    fun `une base de la 5_4 garde tout en passant a la 5_5`() = runBlocking {
        val contexte = ApplicationProvider.getApplicationContext<android.app.Application>()
        val fichier = contexte.getDatabasePath("migration-5-4.db").apply {
            parentFile?.mkdirs()
            delete()
        }
        android.database.sqlite.SQLiteDatabase.openOrCreateDatabase(fichier, null).use { db ->
            SCHEMA_VERSION_2.forEach(db::execSQL)
            db.execSQL("INSERT INTO playlist VALUES (7, 'Route', 1, 'content://x', '10:20')")
            db.execSQL("INSERT INTO playlist_piste VALUES (7, 'content://a', 0)")
            db.execSQL("INSERT INTO favori VALUES ('content://a', 5)")
            db.execSQL("INSERT INTO statistique VALUES ('content://a', 42, 9, 0)")
            db.version = 2
        }
        val migree = Room.databaseBuilder(contexte, BaseMusique::class.java, fichier.name)
            .addMigrations(*MIGRATIONS).allowMainThreadQueries().build()
        try {
            val playlist = migree.playlists().parId(7)!!
            assertEquals("Route", playlist.nom)
            assertEquals("10:20", playlist.empreinte)
            assertNull(playlist.regles)
            assertEquals(1, migree.playlists().liens(7).size)
            assertEquals(42, migree.statistiques().parUri("content://a")?.lectures)
            assertEquals(true, migree.favoris().estFavori("content://a"))

            // Remettre les compteurs à zéro ne doit pas emporter les notes.
            migree.notes().enregistrer(com.music36.app.data.NotePiste("content://a", 4, 1))
            migree.statistiques().toutEffacer()
            assertEquals(4, migree.notes().toutes().first().single().note)
        } finally {
            migree.close()
        }
    }

    private companion object {
        val SCHEMA_VERSION_2 = listOf(
            "CREATE TABLE `piste` (`uri` TEXT NOT NULL, `racine` TEXT NOT NULL, `dossier` TEXT NOT NULL, " +
                "`nomFichier` TEXT NOT NULL, `titre` TEXT NOT NULL, `artiste` TEXT NOT NULL, " +
                "`album` TEXT NOT NULL, `artisteAlbum` TEXT NOT NULL, `genre` TEXT NOT NULL, " +
                "`annee` INTEGER NOT NULL, `numeroPiste` INTEGER NOT NULL, `disque` INTEGER NOT NULL, " +
                "`duree` INTEGER NOT NULL, `taille` INTEGER NOT NULL, `dateFichier` INTEGER NOT NULL, " +
                "`dateAjout` INTEGER NOT NULL, `format` TEXT NOT NULL, `debit` INTEGER NOT NULL, " +
                "`echantillonnage` INTEGER NOT NULL, `bits` INTEGER NOT NULL, `canaux` INTEGER NOT NULL, " +
                "`pochette` TEXT, PRIMARY KEY(`uri`))",
            "CREATE INDEX `index_piste_album` ON `piste` (`album`)",
            "CREATE INDEX `index_piste_artiste` ON `piste` (`artiste`)",
            "CREATE INDEX `index_piste_dossier` ON `piste` (`dossier`)",
            "CREATE INDEX `index_piste_racine` ON `piste` (`racine`)",
            "CREATE TABLE `racine` (`uri` TEXT NOT NULL, `nom` TEXT NOT NULL, `dateAjout` INTEGER NOT NULL, " +
                "`active` INTEGER NOT NULL, PRIMARY KEY(`uri`))",
            "CREATE TABLE `favori` (`uri` TEXT NOT NULL, `dateAjout` INTEGER NOT NULL, PRIMARY KEY(`uri`))",
            "CREATE TABLE `playlist` (`id` INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL, `nom` TEXT NOT NULL, " +
                "`dateCreation` INTEGER NOT NULL, `source` TEXT, empreinte TEXT)",
            "CREATE TABLE `playlist_piste` (`playlistId` INTEGER NOT NULL, `uri` TEXT NOT NULL, " +
                "`position` INTEGER NOT NULL, PRIMARY KEY(`playlistId`, `position`))",
            "CREATE INDEX `index_playlist_piste_playlistId` ON `playlist_piste` (`playlistId`)",
            "CREATE INDEX `index_playlist_piste_uri` ON `playlist_piste` (`uri`)",
            "CREATE TABLE `statistique` (`uri` TEXT NOT NULL, `lectures` INTEGER NOT NULL, " +
                "`derniereLecture` INTEGER NOT NULL, `reprise` INTEGER NOT NULL, PRIMARY KEY(`uri`))"
        )
    }
}
