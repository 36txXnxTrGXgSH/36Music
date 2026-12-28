package com.music36.app.jeux

import android.content.Context
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.jeux.arcade.PartieArcade
import java.io.File
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import org.json.JSONObject

/** Le meilleur résultat obtenu sur un titre, pour un jeu, un niveau et une façon de jouer. */
data class Record(val score: Long, val precision: Float, val serie: Int, val etoiles: Int)

/**
 * Les meilleurs résultats, dans un petit fichier de l'application.
 *
 * La molette et les doigts ont chacun les leurs : ce ne sont pas les mêmes partitions.
 */
class Records(contexte: Context, private val portee: CoroutineScope) {
    private val fichier = File(contexte.filesDir, "records.json")
    private val _tous = MutableStateFlow(lire())
    val tous: StateFlow<Map<String, Record>> = _tous.asStateFlow()

    fun de(uri: String, jeu: Jeu, niveau: NiveauJeu, molette: Boolean): Record? =
        _tous.value[cle(uri, jeu, niveau, molette)]

    /** Garde le résultat s'il bat l'ancien. Rend vrai si c'est un record. */
    fun proposer(
        uri: String, jeu: Jeu, niveau: NiveauJeu, molette: Boolean, feuille: Feuille
    ): Boolean {
        if (feuille.score <= (de(uri, jeu, niveau, molette)?.score ?: 0L)) return false
        retenir(
            cle(uri, jeu, niveau, molette),
            Record(feuille.score, feuille.precision, feuille.meilleure, feuille.etoiles)
        )
        return true
    }

    /**
     * Les jeux de balle : aucun titre en cause. `serie` y garde le meilleur combo, `etoiles` le
     * niveau atteint.
     */
    fun deArcade(mode: ModeArcade, assiste: Boolean): Record? = _tous.value[cleArcade(mode, assiste)]

    fun proposerArcade(partie: PartieArcade): Boolean {
        val options = partie.options
        // À l'entraînement, on ne perd jamais : un score n'y veut rien dire.
        if (options.entrainement) return false
        if (partie.score <= (deArcade(partie.mode, options.assiste)?.score ?: 0L)) return false
        retenir(
            cleArcade(partie.mode, options.assiste),
            Record(partie.score, 0f, partie.meilleurCombo, partie.niveau)
        )
        return true
    }

    private fun cleArcade(mode: ModeArcade, assiste: Boolean) =
        "ARCADE|${mode.name}|${if (assiste) "assiste" else "normal"}"

    private fun retenir(cle: String, record: Record) {
        _tous.value += cle to record
        val copie = _tous.value
        portee.launch(Dispatchers.IO) { ecrire(copie) }
    }

    private fun cle(uri: String, jeu: Jeu, niveau: NiveauJeu, molette: Boolean) =
        "${jeu.name}|${niveau.name}|${if (molette) "molette" else "doigts"}|$uri"

    @Synchronized
    private fun ecrire(records: Map<String, Record>) {
        runCatching {
            val json = JSONObject()
            records.forEach { (cle, r) ->
                json.put(cle, JSONObject().put("score", r.score).put("precision", r.precision.toDouble())
                    .put("serie", r.serie).put("etoiles", r.etoiles))
            }
            val brouillon = File(fichier.path + ".tmp")
            brouillon.writeText(json.toString())
            brouillon.renameTo(fichier)
        }
    }

    private fun lire(): Map<String, Record> = runCatching {
        val json = JSONObject(fichier.readText())
        json.keys().asSequence().associateWith { cle ->
            json.getJSONObject(cle).run {
                Record(
                    getLong("score"), getDouble("precision").toFloat(), getInt("serie"),
                    getInt("etoiles")
                )
            }
        }
    }.getOrDefault(emptyMap())
}
