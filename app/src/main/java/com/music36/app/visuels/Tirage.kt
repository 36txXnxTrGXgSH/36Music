package com.music36.app.visuels

/**
 * Tire au sort sans se répéter : ce qui vient de sortir ne revient pas tant que beaucoup d'autres
 * attendent. [des] : le départ, différent à chaque lancement.
 */
class Tirage(private var des: Long = System.nanoTime()) {
    private var tour = 0
    /** Dernier tour où chacun est sorti. */
    private val vus = HashMap<Int, Int>()

    fun lancer(parmi: Int): Int {
        des += -0x61c8864680b583ebL
        var h = des
        h = (h xor (h ushr 30)) * -0x40a7b892e31b1a47L
        h = (h xor (h ushr 27)) * -0x6b2fb644ecceee15L
        return Math.floorMod(h xor (h ushr 31), parmi.coerceAtLeast(1).toLong()).toInt()
    }

    /**
     * Un de [liste], sauf ceux d'[eviter] tant qu'il en reste d'autres : le premier d'[eviter] est le
     * dernier qu'on accepte de revoir.
     */
    fun tirer(liste: List<Int>, eviter: List<Int>): Int? {
        var restent = emptyList<Int>()
        for (n in eviter.size downTo 0) {
            val sans = eviter.subList(0, n)
            restent = liste.filter { it !in sans }
            if (restent.isNotEmpty()) break
        }
        if (restent.isEmpty()) return null
        val ranges = restent.sortedBy { vus[it] ?: 0 }
        // Parmi le tiers le plus attendu : la suite reste imprévisible sans se répéter.
        val peu = ((ranges.size + 2) / 3).coerceAtLeast(2).coerceAtMost(ranges.size)
        return ranges[lancer(peu)].also { vus[it] = ++tour }
    }
}
