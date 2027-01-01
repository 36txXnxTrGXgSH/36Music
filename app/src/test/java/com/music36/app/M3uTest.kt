package com.music36.app

import com.music36.app.data.EtatReglages
import com.music36.app.data.M3u
import com.music36.app.data.Paroles
import com.music36.app.data.Piste
import com.music36.app.data.ReglageNumerique
import com.music36.app.data.dossierDuDocument
import com.music36.app.data.cheminRelatif
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

/** L'écriture d'un `.m3u8` : ce qui s'y écrit se relit, ici comme ailleurs. */
class M3uTest {

    private fun piste(nom: String, titre: String = nom) = Piste(
        uri = "content://x/$nom", racine = "content://x", dossier = "Music", nomFichier = nom, titre = titre,
        artiste = "A", album = "B", artisteAlbum = "A", genre = "", annee = 0, numeroPiste = 1, disque = 1,
        duree = 61_000, taille = 1, dateFichier = 1, dateAjout = 1, format = "MP3", debit = 0,
        echantillonnage = 44_100, bits = 16, canaux = 2
    )

    private fun reecrire(ancien: String, pistes: List<Piste>, contenu: List<Piste>): String {
        val parUri = pistes.associateBy { it.uri }
        return M3u.reecrire("N", M3u.lire(ancien, M3u.index(pistes), "Music"), contenu.map { it.uri }) {
            M3u.lignesDe(parUri.getValue(it), parUri.getValue(it).nomFichier)
        }
    }

    @Test
    fun `un fichier qui commence par un diese se relit`() {
        val crush = piste("#1 Crush.flac")
        val texte = reecrire("", listOf(crush), listOf(crush))
        assertTrue(texte, "\n./#1 Crush.flac\n" in texte)
        assertEquals(listOf(crush.uri), M3u.resoudre(texte, listOf(crush)))
    }

    @Test
    fun `un retour a la ligne dans une etiquette ne cree pas d'entree`() {
        val p = piste("a.mp3", titre = "Un\r\nDeux\rTrois")
        val texte = reecrire("", listOf(p), listOf(p))
        assertEquals(4, texte.trim().lines().size)
        assertTrue(texte, "A - Un Deux Trois" in texte)
    }

    @Test
    fun `une ligne inconnue suit le titre qu'elle suivait`() {
        val (a, b, c) = listOf(piste("a.mp3"), piste("b.mp3"), piste("c.mp3"))
        val ancien = "debut.ogg\na.mp3\napres-a.ogg\nb.mp3\n# note de c\nc.mp3\n"
        fun chemins(contenu: List<Piste>) = reecrire(ancien, listOf(a, b, c), contenu)
            .lines().filter { it.isNotBlank() && !it.startsWith("#EXT") && !it.startsWith("#PLAYLIST") }
        assertEquals(
            listOf("debut.ogg", "# note de c", "c.mp3", "a.mp3", "apres-a.ogg", "b.mp3"), chemins(listOf(c, a, b))
        )
        // Le titre parti, ce qui le suivait reste derrière le précédent.
        assertEquals(listOf("debut.ogg", "apres-a.ogg", "b.mp3", "# note de c"), chemins(listOf(b)))
        // Deux fois le même titre : chacun garde ce qui le suit.
        val double = reecrire("a.mp3\nx.ogg\na.mp3\ny.ogg\n", listOf(a), listOf(a, a))
        assertEquals(listOf("a.mp3", "x.ogg", "a.mp3", "y.ogg"), double.lines().filter { it.isNotBlank() && it[0] != '#' })
    }

    @Test
    fun `retirer le premier titre garde la remarque posee en tete`() {
        val (a, b) = listOf(piste("a.mp3"), piste("b.mp3"))
        val texte = reecrire("# Playlist de Paul\n#EXTGRP:Rock\na.mp3\nb.mp3\n", listOf(a, b), listOf(b))
        assertTrue(texte, "# Playlist de Paul" in texte)
        assertTrue("propre au titre parti : $texte", "#EXTGRP" !in texte)
    }

    @Test
    fun `un nom qui commence par une espace ne se dedouble pas`() {
        val p = piste(" Intro.mp3")
        val une = reecrire("", listOf(p), listOf(p))
        assertEquals(une, reecrire(une, listOf(p), listOf(p)))
        assertEquals(listOf(p.uri), M3u.resoudre(une, listOf(p)))
    }

    @Test
    fun `une ligne mal codee n'abime pas les autres`() {
        val octets = "Été.mp3\n".toByteArray() + "Noël.mp3\n".toByteArray(charset("windows-1252")) + "Œuvre.mp3".toByteArray()
        assertEquals("Été.mp3\nNoël.mp3\nŒuvre.mp3", Paroles.decoder(octets))
        assertEquals("Été\nÀ", Paroles.decoder("Été\nÀ".toByteArray(charset("windows-1252"))))
    }

    @Test
    fun `un chemin ecrit comme une adresse se reconnait`() {
        val p = piste("Mon titre 100%.mp3")
        assertEquals(listOf(p.uri), M3u.resoudre("file:///storage/Music/Mon%20titre%20100%25.mp3", listOf(p)))
        assertEquals(listOf(p.uri), M3u.resoudre("Music/Mon titre 100%.mp3", listOf(p)))
    }

    @Test
    fun `une playlist a la racine d'une carte ecrit des chemins justes`() {
        assertEquals("1A2B-3C4D:", dossierDuDocument("1A2B-3C4D:Liste.m3u8"))
        assertEquals("X:Music", dossierDuDocument("X:Music/a.mp3"))
        assertEquals(
            "Music/a.flac", cheminRelatif(dossierDuDocument("1A2B-3C4D:Liste.m3u8"), "1A2B-3C4D:Music/a.flac")
        )
    }

    @Test
    fun `la vitesse monte et redescend cran par cran`() {
        val v = ReglageNumerique.VITESSE
        var reglages = EtatReglages(vitesse = 0.5f)
        repeat(40) { reglages = v.appliquer(reglages, v.valeurDe(reglages) + v.pas) }
        assertEquals(2.5f, reglages.vitesse, 0.001f)
        repeat(40) { reglages = v.appliquer(reglages, v.valeurDe(reglages) - v.pas) }
        assertEquals(0.5f, reglages.vitesse, 0.001f)
    }
}
