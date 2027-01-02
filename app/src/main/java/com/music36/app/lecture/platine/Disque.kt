package com.music36.app.lecture.platine

import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.floor
import kotlin.math.pow
import kotlin.math.sign

/**
 * Ce que fait le curseur de la table de mixage pendant que la main tient le disque. Le second doigt le ferme
 * toujours, quel que soit le choix. ⚠️ Le rang est enregistré dans les réglages.
 */
enum class CoupeScratch(val nom: String, val detail: String) {
    LIBRE("Libre", "Vous seul coupez le son, d'un second doigt"),
    CHIRP("Chirp", "Le son se ferme à chaque changement de sens"),
    TRANSFORM("Transform", "Le son est haché au rythme du morceau"),
    FLARE("Flare", "Un clic coupe chaque geste en deux");

    val suivante: CoupeScratch get() = entries[(ordinal + 1) % entries.size]
    companion object { fun de(rang: Int) = entries.getOrElse(rang) { LIBRE } }
}

/** À 33 tours ⅓, un tour de disque dure 1,8 seconde de musique. */
const val SECONDES_PAR_TOUR = 1.8

/**
 * Un disque sur sa platine, et le son qu'en tire la pointe.
 *
 * Trois choses font un scratch, et toutes viennent de la matière :
 * - tant que la main tient le disque, c'est **elle** qui donne la vitesse, donc la hauteur du son, dans
 *   les deux sens ; main immobile, plus de son ;
 * - la pointe rend un signal proportionnel à la vitesse du sillon : un disque lent est grave **et** faible ;
 * - lâché, il repose sur une feutrine qui glisse : le plateau, lui, n'a jamais cessé de tourner et le
 *   ramène à son allure en une fraction de seconde, ou en une ou deux s'il a été lancé en arrière.
 *
 * Aucun Android ici : on lui donne des gestes et l'heure, il rend des échantillons.
 */
internal class Disque(private val sortie: Int) {
    private class Geste(val cible: Double, val vitesse: Float, val instant: Long)

    /** Où est la pointe, en secondes depuis le début du titre. */
    @Volatile var position = 0.0
        private set
    /** L'allure du disque : 1 normale, négative à l'envers. */
    @Volatile var vitesse = 0f
        private set
    /** La vitesse à laquelle la musique doit avancer ; 0 moteur coupé. */
    @Volatile var moteur = 1f
    /**
     * L'allure du plateau, donc la hauteur du son, moteur en marche.
     *
     * Le lecteur sait jouer à 1,05× sans monter le ton. Un plateau, non : on le laisse tourner à cette
     * allure-ci, et la musique rattrape la différence par petits sauts invisibles. Voir [sauter].
     */
    @Volatile var hauteur = 1f
    private val plateau: Float get() = if (moteur != 0f) hauteur else 0f
    @Volatile var duree = Double.MAX_VALUE
    /** Le curseur de la table de mixage est fermé : le disque tourne, on ne l'entend pas. */
    @Volatile var coupe = false
    @Volatile var coupeAuto = CoupeScratch.LIBRE
    /** Coupures par seconde de la coupe « Transform » : quatre par temps. */
    @Volatile var pulsation = 8f
    /** Le curseur s'est fermé de lui-même. */
    @Volatile var ferme = false
        private set
    /** Élan du geste en cours, son sens, le temps qu'il reste au clic, et s'il a déjà été donné. */
    private var sommet = 0f
    private var sens = 1f
    private var clic = 0f
    private var clique = false
    private var battement = 0f
    /** Le son de la platine s'efface, pour laisser la place au lecteur. */
    @Volatile var sEfface = false
    @Volatile private var geste: Geste? = null

    val tenu: Boolean get() = geste != null
    /** Le disque a retrouvé l'allure du plateau, ou il n'y a plus de sillon à suivre. */
    val rejoint: Boolean get() = !tenu && (vitesse == plateau || moteur > 0f && position >= duree)
    /** Il ne reste plus rien à entendre. */
    val muet: Boolean get() = gain < 0.002f

    /** Ce qu'il reste à avancer, ou à retenir, pour tomber juste avec le lecteur ; en secondes. */
    @Volatile var decalage = 0.0
        private set
    private var pouce = 0f

    /** Ce que la musique a pris de retard sur sa vitesse, et qu'un saut va rendre ; en secondes. */
    @Volatile private var du = 0.0
    private var saut = 0.0
    private var melange = 1f
    /** Où en est vraiment la musique, sauts à venir compris. */
    val juste: Double get() = position + du

    private var gain = 0f
    private var effacement = 1f

    /** Ce que montre l'écran : la main quand elle tient le disque, la pointe sinon. */
    val vue: Double get() = geste?.cible ?: juste

