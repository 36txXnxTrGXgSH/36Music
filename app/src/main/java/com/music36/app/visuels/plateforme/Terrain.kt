package com.music36.app.visuels.plateforme

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Humeur
import kotlin.math.abs
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min

/** Marge gardée de chaque côté de l'écran, en pixels. */
private const val MARGE = 170

/** Distance du bord droit où le fondu d'un décor ne se voit pas encore. */
private const val INVISIBLE = 76

/** Pas de sol : au-dessus d'un trou, ou hors du monde. */
internal const val VIDE = Int.MIN_VALUE

/** Ce qu'un métronome dépasse du sol quand on lui retombe dessus. */
private const val TETE_DU_METRONOME = 11

/** Une case posée : elle ne change plus, sauf de décor tant qu'on ne la voit pas. */
internal class Case(
    val etape: Etape,
    /** Bord gauche dans le monde, et largeur, en pixels. */
    val gauche: Long,
    val large: Int,
    var decor: Decor,
    val humeur: Humeur,
    /** Une arche s'y dresse. */
    val arche: Boolean,
    private val des: Long
) {
    fun chance(part: Int, sel: Long): Float = tirage(des, part.toLong(), sel)

    /** Hauteur du sol sous une colonne de la case, ou [VIDE]. */
    fun sol(x: Int): Int {
        if (etape.sorte == Sorte.TROU && abs(x - large / 2) < large * 7 / 32) return VIDE
        return if (x >= large / 2) etape.fin else etape.debut
    }

    /** Où le héros se pose en quittant la case : sur le sol, ou sur le métronome qui l'y attend. */
    val arrivee: Int get() = etape.fin + if (etape.sorte == Sorte.REBOND) TETE_DU_METRONOME else 0
}

/** Décor d'une case que le héros atteindra dans [attente] secondes. */
internal fun interface ChoixDecor { fun pour(attente: Float): Decor }

/**
 * Le monde déjà posé : une file de cases que rien ne refait. Un autre morceau, une avance rapide ou un
 * autre tempo ne changent que les cases encore hors de vue, à droite de l'écran.
 */
internal class Terrain {
    /** Cases posées, de gauche à droite ; la première a le rang [premier]. */
    val cases = ArrayDeque<Case>()
    var premier = 0L
        private set
    /** Rang d'une case du monde, moins celui de la case du morceau. */
    private var ecart = 0L
    /** Retard à rattraper en douceur après un raccord, en temps. */
    var jeu = 0.0
        private set
    /** Temps parcourus depuis le début du monde. */
    var temps = 0.0
        private set
    private var horloge = 0.0
    private var graine = 0L
    private var avecCarte = false
    private var passage = 0

    /** Temps du monde, sans sa partie entière. */
    val phase: Double get() = temps - floor(temps)

    /**
     * Avance jusqu'à maintenant. [horloge] avance toujours ; [large] : largeur des nouvelles cases ;
     * [avant], [apres] : pixels à montrer à gauche et à droite du héros.
     */
    fun avancer(
        n: Niveau, secondes: Double, horloge: Double, large: Int, avant: Int, apres: Int, choix: ChoixDecor
    ) {
        val bpm = cadence(n.carte)
        val brut = n.temps(secondes)
        val dt = max(0.0, horloge - this.horloge)
        this.horloge = horloge
        val du = temps + dt * bpm / 60
        jeu *= exp(-dt / 0.8)
        val la = brut + ecart + jeu
        if (cases.isEmpty()) {
            // Départ : le monde commence un peu avant le héros.
            ecart = 0
            jeu = 0.0
            temps = brut
            premier = floor(brut).toLong() - 5 - avant / max(1, large)
            passage = n.passage(floor(brut).toLong())
        } else if (n.graine != graine || (n.carte != null) != avecCarte || abs(la - du) > 0.6) {
            // Autre morceau ou autre endroit : la course continue, sur le même temps de la mesure.
            val de = if (abs(temps - du) > 2) temps else du
            ecart = Math.round(de - brut)
            jeu = de - brut - ecart
            temps = de
        } else {
            // Une correction ne fait jamais reculer.
            temps = max(la, temps)
        }
        graine = n.graine
        avecCarte = n.carte != null
        while (cases.isEmpty() || cases.last().let { it.gauche + it.large } < bordDroit(apres)) {
            pousser(n, bpm, large, choix)
        }
        // Un décor choisi à l'instant prend tout de suite les cases qu'on ne voit pas encore.
        val bord = chemin.toLong() + apres + INVISIBLE
        for (i in cases.indices) {
            val c = cases[i]
            if (c.gauche >= bord) c.decor = choix.pour(attente(premier + i, bpm))
        }
        val gauche = chemin.toLong() - avant - MARGE
        while (cases.size > 4 && cases[1].gauche < gauche) {
            cases.removeFirst()
            premier++
        }
    }

