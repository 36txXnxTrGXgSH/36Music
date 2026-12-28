package com.music36.app.jeux.arcade

/**
 * La finesse du dessin, baissée quand le téléphone ne suit pas.
 *
 * On vise soixante images par seconde. En dessous, on dessine moins fin — jamais sous les trois
 * quarts — puis on agrandit. Le jeu, lui, ne change pas : sa physique ignore l'écran.
 */
class Allure {
    /** La part de la résolution native, de 0,75 à 1. */
    var echelle = 1f
        private set
    /** Même au plus bas, ça ne suit pas : le relief est de trop pour cet appareil. */
    var depassee = false
        private set
    /** Images par seconde, lissées, pour l'écran d'entraînement. */
    var cadence = 0f
        private set

    private var somme = 0f
    private var images = 0
    private var lentes = 0
    private var fluides = 0
    private var remontees = 0

    /** Le temps écoulé depuis l'image précédente. Rend vrai si [echelle] vient de changer. */
    fun image(dt: Float): Boolean {
        // Un arrêt n'est pas une lenteur : l'application revenait du fond, ou un menu s'ouvrait.
        if (dt <= 0f || dt > 0.25f) return false
        somme += dt
        images++
        if (somme < 0.75f) return false
        cadence = images / somme
        somme = 0f
        images = 0
        val avant = echelle
        if (cadence < 52f) {
            fluides = 0
            lentes++
            if (lentes >= 2) {
                lentes = 0
                if (echelle <= MINIMUM) depassee = cadence < 40f
                echelle = (echelle - 0.09f).coerceAtLeast(MINIMUM)
            }
        } else {
            lentes = 0
            depassee = false
            fluides++
            // On retente plus fin après un long moment fluide, deux fois au plus : sans cette
            // limite, l'image oscillerait entre net et flou toute la partie.
            if (echelle < 1f && fluides >= 14 && remontees < 2) {
                fluides = 0
                remontees++
                echelle = (echelle + 0.09f).coerceAtMost(1f)
            }
        }
        return echelle != avant
    }

    private companion object { const val MINIMUM = 0.75f }
}
