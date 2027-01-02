package com.music36.app.visuels

import com.music36.app.analyse.ACCENT
import com.music36.app.analyse.Style

/** Ce que la musique fait, de 0 à 1 ; le souffle et la pente vont de −1 à 1. */
private enum class Cause { TENSION, IMPACT, SILENCE, CONTRETEMPS, ACCENT, BASSE, SOUFFLE, PENTE }

/** Ce qui change à l'écran. */
private enum class Reglage {
    /** Vitesse du mouvement et du chemin parcouru. */
    VITESSE,
    /** Amplitude des déformations. */
    FORCE,
    HALO, LUMIERE, COULEUR,
    /** Agrandissement de toute l'image, sans à-coup. */
    TAILLE
}

private class Lien(val cause: Cause, val reglage: Reglage, val combien: Float)

/**
 * Les réactions communes à toutes les animations : quel événement du morceau agit sur quel réglage.
 *
 * Chaque animation suit déjà le son à sa façon. Cette table, reprise de 36MusicPC (`react.rs`), ajoute ce qui
 * demande de comprendre le morceau : la tension d'une montée, le drop, la pause, le souffle d'un orchestre.
 */
class Reactions {
    var vitesse = 1f
        private set
    var force = 1f
        private set
    var halo = 1f
        private set
    var lumiere = 1f
        private set
    var couleur = 1f
        private set
    var taille = 1f
        private set

    private val causes = FloatArray(Cause.entries.size)
    private val fois = FloatArray(Reglage.entries.size)

    fun neutre(): Reactions {
        vitesse = 1f; force = 1f; halo = 1f; lumiere = 1f; couleur = 1f; taille = 1f
        return this
    }

    fun lire(s: Son): Reactions {
        val r = s.ressenti
        causes[Cause.TENSION.ordinal] = r.tension
        causes[Cause.IMPACT.ordinal] = r.impact
        causes[Cause.SILENCE.ordinal] = r.silence
        causes[Cause.CONTRETEMPS.ordinal] = r.contretemps
        causes[Cause.ACCENT.ordinal] = s.frappes[ACCENT]
        causes[Cause.BASSE.ordinal] = s.basse * s.forceBasse
        causes[Cause.SOUFFLE.ordinal] = r.souffle * 2f - 1f
        causes[Cause.PENTE.ordinal] = r.pente
        fois.fill(1f)
        val parts = PARTS.getValue(s.style)
        for (l in LIENS) {
            val part = parts.getOrElse(l.cause.ordinal) { s.style.souffle }
            val v = 1f + l.combien * causes[l.cause.ordinal] * part
            if (v.isFinite()) fois[l.reglage.ordinal] *= v.coerceAtLeast(0f)
        }
        vitesse = fois[Reglage.VITESSE.ordinal]
        force = fois[Reglage.FORCE.ordinal]
        halo = fois[Reglage.HALO.ordinal]
        // Un drop n'éblouit pas, une pause ne laisse pas dans le noir.
        lumiere = fois[Reglage.LUMIERE.ordinal].coerceIn(0.80f, 1.15f)
        couleur = fois[Reglage.COULEUR.ordinal]
        taille = fois[Reglage.TAILLE.ordinal]
        return this
    }

    /**
     * Les mêmes, adaptées à ce qui est dessiné. Vos images gardent leurs couleurs et ne sont pas agrandies,
     * elles y perdraient leur netteté ; l'éventail de cartes reste immobile. [effet] : celui du diaporama.
     */
    fun pour(source: Reactions, visuel: Visuel, effet: Int): Reactions {
        if (visuel == Visuel.DIAPORAMA && effet == EVENTAIL) return neutre()
        val photo = visuel == Visuel.DIAPORAMA
        vitesse = source.vitesse
        force = source.force
        halo = source.halo
        lumiere = if (photo) 1f + (source.lumiere - 1f) * 0.5f else source.lumiere
        couleur = if (photo) 1f + (source.couleur - 1f) * 0.4f else source.couleur
        taille = if (photo) 1f else source.taille
        return this
    }

    private companion object {
        val EVENTAIL = STYLES_DIAPORAMA.indexOf("Éventail de cartes")

        /** Une cause, ce qu'elle change, et de combien quand elle est à son plus fort. */
        val LIENS = arrayOf(
            Lien(Cause.TENSION, Reglage.VITESSE, 0.45f),
            Lien(Cause.TENSION, Reglage.FORCE, 0.15f),
            Lien(Cause.TENSION, Reglage.HALO, 0.30f),
            Lien(Cause.TENSION, Reglage.COULEUR, 0.18f),
            Lien(Cause.TENSION, Reglage.TAILLE, 0.030f),
            // Le moteur accélère déjà sur chaque retour de basse ; ceci prolonge l'élan.
            Lien(Cause.IMPACT, Reglage.VITESSE, 0.25f),
            Lien(Cause.IMPACT, Reglage.FORCE, 0.35f),
            Lien(Cause.IMPACT, Reglage.HALO, 0.80f),
            Lien(Cause.IMPACT, Reglage.LUMIERE, 0.10f),
            Lien(Cause.IMPACT, Reglage.COULEUR, 0.25f),
            // Le drop part de l'agrandissement où la montée l'a laissé, puis relâche.
            Lien(Cause.IMPACT, Reglage.TAILLE, 0.030f),
            Lien(Cause.SILENCE, Reglage.VITESSE, -0.35f),
            Lien(Cause.SILENCE, Reglage.FORCE, -0.30f),
            Lien(Cause.SILENCE, Reglage.LUMIERE, -0.14f),
            Lien(Cause.SILENCE, Reglage.COULEUR, -0.25f),
            Lien(Cause.CONTRETEMPS, Reglage.FORCE, 0.12f),
            Lien(Cause.ACCENT, Reglage.HALO, 0.12f),
            Lien(Cause.BASSE, Reglage.HALO, 0.15f),
            Lien(Cause.SOUFFLE, Reglage.FORCE, 0.35f),
            Lien(Cause.SOUFFLE, Reglage.LUMIERE, 0.10f),
            Lien(Cause.PENTE, Reglage.VITESSE, 0.30f)
        )

        /**
         * Part de chaque cause selon le style, dans l'ordre de [Cause] : une boîte à rythmes vit de ses drops,
         * un orchestre de son souffle. Les deux dernières causes suivent [Style.souffle].
         */
        val PARTS = mapOf(
            Style.ELECTRONIQUE to floatArrayOf(1f, 1f, 1f, 0.8f, 0.6f, 1f),
            Style.RAP to floatArrayOf(0.7f, 0.7f, 0.8f, 1f, 0.7f, 1f),
            Style.ROCK to floatArrayOf(0.8f, 0.8f, 0.8f, 0.7f, 1f, 0.8f),
            Style.POP to floatArrayOf(0.8f, 0.8f, 0.8f, 0.7f, 0.7f, 0.8f),
            Style.ACOUSTIQUE to floatArrayOf(0.4f, 0.4f, 0.5f, 0.4f, 0.8f, 0.4f),
            Style.ORCHESTRE to floatArrayOf(0.7f, 0.7f, 0.6f, 0.2f, 0.8f, 0.3f),
            Style.AMBIANCE to floatArrayOf(0.3f, 0.2f, 0.4f, 0f, 0.3f, 0.2f)
        )
    }
}
