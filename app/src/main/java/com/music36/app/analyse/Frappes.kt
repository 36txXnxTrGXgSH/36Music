package com.music36.app.analyse

import kotlin.math.exp
import kotlin.math.ln
import kotlin.math.log2
import kotlin.math.roundToInt
import kotlin.math.sqrt

/*
 * Les frappes d'un morceau, instrument par instrument, ses passages et sa tonalité.
 *
 * Repris de 36MusicPC (`hits.rs`, `tonal.rs`, `map.rs`). La grille des temps dit où le temps tombe, pas
 * si quelque chose y frappe : les animations suivent donc les frappes.
 */

/** Sortes de frappes reconnues, et leur rang. */
const val SORTES = 7
const val GROSSE_CAISSE = 0
const val CAISSE_CLAIRE = 1
const val CHARLESTON = 2
const val BASSE = 3
/** Notes des instruments, voix écartée. */
const val MELODIE = 4
const val DROP = 5
/** Attaques les plus marquantes, tous instruments réunis. */
const val ACCENT = 6

/** Ce que suivent les animations. ⚠️ Rangs enregistrés dans les cartes : ajouter à la fin. */
enum class Suivi { AUTO, TEMPO, GROSSE_CAISSE, CAISSE_CLAIRE, BATTERIE, CHARLESTON, BASSE, MELODIE, DROP, ACCENT }

/** L'intensité d'un passage. Couplet et refrain ne se devinent pas de façon sûre ; ceci, si. */
enum class Humeur { CALME, MONTEE, PLEIN, RELACHE }

/**
 * Un passage du morceau. [groupe] : deux passages qui se ressemblent portent le même ; [confiance] dans les
 * temps, de 0 à 255.
 */
data class Passage(
    val debutMs: Int, val humeur: Humeur, val groupe: Int, val niveau: Int, val confiance: Int = 255
)

/** Où en est le morceau à un instant donné. Un seul objet, relu à chaque image. */
class Moment {
    var dansLeTemps = 0f
    var dansLaMesure = 0f
    var mesure = 0
    var passage = 0
    var humeur = Humeur.CALME
    var niveau = 0f
    var avancement = 0f
    /** Secondes avant le passage suivant. */
    var suivantDans = 0f
    var suivante: Humeur? = null

    fun lire(carte: CarteMorceau?, secondes: Double) {
        dansLeTemps = 0f; dansLaMesure = 0f; mesure = 0
        passage = 0; humeur = Humeur.CALME; niveau = 0f; avancement = 0f; suivantDans = 0f
        suivante = null
        if (carte == null) return
        val ms = (secondes.coerceAtLeast(0.0) * 1000).toInt()
        val i = carte.rangDuTemps(ms)
        if (i >= 0) {
            val a = carte.temps[i]
            val b = carte.temps.getOrElse(i + 1) { a + (60_000f / carte.bpm.coerceAtLeast(30f)).toInt() }
            dansLeTemps = ((ms - a) / (b - a).coerceAtLeast(1).toFloat()).coerceAtMost(1f)
            val n = i + 4 - carte.premierTemps % 4
            mesure = n / 4
            dansLaMesure = (n % 4 + dansLeTemps) / 4f
        }
        val p = carte.passages.indexOfLast { it.debutMs <= ms }.coerceAtLeast(0)
        val ici = carte.passages.getOrNull(p) ?: return
        val apres = carte.passages.getOrNull(p + 1)
        val fin = maxOf(apres?.debutMs ?: carte.dureeMs, ici.debutMs + 1)
        passage = p
        humeur = ici.humeur
        niveau = ici.niveau / 255f
        avancement = ((ms - ici.debutMs).coerceAtLeast(0) / (fin - ici.debutMs).toFloat()).coerceAtMost(1f)
        suivantDans = (fin - ms).coerceAtLeast(0) / 1000f
        suivante = apres?.humeur
    }
}

