package com.music36.app.ui.retro

import androidx.media3.common.util.UnstableApi
import com.music36.app.ui.ActionsUi
import com.music36.app.visuels.Demande
import com.music36.app.visuels.DossierDImages
import com.music36.app.visuels.RAYONS_DIAPORAMA
import com.music36.app.visuels.Visuel

/** Les durées proposées pour une image, en secondes. */
private val DUREES = listOf(4, 6, 8, 12, 20, 30)

/** Les menus des grandes animations : un rayon, les variantes de l'une d'elles, les images à montrer. */
@UnstableApi
internal fun entreesVisuels(
    niveau: NiveauExtra, actions: ActionsUi,
    ouvrir: (NiveauRetro) -> Unit, agir: (ActionRetro) -> Unit
): List<EntreeRetro> {
    val depot = actions.depot
    val reglages = depot.etatReglages.value
    val enVue = reglages.vueLecteur == AnimationRetro.VISUEL.ordinal
    val ici = reglages.demandeVisuelle
    fun choisir(d: Demande) = agir(ActionRetro.ChoisirVisuel(d.texte))

    fun variante(v: Visuel, n: Int, detail: String?) = Demande.Une(v, n).let { d ->
        EntreeRetro(v.variantes[n], detail = detail, valeur = if (enVue && ici == d) "choisie" else null) {
            choisir(d)
        }
    }

    return when (niveau) {
        is NiveauExtra.RayonVisuels -> Demande.duRayon(niveau.famille).map { d ->
            val la = enVue && Demande.memeAnimation(d, ici)
            // Le mot « Automatique » des scènes dit déjà tout ; ailleurs, on précise ce que l'on verra.
            val variantes = (d as? Demande.Une)?.visuel?.variantes?.size ?: 0
            EntreeRetro(
                d.nom, detail = if (d is Demande.Une) d.visuel.detail else d.nuance,
                valeur = if (!la) null else if (variantes > 0) ici.nuance else "choisie",
                fleche = variantes > 0
            ) { if (variantes > 0) ouvrir(NiveauExtra.Variantes((d as Demande.Une).visuel)) else choisir(d) }
        }

        is NiveauExtra.Variantes -> buildList {
            val v = niveau.visuel
            if (v == Visuel.DIAPORAMA) {
                add(
                    EntreeRetro(
                        "Images à montrer", detail = "Un dossier ou vos pochettes, et leur durée",
                        valeur = reglages.dossierDiaporama.ifEmpty { null }?.let(DossierDImages::nom) ?: "pochettes",
                        fleche = true
                    ) { ouvrir(NiveauExtra.ReglagesDiaporama) }
                )
                add(variante(v, 0, "Un effet différent pour chaque image"))
                for ((n, rayon) in RAYONS_DIAPORAMA.withIndex()) {
                    val la = enVue && ici is Demande.Une && ici.visuel == v && ici.variante in rayon.second
                    add(
                        EntreeRetro(
                            rayon.first, detail = rayon.second.joinToString { v.variantes[it] },
                            valeur = if (la) ici.nuance else null, fleche = true
                        ) { ouvrir(NiveauExtra.EffetsDiaporama(n)) }
                    )
                }
            } else {
                if (v.tourne) {
                    val d = Demande.Une(v, Demande.TOUR)
                    add(
                        EntreeRetro(
                            Demande.NOM_TOUR, detail = "Une autre à chaque passage du morceau",
                            valeur = if (enVue && ici == d) "choisie" else null
                        ) { choisir(d) }
                    )
                }
                v.proposees.forEach { add(variante(v, it, null)) }
            }
        }

        is NiveauExtra.EffetsDiaporama ->
            RAYONS_DIAPORAMA[niveau.rayon].second.map { variante(Visuel.DIAPORAMA, it, null) }

        else -> buildList {
            add(
                EntreeRetro(
                    "Choisir un dossier", detail = "Ses images et celles de ses sous-dossiers",
                    valeur = reglages.dossierDiaporama.ifEmpty { null }?.let(DossierDImages::nom)
                ) { agir(ActionRetro.ChoisirDossierDImages) }
            )
            add(
                EntreeRetro(
                    "Vos pochettes", detail = "Celle du morceau d'abord, puis celles de la bibliothèque",
                    valeur = if (reglages.dossierDiaporama.isEmpty()) "choisi" else null
                ) { depot.choisirDossierDImages("") }
            )
            add(
                EntreeRetro(
                    "Changer d'image", detail = "Sur un temps fort du morceau, ou à la montre",
                    valeur = if (reglages.diaporamaAuRythme) "au rythme" else "à la montre"
                ) { depot.modifierReglages { it.copy(diaporamaAuRythme = !it.diaporamaAuRythme) } }
            )
            add(
                EntreeRetro(
                    "Durée d'une image", detail = "À la montre ; au rythme, jamais plus de trois fois cela",
                    valeur = "${reglages.diaporamaSecondes} s"
                ) {
                    depot.modifierReglages {
                        val suivante = DUREES.firstOrNull { d -> d > it.diaporamaSecondes } ?: DUREES.first()
                        it.copy(diaporamaSecondes = suivante)
                    }
                }
            )
        }
    }
}
