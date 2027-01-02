package com.music36.app.analyse

import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.pow
import kotlin.math.roundToInt

/*
 * Les grands événements d'un morceau : montées, drops, pauses, contretemps, et son souffle général.
 *
 * Repris de 36MusicPC (`events.rs`). Tout le morceau est connu d'avance : une montée se reconnaît à ce qui
 * la suit, un drop à ce qui le précède. Rien n'est deviné en cours de route.
 */

/** Points du souffle général par seconde. */
const val SOUFFLES_PAR_SECONDE = 4

/** ⚠️ Rangs enregistrés dans les cartes : ajouter à la fin. */
enum class GenreEvenement {
    /** Tension qui grandit jusqu'à un drop. */
    MONTEE,
    /** Le grand retour de l'énergie. */
    DROP,
    /** La musique se vide. */
    PAUSE,
    /** Frappe forte entre deux temps, suivie d'un temps vide. */
    CONTRETEMPS
}

/** [duree] : nulle pour un instant ; [force] : de 0 à 255. */
data class Evenement(val ms: Int, val duree: Int, val genre: GenreEvenement, val force: Int)

/** Une attaque marquante : son instant (en trames, puis en millisecondes), et sa force de 0 à 255. */
internal class Marque(val ou: Int, val force: Int)

/** Ce que ressent l'auditeur à un instant donné, de 0 à 1 sauf [pente]. Un seul objet, relu à chaque image. */
class Ressenti {
    var tension = 0f
    /** Vaut 1 au moment du drop, puis retombe en trois secondes environ. */
    var impact = 0f
    var silence = 0f
    var contretemps = 0f
    /** Volume du passage par rapport au reste du morceau. */
    var souffle = 0.5f
    /** De −1 (diminuendo) à 1 (crescendo). */
    var pente = 0f
    var voix = 0f

    fun copier(r: Ressenti) {
        tension = r.tension; impact = r.impact; silence = r.silence; contretemps = r.contretemps
        souffle = r.souffle; pente = r.pente; voix = r.voix
    }

    /** [souffles] : volume et voix, [SOUFFLES_PAR_SECONDE] fois par seconde, deux octets par point. */
    fun lire(evenements: List<Evenement>, souffles: ByteArray, secondes: Double) {
        tension = 0f; impact = 0f; silence = 0f; contretemps = 0f
        val ms = (secondes.coerceAtLeast(0.0) * 1000).toInt()
        var i = premierApres(evenements.size) { evenements[it].ms > ms } - 1
        // Un événement ne porte jamais au-delà de vingt et une secondes.
        while (i >= 0 && ms - evenements[i].ms < 21_000) {
            val e = evenements[i--]
            val depuis = (ms - e.ms) / 1000f
            val force = e.force / 255f
            val dedans = ms - e.ms < e.duree
            when (e.genre) {
                GenreEvenement.MONTEE -> if (dedans) {
                    tension = maxOf(tension, ((ms - e.ms) / e.duree.toFloat()).pow(1.6f) * (0.55f + 0.45f * force))
                }
                GenreEvenement.DROP -> impact = maxOf(impact, exp(-depuis * 1.1f) * (0.6f + 0.4f * force))
                // Elle entre en une seconde et sort dans la dernière.
                GenreEvenement.PAUSE -> if (dedans) {
                    val reste = (e.duree - (ms - e.ms)) / 1000f
                    silence = maxOf(silence, depuis.coerceAtMost(1f) * reste.coerceAtMost(1f) * (0.6f + 0.4f * force))
                }
                GenreEvenement.CONTRETEMPS -> contretemps = maxOf(contretemps, exp(-depuis * 6f))
            }
        }
        if (souffles.size < 2) {
            souffle = 0.5f; pente = 0f; voix = 0f
            return
        }
        fun a(s: Float, k: Int): Float {
            val x = (s * SOUFFLES_PAR_SECONDE).coerceAtLeast(0f)
            val n = x.toInt()
            fun v(j: Int) = souffles[minOf(j, souffles.size / 2 - 1) * 2 + k].toInt() and 0xFF
            return (v(n) * (1f - (x - n)) + v(n + 1) * (x - n)) / 255f
        }
        val s = ms / 1000f
        souffle = a(s, 0)
        voix = a(s, 1)
        pente = ((a(s + 1f, 0) - a(s - 1f, 0)) * 4f).coerceIn(-1f, 1f)
    }
}

