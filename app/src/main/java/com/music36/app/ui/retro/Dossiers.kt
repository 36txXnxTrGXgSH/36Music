package com.music36.app.ui.retro

import com.music36.app.data.EtatReglages
import com.music36.app.visuels.Demande
import com.music36.app.visuels.Famille
import com.music36.app.visuels.SCENES as toutesLesScenes
import com.music36.app.visuels.Tirage
import com.music36.app.visuels.Visuel

/*
 * Ce que font les doigts posés sur le lecteur : un doigt change d'animation dans le dossier en cours, deux
 * passent au dossier suivant, trois lancent ou arrêtent le mode aléatoire.
 */

/** Une animation à montrer : une petite, ou l'une des grandes. */
internal data class Choix(val animation: AnimationRetro, val demande: Demande? = null) {
    constructor(demande: Demande) : this(AnimationRetro.VISUEL, demande)

    /** Sans paroles, elle ne montrerait rien. */
    val chante: Boolean
        get() = when (demande) {
            is Demande.Une -> demande.visuel == Visuel.PAROLES
            is Demande.UneScene -> demande.scene.couches.any { it.visuel == Visuel.PAROLES }
            else -> false
        }
}

/**
 * Les dossiers du menu Animations, dans le même ordre. Diaporama et Texte, rangés dans « Images et textes »,
 * ont tant d'effets qu'ils comptent chacun pour un dossier.
 */
internal enum class Dossier(val nom: String, val famille: Famille?, private val effets: Visuel? = null) {
    SCENES(Famille.SCENES),
    PLATES(Famille.PLATES),
    RELIEF(Famille.RELIEF),
    EPOQUES(Famille.EPOQUES),
    IMAGES(Famille.IMAGES),
    DIAPORAMA(Visuel.DIAPORAMA),
    TEXTE(Visuel.TEXTE),
    CLASSIQUES(Famille.CLASSIQUES),
    JEU(Famille.JEU),
    POCHETTE("Autour de la pochette", null);

    constructor(famille: Famille) : this(famille.nom, famille)
    constructor(effets: Visuel) : this(effets.nom, effets.famille, effets)

    /** Ce qu'il contient : chaque animation, avec ses variantes. */
    fun contenu(relief: Boolean): List<List<Choix>> = when {
        this == POCHETTE -> AnimationRetro.petites(relief).map { listOf(Choix(it)) }
        this == SCENES -> toutesLesScenes.map { listOf(Choix(Demande.UneScene(it))) }
        // Le rang 0 est « Automatique » : il tire déjà ses effets tout seul.
        effets != null -> effets.proposees.filter { it > 0 }.map { listOf(Choix(Demande.Une(effets, it))) }
        else -> Visuel.entries.filter { it.famille == famille && de(it) == this }.map { v ->
            v.proposees.ifEmpty { listOf(0) }.map { Choix(Demande.Une(v, it)) }
        }
    }

    /** Le rang de [ici] dans [contenu], ou −1. */
    fun rangDe(ici: Choix?, contenu: List<List<Choix>>): Int = contenu.indexOfFirst { variantes ->
        ici in variantes || effets == null && ici?.demande is Demande.Une &&
            (variantes[0].demande as? Demande.Une)?.visuel == ici.demande.visuel
    }

    companion object {
        /** Sans carte graphique capable, il ne reste que les animations à plat. */
        fun disponibles(relief: Boolean): List<Dossier> = if (relief) entries else listOf(POCHETTE)

        private fun de(v: Visuel): Dossier =
            entries.firstOrNull { it.effets == v } ?: entries.first { it.famille == v.famille }

        fun de(c: Choix): Dossier = when (c.demande) {
            null -> POCHETTE
            is Demande.Une -> de(c.demande.visuel)
            else -> SCENES
        }
    }
}

/** Le tirage au sort : ce qui vient de passer attend que le reste du dossier soit passé. */
internal class Hasard(private val des: Long = System.nanoTime()) {
    private val tirages = HashMap<Dossier, Tirage>()

    /** Une autre animation de ce dossier que [ici] ; s'il n'en a qu'une, une autre de ses variantes. */
    fun dans(dossier: Dossier, ici: Choix?, relief: Boolean, paroles: Boolean): Choix? {
        val contenu = dossier.contenu(relief).filter { paroles || !it[0].chante }
        if (contenu.isEmpty()) return null
        val la = dossier.rangDe(ici, contenu)
        val tirage = tirages.getOrPut(dossier) { Tirage(des + dossier.ordinal) }
        val rang = tirage.tirer(contenu.indices.toList(), if (la < 0) emptyList() else listOf(la)) ?: return null
        val autres = contenu[rang].let { v -> v.filter { it != ici }.ifEmpty { v } }
        return autres[tirage.lancer(autres.size)]
    }
}

/** Ce que demandent les doigts posés sur le lecteur. */
internal enum class Toucher { ANIMATION, DOSSIER, HASARD }

/** L'animation à l'écran, ou `null`. */
internal fun EtatReglages.choixEnVue(relief: Boolean): Choix? = animationEnVue(relief)?.let {
    if (it == AnimationRetro.VISUEL) Choix(demandeVisuelle) else Choix(it)
}

internal fun EtatReglages.dossierEnVue(relief: Boolean): Dossier? = choixEnVue(relief)?.let(Dossier::de)

private fun EtatReglages.avecChoix(c: Choix): EtatReglages =
    (if (c.demande != null) avecVisuel(c.demande) else avecAnimation(c.animation))
        .copy(animationsAuHasard = animationsAuHasard)

/** Depuis la pochette ou les paroles : la dernière animation regardée. */
private fun EtatReglages.derniereAnimation(): EtatReglages =
    avecAnimation(AnimationRetro.de(animation)).copy(animationsAuHasard = animationsAuHasard)

/** L'écran après un toucher. [paroles] : le morceau en a. */
internal fun EtatReglages.apres(t: Toucher, relief: Boolean, paroles: Boolean, hasard: Hasard): EtatReglages {
    val ici = choixEnVue(relief)
    return when (t) {
        Toucher.ANIMATION ->
            if (ici == null) derniereAnimation()
            else hasard.dans(Dossier.de(ici), ici, relief, paroles)?.let(::avecChoix) ?: this

        Toucher.DOSSIER -> {
            val dossiers = Dossier.disponibles(relief)
            val suivant = dossiers.getOrNull(if (ici == null) 0 else dossiers.indexOf(Dossier.de(ici)) + 1)
                // Après le dernier dossier, la pochette seule ; sauf si l'on a demandé à ne voir que des animations.
                ?: dossiers.first().takeIf { animationsAuHasard || animationSeule }
            if (suivant == null) avecAnimation(null)
            else hasard.dans(suivant, ici, relief, paroles)?.let(::avecChoix) ?: this
        }

        Toucher.HASARD -> avecHasard(!animationsAuHasard, relief)
    }
}

/** Lance le mode aléatoire, ou garde l'animation à l'écran. Depuis la pochette, il lui faut une animation. */
internal fun EtatReglages.avecHasard(oui: Boolean, relief: Boolean): EtatReglages =
    (if (oui && choixEnVue(relief) == null) derniereAnimation() else this).copy(animationsAuHasard = oui)
