package com.music36.app.jeux

import com.music36.app.analyse.CarteMorceau
import kotlin.math.abs

/** Une note : une piste, un instant, et une durée quand elle se tient. */
data class NotePistes(val ms: Int, val piste: Int, val duree: Int = 0)

fun nombreDePistes(niveau: NiveauJeu): Int = intArrayOf(3, 4, 5, 5)[niveau.ordinal]

/**
 * La partition d'un morceau. Même carte, même niveau : même partition.
 *
 * ⚠️ À la molette, une main parcourt les pistes une à une : la partition ne demande jamais un
 * trajet plus rapide que [MS_PAR_PISTE] par piste, sans quoi certaines notes seraient injouables.
 */
fun partitionPistes(carte: CarteMorceau, niveau: NiveauJeu, molette: Boolean): List<NotePistes> {
    val ecart = (if (molette) intArrayOf(620, 430, 310, 230) else intArrayOf(440, 260, 170, 120))
    val pistes = nombreDePistes(niveau)
    val choisies = choisir(carte, niveau, ecart[niveau.ordinal])
    val rangs = rangsDeHauteur(choisies)
    val des = Des(carte.graine xor niveau.ordinal.toLong())
    val sortie = ArrayList<NotePistes>(choisies.size)
    var pareilles = 0
    var depuisTenue = 4
    for ((i, c) in choisies.withIndex()) {
        val avant = sortie.lastOrNull()
        val fin = avant?.let { it.ms + it.duree } ?: 0
        if (avant != null && avant.duree > 0 && c.attaque.ms < fin + 150) continue
        // Une part de hasard, mais un hasard réglé sur la mesure : un passage qui revient donne
        // le même dessin, et le dessin s'apprend.
        val motif = ((c.rang * 4 + c.quart) * 7 + (carte.graine and 15).toInt()) % 16 / 16f
        var piste = ((rangs[i] * 0.7f + motif * 0.3f) * pistes).toInt().coerceIn(0, pistes - 1)
        if (avant != null) {
            pareilles = if (piste == avant.piste) pareilles + 1 else 0
            if (pareilles >= 2) {
                piste = if (piste == 0) 1 else if (piste == pistes - 1 || des.unite() < 0.5f) piste - 1
                else piste + 1
                pareilles = 0
            }
            if (molette) {
                val portee = ((c.attaque.ms - fin) / MS_PAR_PISTE).coerceAtLeast(0)
                piste = piste.coerceIn(avant.piste - portee, avant.piste + portee)
            }
        }
        depuisTenue++
        val suivante = choisies.getOrNull(i + 2)?.attaque?.ms ?: carte.dureeMs
        val tenue = if (c.attaque.tenue >= 450 && depuisTenue > 3 + niveau.ordinal * 2) {
            minOf(c.attaque.tenue, 2_400, suivante - c.attaque.ms - 200)
        } else 0
        val duree = if (tenue >= 400) tenue.also { depuisTenue = 0 } else 0
        sortie.add(NotePistes(c.attaque.ms, piste, duree))
    }
    return sortie
}

/** Le temps laissé à la main pour changer de piste, à la molette. */
const val MS_PAR_PISTE = 130

/**
 * Une partie de « Pistes ». Aucune horloge ici : l'écran donne l'instant du morceau.
 *
 * Aux doigts, il faut toucher la piste au bon moment. À la molette, la main se place et la note se
 * joue seule : être déjà là vaut « Parfait », arriver juste après vaut encore « Bien » ou « Juste ».
 */
class PartiePistes(
    val notes: List<NotePistes>,
    val pistes: Int,
    val molette: Boolean
) {
    val feuille = Feuille().also { it.prevues = notes.size }
    private val jugees = BooleanArray(notes.size)
    private var premiere = 0
    /** Les notes tenues en cours, et l'instant du dernier point donné. */
    private val tenues = HashMap<Int, Long>()

    fun jugee(i: Int) = jugees[i]
    fun tenue(i: Int) = i in tenues
    val terminee: Boolean get() = premiere >= notes.size && tenues.isEmpty()
    val fin: Long get() = notes.lastOrNull()?.let { (it.ms + it.duree).toLong() } ?: 0L

    /** Premier rang encore à dessiner. */
    fun premierVisible(): Int = minOf(premiere, tenues.keys.minOrNull() ?: premiere)

    /** Un doigt touche une piste. Rend le coup s'il joue une note. */
    fun toucher(piste: Int, ms: Long): Coup? {
        if (molette) return null
        var mieux = -1
        for (i in premiere until notes.size) {
            val gap = notes[i].ms - ms
            if (gap > FENETRE) break
            if (jugees[i] || notes[i].piste != piste || gap < -FENETRE) continue
            if (mieux < 0 || abs(gap) < abs(notes[mieux].ms - ms)) mieux = i
        }
        if (mieux < 0) return null
        val gap = abs(notes[mieux].ms - ms)
        val j = when {
            gap <= 50 -> Jugement.PARFAIT
            gap <= 95 -> Jugement.BIEN
            else -> Jugement.JUSTE
        }
        return juger(mieux, j, ms)
    }

    /**
     * Fait passer le temps. [main] : la piste où se tient la main, à la molette ; [appuyees] : les
     * pistes sous les doigts.
     */
    fun avancer(ms: Long, main: Int, appuyees: Set<Int>): List<Coup> {
        val coups = ArrayList<Coup>()
        for (i in premiere until notes.size) {
            val n = notes[i]
            val retard = ms - n.ms
            if (retard < 0) break
            if (jugees[i]) continue
            if (molette && main == n.piste) {
                coups.add(
                    juger(
                        i, when {
                            // Un écran à 60 images par seconde voit la note avec un peu de retard.
                            retard <= 40 -> Jugement.PARFAIT
                            retard <= 90 -> Jugement.BIEN
                            else -> Jugement.JUSTE
                        }, ms
                    )
                )
            } else if (retard > FENETRE) {
                coups.add(juger(i, Jugement.RATE, ms))
            }
        }
        while (premiere < notes.size && jugees[premiere]) premiere++
        val iterateur = tenues.entries.iterator()
        while (iterateur.hasNext()) {
            val e = iterateur.next()
            val n = notes[e.key]
            val fini = ms >= n.ms + n.duree
            val dessus = if (molette) main == n.piste else n.piste in appuyees
            if (dessus) {
                val pas = ((minOf(ms, (n.ms + n.duree).toLong()) - e.value) / 100).toInt()
                if (pas > 0) {
                    feuille.ajouter(10 * pas)
                    e.setValue(e.value + pas * 100L)
                }
            }
            // Lâcher ne casse pas la série : on perd seulement la fin de la note.
            if (fini || !dessus) iterateur.remove()
        }
        return coups
    }

    private fun juger(i: Int, j: Jugement, ms: Long): Coup {
        jugees[i] = true
        feuille.compter(j)
        if (j != Jugement.RATE && notes[i].duree > 0) tenues[i] = ms
        return Coup(j, i, ms)
    }

    companion object {
        const val FENETRE = 140L
    }
}
