package com.music36.app.data

/**
 * Les réglages qui se règlent au **nombre** plutôt qu'au choix.
 *
 * ⚠️ Ils existent parce que la molette n'a pas de curseur : un réglage continu se parcourt cran
 * par cran, et le pas doit être choisi pour qu'un tour de roue couvre la plage sans la survoler.
 * D'où [pas], qui n'est pas une commodité d'affichage mais la granularité réelle du geste.
 *
 * Les mêmes valeurs servent à l'interface moderne, où elles sont posées sur un `Slider` : les
 * deux interfaces règlent la même chose, et il n'y a qu'un endroit où en changer les bornes.
 */
enum class ReglageNumerique(
    val libelle: String,
    val explication: String,
    val minimum: Float,
    val maximum: Float,
    val pas: Float
) {
    DUREE_MINIMALE(
        "Durée minimale d'un titre",
        "Les sons plus courts que cela sont ignorés par l'analyse : jingles, bruitages, " +
            "messages vocaux.",
        0f, 120f, 1f
    ),
    FONDU(
        "Fondu au début et à la fin",
        "La musique monte et descend en douceur au lieu de démarrer et de couper net.",
        0f, 8_000f, 250f
    ),
    ENCHAINEMENT(
        "Fondu enchaîné",
        "Le titre suivant monte pendant que le précédent s'éteint. Raccourci tout seul sur les " +
            "titres très brefs.",
        0f, 12_000f, 500f
    ),
    VITESSE(
        "Vitesse de lecture",
        "Un podcast se suit très bien à 1,25×. La tonalité se conserve séparément.",
        0.5f, 2.5f, 0.05f
    ),
    TONALITE(
        "Tonalité",
        "Monte ou descend la hauteur du son sans toucher à la vitesse, en demi-tons. À zéro, " +
            "le son du fichier n'est pas modifié.",
        -12f, 12f, 0.5f
    ),
    BASS_BOOST(
        "Correcteur de graves",
        "N'agit que si l'égaliseur est allumé.",
        0f, 1_000f, 25f
    ),
    VIRTUALISEUR(
        "Spatialisation",
        "Élargit la scène sonore. N'agit que si l'égaliseur est allumé.",
        0f, 1_000f, 25f
    ),
    GAIN(
        "Gain sonore",
        "Remonte le niveau des enregistrements trop discrets, en millibels.",
        0f, 2_000f, 50f
    ),
    DECALAGE_JEU(
        "Retard du son",
        "Une enceinte Bluetooth fait entendre la musique après l'image. Montez jusqu'à ce que les " +
            "notes tombent en rythme.",
        -200f, 500f, 10f
    );

    /** La valeur en cours, lue dans les réglages. */
    fun valeurDe(reglages: EtatReglages): Float = when (this) {
        DUREE_MINIMALE -> reglages.dureeMinimale.toFloat()
        FONDU -> reglages.fonduMs.toFloat()
        ENCHAINEMENT -> reglages.enchainementMs.toFloat()
        VITESSE -> reglages.vitesse
        TONALITE -> reglages.tonalite
        BASS_BOOST -> reglages.bassBoost.toFloat()
        VIRTUALISEUR -> reglages.virtualiseur.toFloat()
        GAIN -> reglages.gainSonore.toFloat()
        DECALAGE_JEU -> reglages.decalageJeu.toFloat()
    }

    /** Les réglages, une fois cette valeur retenue. */
    fun appliquer(reglages: EtatReglages, valeur: Float): EtatReglages = when (this) {
        DUREE_MINIMALE -> reglages.copy(dureeMinimale = valeur.toInt())
        FONDU -> reglages.copy(fonduMs = valeur.toInt())
        ENCHAINEMENT -> reglages.copy(enchainementMs = valeur.toInt())
        // ⚠️ Arrondi au vingtième : la vitesse est ensuite multipliée par la durée d'un morceau,
        // et un 1,0499999 traîné par les flottants se lirait « 1,05× » en affichant autre chose.
        // Arrondi, et non tronqué : 1,05 + 0,05 vaut 1,0999999, et la vitesse restait bloquée à 1,05×.
        VITESSE -> reglages.copy(vitesse = Math.round(valeur * 20) / 20f)
        TONALITE -> reglages.copy(tonalite = Math.round(valeur * 2) / 2f)
        BASS_BOOST -> reglages.copy(bassBoost = valeur.toInt())
        VIRTUALISEUR -> reglages.copy(virtualiseur = valeur.toInt())
        GAIN -> reglages.copy(gainSonore = valeur.toInt())
        DECALAGE_JEU -> reglages.copy(decalageJeu = Math.round(valeur))
    }

    /** Ce que la valeur donne à lire, dans l'unité de la chose réglée. */
    fun texte(valeur: Float): String = when (this) {
        DUREE_MINIMALE -> if (valeur < 1f) "aucun filtre" else "${valeur.toInt()} s"
        FONDU -> if (valeur < 1f) "désactivé" else "%.2f s".format(valeur / 1000f)
        ENCHAINEMENT -> if (valeur < 1f) "désactivé" else "%.1f s".format(valeur / 1000f)
        VITESSE -> "%.2f×".format(valeur)
        TONALITE -> texteDeTonalite(valeur)
        DECALAGE_JEU -> "${Math.round(valeur)} ms"
        BASS_BOOST, VIRTUALISEUR, GAIN ->
            if (valeur < 1f) "aucun" else "${(valeur * 100 / maximum).toInt()} %"
    }
}

