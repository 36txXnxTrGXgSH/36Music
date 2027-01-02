package com.music36.app.data

enum class QuandMots(val nom: String) { JAMAIS("non"), TOUJOURS("toujours"), PARFOIS("de temps en temps") }

enum class PlaceMots(val nom: String) {
    AUTO("automatique"), HAUT("en haut"), MILIEU("au milieu"), BAS("en bas")
}

/** Où passe un mot, quand une image du diaporama est à l'écran. */
enum class ProfondeurMots(val nom: String) {
    DEVANT("devant"), SUJET("derrière le personnage"), IMAGE("derrière l'image")
}

/** Les mots animés : ce qu'ils disent, quand ils changent et de quoi ils ont l'air. */
data class Mots(
    /** Par-dessus les autres animations ; « Texte », elle, en montre toujours. */
    val quand: QuandMots = QuandMots.JAMAIS,
    /** Séparés par des virgules. Vide : le titre et l'artiste du morceau. */
    val texte: String = "",
    val hasard: Boolean = false,
    /** Coups de basse avant de changer de mot. */
    val toutes: Int = 16,
    val place: PlaceMots = PlaceMots.AUTO,
    val profondeur: ProfondeurMots = ProfondeurMots.SUJET,
    /** En pour cent. */
    val taille: Int = 100,
    /** Un rang de `POLICES`, ou −1 : celle qui va à l'effet. */
    val police: Int = -1,
    val majuscules: Boolean = true,
    /** Un rang de `STYLES_TEXTE` ; 0 : un autre à chaque mot. */
    val effet: Int = 0,
    /** Les couleurs contraires de ce qui est dessous, au lieu de celles de l'animation. */
    val inverses: Boolean = false
) {
    /** ⚠️ Le texte en dernier : lui seul peut contenir le séparateur. */
    fun ecrire(): String = listOf(
        quand.ordinal, if (hasard) 1 else 0, toutes, place.ordinal, profondeur.ordinal, taille, police,
        if (majuscules) 1 else 0, effet, if (inverses) 1 else 0, texte
    ).joinToString("|")

    /** Les mots de la liste, ou aucun si elle est vide. */
    val liste: List<String> get() = texte.split(',', ';', '\n').map { it.trim() }.filter { it.isNotEmpty() }.take(200)

    companion object {
        fun lire(texte: String?): Mots {
            val p = texte?.split("|", limit = 11)?.takeIf { it.size == 11 } ?: return Mots()
            val n = p.take(10).map { it.toIntOrNull() ?: return Mots() }
            return Mots(
                QuandMots.entries.getOrElse(n[0]) { QuandMots.JAMAIS }, p[10], n[1] == 1, n[2].coerceIn(1, 64),
                PlaceMots.entries.getOrElse(n[3]) { PlaceMots.AUTO },
                ProfondeurMots.entries.getOrElse(n[4]) { ProfondeurMots.SUJET },
                n[5].coerceIn(40, 160), n[6], n[7] == 1, n[8].coerceAtLeast(0), n[9] == 1
            )
        }
    }
}