    private fun cadence(c: CarteMorceau?) = (c?.bpm ?: 120f).toDouble().coerceIn(40.0, 240.0)

    private fun attente(rang: Long, bpm: Double) = ((rang - temps) * 60 / bpm).toFloat().coerceAtLeast(0f)

    private fun bordDroit(apres: Int): Long {
        // Tant que la case du héros n'existe pas, il faut avancer.
        if (premier + cases.size <= floor(temps).toLong() + 1) return Long.MAX_VALUE
        return chemin.toLong() + apres + MARGE
    }

    private fun pousser(n: Niveau, bpm: Double, large: Int, choix: ChoixDecor) {
        val rang = premier + cases.size
        val i = rang - ecart
        var e = n.etape(i)
        val avant = cases.lastOrNull()
        if (avant != null) {
            var sorte = e.sorte
            // Raccord : le sol reprend à la hauteur où la case d'avant l'a laissé.
            val debut = avant.etape.fin
            if (e.debut != debut && debut != e.fin && sorte != Sorte.TROU && sorte != Sorte.REBOND) {
                sorte = Sorte.COURSE
            }
            val rebond = avant.etape.sorte == Sorte.REBOND
            if (rebond && sorte == Sorte.REBOND) sorte = Sorte.COURSE
            val obstacle = sorte != Sorte.COURSE && sorte != Sorte.NOTES
            e = Etape(sorte, debut, e.fin, obstacle || rebond || debut != e.fin, e.haut)
        }
        val ici = n.passage(i)
        cases.addLast(Case(
            e, avant?.let { it.gauche + it.large } ?: 0L, large,
            choix.pour(if (avant != null) attente(rang, bpm) else 0f),
            n.humeur(i), avant != null && ici != passage,
            (tirage(n.graine, i, 40).toRawBits().toLong() shl 20) xor rang
        ))
        passage = ici
    }

    private fun a(rang: Long) = cases[(rang - premier).coerceIn(0, cases.size - 1L).toInt()]

    /** Chemin parcouru par le héros, en pixels. */
    val chemin: Double get() = ici.let { it.gauche + phase * it.large }

    val ici: Case get() = a(floor(temps).toLong())
    val precedente: Case get() = a(floor(temps).toLong() - 1)

    /** Hauteur du sol à une place du monde, ou [VIDE]. */
    fun sol(x: Long): Int {
        var i = 0
        var fin = cases.size
        while (i < fin) {
            val m = (i + fin) ushr 1
            if (cases[m].gauche <= x) i = m + 1 else fin = m
        }
        if (i == 0) return VIDE
        val c = cases[i - 1]
        return c.sol((x - c.gauche).toInt())
    }

    /** Vrai si le héros est en l'air. */
    val enLAir: Boolean get() = ici.etape.saute

    /** Hauteur des pieds du héros il y a [ilYa] temps. */
    fun pieds(ilYa: Double = 0.0): Float {
        val b = temps - ilYa
        val i = floor(b).toLong()
        val t = (b - floor(b)).toFloat()
        val c = a(i)
        val e = c.etape
        if (!e.saute) return e.debut.toFloat()
        val de = max(e.debut, min(a(i - 1).arrivee, e.debut + TETE_DU_METRONOME)).toFloat()
        return de + (c.arrivee - de) * t + e.haut * 4 * t * (1 - t)
    }
}
