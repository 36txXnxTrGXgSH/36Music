package com.music36.app.visuels

import com.music36.app.analyse.CarteMorceau
import com.music36.app.analyse.Humeur
import com.music36.app.analyse.Moment
import kotlin.math.exp
import kotlin.math.ln

/** Une couche n'entend que sa partie du son, à sa propre vitesse de réaction. */
class OreilleDeCouche {
    private val bandes = FloatArray(Son.BANDES)
    private var niveau = 0f
    private var energie = 0f
    private var pouls = 0f
    private var compte = 0
    private var depuis = 1f
    private var neuf = true
    private val sortie = Son()

    fun entendre(f: Son, c: Couche, dt: Float): Son {
        if (c.ecoute == Ecoutee.TOUT && c.montee <= 0f && c.descente <= 0f) return f
        sortie.copier(f)
        val a = place(c.ecoute.bas).coerceIn(0f, 62f)
        val b = place(c.ecoute.haut).coerceIn(1f, 63f)
        var niveauNeuf = f.grave
        var poulsNeuf = f.temps
        if (c.ecoute != Ecoutee.TOUT) {
            niveauNeuf = f.niveau1[c.ecoute.ordinal - 1]
            poulsNeuf = f.attaques[c.ecoute.ordinal - 1]
        }
        var somme = 0f
        // La zone écoutée occupe tout le spectre montré.
        for (i in 0 until Son.BANDES) {
            val x = a + (b - a) * i / 63f
            val k = x.toInt().coerceAtMost(62)
            val v = f.bandes[k] + (f.bandes[k + 1] - f.bandes[k]) * (x - k)
            somme += v
            bandes[i] = glisser(bandes[i], v, c, dt)
            sortie.bandes[i] = bandes[i]
            sortie.cretes[i] = f.cretes[x.toInt().coerceAtMost(63)]
        }
        niveau = glisser(niveau, niveauNeuf, c, dt)
        energie = glisser(energie, somme / Son.BANDES, c, dt)
        val avant = pouls
        pouls = glisser(pouls, poulsNeuf, c, dt)
        neuf = false
        depuis += dt
        if (c.ecoute != Ecoutee.TOUT && pouls > 0.6f && avant <= 0.6f) {
            compte++
            depuis = 0f
        }
        sortie.grave = niveau
        sortie.energie = energie
        sortie.temps = pouls
        if (c.ecoute != Ecoutee.TOUT) {
            sortie.nombreTemps = compte
            sortie.depuis = depuis
        }
        return sortie
    }

    private fun glisser(ici: Float, vise: Float, c: Couche, dt: Float): Float {
        val t = if (vise > ici) c.montee else c.descente
        return if (neuf || t <= 0.001f) vise else ici + (vise - ici) * (1f - exp(-dt / t))
    }

    private fun place(hz: Float) = ln(hz / 35f) / ln(16_000f / 35f) * 63f
}

/** Le moment de changer : un nouveau passage du morceau, ou trop longtemps la même image. Sur un temps fort. */
private class Minutage(private val plusLong: Float = PLUS_LONG) {
    private var age = 0f
    private var dernierTemps = 0
    private var dernierPassage = -1L
    private var attend = false
    val vieille: Boolean get() = age > plusLong

    /** Vrai s'il faut changer maintenant. [rien] : il n'y a encore rien à l'écran. */
    fun passer(rien: Boolean, s: Son, carte: CarteMorceau?, m: Moment, dt: Float): Boolean {
        age += dt
        val temps = s.nombreTemps != dernierTemps
        dernierTemps = s.nombreTemps
        val passage = if (carte == null) -1L else carte.graine * 31 + m.passage
        if (passage != dernierPassage) {
            dernierPassage = passage
            attend = true
        }
        // Sans rythme, le changement n'attend pas indéfiniment.
        val pret = temps || age > plusLong + 4f || (age > PLUS_COURT + 4f && attend)
        val oui = rien || (age > PLUS_COURT && pret && (vieille || attend))
        if (oui) attend = false
        return oui
    }

    fun repartir(de: Float = 0f) { age = de }

    /** Change au prochain temps fort, sans attendre un nouveau passage. */
    fun demander() { attend = true }

    companion object {
        /** Une scène reste au moins ce temps à l'écran : l'image ne clignote jamais. */
        const val PLUS_COURT = 8f
        const val PLUS_LONG = 45f
    }
}

