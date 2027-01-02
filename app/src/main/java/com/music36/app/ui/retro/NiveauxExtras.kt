package com.music36.app.ui.retro

import androidx.media3.common.util.UnstableApi
import com.music36.app.data.ChampRegle
import com.music36.app.data.MODELES_INTELLIGENTS
import com.music36.app.data.NatureChamp
import com.music36.app.data.OperateurRegle
import com.music36.app.data.OrdreIntelligent
import com.music36.app.data.Piste
import com.music36.app.data.ReglageNumerique
import com.music36.app.data.VUE_PAROLES
import com.music36.app.data.VUE_POCHETTE
import com.music36.app.data.Regle
import com.music36.app.data.ReglesIntelligentes
import com.music36.app.data.etoiles
import com.music36.app.data.formaterDuree
import com.music36.app.data.pluriel
import com.music36.app.data.trier
import com.music36.app.data.Tri
import com.music36.app.data.valeursProposees
import com.music36.app.jeux.Jeu
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.arcade.ModeArcade
import com.music36.app.lecture.platine.CoupeScratch
import com.music36.app.ui.ActionsUi
import com.music36.app.ui.retro.arcade.FondBibliotheque
import com.music36.app.ui.retro.arcade.PaletteArcade
import com.music36.app.ui.retro.arcade.reliefPossible
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Famille
import com.music36.app.visuels.RAYONS_DIAPORAMA
import com.music36.app.visuels.RAYONS_TEXTE
import com.music36.app.visuels.Visuel

/**
 * Les niveaux arrivés avec la 5.5 : notes, paroles, boucle A/B et playlists intelligentes.
 *
 * Rangés à part de [NiveauRetro] pour qu'aucun fichier ne porte tout ; ils se parcourent
 * exactement comme les autres, à la molette.
 */
sealed interface NiveauExtra : NiveauRetro {
    val titre: String

    data class Noter(val uri: String, val nom: String) : NiveauExtra {
        override val titre get() = "Noter"
    }

    data object MieuxNotes : NiveauExtra { override val titre get() = "Titres notés" }

    /** L'écran des paroles : sans liste, la molette y choisit une ligne. */
    data object EcranParoles : NiveauExtra { override val titre get() = "Paroles" }

    /** L'animation du lecteur, à choisir dans une liste. */
    data object Animations : NiveauExtra { override val titre get() = "Animations" }

    /** Un rayon des grandes animations. */
    data class RayonVisuels(val famille: Famille) : NiveauExtra { override val titre get() = famille.nom }
    data class Variantes(val visuel: Visuel) : NiveauExtra { override val titre get() = visuel.nom }
    data class EffetsDiaporama(val rayon: Int) : NiveauExtra {
        override val titre get() = RAYONS_DIAPORAMA[rayon].first
    }
    /** Un rayon d'effets de texte : pour l'animation « Texte », ou pour les mots posés sur les autres. */
    data class EffetsTexte(val rayon: Int, val animation: Boolean) : NiveauExtra {
        override val titre get() = RAYONS_TEXTE[rayon].first
    }
    data object MotsAnimes : NiveauExtra { override val titre get() = "Mots animés" }
    data object EffetsDesMots : NiveauExtra { override val titre get() = "Effet des mots" }
    data object PolicesDesMots : NiveauExtra { override val titre get() = "Police" }
    data object ReglagesDiaporama : NiveauExtra { override val titre get() = "Images du diaporama" }
    data object ReglagesParticules : NiveauExtra { override val titre get() = "Particules du diaporama" }
    /** Les animations qui laissent la pochette au milieu. */
    data object AutourDeLaPochette : NiveauExtra { override val titre get() = Dossier.POCHETTE.nom }
    data object ReglagesAnimations : NiveauExtra { override val titre get() = "Réglages des animations" }

    data object Jeux : NiveauExtra { override val titre get() = "Jeux" }

    /** Une partie en cours sur le morceau écouté. */
    data class Partie(val jeu: Jeu) : NiveauExtra { override val titre get() = jeu.libelle }

    /** Un jeu de balle : lui se joue avec ou sans musique. */
    data class Arcade(val mode: ModeArcade) : NiveauExtra { override val titre get() = mode.libelle }
    data object ReglagesArcade : NiveauExtra { override val titre get() = "Vortex et briques" }