/** Écart toléré, dans les graves, entre une grosse caisse seule et une autre jouée avec la caisse claire. */
private const val TIMIDE = 0.12f
/** Le moins de temps entre deux frappes de chaque sorte, en secondes. */
internal val REPOS = floatArrayOf(0.16f, 0.20f, 0.09f, 0.18f, 0.22f, 0.45f, 0.30f)
private const val N = 32

/**
 * Cherche les frappes dans les niveaux de chaque trame. Numéros de trames, par sorte ; les accents se
 * calculent à part. [garde] : part des instruments dans chaque bande, `null` si personne ne chante.
 */
internal fun chercherLesFrappes(
    trames: List<FloatArray>, garde: Array<FloatArray>?, fps: Float
): Array<IntArray> {
    val zero = FloatArray(N)
    fun a(t: Int) = trames.getOrNull(t) ?: zero
    fun moyenne(r: FloatArray, a: Int, b: Int): Float {
        var s = 0f
        for (i in a until b) s += r[i]
        return s / (b - a)
    }
    fun montee(t: Int, a: Int, b: Int): Float {
        val ici = a(t)
        val vieux = a(t - 2)
        var s = 0f
        for (i in a until b) s += maxOf(0f, ici[i] - vieux[i])
        return s / (b - a)
    }
    /** La même montée, voix écartée. */
    fun jouee(t: Int, a: Int, b: Int): Float {
        val part = garde?.get(t) ?: return montee(t, a, b)
        val ici = a(t)
        val vieux = a(t - 2)
        var s = 0f
        for (i in a until b) s += maxOf(0f, ici[i] - vieux[i]) * part[i]
        return s / (b - a)
    }
    // Part de la montée encore là un peu plus tard : une note tient, une percussion retombe.
    fun tenue(t: Int, a: Int, b: Int, apres: Int): Float {
        val avant = moyenne(a(t - 2), a, b)
        return ((moyenne(a(t + apres), a, b) - avant) /
            (moyenne(a(t), a, b) - avant).coerceAtLeast(1e-3f)).coerceIn(0f, 1f)
    }
    val n = trames.size
    val tard = (fps * 0.10f).toInt()
    val court = (fps * 0.05f).toInt()
    val brut = Array(SORTES) { FloatArray(n) }
    for (t in 0 until n) {
        val bas = montee(t, 0, 8)
        val corps = montee(t, 9, 15)
        val milieu = montee(t, 18, 25)
        val haut = montee(t, 23, 30)
        val air = montee(t, 28, 32)
        // Un claquement en haut, ou une chute rapide : c'est frappé, pas joué à la basse.
        if (bas > 0.02f && (milieu > bas * 0.25f || tenue(t, 0, 8, tard) < 0.6f)) brut[GROSSE_CAISSE][t] = bas
        // Un bruit large qui dure un peu ; le charleston n'a que le haut.
        if (minOf(milieu, haut) > 0.02f && corps > haut * 0.25f && tenue(t, 19, 28, court) > 0.35f) {
            // La batterie est au centre, comme la voix : sa nature se lit sur le son entier, sa force non.
            brut[CAISSE_CLAIRE][t] = (jouee(t, 18, 25) + jouee(t, 23, 30) + jouee(t, 9, 15)) * 0.5f
        }
        if (air > 0.02f && corps < air * 0.5f) brut[CHARLESTON][t] = air
        if (bas > 0.02f && tenue(t, 0, 10, tard) > 0.6f) brut[BASSE][t] = montee(t, 0, 10)
        val chant = jouee(t, 13, 24)
        if (chant > 0.02f && tenue(t, 13, 24, tard) > 0.5f) brut[MELODIE][t] = chant
    }
    val ecarts = REPOS
    val sortie = Array(SORTES) { k -> sommets(brut[k], fps, (fps * ecarts[k]).toInt()) }
    // Une caisse claire remue aussi les graves : sa frappe ne compte comme grosse caisse que si elle
    // y est presque aussi forte que les vraies.
    fun force(t: Int) = (t until t + 3).maxOf { moyenne(a(it), 0, 8) }
    val pres = (fps * 0.04f).toInt()
    val claires = sortie[CAISSE_CLAIRE]
    fun doublee(t: Int): Boolean {
        val i = claires.binarySearch(t - pres).let { if (it >= 0) it else -it - 1 }
        return i < claires.size && claires[i] <= t + pres
    }
    val seules = sortie[GROSSE_CAISSE].filter { !doublee(it) }.map(::force).sorted()
    if (seules.isNotEmpty()) {
        val habituelle = seules[seules.size / 2]
        sortie[GROSSE_CAISSE] = sortie[GROSSE_CAISSE]
            .filter { !doublee(it) || force(it) > habituelle - TIMIDE }.toIntArray()
    }
    sortie[DROP] = chercherLesDrops(trames, fps, (fps * ecarts[DROP]).toInt())
    return sortie
}

