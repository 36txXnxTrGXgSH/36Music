package com.music36.app.lecture

/**
 * Un passage à répéter, entre deux points posés pendant l'écoute.
 *
 * Elle ne vaut que pour le morceau où elle a été posée : changer de titre l'efface.
 */
data class BoucleAB(val uri: String, val debut: Long, val fin: Long? = null) {
    val complete: Boolean get() = fin != null

    /** Pose le début ; une fin devenue antérieure n'a plus de sens, elle s'en va. */
    fun avecDebut(position: Long): BoucleAB =
        copy(debut = position.coerceAtLeast(0), fin = fin?.takeIf { it >= position + ECART_MINIMAL })

    /** Pose la fin. Avant le début, on considère que les deux points ont été posés à l'envers. */
    fun avecFin(position: Long): BoucleAB = when {
        position >= debut + ECART_MINIMAL -> copy(fin = position)
        position <= debut - ECART_MINIMAL -> copy(debut = position.coerceAtLeast(0), fin = debut)
        else -> copy(fin = debut + ECART_MINIMAL)
    }

    companion object {
        /** En deçà d'une demi-seconde, on n'entend plus un passage mais un bégaiement. */
        const val ECART_MINIMAL = 500L
    }
}

/**
 * Combien de temps attendre avant de revenir au début du passage : zéro pour « maintenant »,
 * `null` quand la boucle ne concerne pas ce morceau.
 */
fun attenteAvantRetour(boucle: BoucleAB?, uri: String?, position: Long, vitesse: Float): Long? {
    val fin = boucle?.fin ?: return null
    if (boucle.uri != uri) return null
    return ((fin - position) / vitesse.coerceAtLeast(0.1f)).toLong().coerceAtLeast(0)
}

/** Le rapport de hauteur d'un décalage en demi-tons : douze demi-tons doublent la fréquence. */
fun hauteurDe(demiTons: Float): Float = Math.pow(2.0, demiTons / 12.0).toFloat()
