package com.music36.app.ui.retro

import com.music36.app.data.EtatReglages
import com.music36.app.data.FondLecteur
import com.music36.app.data.VUE_PAROLES
import com.music36.app.data.VUE_POCHETTE
import com.music36.app.visuels.Demande

/*
 * Ce que montre l'écran de lecture : la pochette, une animation ou les paroles.
 *
 * Tout part de `vueLecteur` et de `fondLecteurRetro`. Toucher l'écran, passer par le menu du bouton
 * central ou par les réglages revient au même : une de ces fonctions, puis l'enregistrement.
 */

/** Le fond enregistré. Une valeur d'une version future se lit comme le fond par défaut. */
internal val EtatReglages.fondLecteur: FondLecteur
    get() = FondLecteur.entries.getOrNull(fondLecteurRetro)
        ?.takeIf { it != FondLecteur.PAROLES } ?: FondLecteur.DEFAUT

internal val EtatReglages.parolesEnVue: Boolean get() = vueLecteur == VUE_PAROLES

/** L'animation affichée par le lecteur, ou `null`. */
internal fun EtatReglages.animationEnVue(relief: Boolean): AnimationRetro? =
    if (vueLecteur < 0) null
    else AnimationRetro.disponibles(relief).let { possibles ->
        val voulue = AnimationRetro.de(vueLecteur)
        // Un relief que ce téléphone ne sait pas dessiner : la première animation à plat.
        if (voulue in possibles) voulue else possibles.first()
    }

/** Sans pochette : l'animation occupe toute la place. */
internal val EtatReglages.animationSeule: Boolean get() = fondLecteur == FondLecteur.ANIMATION_SEULE

/** La vue suivante, quand on touche l'écran : pochette, animations, paroles, et l'on recommence. */
internal fun EtatReglages.vueSuivante(relief: Boolean): EtatReglages {
    val animations = AnimationRetro.disponibles(relief)
    return when (vueLecteur) {
        VUE_POCHETTE -> avecAnimation(animations.first())
        // « Uniquement animations » n'a pas de pochette à montrer : on repasse à la première.
        VUE_PAROLES -> if (animationSeule) avecAnimation(animations.first()) else copy(vueLecteur = VUE_POCHETTE)
        AnimationRetro.VISUEL.ordinal -> {
            // On feuillette le rayon en cours, puis on passe à la suite. Le choix automatique change déjà
            // tout seul : il compte pour une vue, sinon trente scènes sépareraient des paroles.
            val ici = demandeVisuelle
            val rayon = if (ici == Demande.Automatique) emptyList()
            else Demande.duRayon(Demande.rayonDe(ici))
            rayon.getOrNull(rayon.indexOfFirst { Demande.memeAnimation(it, ici) } + 1)
                ?.let { avecVisuel(it) } ?: copy(vueLecteur = VUE_PAROLES)
        }
        else -> animations.getOrNull(animations.indexOf(animationEnVue(relief)) + 1)
            ?.let { avecAnimation(it) } ?: copy(vueLecteur = VUE_PAROLES)
    }
}

/** Choisit une animation, ou `null` pour n'en garder aucune. */
internal fun EtatReglages.avecAnimation(animation: AnimationRetro?): EtatReglages = when {
    animation != null -> copy(vueLecteur = animation.ordinal, animation = animation.ordinal)
    animationSeule -> copy(vueLecteur = VUE_POCHETTE, fondLecteurRetro = FondLecteur.DEFAUT.ordinal)
    else -> copy(vueLecteur = VUE_POCHETTE)
}

/** Celle des grandes animations qui est choisie, à l'écran ou non. */
internal val EtatReglages.demandeVisuelle: Demande get() = Demande.lire(visuel)

/** Met une grande animation à l'écran. */
internal fun EtatReglages.avecVisuel(d: Demande): EtatReglages =
    avecAnimation(AnimationRetro.VISUEL).copy(visuel = d.texte)

/** Choisit un fond, et la vue qui va avec : ce qu'on vient de choisir doit se voir aussitôt. */
internal fun EtatReglages.avecFond(fond: FondLecteur): EtatReglages = when (fond) {
    FondLecteur.PAROLES -> copy(vueLecteur = VUE_PAROLES)
    // La pochette floutée ne se mêle à aucune animation : la choisir les éteint.
    FondLecteur.POCHETTE_FLOUE -> copy(fondLecteurRetro = fond.ordinal, vueLecteur = VUE_POCHETTE)
    FondLecteur.ANIMATION_SEULE -> copy(
        fondLecteurRetro = fond.ordinal,
        vueLecteur = if (vueLecteur >= 0) vueLecteur else AnimationRetro.de(animation).ordinal
    )
    FondLecteur.DEFAUT, FondLecteur.COULEUR -> copy(
        fondLecteurRetro = fond.ordinal,
        vueLecteur = if (vueLecteur == VUE_PAROLES) VUE_POCHETTE else vueLecteur
    )
}

/** Le fond à cocher dans le menu. */
internal val EtatReglages.fondChoisi: FondLecteur
    get() = if (parolesEnVue) FondLecteur.PAROLES else fondLecteur

/** En toutes lettres, pour les menus et pour l'étiquette qui passe quand on touche l'écran. */
internal fun EtatReglages.nomDeLaVue(relief: Boolean): String = when {
    parolesEnVue -> "Paroles"
    animationEnVue(relief) == AnimationRetro.VISUEL -> demandeVisuelle.let { d ->
        if (d is Demande.Une && d.visuel.variantes.isNotEmpty()) "${d.nom}, ${d.nuance.lowercase()}"
        else d.nom
    }
    else -> animationEnVue(relief)?.libelle ?: "Aucune"
}