/** Le premier rang, entre 0 et [n], à partir duquel [passe] est vrai ; [n] s'il n'y en a pas. */
internal inline fun premierApres(n: Int, passe: (Int) -> Boolean): Int {
    var bas = 0
    var haut = n
    while (bas < haut) {
        val m = (bas + haut) ushr 1
        if (passe(m)) haut = m else bas = m + 1
    }
    return bas
}

/**
 * Les attaques les plus marquantes : la plus forte d'abord, jamais deux à moins de [ecart] secondes.
 * [force] : une valeur par trame. Une attaque ne compte que si elle ressort de son entourage.
 */
internal fun marquantes(force: FloatArray, fps: Float, ecart: Float, moindre: Float): List<Marque> {
    val n = force.size
    val sommets = (0 until n).filter { t ->
        force[t] > 0f && (maxOf(0, t - 3)..minOf(n - 1, t + 3)).all { force[it] <= force[t] }
    }
    val rangees = FloatArray(sommets.size) { force[sommets[it]] }.also { it.sort() }
    // Un seul coup énorme ne doit pas effacer tous les autres.
    val haut = rangees.getOrNull(rangees.size * 97 / 100)?.takeIf { it > 1e-5f } ?: return emptyList()
    val voisins = plusHautes(force, (fps * 3f).toInt())
    val pas = (fps * ecart).toInt()
    val pris = BooleanArray(n)
    val sortie = ArrayList<Marque>()
    sommets.filter { force[it] > minOf(voisins[it], haut) * moindre && force[it] > haut * 0.22f }
        .sortedByDescending { force[it] }
        .forEach { t ->
            if (!pris[t]) {
                pris.fill(true, maxOf(0, t - pas), minOf(n, t + pas))
                sortie.add(Marque(t, (force[t] / haut * 200f).toInt().coerceAtMost(255)))
            }
        }
    sortie.sortBy { it.ou }
    return sortie
}

/** La plus haute valeur à [r] cases au plus, en deux passes (van Herk) : le coût ne dépend pas de [r]. */
internal fun plusHautes(v: FloatArray, r: Int): FloatArray {
    val l = 2 * r + 1
    val n = v.size + 2 * r
    fun a(i: Int) = if (i - r in v.indices) v[i - r] else 0f
    val gauche = FloatArray(n)
    val droite = FloatArray(n)
    for (i in 0 until n) gauche[i] = if (i % l == 0) a(i) else maxOf(a(i), gauche[i - 1])
    for (i in n - 1 downTo 0) {
        droite[i] = if ((i + 1) % l == 0 || i + 1 == n) a(i) else maxOf(a(i), droite[i + 1])
    }
    return FloatArray(v.size) { maxOf(droite[it], gauche[it + 2 * r]) }
}

/**
 * Montées, drops et pauses, d'après le volume et les graves (en décibels), [cadence] fois par seconde.
 * [marques] : les attaques des graves, où caler l'instant du drop.
 */
