package com.music36.app.visuels

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.DROP
import com.music36.app.jeux.NiveauJeu
import com.music36.app.jeux.parcoursCibles
import com.music36.app.jeux.partitionPistes
import com.music36.app.jeux.routeGlisse
import kotlin.math.abs
import kotlin.math.ceil

/** Avant le prochain événement, quand rien ne le prévoit. */
private const val LOIN = 99f

/**
 * Où l'on en est entre deux événements d'une animation : une carte posée, une case ouverte, un choc.
 * Chacun tombe sur une frappe connue d'avance.
 */
class Repere {
    private var tour = 0
    /** Événements depuis l'arrivée de l'image. */
    private var propres = 0
    /** Secondes depuis le dernier événement. */
    var depuis = 0f
        private set
    private var avant = -1f
    private var a = 0.0
    private var temps = 0
    private var drops = 0
    val sortie = FloatArray(4)

    /** Une nouvelle image arrive : c'est un événement. */
    fun neuf() {
        tour++
        propres = 0
        depuis = 0f
        avant = -1f
    }

    /**
     * Fait passer le temps ; [moins] et [plus] : secondes entre deux événements. Rend leur numéro, les
     * secondes depuis le dernier, avant le prochain, et leur nombre pour cette image.
     */
    fun avancer(e: Instant, moins: Float, plus: Float): FloatArray {
        depuis += e.dt
        val saut = abs(e.position - a) > 0.8
        a = e.position
        val s = e.son
        val frappe = s.nombreTemps != temps || s.nombreFrappes[DROP] != drops
        temps = s.nombreTemps
        drops = s.nombreFrappes[DROP]
        if (!e.enLecture || saut) {
            avant = -1f
        } else if (avant >= 0f) {
            avant -= e.dt
            if (avant <= 0f) {
                tour++
                propres++
                depuis = 0f
                avant = -1f
            }
        }
        if (e.enLecture && avant < 0f) {
            val attente = (moins - depuis).coerceAtLeast(0.05f)
            val limite = (plus - depuis).coerceAtLeast(attente)
            val carte = e.carte
            if (carte != null) {
                val t = carte.accent(
                    ((e.position + attente) * 1_000).toInt(), ((e.position + limite) * 1_000).toInt()
                )
                avant = if (t < 0) limite else (t / 1_000.0 - e.position).toFloat().coerceAtLeast(0f)
            } else if (frappe || depuis > plus) {
                // Sans carte, l'événement tombe sur un des temps qui suivent une frappe entendue.
                val battement = 60f / if (s.bpm > 40f) s.bpm else 110f
                avant = battement * ceil(attente / battement)
            }
        }
        sortie[0] = Math.floorMod(tour, 4_096).toFloat()
        sortie[1] = depuis.coerceAtMost(600f)
        sortie[2] = if (avant < 0f) LOIN else avant
        sortie[3] = propres.toFloat()
        return sortie
    }
}

/** Jeu dont un effet du diaporama reprend les notes. */
enum class JeuMontre { PISTES, CIBLES, GLISSE, TAMBOUR }

/** Notes d'un morceau, comme dans les jeux, rangées pour un shader. */
class NotesDeJeu {
    private class Note(val t: Double, val duree: Double, val quoi: Float)

    private var graine = 0L
    private var jeu: JeuMontre? = null
    private var liste = emptyList<Note>()
    /** Trajet de la main ou du véhicule : instant et place. */
    private var trajet = emptyList<Triple<Double, Float, Float>>()

    /** Seize notes : secondes avant chacune, et ce qu'elle est. */
    val notes = FloatArray(32)
    /** La place de la main. */
    val main = FloatArray(2)

    /** Une note en un nombre : la sorte, de 0 à 63, puis la durée par pas de vingt millisecondes. */
    private fun tasser(sorte: Int, duree: Int) = (sorte + 64 * minOf(duree / 20, 200)).toFloat()