/**
 * Le mode aléatoire du lecteur : dit quand passer à une autre animation.
 *
 * Avec la carte du morceau, à chaque nouveau passage et sur un temps fort. Sans elle, parce que le fichier
 * est trop long ou pas encore écouté, sur une basse entendue.
 */
internal class Defile {
    private val son = Son()
    private val moment = Moment()
    private val minutage = Minutage(PLUS_LONG)
    private var neuf = true
    private var moyenne = 0f
    private var silence = 1f

    /** L'animation vient de changer : elle a droit à son temps. */
    fun repartir() = minutage.repartir()

    /** [dt] : secondes depuis le dernier appel ; [graves] : l'énergie des basses, lue seulement sans carte. */
    fun avancer(dt: Float, carte: CarteMorceau?, secondes: Double, graves: Float): Boolean {
        if (neuf) {
            // Le premier changement vient vite : on voit que le mode est lancé.
            neuf = false
            minutage.repartir(Minutage.PLUS_COURT - 2f)
            minutage.demander()
        }
        if (carte != null && carte.auto.isNotEmpty()) son.suivre(carte, secondes) else ecouter(graves, dt)
        moment.lire(carte, secondes)
        return minutage.passer(false, son, carte, moment, dt).also { if (it) minutage.repartir() }
    }

    private fun ecouter(graves: Float, dt: Float) {
        silence += dt
        if (graves > moyenne * 1.5f && graves > 1e-6f && silence > 0.3f) {
            son.nombreTemps++
            silence = 0f
        }
        moyenne += (graves - moyenne) * (dt * 1.5f).coerceAtMost(1f)
    }

    private companion object { const val PLUS_LONG = 24f }
}

/** Les variantes d'une animation à tour de rôle : une autre à chaque passage du morceau. */
class Tournee(private val tirage: Tirage = Tirage()) {
    private var de: Visuel? = null
    private var ici = 0
    private val minutage = Minutage()

    /** La variante à montrer. [arrete] : sans musique, rien ne change. */
    fun choisir(v: Visuel, s: Son, carte: CarteMorceau?, m: Moment, dt: Float, arrete: Boolean): Int {
        val neuve = de != v
        if (arrete && !neuve) return ici
        if (minutage.passer(neuve, s, carte, m, dt)) {
            ici = tirage.tirer(v.proposees, if (neuve) emptyList() else listOf(ici)) ?: 0
            de = v
            minutage.repartir()
        }
        return ici
    }
}

/**
 * Le choix automatique : la scène qui convient à ce passage du morceau.
 *
 * Le changement attend un temps fort, et une scène reste au moins huit secondes : l'image ne
 * clignote jamais. Même morceau, même passage : même scène d'une écoute à l'autre.
 */
class Regisseur(private val scenes: List<Scene> = SCENES) {
    private var courante: Scene? = null
    private val minutage = Minutage()
    private var tour = 0L

    fun choisir(s: Son, carte: CarteMorceau?, m: Moment, dt: Float): Scene {
        if (minutage.passer(courante == null, s, carte, m, dt)) {
            val vieille = minutage.vieille
            val suivante = tirer(s, carte, m, vieille)
            if (suivante !== courante) {
                courante = suivante
                minutage.repartir()
            } else if (vieille) minutage.repartir(Minutage.PLUS_COURT)
        }
        return courante!!
    }

    private fun tirer(s: Son, carte: CarteMorceau?, m: Moment, changer: Boolean): Scene {
        // À moins d'une seconde d'un nouveau passage, c'est lui qui compte.
        val humeur: Humeur? = if (carte == null) null
        else if (m.suivantDans < 1f) m.suivante ?: m.humeur else m.humeur
        val bonnes = scenes.filter { it.quand != Quand.Jamais && it.quand.convient(s, humeur) }
        val mieux = bonnes.maxOfOrNull { it.quand.poids } ?: return courante ?: scenes.first()
        var liste = bonnes.filter { it.quand.poids + 1 >= mieux }
        if (changer || liste.size > 1) liste = liste.filter { it !== courante }
        tour++
        val graine = if (carte == null) tour else carte.graine + m.passage * 7L
        val i = ((graine * MELANGEUR) ushr 33).toInt()
        return if (liste.isEmpty()) courante ?: scenes.first() else liste[Math.floorMod(i, liste.size)]
    }

    private companion object {
        const val MELANGEUR = -0x61c8864680b583ebL
    }
}