    @Synchronized fun poser(ou: Double, allure: Float) {
        position = ou
        vitesse = allure
        geste = null
        gain = 0f
        effacement = 1f
        sEfface = false
        coupe = false
        decalage = 0.0
        du = 0.0
        melange = 1f
        pouce = 0f
    }

    /**
     * Glisser de [secondes] sans que cela s'entende : comme un DJ qui cale deux disques, on pousse ou l'on
     * retient le plateau de quelques centièmes, le temps qu'il faut.
     */
    fun caler(secondes: Double) { decalage = secondes }

    fun saisir(instant: Long) {
        sEfface = false
        decalage = 0.0
        du = 0.0
        geste = Geste(position, 0f, instant)
    }

    /** La main a tourné de [secondes] de musique ; [instant] en nanosecondes. */
    fun tourner(secondes: Double, instant: Long) {
        val g = geste ?: return
        val dt = (instant - g.instant) / 1e9
        val cible = (g.cible + secondes).coerceIn(0.0, duree)
        val brute = if (dt > 0.0005) (secondes / dt).toFloat().coerceIn(-ALLURE_MAX, ALLURE_MAX) else g.vitesse
        // Un doigt immobile n'envoie rien : après un silence, l'allure d'avant ne compte plus.
        val part = if (dt > 0.05) 1f else 0.6f
        geste = Geste(cible, g.vitesse + (brute - g.vitesse) * part, instant)
    }

    fun lacher() { geste = null }

    /** Remplit [cible] de [trames] trames stéréo. [instant] : l'heure de la première. */
    @Synchronized fun rendre(cible: FloatArray, trames: Int, bande: Bande?, volume: Float, instant: Long) {
        val f = (bande?.frequence ?: sortie).toDouble()
        var ici = position
        var allure = vitesse
        var fait = 0
        while (fait < trames) {
            val n = minOf(PAS, trames - fait)
            val dt = n / sortie.toFloat()
            val visee = viser(ici, allure, dt, instant + fait * 1_000_000_000L / sortie)
            ferme = !curseur(visee, dt)
            val fin = if (coupe || ferme || sEfface && effacement <= 0f) 0f
            else abs(visee).coerceAtMost(1f).pow(0.75f) * volume
            val reste = decalage
            pouce += ((reste / 0.3).toFloat().coerceIn(-POUCE, POUCE) - pouce) * (dt / 0.05f).coerceAtMost(1f)
            if (reste != 0.0) decalage = if (abs(reste) < 0.0005) 0.0 else reste - pouce * dt
            if (geste == null && moteur != 0f && allure == hauteur && moteur != hauteur) {
                du += (moteur - hauteur) * dt
                if (bande != null && melange >= 1f && abs(du) >= SAUT * maxOf(1f, 4 * abs(moteur - hauteur))) {
                    saut = sauter(bande, ici)
                    ici += saut
                    du -= saut
                    melange = 0f
                }
            }
            val pente = (visee - allure) / n
            val monte = (fin - gain) / n
            for (i in 0 until n) {
                allure += pente
                gain += monte
                val fondu = 1f / (sortie * EFFACEMENT)
                effacement = if (sEfface) maxOf(0f, effacement - fondu) else minOf(1f, effacement + fondu)
                val vraie = allure + pouce
                val pas = vraie * f / sortie
                val depart = ici * f
                val g = gain * effacement
                val o = (fait + i) * 2
                if (bande == null || g < 1e-5f) {
                    cible[o] = 0f
                    cible[o + 1] = 0f
                } else {
                    var a = echantillon(bande, depart, pas, 0)
                    var b = echantillon(bande, depart, pas, 1)
                    if (melange < 1f) {
                        val avant = depart - saut * f
                        a = a * melange + echantillon(bande, avant, pas, 0) * (1f - melange)
                        b = b * melange + echantillon(bande, avant, pas, 1) * (1f - melange)
                    }
                    cible[o] = a * g
                    cible[o + 1] = b * g
                }
                if (melange < 1f) melange = minOf(1f, melange + 1f / (sortie * FONDU))
                ici += vraie.toDouble() / sortie
            }
            allure = visee
            if (ici < 0.0 || ici > duree) {
                ici = ici.coerceIn(0.0, duree)
                allure = 0f
            }
            fait += n
        }
        if (sEfface && effacement <= 0f) gain = 0f
        position = ici
        vitesse = allure
    }

    /** Le curseur laisse-t-il passer le son, à l'allure [v], pendant les [dt] prochaines secondes ? */
    private fun curseur(v: Float, dt: Float): Boolean {
        if (geste == null) {
            sommet = 0f
            battement = 0f
            clic = 0f
            return true
        }
        val vite = abs(v)
        if (v * sens < 0f && vite > 0.05f) {
            sens = sign(v)
            sommet = 0f
            clique = false
        }
        sommet = maxOf(vite, sommet * (1f - 1.5f * dt))
        return when (coupeAuto) {
            CoupeScratch.LIBRE -> true
            CoupeScratch.CHIRP -> vite > 0.30f * maxOf(sommet, 0.6f)
            CoupeScratch.TRANSFORM -> {
                battement = (battement + pulsation.coerceIn(2f, 24f) * dt) % 1f
                battement < 0.55f
            }
            CoupeScratch.FLARE -> {
                // Le clic tombe quand la main commence à ralentir.
                if (!clique && sommet > 0.4f && vite < 0.9f * sommet) {
                    clique = true
                    clic = 0.030f
                }
                clic = (clic - dt).coerceAtLeast(0f)
                clic == 0f
            }
        }
    }