    data object Boucle : NiveauExtra { override val titre get() = "Boucle A/B" }

    /** La musique qui s'arrête toute seule : il fallait quitter la molette pour l'armer, ou l'annuler. */
    data object Minuteur : NiveauExtra { override val titre get() = "Minuteur de sommeil" }

    /** Un des deux points de la boucle, au cadran : le quart de seconde se règle mal au vol. */
    data class PointDeBoucle(val estDebut: Boolean) : NiveauExtra {
        override val titre get() = if (estDebut) "Début du passage (A)" else "Fin du passage (B)"
    }

    data object Intelligentes : NiveauExtra { override val titre get() = "Playlists intelligentes" }
    data object ModelesIntelligents : NiveauExtra { override val titre get() = "Nouvelle playlist" }
    data class EditeurRegles(val id: Long) : NiveauExtra { override val titre get() = "Règles" }
    data class ActionsRegle(val id: Long, val index: Int) : NiveauExtra {
        override val titre get() = "Règle ${index + 1}"
    }

    /**
     * Les trois étapes d'une règle : le champ, la comparaison, la valeur.
     *
     * ⚠️ Rien n'est enregistré avant la dernière : MENU, à n'importe quelle étape, laisse la
     * playlist telle qu'elle était. Une règle à moitié écrite la viderait.
     */
    sealed interface EtapeDeRegle : NiveauExtra { val id: Long }
    data class ChoixChamp(override val id: Long, val index: Int) : EtapeDeRegle {
        override val titre get() = "Quel critère ?"
    }
    data class ChoixOperateur(override val id: Long, val index: Int, val champ: ChampRegle) :
        EtapeDeRegle {
        override val titre get() = champ.libelle
    }
    data class ChoixValeur(
        override val id: Long, val index: Int, val champ: ChampRegle, val operateur: OperateurRegle
    ) : EtapeDeRegle {
        override val titre get() = "${champ.libelle} ${operateur.signe(champ)}"
    }

    data class ChoixOrdre(val id: Long) : NiveauExtra { override val titre get() = "Ordre" }
    data class ChoixLimite(val id: Long) : NiveauExtra {
        override val titre get() = "Nombre de titres"
    }
}

/** Les nombres de titres proposés ; `null` pour « sans limite ». */
internal val LIMITES_PROPOSEES: List<Int?> = listOf(null, 10, 25, 50, 100, 200, 500)