/** Sommets d'une courbe de montées : au-dessus de leur entourage, et pas trop faibles pour le morceau. */
private fun sommets(v: FloatArray, fps: Float, ecart: Int): IntArray {
    val autour = (fps * 0.6f).toInt()
    val sommes = FloatArray(v.size + 1)
    for (i in v.indices) sommes[i + 1] = sommes[i] + v[i]
    val trouves = v.indices.filter { t ->
        val a = maxOf(0, t - autour)
        val b = minOf(v.size, t + autour)
        v[t] > (sommes[b] - sommes[a]) / (b - a) * 1.5f + 0.03f &&
            (maxOf(0, t - 3)..minOf(v.lastIndex, t + 3)).all { v[it] <= v[t] }
    }
    val forces = trouves.map { v[it] }.sorted()
    val moindre = (forces.getOrNull(forces.size * 9 / 10) ?: 0f) * 0.45f
    val sortie = ArrayList<Int>()
    for (t in trouves) {
        if (v[t] < moindre) continue
        val d = sortie.lastOrNull()
        // Deux sommets trop proches : le plus fort reste.
        if (d != null && t - d < ecart) {
            if (v[t] > v[d] * 1.3f) sortie[sortie.lastIndex] = t
        } else sortie.add(t)
    }
    return sortie.toIntArray()
}

/** Coups de basse : les graves reviennent d'un creux, presque au plus fort du morceau, et tiennent. */
private fun chercherLesDrops(trames: List<FloatArray>, fps: Float, ecart: Int): IntArray {
    if (trames.isEmpty()) return IntArray(0)
    val niveau = FloatArray(trames.size) { t ->
        var s = 0f
        for (i in 0 until 7) s += trames[t][i]
        s / 7f
    }
    val haut = niveau.sortedArray()[niveau.size * 95 / 100]
    val sommes = DoubleArray(niveau.size + 1)
    for (i in niveau.indices) sommes[i + 1] = sommes[i] + niveau[i]
    fun moyenne(a: Int, b: Int) = ((sommes[b] - sommes[a]) / (b - a).coerceAtLeast(1)).toFloat()
    val avant = (fps * 0.38f).toInt()
    val apres = (fps * 0.28f).toInt()
    val saut = FloatArray(niveau.size) { t ->
        if (t < avant || t + apres + 2 >= niveau.size) 0f else {
            val neuf = moyenne(t + 1, t + apres)
            if (neuf > haut - 0.09f) neuf - moyenne(t - avant, t - 1) else 0f
        }
    }
    val sortie = ArrayList<Int>()
    for (t in saut.indices) {
        if (saut[t] <= 0.11f || (sortie.isNotEmpty() && t - sortie.last() < ecart)) continue
        val pres = maxOf(0, t - ecart / 2) until minOf(saut.size, t + ecart / 2)
        if (pres.all { saut[it] <= saut[t] }) sortie.add(t)
    }
    return sortie.toIntArray()
}

private fun entre(liste: IntArray, de: Int, a: Int): List<Int> = liste.filter { it in de until a }

