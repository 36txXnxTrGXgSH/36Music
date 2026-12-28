package com.music36.app.jeux.arcade

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.sin

/**
 * Les mesures du jeu, en unités **logiques** : 1080 de large, quel que soit l'écran.
 *
 * ⚠️ Rien ici ne connaît les pixels. La molette, la physique et les collisions parlent cette langue ;
 * seul le dessin applique un facteur d'échelle. C'est ce qui donne le même jeu partout.
 */
internal const val LARGEUR = 1080f
internal const val HAUTEUR_BRIQUES = 1200f
internal const val CENTRE = LARGEUR / 2f

internal const val RAYON_BALLE = 14f
/** Tolérance de collision, en faveur du joueur. */
internal const val MARGE = 2f

// Vortex : le puits vu dans l'axe. Le noyau est le fond, la raquette court sur le bord.
internal const val RAYON_NOYAU = 64f
internal const val RAYON_RAQUETTE = 492f
internal const val EPAISSEUR_RAQUETTE = 24f
internal const val RAYON_PERTE = 580f

// Casse-briques et Bibliothèque.
internal const val HAUT_RAQUETTE = 1110f
internal const val LIGNE_BOUCLIER = 1160f

enum class ModeArcade(val libelle: String, val detail: String) {
    VORTEX("Vortex", "Tournez au bord du puits, brisez les anneaux"),
    BRIQUES("Casse-briques", "La raquette glisse, le mur tombe"),
    BIBLIOTHEQUE("Bibliothèque", "Le casse-briques, sur des rayonnages de livres");

    /** Vrai pour le jeu qui tourne ; les deux autres vont de gauche à droite. */
    val rond: Boolean get() = this == VORTEX
    val hauteur: Float get() = if (rond) LARGEUR else HAUTEUR_BRIQUES
}

/**
 * Une brique : un rectangle (`a`,`b` → `c`,`d`), ou un arc (rayon `a` → `c`, angle `b` → `d`).
 */
class Brique(
    val a: Float, val b: Float, val c: Float, val d: Float,
    val solidite: Int, val teinte: Int, val rond: Boolean
) {
    var reste = solidite
        internal set
    /** L'instant du dernier choc, pour l'éclat. */
    var touchee = -10f
        internal set
    val points: Int get() = 50 * solidite

    val x: Float get() = if (rond) CENTRE + (a + c) / 2f * cos((b + d) / 2f) else (a + c) / 2f
    val y: Float get() = if (rond) CENTRE + (a + c) / 2f * sin((b + d) / 2f) else (b + d) / 2f
}

/** Où, et dans quel sens, une balle touche quelque chose. Réutilisé : rien ne s'alloue en jeu. */
internal class Contact {
    var nx = 0f
    var ny = 0f
    /** Négative quand le centre de la balle est déjà dedans. */
    var distance = 0f

    fun avec(brique: Brique, x: Float, y: Float) =
        if (brique.rond) arc(brique, x - CENTRE, y - CENTRE) else rectangle(brique, x, y)

    private fun poser(dx: Float, dy: Float, signe: Float = 1f) {
        val l = hypot(dx, dy)
        distance = l * signe
        nx = if (l > 1e-4f) dx / l else 0f
        ny = if (l > 1e-4f) dy / l else -1f
    }

    private fun rectangle(q: Brique, x: Float, y: Float) {
        val px = x.coerceIn(q.a, q.c)
        val py = y.coerceIn(q.b, q.d)
        if (px != x || py != y) return poser(x - px, y - py)
        val gauche = x - q.a
        val droite = q.c - x
        val haut = y - q.b
        val bas = q.d - y
        val m = minOf(gauche, droite, haut, bas)
        distance = -m
        nx = if (m == gauche) -1f else if (m == droite) 1f else 0f
        ny = if (nx != 0f) 0f else if (m == haut) -1f else 1f
    }

    private fun arc(q: Brique, x: Float, y: Float) {
        val r = hypot(x, y).coerceAtLeast(1e-3f)
        val milieu = (q.b + q.d) / 2f
        val demi = (q.d - q.b) / 2f
        val ecart = angleCourt(atan2(y, x) - milieu)
        if (abs(ecart) > demi) {
            // Devant une tranche : le point le plus proche est sur ce rayon.
            val e = if (ecart > 0) q.d else q.b
            val l = (x * cos(e) + y * sin(e)).coerceIn(q.a, q.c)
            return poser(x - l * cos(e), y - l * sin(e))
        }
        val ux = x / r
        val uy = y / r
        if (r <= q.a) { nx = -ux; ny = -uy; distance = q.a - r; return }
        if (r >= q.c) { nx = ux; ny = uy; distance = r - q.c; return }
        val dedans = r - q.a
        val dehors = q.c - r
        val cote = (demi - abs(ecart)) * r
        val m = minOf(dedans, dehors, cote)
        distance = -m
        when (m) {
            dehors -> { nx = ux; ny = uy }
            dedans -> { nx = -ux; ny = -uy }
            else -> { val s = if (ecart > 0) 1f else -1f; nx = -uy * s; ny = ux * s }
        }
    }
}

/** Ramène un angle entre −π et π. */
internal fun angleCourt(a: Float): Float {
    val tour = 2f * PI.toFloat()
    var r = a % tour
    if (r > PI) r -= tour
    if (r < -PI) r += tour
    return r
}