    private fun charger(carte: CarteMorceau, j: JeuMontre) {
        if (jeu == j && graine == carte.graine) return
        jeu = j
        graine = carte.graine
        trajet = emptyList()
        when (j) {
            JeuMontre.PISTES -> liste = partitionPistes(carte, NiveauJeu.DIFFICILE, false)
                .map { Note(it.ms / 1_000.0, it.duree / 1_000.0, tasser(it.piste, it.duree)) }
            // Le tambour n'a que deux sortes de coups : les graves frappent la peau, le reste le bord.
            JeuMontre.TAMBOUR -> {
                val grave = carte.attaques.filter { it.bande == 0 }.map { it.ms }.toIntArray()
                liste = partitionPistes(carte, NiveauJeu.NORMAL, false).mapIndexed { i, n ->
                    val k = grave.binarySearch(n.ms).let { if (it < 0) -it - 1 else it }
                    val pres = listOfNotNull(grave.getOrNull(k), grave.getOrNull(k - 1))
                        .any { abs(it - n.ms) < 40 }
                    Note(
                        n.ms / 1_000.0, n.duree / 1_000.0,
                        tasser((if (pres) 0 else 1) + if (i % 8 == 0) 2 else 0, n.duree)
                    )
                }
            }
            JeuMontre.GLISSE -> {
                val blocs = routeGlisse(carte, NiveauJeu.NORMAL, false, false)
                liste = blocs.map { Note(it.ms / 1_000.0, 0.0, tasser(it.voie + 4 * (it.couleur + 1), 0)) }
                trajet = blocs.distinctBy { it.ms }.map { Triple(it.ms / 1_000.0, it.voie.toFloat(), 0f) }
            }
            JeuMontre.CIBLES -> {
                val cibles = parcoursCibles(carte, NiveauJeu.NORMAL, false)
                fun octet(v: Float) = (v * 255f + 0.5f).toInt().coerceIn(0, 255)
                liste = cibles.map {
                    Note(
                        it.ms / 1_000.0, 0.0,
                        octet(it.x) + 256f * octet(it.y) + 65_536f * (it.numero % 32)
                    )
                }
                trajet = cibles.map { Triple(it.ms / 1_000.0, it.x * LARGE, it.y) }
            }
        }
    }

    fun approcher(e: Instant, j: JeuMontre) {
        for (i in 0 until 16) {
            notes[i * 2] = LOIN
            notes[i * 2 + 1] = 0f
        }
        main[0] = 1f
        main[1] = 0.5f
        val carte = e.carte?.takeIf { it.attaques.isNotEmpty() }
        if (carte == null) {
            // Sans carte, des notes de remplissage arrivent sur les temps.
            val battement = 60f / if (e.son.bpm > 40f) e.son.bpm else 110f
            for (i in 0 until 8) {
                val n = e.son.nombreTemps + i
                val h = (n * -1640531535) ushr 16
                val quoi = when (j) {
                    JeuMontre.PISTES -> h % 5
                    JeuMontre.TAMBOUR -> h % 2
                    JeuMontre.GLISSE -> h % 3 + 4 * (1 + h / 7 % 6)
                    JeuMontre.CIBLES -> 40 + h % 170 + 256 * (40 + h / 11 % 170) + 65_536 * (1 + Math.floorMod(n, 4))
                }
                notes[i * 2] = battement * i - minOf(e.son.depuis, battement)
                notes[i * 2 + 1] = quoi.toFloat()
            }
            return
        }
        charger(carte, j)
        val ici = e.position
        var i = premier(ici - 5.0)
        var k = 0
        while (i < liste.size && k < 16 && liste[i].t < ici + 3.4) {
            val n = liste[i++]
            // Une note tenue compte jusqu'à sa fin.
            if (n.t + n.duree <= ici - 0.6) continue
            notes[k * 2] = (n.t - ici).toFloat()
            notes[k * 2 + 1] = n.quoi
            k++
        }
        placerLaMain(ici, j)
    }

    private fun premier(t: Double): Int {
        var a = 0
        var b = liste.size
        while (a < b) {
            val m = (a + b) / 2
            if (liste[m].t < t) a = m + 1 else b = m
        }
        return a
    }

    /** La main va d'une cible à l'autre ; le véhicule change de voie juste avant ses blocs. */
    private fun placerLaMain(ici: Double, j: JeuMontre) {
        if (trajet.isEmpty()) return
        val k = trajet.binarySearch { it.first.compareTo(ici) }.let { if (it < 0) -it - 1 else it + 1 }
        val a = trajet[(k - 1).coerceAtLeast(0)]
        val b = trajet[k.coerceAtMost(trajet.lastIndex)]
        val ecart = (b.first - a.first).coerceAtLeast(1e-3)
        val vite = if (j == JeuMontre.GLISSE) 0.28 else minOf(ecart, 0.55)
        var t = (1.0 - (b.first - ici).coerceAtLeast(0.0) / vite).coerceIn(0.0, 1.0).toFloat()
        t = t * t * (3f - 2f * t)
        main[0] = a.second + (b.second - a.second) * t
        main[1] = a.third + (b.third - a.third) * t
    }

    private companion object {
        /** Largeur du terrain des cibles, pour une hauteur de 1. */
        const val LARGE = 4f / 3f
    }
}
