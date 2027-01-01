package com.music36.app.jeux

import com.music36.app.analyse.Attaque
import com.music36.app.analyse.CarteMorceau

/** Les jeux nés du morceau. Chacun se joue à la molette ou aux doigts. */
enum class Jeu(val libelle: String, val detail: String) {
    PISTES("Pistes", "Les notes défilent : soyez sur la bonne piste"),
    CIBLES("Cibles", "Des cercles se referment en musique : visez juste"),
    GLISSE("Glisse", "Une route née du morceau : assemblez trois couleurs"),
    ESQUIVE("Glisse · Esquive", "La même route : évitez tous les blocs");

    /** Vrai pour les deux jeux qui se conduisent sur la route. */
    val surRoute: Boolean get() = this == GLISSE || this == ESQUIVE
}

enum class NiveauJeu(val libelle: String) {
    FACILE("Facile"), NORMAL("Normal"), DIFFICILE("Difficile"), EXPERT("Expert");

    fun suivant() = entries[(ordinal + 1) % entries.size]
}

enum class Jugement(val libelle: String, val points: Int) {
    PARFAIT("Parfait", 300), BIEN("Bien", 100), JUSTE("Juste", 50), RATE("Raté", 0)
}

/** La feuille de score d'une partie. */
class Feuille {
    var score = 0L
        private set
    var serie = 0
        private set
    var meilleure = 0
        private set
    val comptes = IntArray(Jugement.entries.size)

    /** Vie de 0 à 1. À zéro, la partie s'arrête, sauf en « Facile ». */
    var vie = 1f
        private set

    val multiplicateur: Int get() = (serie / 10 + 1).coerceAtMost(4)
    val total: Int get() = comptes.sum()

    fun compter(j: Jugement) {
        comptes[j.ordinal]++
        if (j == Jugement.RATE) serie = 0 else {
            serie++
            meilleure = maxOf(meilleure, serie)
        }
        score += j.points.toLong() * multiplicateur
        vie = (vie + when (j) {
            Jugement.PARFAIT -> 0.02f
            Jugement.BIEN -> 0.01f
            Jugement.JUSTE -> 0f
            Jugement.RATE -> -0.07f
        }).coerceIn(0f, 1f)
    }

    fun ajouter(points: Int) { score += points.toLong() * multiplicateur }

    // Glisse ne juge pas chaque geste : il compte des points, et les compare à une bonne partie.
    /** Le score d'une partie bien jouée, ou `null` pour un jeu qui juge chaque note. */
    var etalon: Long? = null

    fun gagner(points: Long) { score += points }

    fun allonger() {
        serie++
        meilleure = maxOf(meilleure, serie)
    }

    fun casser() { serie = 0 }

    fun regler(vie: Float) { this.vie = vie.coerceIn(0f, 1f) }

    /** Les notes de toute la partie : celles qu'on n'a pas atteintes comptent aussi. */
    var prevues = 0

    val precision: Float
        get() = etalon?.let { (score / it.coerceAtLeast(1).toFloat()).coerceAtMost(1f) }
            ?: if (total == 0) 0f else
            (comptes[0] + comptes[1] / 3f + comptes[2] / 6f) / maxOf(total, prevues)

    val etoiles: Int
        get() = when {
            etalon != null -> listOf(0.15f, 0.3f, 0.5f, 0.7f, 0.9f).count { precision >= it }
            total == 0 -> 0
            else -> listOf(0.4f, 0.6f, 0.75f, 0.88f, 0.96f).count { precision >= it }
        }
}

/** Un geste jugé, pour que l'écran puisse le montrer. */
data class Coup(val jugement: Jugement, val index: Int, val ms: Long)

/** Un tirage au sort qui donne toujours la même suite pour la même graine. */
internal class Des(private var graine: Long) {
    fun tirer(): Int {
        graine = graine * 6364136223846793005L + 1442695040888963407L
        return ((graine ushr 33) and 0x7FFFFFFF).toInt()
    }
    fun unite(): Float = (tirer() and 0xFFFFFF) / 16_777_216f
}

/** Une attaque retenue pour être jouée. */
internal class Choisie(val attaque: Attaque, val quart: Int, val rang: Int)

/** Rien à jouer avant : le temps de poser le pouce. */
internal const val DEPART_MS = 2_500

/**
 * Les attaques à jouer : les plus marquées d'abord, jamais à moins de [ecart] l'une de l'autre.
 *
 * Sur un morceau régulier, les temps passent avant les demi-temps : on joue la pulsation, pas le
 * bruit de fond.
 */
internal fun choisir(carte: CarteMorceau, niveau: NiveauJeu, ecart: Int): List<Choisie> {
    class Place(val choisie: Choisie, val poids: Float)

    val places = ArrayList<Place>()
    var i = 0
    while (i < carte.attaques.size) {
        // Deux registres à moins de 30 ms ne font qu'un instant.
        val debut = carte.attaques[i].ms
        var fin = i
        while (fin < carte.attaques.size && carte.attaques[fin].ms <= debut + 30) fin++
        val meneuse = carte.attaques.subList(i, fin).maxBy { it.force }
        i = fin
        if (meneuse.ms < DEPART_MS || meneuse.ms + 500 > carte.dureeMs) continue
        var poids = meneuse.force.toFloat()
        var quart = 0
        var rang = 0
        if (carte.enRythme) {
            val t = carte.rangDuTemps(meneuse.ms + 30)
            if (t < 0 || t + 1 >= carte.temps.size) continue
            val longueur = maxOf(1, carte.temps[t + 1] - carte.temps[t]).toFloat()
            val place = (meneuse.ms - carte.temps[t]) / longueur * 4f
            quart = Math.round(place)
            val dessus = Math.abs(place - quart) * longueur / 4f <= 40f
            quart = quart.coerceAtLeast(0) % 4
            rang = Math.floorMod(t - carte.premierTemps, 4)
            val ordre = if (!dessus) 3 else when (quart) { 0 -> 0; 2 -> 1; else -> 2 }
            if (ordre > niveau.ordinal) continue
            poids += floatArrayOf(120f, 70f, 20f, 0f)[ordre]
        }
        poids *= 0.7f + 0.3f * carte.force(meneuse.ms)
        places.add(Place(Choisie(meneuse, quart, rang), poids))
    }
    val parPoids = places.indices.sortedByDescending { places[it].poids }
    // Les bruits faibles ne comptent que dans les niveaux élevés.
    val plancher = (parPoids.getOrNull(places.size / 20)?.let { places[it].poids } ?: 0f) *
        floatArrayOf(0.35f, 0.28f, 0.2f, 0.12f)[niveau.ordinal]
    val prises = java.util.TreeMap<Int, Choisie>()
    for (p in parPoids) {
        val c = places[p].choisie
        val ms = c.attaque.ms
        if (places[p].poids < plancher) break
        if (prises.floorKey(ms)?.let { ms - it < ecart } == true) continue
        if (prises.ceilingKey(ms)?.let { it - ms < ecart } == true) continue
        prises[ms] = c
    }
    return prises.values.toList()
}

/** Rang de chaque hauteur parmi toutes, de 0 à 1 : les graves d'un côté, les aigus de l'autre. */
internal fun rangsDeHauteur(choisies: List<Choisie>): FloatArray {
    val ordre = choisies.indices.sortedBy { choisies[it].attaque.run { bande * 256 + hauteur } }
    val rangs = FloatArray(choisies.size)
    ordre.forEachIndexed { r, i -> rangs[i] = r / choisies.size.toFloat() }
    return rangs
}