    /** L'allure vers laquelle tendre pendant les [dt] prochaines secondes. */
    private fun viser(ici: Double, allure: Float, dt: Float, instant: Long): Float {
        val g = geste
        if (g == null) {
            // Frottement sec : la feutrine tire toujours avec la même force.
            val force = (if (moteur != 0f) FEUTRINE else ARRET) * dt
            val ecart = plateau - allure
            return if (abs(ecart) <= force) plateau else allure + sign(ecart) * force
        }
        // Les doigts arrivent par à-coups de 8 à 16 ms : entre deux, on prolonge le geste, puis on y revient.
        val age = ((instant - g.instant) / 1e9f).coerceAtLeast(0f)
        val prolonge = if (age < PROLONGE) age else maxOf(0f, 2 * PROLONGE - age)
        val vise = ((g.cible + g.vitesse * prolonge - ici) / SUIVI).toFloat().coerceIn(-ALLURE_MAX, ALLURE_MAX)
        return allure + (vise - allure) * (dt / 0.004f).coerceAtMost(1f)
    }

    /**
     * De combien sauter pour rendre ce qui est [du] : à peu près cela, mais à l'endroit où la musique
     * ressemble le plus à celle que l'on quitte. Fondu sur quelques millisecondes, le saut ne s'entend pas.
     */
    private fun sauter(b: Bande, ici: Double): Double {
        val f = b.frequence
        val depart = (ici * f).toLong()
        val vise = (du * f).toInt()
        val largeur = (FONDU * f).toInt()
        var meilleur = vise
        var moindre = Float.MAX_VALUE
        var k = vise / 2
        val pas = if (vise > 0) 2 else -2
        while (abs(k) <= abs(vise) * 3 / 2) {
            var ecart = 0f
            var i = 0
            while (i < largeur && ecart < moindre) {
                ecart += abs(b.lire(depart + k + i, 0) - b.lire(depart + i, 0)) +
                    abs(b.lire(depart + k + i, 1) - b.lire(depart + i, 1))
                i += 5
            }
            if (ecart < moindre) {
                moindre = ecart
                meilleur = k
            }
            k += pas
        }
        return meilleur / f.toDouble()
    }

    /**
     * Le son au point [ou], quand la pointe avance de [pas] trames par échantillon rendu.
     *
     * Plus vite que la normale, on moyenne le chemin parcouru, surtout son milieu : en sauter donnerait un
     * crissement qui n'est pas dans le disque.
     */
    private fun echantillon(b: Bande, ou: Double, pas: Double, canal: Int): Float {
        val rapide = abs(pas)
        if (rapide < 1.3) return courbe(b, ou, canal)
        val n = ceil(rapide).toInt().coerceAtMost(24)
        var somme = n * courbe(b, ou, canal)
        for (k in 1 until n) {
            somme += (n - k) * (courbe(b, ou + pas * k / n, canal) + courbe(b, ou - pas * k / n, canal))
        }
        return somme / (n * n)
    }

    /** Entre deux trames, une courbe qui passe par ses quatre voisines. */
    private fun courbe(b: Bande, ou: Double, canal: Int): Float {
        val bas = floor(ou)
        val i = bas.toLong()
        val t = (ou - bas).toFloat()
        val a = b.lire(i - 1, canal)
        val c = b.lire(i, canal)
        val d = b.lire(i + 1, canal)
        val e = b.lire(i + 2, canal)
        return c + 0.5f * t * (d - a + t * (2f * a - 5f * c + 4f * d - e + t * (3f * (c - d) + e - a)))
    }

    private companion object {
        const val PAS = 32
        const val ALLURE_MAX = 25f
        /** Combien d'allure la feutrine rend par seconde : arrêté, le disque repart en 0,17 s. */
        const val FEUTRINE = 6f
        /** Moteur coupé, il s'arrête tout seul. */
        const val ARRET = 2.2f
        /** Trois centièmes et demi de vitesse : un demi-ton en vaudrait six. */
        const val POUCE = 0.035f
        const val SUIVI = 0.016
        const val PROLONGE = 0.017f
        const val EFFACEMENT = 0.05f
        /** Le retard qui déclenche un saut : assez long pour une période de basse. */
        const val SAUT = 0.012
        const val FONDU = 0.009f
    }
}
