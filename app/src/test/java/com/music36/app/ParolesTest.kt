package com.music36.app

import androidx.media3.common.util.UnstableApi
import com.music36.app.data.LigneParoles
import com.music36.app.data.MotifTolerant
import com.music36.app.data.Paroles
import com.music36.app.data.ReglageNumerique
import com.music36.app.data.EtatReglages
import com.music36.app.data.texteDeTonalite
import com.music36.app.lecture.BoucleAB
import com.music36.app.lecture.ParolesEtiquetees
import com.music36.app.lecture.attenteAvantRetour
import com.music36.app.lecture.hauteurDe
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** Paroles, boucle A/B, tonalité et recherche tolérante : la partie qui se vérifie sans écran. */
@UnstableApi
class ParolesTest {

    @Test
    fun `un lrc ordinaire`() {
        val p = Paroles.lire("[ar:Neoni]\n[00:12.50]Un\n[00:10]Zéro\n[01:02.345]Deux\n")!!
        assertTrue(p.synchronisees)
        assertEquals(
            listOf(LigneParoles(10_000, "Zéro"), LigneParoles(12_500, "Un"), LigneParoles(62_345, "Deux")),
            p.lignes
        )
        assertEquals(-1, p.ligneA(9_999))
        assertEquals(0, p.ligneA(10_000))
        assertEquals(1, p.ligneA(62_344))
        assertEquals(2, p.ligneA(999_999))
    }

    @Test
    fun `refrain repete, decalage et reperes par mot`() {
        val p = Paroles.lire("[offset:500]\n[00:10.00][00:20.00]<00:10.00>Re <00:10.50>frain")!!
        assertEquals(listOf(9_500L, 19_500L), p.lignes.map { it.instant })
        assertEquals("Re frain", p.lignes[0].texte)
    }

    @Test
    fun `un simple texte se lit sans se suivre`() {
        val p = Paroles.lire("\n\nPremière\n\n[Refrain]\nSeconde\n\n")!!
        assertFalse(p.synchronisees)
        assertEquals(listOf("Première", "", "[Refrain]", "Seconde"), p.lignes.map { it.texte })
        assertEquals(-1, p.ligneA(5_000))
        assertNull(Paroles.lire("  \n \n"))
    }

    @Test
    fun `les vieux encodages gardent leurs accents`() {
        assertEquals("été", Paroles.decoder("été".toByteArray(Charsets.UTF_8)))
        assertEquals("été", Paroles.decoder("été".toByteArray(charset("windows-1252"))))
        assertEquals("été", Paroles.decoder("\uFEFFété".toByteArray(Charsets.UTF_16LE)))
    }

    @Test
    fun `le fichier de paroles porte le nom du morceau`() {
        assertEquals("primary:Music/A.B/01. Titre.lrc",
            Paroles.documentsVoisins("primary:Music/A.B/01. Titre.flac").first())
    }

    @Test
    fun `les paroles d'une etiquette ID3`() {
        val latin = byteArrayOf(0) + "fra".toByteArray() + "desc".toByteArray() + 0 +
            "Bonjour".toByteArray()
        assertEquals("Bonjour", ParolesEtiquetees.decoderUslt(latin))
        val large = byteArrayOf(1) + "fra".toByteArray() + byteArrayOf(-1, -2, 0, 0) +
            byteArrayOf(-1, -2) + "Été".toByteArray(Charsets.UTF_16LE)
        assertEquals("Été", ParolesEtiquetees.decoderUslt(large))
        assertNull(ParolesEtiquetees.decoderUslt(byteArrayOf(0, 1)))
    }

    @Test
    fun `la boucle remet les points dans l'ordre`() {
        val b = BoucleAB("u", 10_000)
        assertFalse(b.complete)
        assertEquals(BoucleAB("u", 10_000, 20_000), b.avecFin(20_000))
        // Posée à l'envers : le point le plus tôt est le début.
        assertEquals(BoucleAB("u", 4_000, 10_000), b.avecFin(4_000))
        // Trop court pour s'entendre.
        assertEquals(10_500L, b.avecFin(10_100).fin)
        // Un début déplacé après la fin rend la fin caduque.
        assertNull(b.avecFin(20_000).avecDebut(30_000).fin)
    }

    @Test
    fun `le retour au debut se cale sur la fin et la vitesse`() {
        val b = BoucleAB("u", 0, 10_000)
        assertEquals(1_000L, attenteAvantRetour(b, "u", 9_000, 1f))
        assertEquals(500L, attenteAvantRetour(b, "u", 9_000, 2f))
        assertEquals(0L, attenteAvantRetour(b, "u", 12_000, 1f))
        assertNull(attenteAvantRetour(b, "autre", 12_000, 1f))
        assertNull(attenteAvantRetour(BoucleAB("u", 0), "u", 12_000, 1f))
    }

    @Test
    fun `la tonalite`() {
        assertEquals(1f, hauteurDe(0f), 0f)
        assertEquals(2f, hauteurDe(12f), 0.0001f)
        assertEquals("d'origine", texteDeTonalite(0f))
        assertEquals("+2 demi-tons", texteDeTonalite(2f))
        assertEquals("−0,5 demi-ton", texteDeTonalite(-0.5f))
        val r = ReglageNumerique.TONALITE.appliquer(EtatReglages(), -0.5f)
        assertEquals(-0.5f, r.tonalite, 0f)
    }

    @Test
    fun `la recherche pardonne une faute, pas n'importe quoi`() {
        assertTrue(MotifTolerant("eminen").correspond("Eminem"))
        assertTrue(MotifTolerant("emniem").correspond("Eminem — Lose Yourself"))
        assertTrue(MotifTolerant("metalica").correspond("Metallica"))
        assertFalse(MotifTolerant("rap").correspond("Rat"))
        assertFalse(MotifTolerant("abba").correspond("Metallica"))
        assertFalse(MotifTolerant("emin*").correspond("Emynem"))
    }
}
