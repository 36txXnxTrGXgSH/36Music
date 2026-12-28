package com.music36.app

import androidx.media3.common.util.UnstableApi
import com.music36.app.lecture.positionApresDeplacement
import com.music36.app.lecture.positionApresRetrait
import com.music36.app.lecture.resteAEcouter
import kotlin.random.Random
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** La file affichée et celle du lecteur ne commencent pas au même endroit : tout passe par des positions. */
@UnstableApi
class FileAttenteTest {

    @Test
    fun `une position suit son titre apres un retrait`() {
        val hasard = Random(36)
        repeat(300) {
            val file = (0 until 12).toList()
            val retire = hasard.nextInt(12)
            val apres = file.toMutableList().apply { removeAt(retire) }
            for (p in file) {
                val ou = positionApresRetrait(p, retire)
                if (p == retire) assertNull(ou) else assertEquals(p, apres[ou!!])
            }
        }
    }

    @Test
    fun `une position suit son titre apres un deplacement`() {
        val hasard = Random(36)
        repeat(300) {
            val file = (0 until 12).toList()
            val de = hasard.nextInt(12)
            val vers = hasard.nextInt(12)
            val apres = file.toMutableList().apply { add(vers, removeAt(de)) }
            for (p in file) assertEquals("$de vers $vers", p, apres[positionApresDeplacement(p, de, vers)])
        }
    }

    @Test
    fun `la fin du titre tient compte de la vitesse et de la position`() {
        assertEquals(60_000L, resteAEcouter(100_000, 40_000, 1f))
        assertEquals(30_000L, resteAEcouter(100_000, 40_000, 2f))
        assertEquals(120_000L, resteAEcouter(100_000, 40_000, 0.5f))
        assertEquals(0L, resteAEcouter(100_000, 100_500, 1f))
        assertNull("durée encore inconnue", resteAEcouter(-9_223_372_036_854_775_807, 0, 1f))
    }

    @Test
    fun `le melange ne favorise aucune place et ne perd aucun titre`() {
        // Le tirage de `jouer` : `shuffled()` de Kotlin, un Fisher-Yates.
        val titres = 10
        val tours = 20_000
        val compte = Array(titres) { IntArray(titres) }
        val hasard = Random(36)
        repeat(tours) {
            val tire = (0 until titres).shuffled(hasard)
            assertEquals(titres, tire.toSet().size)
            tire.forEachIndexed { place, titre -> compte[titre][place]++ }
        }
        val attendu = tours / titres.toDouble()
        val khi2 = compte.sumOf { ligne -> ligne.sumOf { (it - attendu) * (it - attendu) / attendu } }
        // 81 degrés de liberté : 126 n'est dépassé qu'une fois sur mille par un tirage honnête.
        assertTrue("khi² = $khi2", khi2 < 126)
    }
}
