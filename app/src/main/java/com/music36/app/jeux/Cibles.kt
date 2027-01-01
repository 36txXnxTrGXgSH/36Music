package com.music36.app.jeux

import com.music36.app.analyse.CarteMorceau
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/**
 * Une cible. [x] et [y] vont de 0 à 1 sur le terrain ; [cran] est sa place sur l'anneau, quand on
 * joue à la molette.
 */
data class Cible(val ms: Int, val x: Float, val y: Float, val cran: Int, val numero: Int)

/** L'anneau compte autant de places que la molette a de crans : un cran, une place. */
const val PLACES = 24

/**
 * Le parcours d'un morceau. Même carte, même niveau : même parcours.
 *
 * ⚠️ À la molette, l'écart entre deux cibles ne demande jamais plus de [CRANS_PAR_SECONDE].
 */
fun parcoursCibles(carte: CarteMorceau, niveau: NiveauJeu, molette: Boolean): List<Cible> {
    val ecart = if (molette) intArrayOf(850, 600, 430, 330) else intArrayOf(650, 430, 290, 210)
    val choisies = choisir(carte, niveau, ecart[niveau.ordinal])
    val rangs = rangsDeHauteur(choisies)
    val des = Des(carte.graine xor (0x100L + niveau.ordinal))
    val sortie = ArrayList<Cible>(choisies.size)
    var x = 0.5f
    var y = 0.5f
    var angle = des.unite() * 2 * PI.toFloat()
    var cran = 0
    var numero = 0
    var sens = 1
    var libre = 0
    for ((i, c) in choisies.withIndex()) {
        val ms = c.attaque.ms
        if (numero >= 8 || (c.rang == 0 && c.quart == 0 && numero >= 3) || ms - libre > 1_800) {
            numero = 0
            sens = if (des.unite() < 0.5f) 1 else -1
        }
        numero++
        val pause = ((ms - libre) / 1_000f).coerceIn(0.1f, 1.2f)
        if (molette) {
            val portee = (pause * CRANS_PAR_SECONDE[niveau.ordinal]).toInt().coerceIn(1, PLACES / 2)
            cran = Math.floorMod(cran + sens * (1 + des.tirer() % portee), PLACES)
            val a = cran * 2 * PI.toFloat() / PLACES
            x = 0.5f + 0.5f * sin(a)
            y = 0.5f - 0.5f * cos(a)
        } else {
            // Les notes rapprochées restent proches : le doigt suit.
            val loin = (pause * floatArrayOf(0.45f, 0.65f, 0.95f, 1.3f)[niveau.ordinal])
                .coerceIn(0.2f, 0.6f)
            angle += (des.unite() - 0.5f) * 2f + sens * 0.5f
            // Un son grave tire vers le bas, un son aigu vers le haut.
            val attrait = (0.8f - rangs[i] * 0.6f - y) * 0.25f * loin
            var trouve = false
            for (essai in 0 until 12) {
                val a = angle + (if (essai % 2 == 0) 1 else -1) * ((essai + 1) / 2) * PI.toFloat() / 6
                val nx = x + cos(a) * loin
                val ny = y + sin(a) * loin + attrait
                if (nx in 0f..1f && ny in 0f..1f &&
                    sortie.takeLast(3).none { hypot(it.x - nx, it.y - ny) < 0.17f }
                ) {
                    x = nx; y = ny; angle = a; trouve = true
                    break
                }
            }
            if (!trouve) {
                x = 1f - x; y = 1f - y
            }
        }
        libre = ms
        sortie.add(Cible(ms, x.coerceIn(0f, 1f), y.coerceIn(0f, 1f), cran, numero))
    }
    return sortie
}

/** Ce que la main peut parcourir sans forcer, par niveau. Un tour complet en compte vingt-quatre. */
val CRANS_PAR_SECONDE = floatArrayOf(6f, 9f, 13f, 17f)

/** Une partie de « Cibles ». Aucune horloge ici : l'écran donne l'instant du morceau. */
class PartieCibles(val cibles: List<Cible>, val niveau: NiveauJeu, val molette: Boolean) {
    val feuille = Feuille().also { it.prevues = cibles.size }
    private val jugees = arrayOfNulls<Jugement>(cibles.size)
    /** À la molette : le meilleur écart vu pendant que la cible était ouverte, en crans. */
    private val ecarts = IntArray(cibles.size) { PLACES }
    var premiere = 0
        private set

    /** Durée de l'approche : le cercle met ce temps à se refermer. */
    val approche: Int = intArrayOf(1_500, 1_200, 850, 650)[niveau.ordinal]
    private val fenetres = arrayOf(
        intArrayOf(70, 130, 190), intArrayOf(58, 110, 165), intArrayOf(45, 90, 140),
        intArrayOf(34, 75, 118)
    )[niveau.ordinal]

    val terminee: Boolean get() = premiere >= cibles.size
    val fin: Long get() = cibles.lastOrNull()?.ms?.toLong() ?: 0L
    fun jugement(i: Int): Jugement? = jugees[i]

    /** Un doigt touche. [touche] dit si le point est sur la cible : l'écran connaît ses pixels. */
    fun toucher(ms: Long, touche: (Cible) -> Boolean): Coup? {
        if (molette) return null
        for (i in premiere until cibles.size) {
            val gap = ms - cibles[i].ms
            if (gap < -fenetres[2]) break
            if (jugees[i] != null || !touche(cibles[i])) continue
            val a = abs(gap)
            val j = when {
                a <= fenetres[0] -> Jugement.PARFAIT
                a <= fenetres[1] -> Jugement.BIEN
                a <= fenetres[2] -> Jugement.JUSTE
                else -> continue
            }
            return juger(i, j, ms)
        }
        return null
    }

    /** Fait passer le temps. [viseur] : le cran où pointe la molette. */
    fun avancer(ms: Long, viseur: Int): List<Coup> {
        val coups = ArrayList<Coup>()
        for (i in premiere until cibles.size) {
            val c = cibles[i]
            if (molette) {
                if (ms < c.ms - TOLERANCE) break
                if (jugees[i] != null) continue
                ecarts[i] = minOf(ecarts[i], ecartDeCrans(viseur, c.cran))
                // Pile dessus au bon instant, ou au plus tard une fois la tolérance passée.
                if (ms >= c.ms && ecarts[i] == 0 || ms >= c.ms + TOLERANCE) {
                    coups.add(
                        juger(
                            i, when (ecarts[i]) {
                                0 -> Jugement.PARFAIT
                                1 -> Jugement.BIEN
                                2 -> Jugement.JUSTE
                                else -> Jugement.RATE
                            }, ms
                        )
                    )
                }
            } else {
                if (ms - c.ms <= fenetres[2]) break
                if (jugees[i] == null) coups.add(juger(i, Jugement.RATE, ms))
            }
        }
        while (premiere < cibles.size && jugees[premiere] != null) premiere++
        return coups
    }

    private fun juger(i: Int, j: Jugement, ms: Long): Coup {
        jugees[i] = j
        feuille.compter(j)
        return Coup(j, i, ms)
    }

    companion object {
        const val TOLERANCE = 90
        fun ecartDeCrans(a: Int, b: Int): Int {
            val d = Math.floorMod(a - b, PLACES)
            return minOf(d, PLACES - d)
        }
    }
}
