package com.music36.app.jeux.arcade

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.exp
import kotlin.math.sin

/**
 * Les bruits du jeu, calculés plutôt que livrés, et posés **par-dessus** la musique.
 *
 * ⚠️ Aucune demande de priorité audio : elle mettrait le morceau en pause au premier rebond.
 */
class Bruitages(contexte: Context) {
    private val bassin = SoundPool.Builder().setMaxStreams(6).setAudioAttributes(
        AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
    ).build()
    private val sons: Map<Fait, Int>

    init {
        val dossier = File(contexte.cacheDir, "bruitages-1").apply { mkdirs() }
        sons = Fait.entries.associateWith { fait ->
            val fichier = File(dossier, "${fait.name}.wav")
            if (!fichier.exists()) fichier.writeBytes(wav(onde(fait)))
            bassin.load(fichier.path, 1)
        }
    }

    fun jouer(fait: Fait, combo: Int) {
        // La gamme monte avec le combo : on entend la série sans regarder le compteur.
        val hauteur = if (fait == Fait.BRISEE) GAMME[(combo - 1).coerceIn(0, 7)] else 1f
        val force = if (fait == Fait.MUR) 0.22f else 0.45f
        sons[fait]?.let { bassin.play(it, force, force, 1, 0, hauteur) }
    }

    fun fermer() = bassin.release()

    internal companion object {
        const val TAUX = 22_050
        private val GAMME = floatArrayOf(1f, 1.122f, 1.26f, 1.498f, 1.682f, 1.888f, 1.95f, 2f)

        /** Des notes (fréquence, durée en secondes) jouées l'une après l'autre. */
        private fun notes(fait: Fait): List<Pair<Float, Float>> = when (fait) {
            Fait.RAQUETTE -> listOf(196f to 0.07f)
            Fait.MUR -> listOf(880f to 0.03f)
            Fait.CHOC -> listOf(330f to 0.08f)
            Fait.BRISEE -> listOf(523f to 0.13f)
            Fait.BONUS -> listOf(659f to 0.07f, 784f to 0.07f, 1_047f to 0.14f)
            Fait.BOUCLIER -> listOf(294f to 0.06f, 440f to 0.12f)
            Fait.PERDUE -> listOf(330f to 0.11f, 247f to 0.11f, 165f to 0.22f)
            Fait.LANCER -> listOf(392f to 0.05f, 587f to 0.08f)
            Fait.NIVEAU -> listOf(523f to 0.09f, 659f to 0.09f, 784f to 0.09f, 1_047f to 0.28f)
            Fait.FIN -> listOf(392f to 0.16f, 330f to 0.16f, 262f to 0.16f, 196f to 0.36f)
        }

        fun onde(fait: Fait): ShortArray {
            val suite = notes(fait).map { (frequence, duree) ->
                val n = (duree * TAUX).toInt()
                ShortArray(n) { i ->
                    val t = i / TAUX.toFloat()
                    val phase = 2f * PI.toFloat() * frequence * t
                    val timbre = sin(phase) + 0.35f * sin(phase * 2f) + 0.18f * sin(phase * 3f)
                    // Attaque de 2 ms et extinction complète : ni clic au début, ni à la fin.
                    val enveloppe = minOf(1f, t / 0.002f, (duree - t) / 0.004f) * exp(-3.2f * t / duree)
                    (timbre / 1.53f * enveloppe * 28_000f).toInt().toShort()
                }
            }
            return suite.fold(ShortArray(0)) { a, b -> a + b }
        }

        private fun wav(onde: ShortArray): ByteArray {
            val octets = onde.size * 2
            return ByteBuffer.allocate(44 + octets).order(ByteOrder.LITTLE_ENDIAN).apply {
                put("RIFF".toByteArray()); putInt(36 + octets); put("WAVEfmt ".toByteArray())
                putInt(16); putShort(1); putShort(1); putInt(TAUX); putInt(TAUX * 2)
                putShort(2); putShort(16); put("data".toByteArray()); putInt(octets)
                onde.forEach { putShort(it) }
            }.array()
        }
    }
}