/** Frappes de plusieurs sortes réunies ; celles qui tombent ensemble ne comptent qu'une fois. */
internal fun reunies(frappes: Array<IntArray>, sortes: IntArray, de: Int, a: Int): List<Int> {
    val toutes = sortes.flatMap { entre(frappes[it], de, a) }.sorted()
    val sortie = ArrayList<Int>()
    for (t in toutes) if (sortie.isEmpty() || t - sortie.last() >= 90) sortie.add(t)
    return sortie
}

/**
 * Dans chaque passage, la source qui porte le rythme : les instants, puis le rang de [Suivi]. Quand la grille
 * des temps n'est pas sûre, rien n'est forcé : les animations suivent les accents.
 */
internal fun choisirLeSuivi(
    frappes: Array<IntArray>, temps: IntArray, passages: List<Passage>, fin: Int
): Pair<IntArray, ByteArray> {
    val instants = ArrayList<Int>()
    val sources = ArrayList<Byte>()
    passages.forEachIndexed { i, p ->
        val a = passages.getOrNull(i + 1)?.debutMs ?: fin
        val minutes = ((a - p.debutMs).coerceAtLeast(0) / 60_000f).coerceAtLeast(0.02f)
        fun allure(k: Int) = entre(frappes[k], p.debutMs, a).size / minutes
        val caisse = allure(GROSSE_CAISSE)
        val claire = allure(CAISSE_CLAIRE)
        val sur = p.confiance > TEMPO_SUR * 255f
        val suivi = when {
            allure(DROP) >= (if (sur) 12f else 20f) && p.humeur != Humeur.CALME -> Suivi.DROP
            !sur -> Suivi.ACCENT
            // Des graves à chaque instant : le temps se lit mieux sur la grille.
            caisse > 150f -> Suivi.TEMPO
            caisse >= 75f -> Suivi.GROSSE_CAISSE
            caisse + claire >= 40f -> Suivi.BATTERIE
            allure(BASSE) >= 25f -> Suivi.BASSE
            else -> Suivi.TEMPO
        }
        val liste = if (suivi == Suivi.TEMPO) entre(temps, p.debutMs, a)
        else reunies(frappes, sortesDe(suivi), p.debutMs, a)
        for (t in liste) {
            instants.add(t)
            sources.add(suivi.ordinal.toByte())
        }
    }
    return instants.toIntArray() to sources.toByteArray()
}

internal fun sortesDe(suivi: Suivi): IntArray = when (suivi) {
    Suivi.AUTO, Suivi.TEMPO -> intArrayOf()
    Suivi.GROSSE_CAISSE -> intArrayOf(GROSSE_CAISSE)
    Suivi.CAISSE_CLAIRE -> intArrayOf(CAISSE_CLAIRE)
    Suivi.BATTERIE -> intArrayOf(GROSSE_CAISSE, CAISSE_CLAIRE)
    Suivi.CHARLESTON -> intArrayOf(CHARLESTON)
    Suivi.BASSE -> intArrayOf(BASSE)
    Suivi.MELODIE -> intArrayOf(MELODIE)
    Suivi.DROP -> intArrayOf(DROP)
    Suivi.ACCENT -> intArrayOf(ACCENT)
}

/**
 * Répartit un spectre entre les douze notes.
 *
 * Seuls les sommets comptent, à leur fréquence exacte : dans les graves, une case est plus large qu'un
 * demi-ton et la lire telle quelle fausserait la note.
 */
class NotesDuSpectre(taille: Int, cadence: Float) {
    private val pas = cadence / taille
    private val premiere = (110f / pas).toInt()
    private val derniere = (2_100f / pas).toInt()