/** « +2 demi-tons », « −0,5 demi-ton », ou « d'origine » quand rien n'est changé. */
fun texteDeTonalite(demiTons: Float): String {
    if (kotlin.math.abs(demiTons) < 0.25f) return "d'origine"
    val absolu = kotlin.math.abs(demiTons)
    val nombre = if (absolu % 1f == 0f) "${absolu.toInt()}"
    else String.format(java.util.Locale.FRANCE, "%.1f", absolu)
    return (if (demiTons > 0) "+" else "−") + nombre + if (absolu >= 2f) " demi-tons" else " demi-ton"
}

/**
 * La valeur atteinte après un cran de molette.
 *
 * ⚠️ Bornée, **sans boucler** : contrairement au cercle chromatique, une vitesse de lecture ou un
 * fondu ont un plancher et un plafond qui veulent dire quelque chose. Passer de 2,5× à 0,5× en un
 * cran serait une mauvaise surprise, jamais une intention.
 */
fun valeurSuivante(reglage: ReglageNumerique, depart: Float, sens: Int): Float =
    (depart + sens * reglage.pas).coerceIn(reglage.minimum, reglage.maximum)

/** Le niveau d'une bande d'égaliseur, en millibels, ou zéro si elle n'a jamais été touchée. */
fun niveauDeBande(reglages: EtatReglages, index: Int): Float =
    reglages.bandes.getOrElse(index) { 0 }.toFloat()

/**
 * Les réglages, une bande d'égaliseur ayant changé de niveau.
 *
 * ⚠️ Le préréglage passe à −1 : une bande réglée à la main ne relève plus d'un préréglage, et
 * laisser les deux cohabiter ferait revenir la courbe du préréglage au prochain démarrage.
 */
fun avecBande(reglages: EtatReglages, index: Int, valeur: Float, nombreDeBandes: Int): EtatReglages {
    val niveaux = reglages.bandes.toMutableList()
    while (niveaux.size < maxOf(nombreDeBandes, index + 1)) niveaux.add(0)
    niveaux[index] = valeur.toInt()
    return reglages.copy(
        egaliseurBandes = niveaux.joinToString(","),
        egaliseurPreset = -1
    )
}

/** Une fréquence de bande, telle qu'on l'écrit sur un égaliseur. */
fun libelleDeBande(frequence: Int): String =
    if (frequence >= 1000) "${frequence / 1000} kHz" else "$frequence Hz"

/** Un niveau de bande, en décibels signés — l'unité qu'attend l'œil sur un égaliseur. */
fun texteDeBande(millibels: Float): String = "%+.1f dB".format(millibels / 100f)
