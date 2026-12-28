package com.music36.app.jeux

import com.music36.app.analyse.CarteMorceau
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.roundToInt

/** Un bloc sur la route. [couleur] va des froides aux chaudes ; −1 : un bloc à éviter. */
data class Bloc(val ms: Int, val voie: Int, val couleur: Int)

const val VOIES = 3
/** Hauteur de la grille : le huitième bloc fait déborder la colonne. */
const val RANGS = 7
/** Violet, bleu, vert, jaune, orange, rouge : les chaudes rapportent davantage. */
const val COULEURS_GLISSE = 6

/** Le temps laissé à la main pour changer d'une voie. */
internal const val MS_PAR_VOIE = 260

/** Les couleurs en jeu : moins il y en a, plus elles s'assemblent. */
internal fun couleursDe(niveau: NiveauJeu): IntArray = when (niveau) {
    NiveauJeu.FACILE -> intArrayOf(1, 3, 5)
    NiveauJeu.NORMAL -> intArrayOf(0, 1, 3, 5)
    NiveauJeu.DIFFICILE -> intArrayOf(0, 1, 2, 3, 5)
    NiveauJeu.EXPERT -> intArrayOf(0, 1, 2, 3, 4, 5)
}

/**
 * Les blocs d'un morceau. Même carte, même niveau, même règle : mêmes blocs.
 *
 * ⚠️ Un trajet reste toujours possible : la voie sûre ne change jamais plus vite que [MS_PAR_VOIE].
 */
fun routeGlisse(
    carte: CarteMorceau, niveau: NiveauJeu, esquive: Boolean, molette: Boolean
): List<Bloc> {
    val ecart = if (molette) intArrayOf(680, 460, 330, 260) else intArrayOf(560, 330, 230, 170)
    val choisies = choisir(carte, niveau, ecart[niveau.ordinal])
    if (choisies.isEmpty()) return emptyList()
    val rangs = rangsDeHauteur(choisies)
    val forces = choisies.map { it.attaque.force }.sorted()
    val des = Des(carte.graine xor (0x611DE5L + niveau.ordinal * 256 + if (esquive) 1 else 0))
    val couleurs = couleursDe(niveau)
    val sortie = ArrayList<Bloc>(choisies.size * 2)
    var voie = 1
    var avant = 0
    var sejour = 0
    var mesure = -1
    var couleur = couleurs[0]
    choisies.forEachIndexed { i, c ->
        val ms = c.attaque.ms
        // Le trajet suit la hauteur du son, d'une voie à la fois.
        var voulue = ((rangs[i] + (des.unite() - 0.5f) * 0.5f) * VOIES).toInt().coerceIn(0, VOIES - 1)
        // Personne ne reste à l'abri sur une voie.
        if (esquive && sejour >= intArrayOf(4, 3, 3, 2)[niveau.ordinal]) {
            voulue = if (voie == 1) (if (des.unite() < 0.5f) 0 else 2) else 1
        }
        val portee = ((ms - avant) / MS_PAR_VOIE).coerceIn(0, 2)
        val quittee = voie
        voie = voulue.coerceIn(voie - portee, voie + portee)
        sejour = if (voie == quittee) sejour + 1 else 0
        avant = ms
        val autres = (0 until VOIES).filter { it != voie }
        if (esquive) {
            // La voie quittée se ferme toujours ; une rangée porte au moins un bloc.
            val fermee = if (quittee != voie) quittee else autres[des.tirer() % 2]
            sortie += Bloc(ms, fermee, -1)
            if (des.unite() < floatArrayOf(0.25f, 0.45f, 0.65f, 0.85f)[niveau.ordinal]) {
                sortie += Bloc(ms, autres.first { it != fermee }, -1)
            }
            return@forEachIndexed
        }
        // Une mesure garde sa couleur, sinon rien ne s'assemble ; un passage fort en prend une chaude.
        val ici = if (carte.enRythme) (carte.rangDuTemps(ms + 30) + 4 - carte.premierTemps) / 4
        else ms / 2_000
        if (ici != mesure) {
            mesure = ici
            val rang = forces.binarySearch(c.attaque.force).let { if (it < 0) -it - 1 else it }
            val chaleur = carte.force(ms) * 0.65f + rang / forces.size.toFloat() * 0.45f +
                (des.unite() - 0.5f) * 0.35f
            couleur = couleurs[(chaleur * couleurs.size).toInt().coerceIn(couleurs.indices)]
        }
        fun teinte() = if (des.unite() < 0.24f) couleurs[des.tirer() % couleurs.size] else couleur
        sortie += Bloc(ms, voie, teinte())
        // Une autre couleur à côté : il faut choisir.
        if (des.unite() < floatArrayOf(0.25f, 0.4f, 0.55f, 0.7f)[niveau.ordinal]) {
            sortie += Bloc(ms, autres[des.tirer() % 2], teinte())
        }
    }
    return sortie.sortedWith(compareBy({ it.ms }, { it.voie }))
}