/** Ce que contient chacun de ces niveaux. Même contrat qu'`entreesPour` : sans état. */
@UnstableApi
internal fun entreesExtras(
    niveau: NiveauExtra,
    actions: ActionsUi,
    etat: com.music36.app.lecture.EtatLecture,
    ouvrir: (NiveauRetro) -> Unit,
    fermer: () -> Unit,
    jouer: (List<Piste>, Int, Boolean) -> Unit,
    agir: (ActionRetro) -> Unit,
    memo: MemoRetro
): List<EntreeRetro> {
    val depot = actions.depot
    val pistes = depot.pistes.value
    val playlists = depot.playlists.value

    fun reglesDe(id: Long): ReglesIntelligentes? = ReglesIntelligentes.depuis(
        playlists.firstOrNull { it.playlist.id == id }?.playlist?.regles
    )

    /** Champ choisi : la comparaison ensuite, sauf quand il n'y en a qu'une possible. */
    fun apresLeChamp(id: Long, index: Int, champ: ChampRegle) {
        val possibles = OperateurRegle.pour(champ.nature)
        ouvrir(
            if (possibles.size > 1) NiveauExtra.ChoixOperateur(id, index, champ)
            else NiveauExtra.ChoixValeur(id, index, champ, possibles.first())
        )
    }

    return when (niveau) {
        is NiveauExtra.Noter -> {
            val note = depot.notes.value[niveau.uri] ?: 0
            // De cinq étoiles à aucune : on note plus souvent ce qu'on aime.
            (5 downTo 1).map { n ->
                EntreeRetro(
                    libelle = etoiles(n),
                    detail = niveau.nom.takeIf { n == 5 },
                    valeur = if (n == note) "choisie" else null
                ) {
                    agir(ActionRetro.Noter(niveau.uri, n))
                    fermer()
                }
            } + EntreeRetro("Aucune note", valeur = if (note == 0) "choisie" else null) {
                agir(ActionRetro.Noter(niveau.uri, 0))
                fermer()
            }
        }

        NiveauExtra.MieuxNotes -> {
            val notes = depot.notes.value
            val liste = memo.valeur("notes", pistes, notes) {
                pistes.filter { it.uri in notes }.trier(Tri.ALPHABETIQUE, true)
                    .sortedByDescending { notes[it.uri] ?: 0 }
            }
            if (liste.isEmpty()) {
                listOf(
                    EntreeRetro(
                        "Aucun titre noté",
                        detail = "Maintenez le centre sur un titre, puis « Noter »"
                    ) {}
                )
            } else memo.valeur("entreesNotes", liste, notes) {
                liste.mapIndexed { index, piste ->
                    EntreeRetro(
                        libelle = piste.titre,
                        detail = piste.artisteAffiche,
                        valeur = etoiles(notes[piste.uri] ?: 0),
                        rang = piste.rangQualite,
                        cible = CibleAction.Titre(piste.uri, piste.titre)
                    ) { jouer(liste, index, false) }
                }
            }
        }

        // Pas de liste : ces deux écrans se dessinent seuls.
        NiveauExtra.EcranParoles, is NiveauExtra.PointDeBoucle,
        is NiveauExtra.Partie, is NiveauExtra.Arcade -> emptyList()

        NiveauExtra.Animations -> {
            val reglages = depot.etatReglages.value
            val relief = reliefPossible(actions.app)
            val ici = reglages.dossierEnVue(relief)
            val petites = AnimationRetro.petites(relief)
            // Ce que l'on regarde d'abord, comment cela bouge ensuite.
            buildList {
                add(
                    EntreeRetro(
                        "Aucune", detail = "La pochette seule",
                        valeur = if (ici == null && !reglages.parolesEnVue) "choisie" else null
                    ) { agir(ActionRetro.ChoisirVue(VUE_POCHETTE)) }
                )
                if (!relief) addAll(petitesAnimations(reglages, false, agir)) else {
                    Famille.entries.forEach { f ->
                        add(
                            EntreeRetro(
                                f.nom, detail = f.detail, fleche = true,
                                valeur = if (ici?.famille == f) reglages.demandeVisuelle.nom else null
                            ) { ouvrir(NiveauExtra.RayonVisuels(f)) }
                        )
                    }
                    add(
                        EntreeRetro(
                            Dossier.POCHETTE.nom, detail = petites.joinToString { it.libelle }, fleche = true,
                            valeur = if (ici == Dossier.POCHETTE) reglages.nomDeLaVue(relief) else null
                        ) { ouvrir(NiveauExtra.AutourDeLaPochette) }
                    )
                }
                add(
                    EntreeRetro(
                        "Paroles", detail = "Le texte défile à la place de la pochette",
                        valeur = if (reglages.parolesEnVue) "choisie" else null
                    ) { agir(ActionRetro.ChoisirVue(VUE_PAROLES)) }
                )
                add(
                    EntreeRetro(
                        "Mode aléatoire", valeur = if (reglages.animationsAuHasard) "oui" else "non",
                        detail = "Le dossier en cours défile avec la musique ; trois doigts sur le lecteur"
                    ) { depot.modifierReglages { it.avecHasard(!it.animationsAuHasard, relief) } }
                )
                add(
                    EntreeRetro(
                        "Réglages des animations", fleche = true,
                        detail = if (relief) "Mots animés, particules, réactions au morceau, scratch" else "Coupe du scratch"
                    ) { ouvrir(NiveauExtra.ReglagesAnimations) }
                )
            }
        }

        NiveauExtra.AutourDeLaPochette ->
            petitesAnimations(depot.etatReglages.value, reliefPossible(actions.app), agir)

        NiveauExtra.ReglagesAnimations -> {
            val reglages = depot.etatReglages.value
            val relief = reliefPossible(actions.app)
            buildList {
                if (relief) {
                    add(
                        EntreeRetro(
                            "Mots animés", detail = "Vos mots, ou le titre, sur les grandes animations et les images",
                            valeur = reglages.mots.quand.nom, fleche = true
                        ) { ouvrir(NiveauExtra.MotsAnimes) }
                    )
                    add(entreeParticules(reglages, ouvrir))
                    add(
                        EntreeRetro(
                            "Images du diaporama", detail = "Un dossier ou vos pochettes, et leur durée", fleche = true
                        ) { ouvrir(NiveauExtra.ReglagesDiaporama) }
                    )
                    add(
                        EntreeRetro(
                            "Réactions au morceau", valeur = if (reglages.reactionsAuMorceau) "oui" else "non",
                            detail = "Montées, drops et pauses changent la vitesse, la lumière et les couleurs"
                        ) { depot.modifierReglages { it.copy(reactionsAuMorceau = !it.reactionsAuMorceau) } }
                    )
                }
                val coupe = CoupeScratch.de(reglages.coupeScratch)
                add(
                    EntreeRetro("Coupe du scratch", detail = coupe.detail, valeur = coupe.nom) {
                        depot.modifierReglages { it.copy(coupeScratch = CoupeScratch.de(it.coupeScratch).suivante.ordinal) }
                    }
                )
            }
        }

        is NiveauExtra.RayonVisuels, is NiveauExtra.Variantes, is NiveauExtra.EffetsDiaporama,
        NiveauExtra.ReglagesDiaporama, NiveauExtra.ReglagesParticules, is NiveauExtra.EffetsTexte, NiveauExtra.MotsAnimes,
        NiveauExtra.EffetsDesMots, NiveauExtra.PolicesDesMots ->
            entreesVisuels(niveau, actions, ouvrir, agir)

        NiveauExtra.ReglagesArcade -> reglagesArcade(actions, agir)

        NiveauExtra.Jeux -> buildList {
            val reglages = depot.etatReglages.value
            val niveauJeu = NiveauJeu.entries.getOrElse(reglages.niveauJeu) { NiveauJeu.FACILE }
            val piste = etat.piste
            ModeArcade.entries.forEach { mode ->
                val record = actions.app.records.deArcade(mode, reglages.arcadeAssiste)
                add(
                    EntreeRetro(
                        mode.libelle, detail = mode.detail,
                        valeur = record?.let { "%,d".format(java.util.Locale.FRANCE, it.score) },
                        fleche = true
                    ) { ouvrir(NiveauExtra.Arcade(mode)) }
                )
            }
            add(
                EntreeRetro(
                    "Réglages de ces trois jeux",
                    detail = "Relief, couleurs, bonus, entraînement",
                    fleche = true
                ) { ouvrir(NiveauExtra.ReglagesArcade) }
            )
            if (piste == null) add(
                EntreeRetro(
                    "Pistes, Cibles et Glisse",
                    detail = "Lancez d'abord un titre : ils suivent sa musique"
                ) {}
            )
            else Jeu.entries.forEach { jeu ->
                val record = actions.app.records.de(piste.uri, jeu, niveauJeu, !reglages.jeuAuxDoigts)
                add(
                    EntreeRetro(
                        jeu.libelle,
                        detail = jeu.detail,
                        valeur = record?.let { etoiles(it.etoiles).ifBlank { "joué" } },
                        fleche = true
                    ) { ouvrir(NiveauExtra.Partie(jeu)) }
                )
            }
            add(EntreeRetro("Niveau", detail = "Des jeux qui suivent la musique", valeur = niveauJeu.libelle) {
                depot.modifierReglages { it.copy(niveauJeu = niveauJeu.suivant().ordinal) }
            })
            add(
                EntreeRetro(
                    "Jouer avec",
                    detail = if (reglages.jeuAuxDoigts) "Touchez l'écran"
                    else "Tournez pour vous placer, la note se joue seule",
                    valeur = if (reglages.jeuAuxDoigts) "les doigts" else "la molette"
                ) { depot.modifierReglages { it.copy(jeuAuxDoigts = !it.jeuAuxDoigts) } }
            )
            add(
                EntreeRetro(
                    "Retard du son",
                    detail = "Pour une enceinte Bluetooth",
                    valeur = ReglageNumerique.DECALAGE_JEU.texte(reglages.decalageJeu.toFloat()),
                    fleche = true
                ) { ouvrir(NiveauRetro.ParamNombre(ReglageNumerique.DECALAGE_JEU)) }
            )
        }

        NiveauExtra.Boucle -> {
            val boucle = actions.lecteur.boucle.value
            fun repere(ms: Long?) = ms?.let(::texteDePosition) ?: "à poser"
            buildList {
                add(
                    EntreeRetro(
                        "Le passage commence ici (A)",
                        detail = "Prend la position de lecture au moment de l'appui",
                        valeur = repere(boucle?.debut)
                    ) { actions.lecteur.poserDebutDeBoucle() }
                )
                add(
                    EntreeRetro(
                        "Le passage finit ici (B)",
                        detail = if (boucle?.complete == true) "Le passage se répète"
                        else "La répétition démarre aussitôt",
                        valeur = repere(boucle?.fin)
                    ) { actions.lecteur.poserFinDeBoucle() }
                )
                if (boucle != null) {
                    add(EntreeRetro("Ajuster le début", fleche = true) {
                        ouvrir(NiveauExtra.PointDeBoucle(estDebut = true))
                    })
                }
                if (boucle?.complete == true) {
                    add(EntreeRetro("Ajuster la fin", fleche = true) {
                        ouvrir(NiveauExtra.PointDeBoucle(estDebut = false))
                    })
                }
                if (boucle != null) {
                    add(EntreeRetro("Arrêter la répétition", detail = "Le morceau continue") {
                        actions.lecteur.effacerLaBoucle()
                    })
                }
            }
        }

        NiveauExtra.Minuteur -> buildList {
            val lecteur = actions.lecteur
            lecteur.minuteur.value?.let { fin ->
                add(EntreeRetro("Arrêter le minuteur", detail = "La musique continue", valeur = resteDuMinuteur(fin)) {
                    lecteur.annulerMinuteur()
                    fermer()
                })
            }
            listOf(15, 30, 45, 60, 90).forEach { minutes ->
                add(EntreeRetro("Dans $minutes minutes") { lecteur.armerMinuteur(minutes); fermer() })
            }
            add(EntreeRetro("À la fin du morceau") { lecteur.armerMinuteurFinDePiste(); fermer() })
        }

        NiveauExtra.Intelligentes -> buildList {
            add(
                EntreeRetro(
                    "Nouvelle playlist intelligente",
                    detail = "Elle se remplit toute seule, d'après vos critères",
                    fleche = true
                ) { ouvrir(NiveauExtra.ModelesIntelligents) }
            )
            playlists.filter { it.playlist.intelligente }.forEach { garnie ->
                add(
                    EntreeRetro(
                        garnie.playlist.nom,
                        detail = ReglesIntelligentes.depuis(garnie.playlist.regles)?.resume()
                            ?: "Règles illisibles",
                        valeur = "${garnie.pistes.size}",
                        fleche = true,
                        cible = CibleAction.Playlist(garnie.playlist.id, garnie.playlist.nom)
                    ) { ouvrir(NiveauRetro.Playlist(garnie.playlist.id)) }
                )
            }
        }

        NiveauExtra.ModelesIntelligents -> MODELES_INTELLIGENTS.map { modele ->
            EntreeRetro(modele.nom, detail = modele.detail) {
                agir(ActionRetro.CreerIntelligente(modele.nom, modele.regles, editer = false))
            }
        } + EntreeRetro(
            "Mes propres critères",
            detail = "Artiste, genre, année, note, écoutes, qualité…",
            fleche = true
        ) { agir(ActionRetro.CreerIntelligente("Ma sélection", ReglesIntelligentes(), editer = true)) }

        is NiveauExtra.EditeurRegles -> {
            val garnie = playlists.firstOrNull { it.playlist.id == niveau.id }
            val regles = reglesDe(niveau.id)
            if (garnie == null || regles == null) {
                listOf(EntreeRetro("Règles illisibles") {})
            } else buildList {
                add(
                    EntreeRetro(
                        "Voir les titres",
                        detail = garnie.playlist.nom,
                        valeur = "${garnie.pistes.size}",
                        fleche = true
                    ) { ouvrir(NiveauRetro.Playlist(niveau.id)) }
                )
                regles.regles.forEachIndexed { index, regle ->
                    add(EntreeRetro(regle.lisible, fleche = true) {
                        ouvrir(NiveauExtra.ActionsRegle(niveau.id, index))
                    })
                }
                add(EntreeRetro("Ajouter un critère", fleche = true) {
                    ouvrir(NiveauExtra.ChoixChamp(niveau.id, regles.regles.size))
                })
                if (regles.regles.size > 1) {
                    add(
                        EntreeRetro(
                            "Un titre entre si",
                            valeur = if (regles.toutes) "tout est rempli" else "un critère suffit"
                        ) { agir(ActionRetro.ModifierRegles(niveau.id) { it.copy(toutes = !it.toutes) }) }
                    )
                }
                add(EntreeRetro("Ordre", detail = regles.ordre.libelle, fleche = true) {
                    ouvrir(NiveauExtra.ChoixOrdre(niveau.id))
                })
                add(
                    EntreeRetro(
                        "Nombre de titres",
                        valeur = regles.limite?.let { "$it au plus" } ?: "sans limite",
                        fleche = true
                    ) { ouvrir(NiveauExtra.ChoixLimite(niveau.id)) }
                )
                add(EntreeRetro("Renommer", detail = "Au clavier") {
                    agir(ActionRetro.RenommerPlaylist(niveau.id, garnie.playlist.nom))
                })
            }
        }

        is NiveauExtra.ActionsRegle -> listOf(
            EntreeRetro(
                "Modifier",
                detail = reglesDe(niveau.id)?.regles?.getOrNull(niveau.index)?.lisible,
                fleche = true
            ) {
                fermer()
                ouvrir(NiveauExtra.ChoixChamp(niveau.id, niveau.index))
            },
            EntreeRetro("Retirer ce critère") {
                agir(ActionRetro.ModifierRegles(niveau.id) { r ->
                    r.copy(regles = r.regles.filterIndexed { i, _ -> i != niveau.index })
                })
                fermer()
            }
        )

        is NiveauExtra.ChoixChamp -> ChampRegle.entries.filter { it.disponible }.map { champ ->
            EntreeRetro(champ.libelle, fleche = true) { apresLeChamp(niveau.id, niveau.index, champ) }
        }

        is NiveauExtra.ChoixOperateur -> OperateurRegle.pour(niveau.champ.nature).map { op ->
            EntreeRetro(op.libelle, fleche = true) {
                ouvrir(NiveauExtra.ChoixValeur(niveau.id, niveau.index, niveau.champ, op))
            }
        }

        is NiveauExtra.ChoixValeur -> {
            fun retenir(valeur: String) = agir(
                ActionRetro.EnregistrerRegle(
                    niveau.id, niveau.index, Regle(niveau.champ, niveau.operateur, valeur)
                )
            )
            val proposees = memo.valeur("valeurs", pistes, niveau.champ) {
                valeursProposees(niveau.champ, pistes)
            }
            buildList {
                if (niveau.champ.nature != NatureChamp.OUI_NON && niveau.champ != ChampRegle.NOTE) {
                    add(EntreeRetro("Écrire une valeur", detail = "Au clavier") {
                        agir(
                            ActionRetro.SaisirValeur(
                                niveau.id, niveau.index, niveau.champ, niveau.operateur
                            )
                        )
                    })
                }
                proposees.forEach { valeur ->
                    val libelle = if (niveau.champ == ChampRegle.NOTE) {
                        etoiles(valeur.toInt()).ifBlank { "Pas noté" }
                    } else valeur
                    add(EntreeRetro(libelle) { retenir(valeur) })
                }
            }
        }

        is NiveauExtra.ChoixOrdre -> OrdreIntelligent.entries.map { ordre ->
            EntreeRetro(
                ordre.libelle,
                detail = "L'ordre change chaque jour".takeIf { ordre == OrdreIntelligent.HASARD },
                valeur = if (reglesDe(niveau.id)?.ordre == ordre) "choisi" else null
            ) {
                agir(ActionRetro.ModifierRegles(niveau.id) { it.copy(ordre = ordre) })
                fermer()
            }
        }

        is NiveauExtra.ChoixLimite -> {
            val limite = reglesDe(niveau.id)?.limite
            LIMITES_PROPOSEES.map { n ->
                EntreeRetro(
                    n?.let { "$it titre${pluriel(it)} au plus" } ?: "Sans limite",
                    valeur = if (limite == n) "choisi" else null
                ) {
                    agir(ActionRetro.ModifierRegles(niveau.id) { it.copy(limite = n) })
                    fermer()
                }
            }
        }
    }
}

