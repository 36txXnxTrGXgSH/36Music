package com.music36.app.ui.retro

import com.music36.app.data.FormatExport

/**
 * Ce qui attend le retour du sélecteur d'Android.
 *
 * ⚠️ Tenu par l'application et non par l'écran : pendant que le sélecteur est ouvert, Android peut recréer
 * l'écran (fenêtre partagée, appareil déplié, mémoire reprise). La demande s'y perdait, et la playlist de
 * trois cents titres se créait vide. Trop long pour un état sauvegardé : il déborderait.
 */
internal class DemandesEnAttente {
    private var titres: List<String>? = null
    private var deplacement: List<String>? = null
    private var export: Pair<FormatExport, List<Long>>? = null

    fun ranger(uris: List<String>) { titres = uris }
    fun deplacer(uris: List<String>) { deplacement = uris }
    fun exporter(format: FormatExport, ids: List<Long>) { export = format to ids }

    /** Rendues une fois ; `null` : l'application a été fermée entre-temps. */
    fun titresARanger() = titres.also { titres = null }
    fun fichiersADeplacer() = deplacement.also { deplacement = null }
    fun playlistsAExporter() = export.also { export = null }

    companion object {
        const val PERDUE = "Android a fermé l'écran entre-temps : recommencez, rien n'a été fait"
    }
}