    fun repartir(puissance: FloatArray, sortie: FloatArray) {
        sortie.fill(0f)
        val fin = minOf(derniere, puissance.size - 2)
        if (premiere < 1 || fin <= premiere) return
        var haut = 0f
        for (k in premiere..fin) if (puissance[k] > haut) haut = puissance[k]
        val sol = maxOf(haut * 1e-4f, 1e-10f)
        for (k in premiere..fin) {
            val a = puissance[k - 1]
            val b = puissance[k]
            val c = puissance[k + 1]
            if (b < sol || b <= a || b < c) continue
            // Sommet de la parabole qui passe par les trois cases, en échelle logarithmique.
            val la = ln(a + 1e-12f)
            val lc = ln(c + 1e-12f)
            val courbe = la - 2f * ln(b) + lc
            val decale = if (courbe < -1e-6f) ((la - lc) * 0.5f / courbe).coerceIn(-0.5f, 0.5f) else 0f
            val note = 69f + 12f * log2((k + decale) * pas / 440f)
            val rang = note.roundToInt()
            val a2 = note - rang
            sortie[Math.floorMod(rang, 12)] += sqrt(a + b + c) * exp(-a2 * a2 * 6f)
        }
    }
}

/** Profils de Krumhansl et Kessler : le poids de chaque note en majeur et en mineur. */
private val MAJEUR = floatArrayOf(6.35f, 2.23f, 3.48f, 2.33f, 4.38f, 4.09f, 2.52f, 5.19f, 2.39f, 3.66f, 2.29f, 2.88f)
private val MINEUR = floatArrayOf(6.33f, 2.68f, 3.52f, 5.38f, 2.60f, 3.53f, 2.54f, 4.75f, 3.98f, 2.69f, 3.34f, 3.17f)

/** La tonalité la plus probable, de 0 à 11 en majeur et de 12 à 23 en mineur, et sa netteté. */
fun tonaliteDe(notes: FloatArray): Pair<Int, Float>? {
    var moyenne = 0f
    for (v in notes) moyenne += v
    moyenne /= 12f
    if (notes.all { kotlin.math.abs(it - moyenne) < 1e-6f }) return null
    var meilleure = 0
    var score = -2f
    for (i in 0 until 24) {
        val profil = if (i < 12) MAJEUR else MINEUR
        var pm = 0f
        for (v in profil) pm += v
        pm /= 12f
        var xy = 0f
        var xx = 0f
        var yy = 0f
        for (n in 0 until 12) {
            val x = notes[(n + i) % 12] - moyenne
            val y = profil[n] - pm
            xy += x * y
            xx += x * x
            yy += y * y
        }
        val s = xy / sqrt(xx * yy).coerceAtLeast(1e-9f)
        if (s > score) {
            score = s
            meilleure = i
        }
    }
    return meilleure to score.coerceIn(0f, 1f)
}

/**
 * Découpe un morceau en passages, à une demi-seconde près : là où le timbre, l'accord ou la force
 * changent nettement.
 *
 * [forces] : l'énergie de chaque trame ; [notes] : les douze notes, toutes les huit trames.
 */