/** Les réglages de Vortex, du Casse-briques et de Bibliothèque. */
@UnstableApi
private fun reglagesArcade(actions: ActionsUi, agir: (ActionRetro) -> Unit): List<EntreeRetro> {
    val r = actions.depot.etatReglages.value
    fun ouiNon(b: Boolean) = if (b) "oui" else "non"
    fun regler(bloc: (com.music36.app.data.EtatReglages) -> com.music36.app.data.EtatReglages) =
        actions.depot.modifierReglages(bloc)
    return buildList {
        val possible = reliefPossible(actions.app)
        add(
            EntreeRetro(
                "Dessin",
                detail = if (possible) "Le jeu est le même, seule l'image change"
                else "Ce téléphone ne sait pas dessiner le relief",
                valeur = if (r.arcade3d && possible) "en relief" else "à plat"
            ) { if (possible) regler { it.copy(arcade3d = !it.arcade3d) } }
        )
        add(EntreeRetro("Couleurs", valeur = PaletteArcade.de(r.arcadePalette).libelle) {
            regler { it.copy(arcadePalette = PaletteArcade.de(it.arcadePalette + 1).ordinal) }
        })
        add(
            EntreeRetro(
                "Vitesse de la raquette",
                detail = "Avec une souris ou un bouton rotatif. Au doigt, elle suit le pouce",
                valeur = listOf("douce", "normale", "vive")[r.arcadeSensibilite.coerceIn(0, 2)]
            ) { regler { it.copy(arcadeSensibilite = (it.arcadeSensibilite + 1) % 3) } }
        )
        add(
            EntreeRetro(
                "Pilotage assisté", detail = "Raquette plus large, balle plus lente, sans élan",
                valeur = ouiNon(r.arcadeAssiste)
            ) { regler { it.copy(arcadeAssiste = !it.arcadeAssiste) } }
        )
        add(
            EntreeRetro(
                "Entraînement", detail = "Aucune vie perdue, aucun score gardé",
                valeur = ouiNon(r.arcadeEntrainement)
            ) { regler { it.copy(arcadeEntrainement = !it.arcadeEntrainement) } }
        )
        add(EntreeRetro("Bonus à attraper", valeur = ouiNon(r.arcadeBonus)) {
            regler { it.copy(arcadeBonus = !it.arcadeBonus) }
        })
        add(EntreeRetro("Bruitages", detail = "Par-dessus la musique", valeur = ouiNon(r.arcadeBruitages)) {
            regler { it.copy(arcadeBruitages = !it.arcadeBruitages) }
        })
        val sienne = FondBibliotheque.fichier(actions.app).exists()
        add(
            EntreeRetro(
                "Image de Bibliothèque", detail = "Une photo du téléphone, derrière les livres",
                valeur = if (sienne) "la vôtre" else "d'origine", fleche = true
            ) { agir(ActionRetro.ChoisirFondDeJeu) }
        )
        if (sienne) add(EntreeRetro("Reprendre l'image d'origine") { agir(ActionRetro.RetirerFondDeJeu) })
    }
}

/** Une position au dixième de seconde : `1:02,4`. */
internal fun texteDePosition(ms: Long): String =
    formaterDuree(ms) + ",${(ms.coerceAtLeast(0) % 1_000) / 100}"

/** Ce qu'il reste avant que la musique s'arrête, [fin] étant l'heure prévue. */
internal fun resteDuMinuteur(fin: Long, maintenant: Long = System.currentTimeMillis()): String {
    val secondes = ((fin - maintenant) / 1000).coerceAtLeast(0)
    return if (secondes < 60) "$secondes s" else "${(secondes + 59) / 60} min"
}