/** Ce qui vient d'arriver, pour l'image. */
class FaitGlisse(val genre: Genre, val voie: Int, val couleur: Int = 0, val points: Long = 0) {
    enum class Genre { PRIS, DISPARU, DEBORDE, CHOC, FROLE, BOUCLIER, NET }
}

/** Une case occupée de la grille. [fin] : l'instant où son groupe disparaîtra, ou −1. */
class Case(val couleur: Int) { var fin = -1L }

/**
 * Une partie de « Glisse ». Aucune horloge ici : l'écran donne l'instant du morceau.
 *
 * Les blocs pris s'empilent sur leur voie. Trois voisins de la même couleur disparaissent et
 * rapportent ; une colonne qui déborde se vide pour rien et le véhicule ne prend plus rien un moment.
 * En « Esquive », rien ne se prend : trois boucliers, et un bloc frôlé rapporte une prime.
 */
class PartieGlisse(
    val blocs: List<Bloc>, val niveau: NiveauJeu, val esquive: Boolean, avecEtalon: Boolean = true
) {
    val feuille = Feuille()
    val grille = Array(VOIES) { ArrayList<Case>() }
    var boucliers = BOUCLIERS
        private set
    /** Le premier bloc pas encore atteint. */
    var prochain = 0
        private set
    /** Le véhicule ne prend rien, ou ne craint rien, avant cet instant. */
    var geleJusqua = 0L
        private set
    var perdue = false
        private set
    /** Blocs disparus en groupe, ou rangées passées. */
    var reussis = 0
        private set
    var debords = 0
        private set
    private var calmes = 0
    private var conclue = false

    // Le véhicule : il rejoint la voie visée sans à-coup.
    var x = 1f
        private set
    var visee = 1
        private set
    private var elan = 0f
    /** Penché dans le virage, de −1 à 1. */
    val penche: Float get() = (elan / 9f).coerceIn(-1f, 1f)

    init { if (avecEtalon) feuille.etalon = etalon(blocs, niveau, esquive) }

    val terminee: Boolean
        get() = perdue || prochain >= blocs.size && grille.all { c -> c.all { it.fin < 0 } }
    val fin: Long get() = (blocs.lastOrNull()?.ms ?: 0) + TENUE

    fun decaler(sens: Int) = viser(visee + sens)
    fun viser(voie: Int) { visee = voie.coerceIn(0, VOIES - 1) }

    /** Ressort amorti, par petits pas : la même réponse à toutes les cadences. */
    fun conduire(dt: Float) {
        val n = ceil(dt / 0.004f).toInt().coerceAtLeast(1)
        val h = dt / n
        repeat(n) {
            elan += ((visee - x) * 900f - elan * 60f) * h
            x += elan * h
        }
    }

    fun avancer(ms: Long, faits: MutableList<FaitGlisse>) {
        while (prochain < blocs.size && blocs[prochain].ms <= ms && !perdue) {
            if (esquive) passerUneRangee(faits) else {
                val b = blocs[prochain++]
                // Les groupes finis avant ce bloc libèrent leur place d'abord.
                retirer(b.ms.toLong(), faits)
                if (b.ms >= geleJusqua && abs(x - b.voie) < PORTEE) prendre(b, faits)
            }
        }
        if (!esquive) retirer(ms, faits)
        if (conclue || !terminee || perdue || blocs.isEmpty()) return
        conclue = true
        val net = if (esquive) boucliers == BOUCLIERS && debords == 0
        else reussis > 0 && grille.all { it.isEmpty() }
        if (net) {
            val points = feuille.score / 4
            feuille.gagner(points)
            faits += FaitGlisse(FaitGlisse.Genre.NET, 1, points = points)
        }
    }

    private fun passerUneRangee(faits: MutableList<FaitGlisse>) {
        val ms = blocs[prochain].ms
        var suite = prochain
        while (suite < blocs.size && blocs[suite].ms == ms) suite++
        val rangee = blocs.subList(prochain, suite)
        prochain = suite
        if (ms < geleJusqua) return
        val proche = rangee.minBy { abs(x - it.voie) }
        val ecart = abs(x - proche.voie)
        if (ecart < TOUCHE) {
            debords++
            feuille.casser()
            calmes = 0
            geleJusqua = ms + REPIT
            // « Facile » laisse jouer jusqu'au bout, comme les autres jeux.
            perdue = boucliers == 0 && niveau != NiveauJeu.FACILE
            boucliers = maxOf(0, boucliers - 1)
            feuille.regler(boucliers / BOUCLIERS.toFloat())
            faits += FaitGlisse(FaitGlisse.Genre.CHOC, proche.voie)
            return
        }
        reussis++
        feuille.allonger()
        feuille.gagner(10L * rangee.size * feuille.multiplicateur)
        if (ecart < FROLE) {
            val prime = 25L * feuille.multiplicateur
            feuille.gagner(prime)
            faits += FaitGlisse(FaitGlisse.Genre.FROLE, proche.voie, points = prime)
        }
        if (++calmes >= REPARATION) {
            calmes = 0
            if (boucliers < BOUCLIERS) {
                boucliers++
                feuille.regler(boucliers / BOUCLIERS.toFloat())
                faits += FaitGlisse(FaitGlisse.Genre.BOUCLIER, 1)
            }
        }
    }

    private fun prendre(b: Bloc, faits: MutableList<FaitGlisse>) {
        faits += FaitGlisse(FaitGlisse.Genre.PRIS, b.voie, b.couleur)
        val colonne = grille[b.voie]
        if (colonne.size >= RANGS) {
            // Un groupe déjà formé compte tout de suite et fait de la place.
            colonne.forEach { if (it.fin >= 0) it.fin = minOf(it.fin, b.ms.toLong()) }
            retirer(b.ms.toLong(), faits)
        }
        if (colonne.size >= RANGS) {
            colonne.clear()
            debords++
            feuille.casser()
            geleJusqua = b.ms + GEL
            faits += FaitGlisse(FaitGlisse.Genre.DEBORDE, b.voie)
            return
        }
        colonne += Case(b.couleur)
        feuille.gagner(10L * (b.couleur + 1))
        assembler(b.ms.toLong())
    }

    /** Marque les groupes d'au moins trois blocs ; un groupe agrandi repart pour un délai entier. */
    private fun assembler(ms: Long) {
        for (v in 0 until VOIES) for (r in grille[v].indices) {
            if (grille[v][r].fin >= 0) continue
            val g = groupe(v, r)
            if (g.size >= 3) g.forEach { grille[it / 16][it % 16].fin = ms + TENUE }
        }
    }

    /** Retire les groupes arrivés au bout de leur délai. La chute peut en former d'autres. */
    private fun retirer(ms: Long, faits: MutableList<FaitGlisse>) {
        while (true) {
            val v = grille.indexOfFirst { c -> c.any { it.fin in 0..ms } }
            if (v < 0) return
            val r = grille[v].indexOfFirst { it.fin in 0..ms }
            val quand = grille[v][r].fin
            val couleur = grille[v][r].couleur
            val g = groupe(v, r).sortedDescending()
            g.forEach { grille[it / 16].removeAt(it % 16) }
            feuille.allonger()
            val n = g.size.toLong()
            val points = 10L * (couleur + 1) * n * n * feuille.multiplicateur
            feuille.gagner(points)
            reussis += g.size
            faits += FaitGlisse(FaitGlisse.Genre.DISPARU, v, couleur, points)
            assembler(quand)
        }
    }

    /** Les cases de même couleur reliées à celle-ci, codées `voie × 16 + rang`. */
    private fun groupe(voie: Int, rang: Int): List<Int> {
        val couleur = grille[voie][rang].couleur
        val vues = arrayListOf(voie * 16 + rang)
        var i = 0
        while (i < vues.size) {
            val v = vues[i] / 16
            val r = vues[i++] % 16
            for ((a, b) in listOf(v - 1 to r, v + 1 to r, v to r - 1, v to r + 1)) {
                val la = grille.getOrNull(a)?.getOrNull(b)
                val code = a * 16 + b
                if (la != null && la.couleur == couleur && code !in vues) vues += code
            }
        }
        return vues
    }

    /** La voie qu'un bon joueur viserait pour la prochaine rangée. */
    internal fun conseil(ms: Long): Int {
        val premier = blocs.getOrNull(prochain) ?: return visee
        var suite = prochain
        while (suite < blocs.size && blocs[suite].ms == premier.ms) suite++
        val rangee = blocs.subList(prochain, suite)
        val ici = x.roundToInt().coerceIn(0, VOIES - 1)
        val portee = ((premier.ms - ms) / (MS_PAR_VOIE * 0.6f)).toInt()
        val possibles = (0 until VOIES).filter { abs(it - ici) <= portee }.ifEmpty { listOf(ici) }
        if (esquive) {
            // Parmi les voies libres, celle qui mène à la rangée d'après.
            val libres = possibles.filter { v -> rangee.none { it.voie == v } }
            val apres = blocs.subList(suite, blocs.size)
                .takeWhile { it.ms == blocs[suite].ms }.map { it.voie }
            return libres.minByOrNull { v ->
                abs(v - ici) + 3 * ((0 until VOIES).filter { it !in apres }.minOfOrNull { abs(it - v) } ?: 0)
            } ?: ici
        }
        return possibles.maxBy { v ->
            val b = rangee.firstOrNull { it.voie == v } ?: return@maxBy -abs(v - ici)
            val hauteur = grille[v].size
            if (hauteur >= RANGS) return@maxBy -300
            grille[v] += Case(b.couleur)
            val taille = groupe(v, hauteur).size
            grille[v].removeAt(hauteur)
            -abs(v - ici) - maxOf(0, hauteur - 2) * 5 +
                if (taille > 2) taille * (4 + b.couleur) * 2 else taille * taille * 3
        }
    }

    companion object {
        const val BOUCLIERS = 3
        /** Un groupe complet reste ce temps-là : un bloc de plus l'agrandit encore. */
        const val TENUE = 650L
        const val GEL = 3_000L
        const val REPIT = 1_000L
        const val REPARATION = 30
        private const val PORTEE = 0.62f
        private const val TOUCHE = 0.5f
        private const val FROLE = 0.86f

        /** Le score d'une partie bien jouée : il sert d'étalon aux étoiles. */
        private fun etalon(blocs: List<Bloc>, niveau: NiveauJeu, esquive: Boolean): Long {
            val p = PartieGlisse(blocs, niveau, esquive, avecEtalon = false)
            val faits = ArrayList<FaitGlisse>()
            var avant = 0L
            while (p.prochain < blocs.size && !p.perdue) {
                val ms = blocs[p.prochain].ms.toLong()
                // Assez tôt pour changer de voie, assez tard pour connaître la grille.
                p.viser(p.conseil(maxOf(ms - MS_PAR_VOIE * 2, avant)))
                p.x = p.visee.toFloat()
                p.avancer(ms, faits)
                avant = ms
            }
            p.avancer(p.fin + TENUE * 4, faits)
            return (p.feuille.score * 4 / 5).coerceAtLeast(1)
        }
    }
}
