package com.music36.app.ui.retro

import androidx.media3.common.util.UnstableApi
import com.music36.app.data.EtatReglages
import com.music36.app.data.Mots
import com.music36.app.data.Particules
import com.music36.app.data.PlaceMots
import com.music36.app.data.ProfondeurMots
import com.music36.app.data.QuandMots
import com.music36.app.ui.ActionsUi
import com.music36.app.visuels.Demande
import com.music36.app.visuels.DossierDImages
import com.music36.app.visuels.EFFETS_DE_TEXTE
import com.music36.app.visuels.POLICES
import com.music36.app.visuels.RAYONS_DIAPORAMA
import com.music36.app.visuels.RAYONS_TEXTE
import com.music36.app.visuels.STYLES_TEXTE
import com.music36.app.visuels.Visuel

/** Les durées proposées pour une image, en secondes. */
private val DUREES = listOf(4, 6, 8, 12, 20, 30)
/** Les coups de basse entre deux mots, et leurs tailles en pour cent. */
private val BASSES = listOf(4, 8, 16, 32, 64)
private val TAILLES = listOf(70, 85, 100, 120, 140)

/** Les menus des grandes animations : un rayon, les variantes de l'une d'elles, les images à montrer. */
@UnstableApi
internal fun entreesVisuels(
    niveau: NiveauExtra, actions: ActionsUi,
    ouvrir: (NiveauRetro) -> Unit, agir: (ActionRetro) -> Unit
): List<EntreeRetro> {
    val depot = actions.depot
    val reglages = depot.etatReglages.value
    val enVue = reglages.animationEnVue(true) == AnimationRetro.VISUEL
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
                add(entreeParticules(reglages, ouvrir))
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
            } else if (v == Visuel.TEXTE) {
                add(
                    EntreeRetro(
                        "Les mots", detail = motsChoisis(reglages.mots), valeur = "régler", fleche = true
                    ) { ouvrir(NiveauExtra.MotsAnimes) }
                )
                add(variante(v, 0, "Un autre effet à chaque mot"))
                for ((n, rayon) in RAYONS_TEXTE.withIndex()) {
                    val la = enVue && ici is Demande.Une && ici.visuel == v && ici.variante in rayon.second
                    add(rayonDeTexte(n, if (la) ici.nuance else null) { ouvrir(NiveauExtra.EffetsTexte(n, true)) })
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

        is NiveauExtra.EffetsTexte -> RAYONS_TEXTE[niveau.rayon].second.map {
            if (niveau.animation) variante(Visuel.TEXTE, it, null) else effetDesMots(actions, it, null)
        }

        NiveauExtra.MotsAnimes -> reglagesDesMots(actions, ouvrir, agir)

        NiveauExtra.EffetsDesMots -> buildList {
            add(effetDesMots(actions, 0, "Un autre à chaque mot"))
            for ((n, rayon) in RAYONS_TEXTE.withIndex()) {
                val la = STYLES_TEXTE[reglages.mots.effet.coerceIn(STYLES_TEXTE.indices)]
                add(rayonDeTexte(n, la.takeIf { reglages.mots.effet in rayon.second }) {
                    ouvrir(NiveauExtra.EffetsTexte(n, false))
                })
            }
        }

        NiveauExtra.PolicesDesMots -> (-1..POLICES.lastIndex).map { n ->
            EntreeRetro(
                POLICES.getOrNull(n)?.nom ?: "Celle de l'effet",
                detail = when {
                    n < 0 -> "Chaque effet a la sienne"
                    n == POLICES.lastIndex -> "Une police différente par lettre"
                    else -> null
                },
                valeur = if (reglages.mots.police == n) "choisie" else null
            ) { depot.modifierReglages { it.copy(mots = it.mots.copy(police = n)) } }
        }

        NiveauExtra.ReglagesParticules -> buildList {
            add(
                EntreeRetro(
                    "Particules", detail = "Sur les images du diaporama, sauf les planches, les jeux et les décors",
                    valeur = if (reglages.diaporamaParticules) "oui" else "non"
                ) { depot.modifierReglages { it.copy(diaporamaParticules = !it.diaporamaParticules) } }
            )
            // Choisir un style, c'est vouloir le voir.
            for (p in Particules.styles) add(
                EntreeRetro(
                    p.nom, detail = p.detail,
                    valeur = if (reglages.diaporamaParticules && Particules.de(reglages.styleParticules) == p) "choisi" else null
                ) { depot.modifierReglages { it.copy(diaporamaParticules = true, styleParticules = p.ordinal) } }
            )
        }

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

/** La ligne qui mène aux particules, dans le dossier du diaporama et dans les réglages. */
internal fun entreeParticules(reglages: EtatReglages, ouvrir: (NiveauRetro) -> Unit) = EntreeRetro(
    "Particules du diaporama", detail = "Neige, pluie, braises… sur vos images", fleche = true,
    valeur = if (reglages.diaporamaParticules) Particules.de(reglages.styleParticules).nom.lowercase() else "non"
) { ouvrir(NiveauExtra.ReglagesParticules) }

/** Le dossier « Autour de la pochette ». */
internal fun petitesAnimations(
    reglages: EtatReglages, relief: Boolean, agir: (ActionRetro) -> Unit
): List<EntreeRetro> = AnimationRetro.petites(relief).map { a ->
    EntreeRetro(a.libelle, detail = a.detail, valeur = if (a == reglages.animationEnVue(relief)) "choisie" else null) {
        agir(ActionRetro.ChoisirVue(a.ordinal))
    }
}

private fun motsChoisis(m: Mots): String = m.liste.joinToString(", ").ifEmpty { "Le titre et l'artiste du morceau" }

private fun rayonDeTexte(n: Int, ici: String?, ouvrir: () -> Unit) = EntreeRetro(
    RAYONS_TEXTE[n].first, detail = RAYONS_TEXTE[n].second.joinToString { STYLES_TEXTE[it] },
    valeur = ici, fleche = true, action = ouvrir
)

@UnstableApi
private fun effetDesMots(actions: ActionsUi, n: Int, detail: String?): EntreeRetro {
    val depot = actions.depot
    return EntreeRetro(
        STYLES_TEXTE[n], detail = detail, valeur = if (depot.etatReglages.value.mots.effet == n) "choisi" else null
    ) { depot.modifierReglages { it.copy(mots = it.mots.copy(effet = n)) } }
}

/** Les mots posés sur les animations. Un clic passe à la valeur suivante. */
@UnstableApi
private fun reglagesDesMots(
    actions: ActionsUi, ouvrir: (NiveauRetro) -> Unit, agir: (ActionRetro) -> Unit
): List<EntreeRetro> {
    val m = actions.depot.etatReglages.value.mots
    fun changer(comment: (Mots) -> Mots) = actions.depot.modifierReglages { it.copy(mots = comment(it.mots)) }
    fun apres(liste: List<Int>, v: Int) = liste.firstOrNull { it > v } ?: liste.first()
    return listOf(
        EntreeRetro(
            "Sur les animations", valeur = m.quand.nom,
            detail = "Sauf la pochette, le vinyle et les VU-mètres ; « Texte » en montre toujours"
        ) { changer { it.copy(quand = QuandMots.entries[(it.quand.ordinal + 1) % QuandMots.entries.size]) } },
        EntreeRetro("Les mots", detail = motsChoisis(m), valeur = "clavier") { agir(ActionRetro.SaisirMots) },
        EntreeRetro(
            "Effet", detail = "${EFFETS_DE_TEXTE.size} effets ; l'animation « Texte » a son propre choix",
            valeur = STYLES_TEXTE[m.effet.coerceIn(STYLES_TEXTE.indices)], fleche = true
        ) { ouvrir(NiveauExtra.EffetsDesMots) },
        EntreeRetro("Police", valeur = POLICES.getOrNull(m.police)?.nom ?: "celle de l'effet", fleche = true) {
            ouvrir(NiveauExtra.PolicesDesMots)
        },
        EntreeRetro(
            "Changer de mot", detail = "Dans le diaporama, le mot change avec l'image",
            valeur = "${m.toutes} basses"
        ) { changer { it.copy(toutes = apres(BASSES, it.toutes)) } },
        EntreeRetro("Ordre", valeur = if (m.hasard) "au hasard" else "de la liste") {
            changer { it.copy(hasard = !it.hasard) }
        },
        EntreeRetro("Place", valeur = m.place.nom) {
            changer { it.copy(place = PlaceMots.entries[(it.place.ordinal + 1) % PlaceMots.entries.size]) }
        },
        EntreeRetro("Sur les images", detail = "Où passe le mot dans le diaporama", valeur = m.profondeur.nom) {
            changer {
                it.copy(profondeur = ProfondeurMots.entries[(it.profondeur.ordinal + 1) % ProfondeurMots.entries.size])
            }
        },
        EntreeRetro("Taille", valeur = "${m.taille} %") { changer { it.copy(taille = apres(TAILLES, it.taille)) } },
        EntreeRetro("Majuscules", valeur = if (m.majuscules) "oui" else "non") {
            changer { it.copy(majuscules = !it.majuscules) }
        },
        EntreeRetro(
            "Couleurs", detail = "Contraires : toujours lisibles sur une photo",
            valeur = if (m.inverses) "contraires" else "de l'animation"
        ) { changer { it.copy(inverses = !it.inverses) } }
    )
}
