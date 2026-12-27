package com.music36.app

import com.music36.app.data.ChampRegle
import com.music36.app.data.ContexteRegles
import com.music36.app.data.MODELES_INTELLIGENTS
import com.music36.app.data.NatureChamp
import com.music36.app.data.OperateurRegle
import com.music36.app.data.OrdreIntelligent
import com.music36.app.data.Piste
import com.music36.app.data.Regle
import com.music36.app.data.ReglesIntelligentes
import com.music36.app.data.Statistique
import com.music36.app.data.etoiles
import com.music36.app.data.valeursProposees
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Les règles des playlists intelligentes, et leur format partagé avec 36MusicPC. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class PlaylistsIntelligentesTest {

    private val jour = ContexteRegles.JOUR
    private val maintenant = 1_000 * jour

    private fun piste(
        titre: String, artiste: String = "Neoni", genre: String = "Pop", annee: Int = 2020,
        format: String = "FLAC", ajout: Long = maintenant - 100 * jour, artisteAlbum: String = artiste
    ) = Piste(
        uri = "content://t/$titre", racine = "content://t", dossier = "Musique/$genre",
        nomFichier = "$titre.flac", titre = titre, artiste = artiste, album = "Album",
        artisteAlbum = artisteAlbum, genre = genre, annee = annee, numeroPiste = 1, disque = 1,
        duree = 180_000, taille = 1, dateFichier = 1, dateAjout = ajout, format = format,
        debit = 900, echantillonnage = 44_100, bits = 16, canaux = 2
    )

    private val a = piste("Déluge", artiste = "Les Éclairs", genre = "Rock", annee = 2005)
    private val b = piste("Braise", genre = "Pop", annee = 2015, format = "MP3")
    private val c = piste("Comète", ajout = maintenant - 5 * jour, annee = 0, artisteAlbum = "Les Éclairs")
    private val toutes = listOf(a, b, c)
    private val contexte = ContexteRegles(
        statistiques = mapOf(
            a.uri to Statistique(a.uri, lectures = 12, derniereLecture = maintenant - 200 * jour),
            b.uri to Statistique(b.uri, lectures = 3, derniereLecture = maintenant - 2 * jour)
        ),
        favoris = setOf(a.uri), notes = mapOf(b.uri to 5, a.uri to 2), maintenant = maintenant
    )

    private fun titres(vararg r: Regle, toutes: Boolean = true) =
        ReglesIntelligentes(toutes = toutes, regles = r.toList())
            .evaluer(this.toutes, contexte).map { it.titre }.toSet()

    private fun regle(champ: ChampRegle, op: OperateurRegle, v: String) = Regle(champ, op, v)

    @Test
    fun `les textes ignorent la casse et les accents`() {
        assertEquals(setOf("Déluge"), titres(regle(ChampRegle.GENRE, OperateurRegle.EST, "rock")))
        assertEquals(setOf("Déluge"), titres(regle(ChampRegle.TITRE, OperateurRegle.CONTIENT, "DELU")))
        // L'artiste de l'album compte autant que celui du titre.
        assertEquals(
            setOf("Déluge", "Comète"),
            titres(regle(ChampRegle.ARTISTE, OperateurRegle.EST, "les eclairs"))
        )
    }

    @Test
    fun `les regles se combinent en tout ou en une seule`() {
        val annee = regle(ChampRegle.ANNEE, OperateurRegle.SUPERIEUR, "2010")
        val favori = regle(ChampRegle.FAVORI, OperateurRegle.EST, "oui")
        assertEquals(emptySet<String>(), titres(annee, favori))
        assertEquals(setOf("Déluge", "Braise"), titres(annee, favori, toutes = false))
    }

    @Test
    fun `un titre jamais ecoute compte comme tres ancien`() {
        assertEquals(
            setOf("Déluge", "Comète"),
            titres(regle(ChampRegle.DERNIERE_ECOUTE, OperateurRegle.SUPERIEUR, "90"))
        )
    }

    @Test
    fun `une information inconnue ne satisfait que les negations`() {
        // Comète n'a pas d'année ; le tempo n'est mesuré que par l'application PC.
        assertEquals(
            setOf("Braise"), titres(regle(ChampRegle.ANNEE, OperateurRegle.EST, "2015"))
        )
        assertTrue("Comète" in titres(regle(ChampRegle.ANNEE, OperateurRegle.N_EST_PAS, "2015")))
        assertTrue(titres(regle(ChampRegle.TEMPO, OperateurRegle.SUPERIEUR, "1")).isEmpty())
        // Une valeur illisible ne retient rien, plutôt que tout.
        assertTrue(titres(regle(ChampRegle.NOTE, OperateurRegle.SUPERIEUR, "abc")).isEmpty())
    }

    @Test
    fun `l'ordre et la limite s'appliquent`() {
        fun ordre(o: OrdreIntelligent, n: Int? = null) =
            ReglesIntelligentes(ordre = o, limite = n).evaluer(toutes, contexte).map { it.titre }
        assertEquals(listOf("Braise", "Déluge", "Comète"), ordre(OrdreIntelligent.MIEUX_NOTES))
        assertEquals(listOf("Déluge", "Braise", "Comète"), ordre(OrdreIntelligent.PLUS_ECOUTES))
        assertEquals(listOf("Comète"), ordre(OrdreIntelligent.AJOUTES_RECEMMENT, 1))
        // « Au hasard » ne rebat pas les cartes à chaque lecture de l'écran.
        assertEquals(ordre(OrdreIntelligent.HASARD), ordre(OrdreIntelligent.HASARD))
        assertEquals(3, ordre(OrdreIntelligent.HASARD).toSet().size)
    }

    @Test
    fun `les regles survivent a l'enregistrement`() {
        MODELES_INTELLIGENTS.forEach {
            assertEquals(it.nom, it.regles, ReglesIntelligentes.depuis(it.regles.enTexte()))
        }
        assertNull(ReglesIntelligentes.depuis(null))
        assertNull(ReglesIntelligentes.depuis("n'importe quoi"))
        assertNull(
            "une règle inconnue ne doit pas être oubliée en silence",
            ReglesIntelligentes.depuis(
                """{"match_all":true,"rules":[{"field":"inconnu","op":"is","value":"1"}]}"""
            )
        )
    }

    @Test
    fun `une playlist ecrite par 36MusicPC se relit telle quelle`() {
        // Le JSON exact de `SmartRules` côté PC (serde, snake_case).
        val pc = """{"match_all":true,"rules":[{"field":"played_days","op":"greater",""" +
            """"value":"30"},{"field":"bpm","op":"less","value":"120"}],"limit":50,"order":"random"}"""
        val lues = ReglesIntelligentes.depuis(pc)!!
        assertEquals(ChampRegle.DERNIERE_ECOUTE, lues.regles[0].champ)
        assertEquals(ChampRegle.TEMPO, lues.regles[1].champ)
        assertEquals(50, lues.limite)
        assertEquals(OrdreIntelligent.HASARD, lues.ordre)
        assertEquals(lues, ReglesIntelligentes.depuis(lues.enTexte()))
    }

    @Test
    fun `chaque champ propose des valeurs a choisir a la molette`() {
        ChampRegle.entries.filter { it.disponible && it != ChampRegle.TITRE }.forEach {
            assertTrue(it.libelle, valeursProposees(it, toutes).isNotEmpty())
        }
        NatureChamp.entries.forEach { assertTrue(OperateurRegle.pour(it).isNotEmpty()) }
    }

    @Test
    fun `les etoiles`() {
        assertEquals("★★★☆☆", etoiles(3))
        assertEquals("★★★★★", etoiles(9))
        assertEquals("", etoiles(0))
    }
}
