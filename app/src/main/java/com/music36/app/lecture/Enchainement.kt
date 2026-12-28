package com.music36.app.lecture

import com.music36.app.data.Piste
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin

/*
 * Les règles du fondu enchaîné, sans lecteur ni Android. Le relais lui-même est dans `Enchaineur`.
 */

/** En deçà, un recouvrement s'entend comme un accroc plutôt que comme un fondu. */
const val ENCHAINEMENT_MINIMAL = 1_000L

/**
 * Combien de temps les deux titres se recouvrent réellement, en millisecondes d'écoute ; zéro
 * quand ils ne doivent pas se mêler.
 *
 * ⚠️ Jamais plus d'un tiers d'un titre : un interlude de vingt secondes passerait sa vie en fondu.
 * [dureeEntrante] vaut zéro quand on ne la connaît pas encore.
 */
fun dureeEnchainement(demandee: Long, dureeSortante: Long, dureeEntrante: Long, vitesse: Float): Long {
    if (demandee <= 0 || dureeSortante <= 0) return 0
    val v = vitesse.coerceAtLeast(0.1f)
    val court = if (dureeEntrante > 0) minOf(dureeSortante, dureeEntrante) else dureeSortante
    val retenue = minOf(demandee, (court / 3 / v).toLong())
    return if (retenue < ENCHAINEMENT_MINIMAL) 0 else retenue
}

/**
 * Deux pistes qui se suivent sur le même album : leur enchaînement a été voulu en studio.
 *
 * Un concert, un disque mixé ou une symphonie passent d'une plage à l'autre sans silence ; les mêler
 * jouerait deux fois la même transition.
 */
fun seSuiventSurLAlbum(avant: Piste, apres: Piste): Boolean {
    if (avant.album.isBlank() || !avant.album.equals(apres.album, ignoreCase = true)) return false
    if (!avant.artisteAlbum.equals(apres.artisteAlbum, ignoreCase = true)) return false
    if (avant.numeroPiste <= 0 || apres.numeroPiste <= 0) return false
    val memeDisque = avant.disque == apres.disque
    return if (memeDisque) apres.numeroPiste == avant.numeroPiste + 1
    else apres.disque == avant.disque + 1 && apres.numeroPiste == 1
}

/**
 * La montée du titre qui entre, [avancement] allant de 0 à 1.
 *
 * ⚠️ Ni droite, ni à puissance constante. Deux rampes droites creusent un trou au milieu ; à
 * puissance constante, deux titres forts s'additionnent jusqu'à +3 dB et la sortie sature. Cette
 * courbe-ci passe à −4,5 dB au croisement : pas de creux audible, et la somme reste contenue.
 */
fun niveauEntrant(avancement: Float): Float =
    sin(avancement.coerceIn(0f, 1f) * PI.toFloat() / 2).coerceAtLeast(0f).pow(1.5f)

/** La descente du titre qui sort : la même courbe, à l'envers. */
fun niveauSortant(avancement: Float): Float =
    cos(avancement.coerceIn(0f, 1f) * PI.toFloat() / 2).coerceAtLeast(0f).pow(1.5f)