internal fun grandsMouvements(
    volume: FloatArray, graves: FloatArray, cadence: Float, marques: List<Marque>
): List<Evenement> {
    val n = volume.size
    fun s(secondes: Float) = (secondes * cadence).roundToInt()
    if (n < s(20f)) return emptyList()
    val haut = volume.sortedArray()[n * 9 / 10]
    fun sommes(v: FloatArray) = DoubleArray(n + 1).also {
        for (i in 0 until n) it[i + 1] = it[i] + maxOf(v[i], haut - 45f)
    }
    val sv = sommes(volume)
    val sg = sommes(graves)
    fun moyenne(t: DoubleArray, a: Int, b: Int) = ((t[b] - t[a]) / (b - a).coerceAtLeast(1)).toFloat()
    // Saut entre les quatre secondes d'avant et les six d'après ; les graves comptent pour moitié.
    val saut = FloatArray(n) { t ->
        val a = maxOf(0, t - s(4f))
        val b = minOf(n, t + s(6f))
        if (t < s(3f) || b - t < s(4f)) 0f
        else (moyenne(sv, t, b) - moyenne(sv, a, t)) * 0.5f +
            (moyenne(sg, t, b) - moyenne(sg, a, t)).coerceIn(-20f, 20f) * 0.5f
    }
    fun fort(t: Int) = moyenne(sv, t, minOf(n, t + s(6f))) > haut - 4.5f
    fun meilleur(t: Int, signe: Float) =
        (maxOf(0, t - s(7f)) until minOf(n, t + s(7f))).all { saut[it] * signe <= saut[t] * signe }
    fun ms(t: Int) = (t / cadence * 1000f).toInt()
    val sortie = ArrayList<Evenement>()
    var libre = 0
    for (t in 0 until n) {
        val de = saut[t]
        if (de > 5f && fort(t) && meilleur(t, 1f)) {
            // L'attaque des graves la plus forte à moins de trois quarts de seconde.
            val a = ms(t)
            val instant = marques.filter { abs(it.ou - a) < 750 }
                .maxWithOrNull(compareBy({ it.force }, { -abs(it.ou - a) }))?.ou ?: a
            val force = (90f + (de - 5f) * 14f).coerceAtMost(255f).toInt()
            // La montée commence où la musique était la plus basse, seize secondes avant au plus.
            (maxOf(libre, t - s(16f)) until maxOf(0, t - s(2f)))
                .minByOrNull { moyenne(sv, it, minOf(n, it + s(2f))) }?.let(::ms)
                ?.takeIf { instant - it > 2_500 }
                ?.let { sortie.add(Evenement(it, instant - it, GenreEvenement.MONTEE, force)) }
            sortie.add(Evenement(instant, 0, GenreEvenement.DROP, force))
            libre = t + s(4f)
        } else if (de < -5f && t > s(8f) && meilleur(t, -1f)) {
            // La pause dure jusqu'au retour de la musique, vingt secondes au plus.
            val fin = minOf(n, t + s(20f))
            val retour = (t + s(3f) until fin).firstOrNull(::fort) ?: fin
            val force = (90f - (de + 5f) * 14f).coerceAtMost(255f).toInt()
            sortie.add(Evenement(ms(t), ms(retour - t), GenreEvenement.PAUSE, force))
        }
    }
    sortie.sortBy { it.ms }
    return sortie
}

/** Frappes entre deux temps que le temps suivant laisse en suspens. */
internal fun contretemps(marques: List<Marque>, temps: IntArray, sur: (Int) -> Boolean): List<Evenement> {
    fun frappe(ms: Int): Boolean {
        val i = premierApres(marques.size) { marques[it].ou + 70 >= ms }
        return i < marques.size && marques[i].ou <= ms + 70
    }
    return marques.filter { it.force > 90 }.mapNotNull { m ->
        val i = premierApres(temps.size) { temps[it] > m.ou }
        if (i == 0 || i == temps.size) return@mapNotNull null
        val a = temps[i - 1]
        val b = temps[i]
        val phase = (m.ou - a) / (b - a).coerceAtLeast(1).toFloat()
        if (phase >= 0.2f && phase < 0.82f && !frappe(b) && sur(m.ou)) {
            Evenement(m.ou, 0, GenreEvenement.CONTRETEMPS, m.force)
        } else null
    }
}

/**
 * Écart minimal entre deux accents, puis part des graves, des médiums et des aigus dans leur force : un
 * orchestre respire, une boîte à rythmes martèle.
 */
internal fun gout(style: Style): FloatArray = when (style) {
    Style.ELECTRONIQUE, Style.RAP -> floatArrayOf(0.30f, 1.6f, 0.7f, 0.4f)
    Style.ROCK -> floatArrayOf(0.30f, 1.3f, 0.9f, 0.5f)
    Style.POP -> floatArrayOf(0.34f, 1.2f, 1.0f, 0.5f)
    Style.ACOUSTIQUE -> floatArrayOf(0.38f, 1.0f, 1.3f, 0.6f)
    Style.ORCHESTRE -> floatArrayOf(0.60f, 1.0f, 1.0f, 0.4f)
    Style.AMBIANCE -> floatArrayOf(1.20f, 1.0f, 1.0f, 0.3f)
}