internal fun decouper(
    trames: List<FloatArray>, forces: FloatArray, notes: List<FloatArray>, fps: Float,
    temps: IntArray, premierTemps: Int
): List<Passage> {
    val pas = (fps / 2f).roundToInt().coerceAtLeast(1)
    val n = (trames.size + pas - 1) / pas
    if (n == 0) return emptyList()
    val fort = FloatArray(n)
    val lignes = Array(n) { i ->
        val r = FloatArray(DIM)
        val debut = i * pas
        val fin = minOf(trames.size, debut + pas)
        var energie = 0f
        for (t in debut until fin) {
            for (b in 0 until N) r[b / 4] += trames[t][b] / (4 * (fin - debut))
            energie += forces[t]
        }
        val somme = FloatArray(12)
        for (c in debut / 8 until minOf(notes.size, debut / 8 + maxOf(1, pas / 8))) {
            for (k in 0 until 12) somme[k] += notes[c][k]
        }
        var long = 0f
        for (v in somme) long += v * v
        long = sqrt(long).coerceAtLeast(1e-6f)
        for (k in 0 until 12) r[8 + k] = somme[k] / long * 0.35f
        fort[i] = 10f * kotlin.math.log10((energie / (fin - debut)).coerceAtLeast(1e-9f))
        // Le volume compte autant qu'une grosse différence de timbre : 12 dB valent 1.
        r[20] = fort[i].coerceAtLeast(-60f) / 12f
        r
    }
    fun moyenne(a: Int, b: Int): FloatArray {
        val m = FloatArray(DIM)
        for (i in a until b) for (k in 0 until DIM) m[k] += lignes[i][k]
        for (k in 0 until DIM) m[k] /= (b - a).coerceAtLeast(1)
        return m
    }
    fun distance(a: FloatArray, b: FloatArray): Float {
        var s = 0f
        for (k in 0 until DIM) s += (a[k] - b[k]) * (a[k] - b[k])
        return sqrt(s)
    }
    val neuf = FloatArray(n) { t ->
        if (t < 8 || t + 8 > n) 0f
        else distance(moyenne(maxOf(0, t - COTE), t), moyenne(t, minOf(n, t + COTE)))
    }
    val milieu = neuf.average().toFloat()
    var ecart = 0f
    for (v in neuf) ecart += (v - milieu) * (v - milieu)
    ecart = sqrt(ecart / n)
    val coupes = arrayListOf(0)
    for (t in 1 until n) {
        val net = neuf[t] > maxOf(milieu + ecart * 0.4f, 0.22f) &&
            (maxOf(0, t - 12) until minOf(n, t + 13)).all { neuf[it] <= neuf[t] }
        if (net && t - coupes.last() >= 12) coupes.add(t)
    }
    coupes.add(n)
    val parts = coupes.zipWithNext()
    val moyennes = parts.map { (a, b) -> moyenne(a, b) }
    val niveaux = parts.map { (a, b) -> (a until b).sumOf { fort[it].toDouble() }.toFloat() / (b - a).coerceAtLeast(1) }
    val haut = niveaux.max()
    val bas = maxOf(niveaux.min(), haut - 24f)
    // Un morceau égal du début à la fin n'a pas de passage calme.
    val etendue = maxOf(haut - bas, 5f)
    fun part(v: Float) = (1f - (haut - v) / etendue).coerceIn(0f, 1f)
    val sortes = ArrayList<Int>()
    val sortie = ArrayList<Passage>()
    parts.forEachIndexed { i, (a, b) ->
        val groupe = sortes.indexOfFirst { distance(moyennes[it], moyennes[i]) < 0.30f }.let {
            if (it >= 0) it else {
                sortes.add(i)
                sortes.lastIndex
            }
        }
        val ici = part(niveaux[i])
        val apres = niveaux.getOrNull(i + 1)?.let(::part)
        val avant = niveaux.getOrNull(i - 1)?.let(::part)
        val tiers = maxOf(1, (b - a) / 3)
        fun moyen(de: Int, a2: Int) = (de until a2).sumOf { fort[it].toDouble() }.toFloat() / (a2 - de).coerceAtLeast(1)
        val pente = moyen(b - tiers, b) - moyen(a, minOf(b, a + tiers))
        val humeur = when {
            ici > 0.72f -> Humeur.PLEIN
            apres != null && apres > ici + 0.15f && (pente > 3f || ici > 0.35f) -> Humeur.MONTEE
            ici < 0.40f -> Humeur.CALME
            avant != null && avant > ici + 0.1f -> Humeur.RELACHE
            apres != null && apres > ici -> Humeur.MONTEE
            else -> Humeur.CALME
        }
        val brut = (a * pas / fps * 1000f).toInt()
        sortie.add(
            Passage(
                if (i == 0) 0 else caler(brut, temps, premierTemps), humeur,
                groupe.coerceAtMost(255), (ici * 255f).toInt()
            )
        )
    }
    return sortie.distinctBy { it.debutMs }.take(255)
}

/** Le début de mesure le plus proche, sinon l'instant lui-même. */
private fun caler(ms: Int, temps: IntArray, premier: Int): Int {
    var mieux = ms
    var loin = 2_000
    for (i in temps.indices) {
        if (i % 4 != premier % 4) continue
        val d = kotlin.math.abs(temps[i] - ms)
        if (d < loin) {
            loin = d
            mieux = temps[i]
        }
    }
    return mieux
}

private const val DIM = 21
/** Chaque côté d'une frontière est jugé sur huit secondes. */
private const val COTE = 16
