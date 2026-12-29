package com.music36.app.visuels

import kotlin.math.sqrt

/**
 * La finesse qui convient à cet appareil : elle baisse vite quand il ne suit plus ou qu'il chauffe, et
 * remonte lentement.
 *
 * Rien ne se règle à la main : un téléphone modeste, une tablette et un appareil puissant trouvent
 * chacun leur palier, animation par animation.
 */
class Allure(
    private val connus: MutableMap<String, Int> = CONNUS,
    /** Finesse que chaque animation n'a pas tenue. */
    private val tombes: MutableMap<String, Int> = if (connus === CONNUS) TOMBES else HashMap()
) {
    /**
     * [points] : points calculés au plus, l'image étant agrandie ensuite ; [part] : part des
     * particules et des objets ; [effets] : halo et flou.
     */
    class Palier(
        val nom: String, val points: Float, val part: Float, val effets: Boolean, val images: Int
    )

    private var rang = DEPART
    private var nom = ""
    private var retard = 0f
    private var tranquille = 0f
    private var depuisMontee = 1e6f
    private var charge = -1f
    private var lourd = 0
    /** Moyenne des durées entre deux images, en secondes. */
    var moyenne = 1f / 60f
        private set

    /** État thermique d'Android : 0 normal, 2 modéré, 3 sévère, et au-delà. */
    var chaleur = 0
        set(v) {
            field = v
            if (rang < plancher) descendre(plancher)
        }

    /** Images par seconde voulues par l'appareil : 30 en économie d'énergie. */
    var voulu = 60

    private val plancher: Int get() = if (chaleur >= 3) 4 else if (chaleur >= 2) 3 else PLUS_FIN

    val palier: Palier get() = PALIERS[rang]
    val images: Int get() = minOf(voulu, palier.images)

    /** Part de la largeur et de la hauteur réellement calculée. */
    fun echelle(largeur: Int, hauteur: Int): Float =
        sqrt(palier.points / (largeur.toFloat() * hauteur).coerceAtLeast(1f)).coerceAtMost(1f)

    /** Une autre animation s'affiche : le palier qui lui convenait revient aussitôt. */
    fun entrer(neuf: String) {
        if (neuf == nom) return
        if (nom.isNotEmpty()) connus[nom] = rang
        nom = neuf
        rang = (connus[neuf] ?: maxOf(DEPART, if (rang > DEPART) DEPART + 1 else 0)).coerceIn(plancher, PALIERS.lastIndex)
        retard = 0f
        tranquille = 0f
        charge = -1f
        lourd = 0
        moyenne = 1f / images
    }

    /** À chaque image : durée réelle depuis la précédente. Vrai si le palier vient de changer. */
    fun avancer(dt: Float): Boolean {
        // Une longue pause n'est pas une surcharge.
        if (dt > 0.4f || dt <= 0f) return false
        moyenne += (dt - moyenne) * 0.1f
        depuisMontee += dt
        val voulue = 1f / images
        if (moyenne > voulue * 1.35f) {
            tranquille = 0f
            retard += dt
            if (retard > PATIENCE && rang < PALIERS.lastIndex) {
                // Le retard lui-même dit de combien : un seul changement, pas trois de suite.
                descendre(cran(moyenne * images))
                return true
            }
        } else {
            retard = (retard - dt).coerceAtLeast(0f)
            tranquille += dt
            if (tranquille > PREMIERE_ATTENTE && rang > plancher && place()) {
                rang--
                tranquille = 0f
                depuisMontee = 0f
                charge = -1f
                return true
            }
        }
        return false
    }

    /** [secondes] que la carte graphique a mises pour une image entière. Vrai si le palier change. */
    fun peser(secondes: Float): Boolean {
        val c = secondes * images
        charge = if (charge < 0f) c else charge + (c - charge) * 0.4f
        lourd = if (c > CHARGE_LIMITE) lourd + 1 else 0
        if (lourd < 2 || rang >= PALIERS.lastIndex) return false
        descendre(cran(c))
        return true
    }

    /** Plusieurs crans d'un coup si le dépassement est grand : l'image ne change qu'une fois. */
    private fun cran(charge: Float): Int {
        var vers = rang + 1
        while (vers < PALIERS.lastIndex && charge * travail(vers) / travail(rang) > CHARGE_LIMITE) vers++
        return vers
    }

    private fun travail(r: Int): Float {
        val p = PALIERS[r]
        return (0.15f + 0.85f * minOf(p.points, ECRAN) / ECRAN) * p.images
    }

    /**
     * Y a-t-il de quoi monter d'un cran ? La puce tourne juste assez vite pour ce qu'on lui demande : une
     * charge moyenne ne dit pas qu'elle est au bout. On essaie donc, sauf là où c'est déjà tombé.
     */
    private fun place(): Boolean = charge * travail(rang - 1) / travail(rang) < CHARGE_POUR_MONTER &&
        (rang - 1 > (tombes[nom] ?: -1) || tranquille > LONGUE_ATTENTE)

    private fun descendre(vers: Int) {
        if (chaleur < 2 && depuisMontee < 8f) tombes[nom] = rang
        rang = vers
        retard = 0f
        tranquille = 0f
        charge = -1f
        lourd = 0
        moyenne = 1f / images
    }

    companion object {
        val PALIERS = arrayOf(
            Palier("Maximale", 4e6f, 1f, true, 60),
            Palier("Haute", 2.1e6f, 0.8f, true, 60),
            Palier("Moyenne", 1.2e6f, 0.6f, true, 60),
            Palier("Légère", 1e6f, 0.5f, true, 30),
            Palier("Économe", 0.5e6f, 0.4f, false, 30),
            Palier("Minimale", 0.25e6f, 0.3f, false, 30)
        )
        /** Au-delà, la différence ne se voit pas sur un écran tenu en main : ce serait de la batterie. */
        private const val PLUS_FIN = 1
        private const val DEPART = 2
        private const val PATIENCE = 0.8f
        private const val PREMIERE_ATTENTE = 4f
        private const val CHARGE_LIMITE = 1.1f
        private const val CHARGE_POUR_MONTER = 1.25f
        private const val LONGUE_ATTENTE = 300f
        private const val ECRAN = 2.4e6f

        /** Paliers trouvés depuis l'ouverture de l'application. */
        private val CONNUS = HashMap<String, Int>()
        private val TOMBES = HashMap<String, Int>()
    }
}
