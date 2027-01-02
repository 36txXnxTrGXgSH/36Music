package com.music36.app.data

/**
 * Les particules posées sur les images du diaporama.
 *
 * ⚠️ Le rang est enregistré dans les réglages, et c'est aussi la sorte que lit le shader.
 */
enum class Particules(val nom: String, val detail: String) {
    AUTOMATIQUE("Automatique", "Poussière, paillettes ou braises, selon l'image"),
    POUSSIERE("Poussière", "De petits points clairs qui flottent"),
    NEIGE("Neige", "Des flocons qui tombent"),
    PLUIE("Pluie", "Des traits fins qui filent vers le bas"),
    BRAISES("Braises", "Des points chauds qui montent"),
    PAILLETTES("Paillettes", "Des éclats aux couleurs de l'image"),
    AUCUNE("Aucune", "Les images seules");

    /** La sorte à dessiner sur la [rang]-ième image ; zéro : rien. */
    fun sorte(rang: Int): Int = when (this) {
        AUTOMATIQUE -> SUITE[Math.floorMod(rang, SUITE.size)]
        AUCUNE -> 0
        else -> ordinal
    }

    companion object {
        private val SUITE = listOf(POUSSIERE, PAILLETTES, BRAISES).map { it.ordinal }
        /** Celles qui se choisissent ; « Aucune » est l'interrupteur. */
        val styles = entries - AUCUNE
        fun de(rang: Int) = styles.getOrElse(rang) { AUTOMATIQUE }
    }
}
