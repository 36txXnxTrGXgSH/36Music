package com.music36.app.jeux.arcade

import com.music36.app.jeux.Des
import kotlin.math.PI
import kotlin.math.abs

/** Le nombre de dessins différents ; au-delà, ils reviennent avec des briques plus dures. */
internal const val DESSINS = 6

/** Les briques d'un niveau. Le même niveau donne toujours le même mur. */
internal fun briquesDe(mode: ModeArcade, niveau: Int): List<Brique> = when (mode) {
    ModeArcade.VORTEX -> anneaux(niveau)
    ModeArcade.BRIQUES -> mur(niveau)
    ModeArcade.BIBLIOTHEQUE -> rayonnages(niveau)
}

/** Une solidité de plus tous les [DESSINS] niveaux, et quelques briques renforcées avant cela. */
private fun solidite(niveau: Int, renforcee: Boolean): Int =
    (1 + (niveau - 1) / DESSINS + if (renforcee && niveau > 1) 1 else 0).coerceAtMost(3)

private fun anneaux(niveau: Int): List<Brique> = buildList {
    val rangs = (3 + (niveau - 1) / 2).coerceAtMost(5)
    for (rang in 0 until rangs) {
        val dedans = 150f + rang * 42f
        val nombre = listOf(8, 12, 12, 16, 16)[rang]
        val pas = 2f * PI.toFloat() / nombre
        val jeu = 5f / dedans
        for (i in 0 until nombre) {
            val part = i / nombre.toFloat()
            val presente = when ((niveau - 1) % DESSINS) {
                0 -> true
                1 -> (i + rang) % 4 != 0
                2 -> ((part * 3f + rang * 0.12f) % 1f) < 0.7f
                3 -> i % 4 != rang % 2
                4 -> (i * 4 / nombre) % 2 == rang % 2 || rang == rangs - 1
                else -> (i + rang) % 2 == 0
            }
            if (!presente) continue
            add(
                Brique(
                    dedans, i * pas + jeu, dedans + 36f, (i + 1) * pas - jeu,
                    solidite(niveau, rang == rangs - 1 && i % 2 == 0), rang % 5, rond = true
                )
            )
        }
    }
}

private fun mur(niveau: Int): List<Brique> = buildList {
    val colonnes = 9
    val rangs = (4 + niveau / 2).coerceAtMost(7)
    val large = (LARGEUR - 60f) / colonnes
    for (rang in 0 until rangs) for (i in 0 until colonnes) {
        val bord = abs(i - colonnes / 2)
        val presente = when ((niveau - 1) % DESSINS) {
            0 -> true
            1 -> (i + rang) % 3 != 0
            2 -> bord <= rang + 1
            3 -> i % 3 != 1 || rang == 0
            4 -> bord + abs(rang - rangs / 2) <= 4
            else -> (i + rang) % 2 == 0
        }
        if (!presente) continue
        val x = 30f + i * large
        val y = 110f + rang * 50f
        add(
            Brique(
                x + 3f, y, x + large - 3f, y + 44f,
                solidite(niveau, rang == 0), rang % 5, rond = false
            )
        )
    }
}

/** Le bas de chaque planche, pour le dessin comme pour la pose des livres. */
internal fun planches(niveau: Int): List<Float> =
    List((2 + niveau / 2).coerceAtMost(3)) { 235f + it * 170f }

private fun rayonnages(niveau: Int): List<Brique> = buildList {
    val des = Des(niveau * 7_919L)
    planches(niveau).forEachIndexed { rang, bas ->
        var x = 34f
        var i = 0
        while (true) {
            // Un gros volume de temps en temps : plus large, donc plus dur à user.
            val gros = des.unite() < 0.18f
            val large = if (gros) 82f + des.unite() * 22f else 48f + des.unite() * 26f
            if (x + large > LARGEUR - 34f) break
            // Un vide laisse passer la balle derrière la rangée.
            val vide = i % 7 == 3 + rang && !gros
            if (!vide) add(
                Brique(
                    x, bas - 96f - des.unite() * 46f, x + large - 5f, bas,
                    solidite(niveau, gros), des.tirer() % 5, rond = false
                )
            )
            x += large
            i++
        }
    }
}
