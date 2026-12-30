package com.music36.app.jeux.arcade

import com.music36.app.jeux.Des
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.pow
import kotlin.math.sin

/** Le pas de la physique. Fixe : la même partie donne le même résultat sur tous les écrans. */
const val PAS = 1f / 120f

enum class EtapeArcade { TITRE, DECOMPTE, JEU, PAUSE, NIVEAU_FINI, PERDU }

enum class BonusArcade(val libelle: String, val duree: Float) {
    LARGE("Raquette élargie", 10f),
    LENTE("Balle ralentie", 8f),
    DOUBLE("Balles doublées", 0f),
    AIMANT("Aimant", 0f),
    BOUCLIER("Bouclier", 0f)
}

/** Ce que le joueur a réglé avant de commencer. */
data class OptionsArcade(
    val bonus: Boolean = true,
    /** Raquette plus large, sans accélération ni inertie : pour les pouces peu précis. */
    val assiste: Boolean = false,
    /** Aucune vie perdue, aucun record : on apprend la molette. */
    val entrainement: Boolean = false,
    /** 0 douce, 1 normale, 2 vive. */
    val sensibilite: Int = 1
)

class Balle(var x: Float, var y: Float, var vx: Float, var vy: Float) {
    var avantX = x
    var avantY = y
    /** Sortie du noyau : elle traverse les anneaux jusqu'à l'espace libre. */
    var fantome = false
    /** Tenue par l'aimant, à cette distance du milieu de la raquette. */
    var collee: Float? = null
    var tenueDepuis = 0f
}

/** Un bonus qui tombe vers la raquette. */
class Chute(val genre: BonusArcade, var x: Float, var y: Float) {
    var avantX = x
    var avantY = y
}

/** Ce qui vient de se produire, pour le son et les particules. */
enum class Fait { RAQUETTE, MUR, CHOC, BRISEE, BONUS, BOUCLIER, PERDUE, LANCER, NIVEAU, FIN }
class Evenement(val fait: Fait, val x: Float, val y: Float, val teinte: Int = 0, val points: Int = 0)

/**
 * Une partie de Vortex, de Casse-briques ou de Bibliothèque.
 *
 * Aucune notion d'écran ni d'horloge système : on lui donne des degrés de molette et du temps, elle
 * rend des positions. Même graine et mêmes gestes, même partie.
 */
class PartieArcade(
    val mode: ModeArcade,
    val options: OptionsArcade = OptionsArcade(),
    graine: Long = 1L,
    depart: Int = 1
) {
    private val des = Des(graine)
    private val contact = Contact()

    var etape = EtapeArcade.TITRE
        private set
    var niveau = depart
        private set
    var score = 0L
        private set
    var vies = VIES
        private set
    /** ×1 à ×8 : une brique de plus sans repasser par la raquette. */
    var combo = 1
        private set
    var meilleurCombo = 1
        private set
    /** Secondes avant le départ de la balle. */
    var compte = 0f
        private set
    /** Le choix surligné sur l'écran de fin : 0 ou 1. */
    var choix = 0
        private set
    var bonusDeNiveau = 0
        private set
    /** Le temps joué, pauses et décomptes exclus. */
    var duree = 0f
        private set
    private var dureeNiveau = 0f
    /** Secondes de jeu depuis que la balle est partie. */
    private var enVol = 0f
    private var scoreAuDebut = 0L

    var briques: List<Brique> = emptyList()
        private set
    var restantes = 0
        private set
    /** Change chaque fois que le mur change : le dessin ne le refait que dans ce cas. */
    var version = 0
        private set
    val balles = ArrayList<Balle>()
    val chutes = ArrayList<Chute>()
    val evenements = ArrayList<Evenement>()

    /** Position de la raquette : un angle en radians dans Vortex, une abscisse ailleurs. */
    var raquette = if (mode.rond) (PI / 2).toFloat() else CENTRE
        private set
    var raquetteAvant = raquette
        private set
    private var cible = raquette

    var large = 0f
        private set
    var lente = 0f
        private set
    var aimant = false
        private set
    var bouclier = false
        private set

    private var enAttente = 0f
    /** Le pouce conduit : la raquette se tient où il est. */
    private var auPouce = false
    private var degresDuPouce = 0f
    /** Vitesse du doigt sur la molette, en degrés par seconde, lissée. */
    var vitesseMolette = 0f
        private set
    private var accumule = 0f
    private var temps = 0f
    private var verrou = 0f
    private var tourne = 0f

    /** Où l'on en est entre deux pas de physique, pour lisser le dessin. */
    val alpha: Float get() = accumule / PAS
    val horloge: Float get() = temps

    /** La demi-largeur de la raquette, dans son unité. */
    val demi: Float
        get() {
            val usure = (1f - 0.04f * (niveau - 1)).coerceAtLeast(0.72f)
            val aide = (if (options.assiste) 1.25f else 1f) * (if (large > 0f) 1.5f else 1f)
            return (if (mode.rond) 0.34f else 112f) * usure * aide
        }

    /**
     * La balle part doucement et prend de la vitesse tant qu'on la garde en jeu : la perdre rend le
     * départ lent. Chaque niveau ajoute 6 %.
     */
    val vitesse: Float
        get() = (if (mode.rond) 285f else 440f) *
            (1f + ACCELERATION * (enVol / MONTEE).coerceAtMost(1f)) *
            1.06f.pow((niveau - 1).coerceAtMost(12)) *
            (if (options.assiste) 0.88f else 1f) * (if (lente > 0f) 0.7f else 1f)

    init { monterLeNiveau() }

    private fun monterLeNiveau() {
        briques = briquesDe(mode, niveau)
        restantes = briques.size
        version++
        balles.clear()
        chutes.clear()
        combo = 1
        large = 0f
        lente = 0f
        aimant = false
        bouclier = false
        dureeNiveau = 0f
        scoreAuDebut = score
    }

    /** La balle revient au centre et attend la fin du décompte. */
    private fun preparerLaBalle(secondes: Float) {
        combo = 1
        enVol = 0f
        chutes.clear()
        large = 0f
        lente = 0f
        aimant = false
        balles.clear()
        val ecart = (des.unite() - 0.5f) * (if (mode.rond) 1.2f else 0.7f)
        // Toujours vers la raquette, à peu près : on ne perd pas une vie avant d'avoir joué.
        val a = if (mode.rond) raquette + ecart else (PI / 2).toFloat() + ecart
        val depart = if (mode.rond) RAYON_NOYAU + RAYON_BALLE + 2f else 0f
        balles += Balle(
            CENTRE + depart * cos(a),
            if (mode.rond) CENTRE + depart * sin(a) else 760f,
            cos(a), sin(a)
        ).also { it.fantome = mode.rond }
        compte = secondes
        etape = EtapeArcade.DECOMPTE
    }

    // ------------------------------------------------------------------------------ la molette

    /** Le doigt a tourné de tant de degrés ; positif dans le sens des aiguilles. */
    fun tourner(degres: Float) {
        when (etape) {
            EtapeArcade.TITRE -> {
                tourne += abs(degres)
                if (tourne > 25f) preparerLaBalle(3f)
            }
            EtapeArcade.NIVEAU_FINI, EtapeArcade.PERDU -> {
                if (verrou > 0f) return
                tourne += degres
                if (abs(tourne) > 40f) {
                    choix = if (tourne > 0) 1 else 0
                    tourne = 0f
                }
            }
            EtapeArcade.DECOMPTE, EtapeArcade.JEU -> enAttente += degres
            EtapeArcade.PAUSE -> Unit
        }
    }

    /**
     * Le doigt est posé là sur la molette. En jeu, la raquette vient **sous lui** : même angle dans le
     * puits de Vortex, même place en travers ailleurs. Hors du jeu, seul compte ce qu'il a tourné.
     */
    fun pointer(angle: Float, x: Float, rayon: Float, degres: Float) {
        if (etape != EtapeArcade.JEU && etape != EtapeArcade.DECOMPTE) return tourner(degres)
        auPouce = true
        degresDuPouce += degres
        // Tout près du centre, l'angle ne veut plus rien dire.
        if (mode.rond) { if (rayon > 0.2f) cible = raquette + angleCourt(angle - raquette) }
        else cible = (CENTRE + x / PORTEE_DU_POUCE * (LARGEUR / 2f - demi)).coerceIn(demi, LARGEUR - demi)
    }

    fun centre() {
        when (etape) {
            EtapeArcade.TITRE -> preparerLaBalle(3f)
            EtapeArcade.DECOMPTE -> compte = 0f
            EtapeArcade.JEU -> if (!lacher()) pause()
            EtapeArcade.PAUSE -> {
                etape = EtapeArcade.DECOMPTE
                compte = maxOf(compte, 1f)
            }
            EtapeArcade.NIVEAU_FINI -> if (verrou <= 0f) {
                if (choix == 0) niveau++ else score = scoreAuDebut
                monterLeNiveau()
                preparerLaBalle(3f)
            }
            EtapeArcade.PERDU -> if (verrou <= 0f) {
                if (choix == 0) niveau = 1
                score = 0
                vies = VIES
                duree = 0f
                meilleurCombo = 1
                monterLeNiveau()
                preparerLaBalle(3f)
            }
        }
    }

    /** MENU : en plein jeu il suspend, sinon il quitte. Rend vrai s'il faut quitter. */
    fun menu(): Boolean {
        if (etape != EtapeArcade.JEU && etape != EtapeArcade.DECOMPTE) return true
        pause()
        return false
    }

    fun pause() {
        if (etape == EtapeArcade.JEU) compte = 0f
        if (etape == EtapeArcade.JEU || etape == EtapeArcade.DECOMPTE) etape = EtapeArcade.PAUSE
        enAttente = 0f
    }

    /** Laisse partir la balle que l'aimant retenait. */
    private fun lacher(): Boolean {
        var parti = false
        balles.forEach { b ->
            val ecart = b.collee ?: return@forEach
            b.collee = null
            renvoyer(b, ecart, 0f)
            evenements += Evenement(Fait.LANCER, b.x, b.y)
            parti = true
        }
        return parti
    }

    // ------------------------------------------------------------------------------- le temps

    /** Une image de [dt] secondes, découpée en pas égaux. */
    fun avancer(dt: Float) {
        if (verrou > 0f) verrou -= dt
        if (etape != EtapeArcade.JEU && etape != EtapeArcade.DECOMPTE) return
        // Après un long trou, on ne rattrape pas : la balle ferait un bond.
        accumule += dt.coerceIn(0f, 0.1f)
        while (accumule >= PAS && (etape == EtapeArcade.JEU || etape == EtapeArcade.DECOMPTE)) {
            accumule -= PAS
            pas()
        }
    }

    private fun pas() {
        temps += PAS
        bougerLaRaquette()
        if (etape == EtapeArcade.DECOMPTE) {
            balles.forEach { it.avantX = it.x; it.avantY = it.y }
            compte -= PAS
            if (compte > 0f) return
            compte = 0f
            etape = EtapeArcade.JEU
            evenements += Evenement(Fait.LANCER, balles[0].x, balles[0].y)
        }
        duree += PAS
        dureeNiveau += PAS
        enVol += PAS
        large = maxOf(0f, large - PAS)
        lente = maxOf(0f, lente - PAS)
        for (i in balles.indices.reversed()) {
            avancerLaBalle(balles[i])
            if (etape != EtapeArcade.JEU) return
            if (perdue(balles[i])) balles.removeAt(i)
        }
        if (balles.isEmpty()) perdreLaBalle()
        if (etape == EtapeArcade.JEU) avancerLesChutes()
    }

    private fun bougerLaRaquette() {
        raquetteAvant = raquette
        val d = enAttente
        enAttente = 0f
        if (d != 0f) auPouce = false
        vitesseMolette += (abs(d + degresDuPouce) / PAS - vitesseMolette) * (1f - exp(-PAS / 0.06f))
        degresDuPouce = 0f
        // Un cran vaut un 96e de tour. L'accélération ne joue qu'au-delà d'un geste posé.
        val crans = d / DEGRES_PAR_CRAN
        val elan = if (options.assiste) 1f
        else 1f + 0.5f * ((vitesseMolette - 250f) / 500f).coerceIn(0f, 1f)
        val s = options.sensibilite.coerceIn(0, 2)
        if (mode.rond) {
            cible += Math.toRadians((crans * CRAN_VORTEX[s] * elan).toDouble()).toFloat()
        } else {
            cible = (cible + crans * CRAN_BRIQUES[s] * elan).coerceIn(demi, LARGEUR - demi)
        }
        // Sous le pouce, elle ne traîne pas : le retard se verrait, l'œil a les deux côte à côte.
        val inertie = if (options.assiste || auPouce) 0.012f else 0.035f
        raquette += (cible - raquette) * (1f - exp(-PAS / inertie))
        if (!mode.rond) raquette = raquette.coerceIn(demi, LARGEUR - demi)
    }

    // ------------------------------------------------------------------------------- la balle

    private fun avancerLaBalle(b: Balle) {
        b.avantX = b.x
        b.avantY = b.y
        val collee = b.collee
        if (collee != null) {
            placerSurLaRaquette(b, collee)
            // L'aimant ne tient pas indéfiniment : la partie avance.
            if (temps - b.tenueDepuis > 4f) lacher()
            return
        }
        val v = vitesse
        // Jamais plus d'un demi-rayon d'un coup : la balle ne peut pas traverser une brique.
        val coups = ceil(v * PAS / (RAYON_BALLE * 0.5f)).toInt().coerceAtLeast(1)
        val dt = PAS / coups
        repeat(coups) {
            b.x += b.vx * v * dt
            b.y += b.vy * v * dt
            if (b.fantome) {
                val dehors = briques.maxOf { it.c } + RAYON_BALLE + MARGE
                if (hypot(b.x - CENTRE, b.y - CENTRE) < dehors) return@repeat
                b.fantome = false
            }
            if (mode.rond) bordsDuPuits(b) else mursEtRaquette(b)
            if (b.collee != null) return
            heurterUneBrique(b)
            if (etape != EtapeArcade.JEU) return
        }
    }

    private fun reflechir(b: Balle, nx: Float, ny: Float): Boolean {
        val vn = b.vx * nx + b.vy * ny
        if (vn >= 0f) return false
        b.vx -= 2f * vn * nx
        b.vy -= 2f * vn * ny
        redresser(b)
        return true
    }

    /** Vitesse toujours unitaire, et jamais une balle qui file à l'horizontale sans redescendre. */
    private fun redresser(b: Balle) {
        if (!mode.rond && abs(b.vy) < 0.2f) b.vy = if (b.vy < 0f) -0.2f else 0.2f
        val l = hypot(b.vx, b.vy)
        b.vx /= l
        b.vy /= l
    }

    private fun mursEtRaquette(b: Balle) {
        if (b.x < RAYON_BALLE) { b.x = RAYON_BALLE; mur(b, 1f, 0f) }
        if (b.x > LARGEUR - RAYON_BALLE) { b.x = LARGEUR - RAYON_BALLE; mur(b, -1f, 0f) }
        if (b.y < RAYON_BALLE) { b.y = RAYON_BALLE; mur(b, 0f, 1f) }
        if (b.vy <= 0f) return
        if (b.y >= HAUT_RAQUETTE - RAYON_BALLE && b.y <= HAUT_RAQUETTE + EPAISSEUR_RAQUETTE) {
            val ecart = b.x - raquette
            if (abs(ecart) <= demi + RAYON_BALLE * 0.7f + MARGE) {
                b.y = HAUT_RAQUETTE - RAYON_BALLE
                toucherLaRaquette(b, ecart / demi, atan2(b.vx, b.vy))
            }
        } else if (bouclier && b.y >= LIGNE_BOUCLIER - RAYON_BALLE) {
            b.y = LIGNE_BOUCLIER - RAYON_BALLE
            userLeBouclier(b, 0f, -1f)
        }
    }

    private fun bordsDuPuits(b: Balle) {
        val dx = b.x - CENTRE
        val dy = b.y - CENTRE
        val r = hypot(dx, dy).coerceAtLeast(1e-3f)
        val ux = dx / r
        val uy = dy / r
        if (r < RAYON_NOYAU + RAYON_BALLE) {
            b.x = CENTRE + ux * (RAYON_NOYAU + RAYON_BALLE)
            b.y = CENTRE + uy * (RAYON_NOYAU + RAYON_BALLE)
            mur(b, ux, uy)
            return
        }
        if (b.vx * ux + b.vy * uy <= 0f || r < RAYON_RAQUETTE - RAYON_BALLE) return
        if (r <= RAYON_RAQUETTE + EPAISSEUR_RAQUETTE) {
            val ecart = angleCourt(atan2(dy, dx) - raquette)
            if (abs(ecart) <= demi + (RAYON_BALLE * 0.7f + MARGE) / RAYON_RAQUETTE) {
                b.x = CENTRE + ux * (RAYON_RAQUETTE - RAYON_BALLE)
                b.y = CENTRE + uy * (RAYON_RAQUETTE - RAYON_BALLE)
                // Angle d'arrivée, compté dans le sens où tourne la raquette.
                val tangente = -b.vx * uy + b.vy * ux
                toucherLaRaquette(b, ecart / demi, atan2(tangente, b.vx * ux + b.vy * uy))
            }
        } else if (bouclier && r >= RAYON_RAQUETTE + EPAISSEUR_RAQUETTE + RAYON_BALLE) {
            userLeBouclier(b, -ux, -uy)
        }
    }

    private fun mur(b: Balle, nx: Float, ny: Float) {
        if (reflechir(b, nx, ny)) evenements += Evenement(Fait.MUR, b.x, b.y)
    }

    private fun userLeBouclier(b: Balle, nx: Float, ny: Float) {
        bouclier = false
        reflechir(b, nx, ny)
        evenements += Evenement(Fait.BOUCLIER, b.x, b.y)
    }

    private fun toucherLaRaquette(b: Balle, ecart: Float, arrivee: Float) {
        combo = 1
        evenements += Evenement(Fait.RAQUETTE, b.x, b.y)
        if (aimant) {
            aimant = false
            b.collee = ecart
            b.tenueDepuis = temps
            return
        }
        renvoyer(b, ecart, arrivee)
    }

    /**
     * Le rebond sur la raquette : l'endroit touché compte plus que l'angle d'arrivée, et l'on ne sort
     * jamais de ±60°. C'est tout le contrôle du joueur.
     */
    private fun renvoyer(b: Balle, ecart: Float, arrivee: Float) {
        val limite = (PI / 3).toFloat()
        var a = (ecart.coerceIn(-1f, 1f) * 0.92f + arrivee * 0.35f).coerceIn(-limite, limite)
        // La normale : vers le centre du puits, ou vers le haut.
        val place = atan2(b.y - CENTRE, b.x - CENTRE)
        val nx = if (mode.rond) -cos(place) else 0f
        val ny = if (mode.rond) -sin(place) else -1f
        val tx = if (mode.rond) -sin(place) else 1f
        val ty = if (mode.rond) cos(place) else 0f
        // Les dernières briques : un petit coup de pouce vers la plus proche, jamais un tir guidé.
        if (restantes in 1..3) {
            briques.filter { it.reste > 0 }.minByOrNull { hypot(it.x - b.x, it.y - b.y) }?.let { q ->
                val dx = q.x - b.x
                val dy = q.y - b.y
                val vise = atan2(dx * tx + dy * ty, dx * nx + dy * ny)
                a = (a + (vise - a).coerceIn(-AIDE, AIDE)).coerceIn(-limite, limite)
            }
        }
        b.vx = nx * cos(a) + tx * sin(a)
        b.vy = ny * cos(a) + ty * sin(a)
        redresser(b)
    }

    private fun placerSurLaRaquette(b: Balle, ecart: Float) {
        if (mode.rond) {
            val a = raquette + ecart.coerceIn(-1f, 1f) * demi
            b.x = CENTRE + (RAYON_RAQUETTE - RAYON_BALLE) * cos(a)
            b.y = CENTRE + (RAYON_RAQUETTE - RAYON_BALLE) * sin(a)
        } else {
            b.x = (raquette + ecart.coerceIn(-1f, 1f) * demi)
                .coerceIn(RAYON_BALLE, LARGEUR - RAYON_BALLE)
            b.y = HAUT_RAQUETTE - RAYON_BALLE
        }
    }

    /** ⚠️ Une seule brique par coup, la plus proche : à la jointure de deux, l'angle serait faux. */
    private fun heurterUneBrique(b: Balle) {
        var plusProche: Brique? = null
        var distance = RAYON_BALLE + MARGE
        for (q in briques) {
            if (q.reste <= 0) continue
            contact.avec(q, b.x, b.y)
            if (contact.distance < distance) {
                distance = contact.distance
                plusProche = q
            }
        }
        val q = plusProche ?: return
        contact.avec(q, b.x, b.y)
        val sortie = RAYON_BALLE + MARGE - contact.distance
        b.x += contact.nx * sortie
        b.y += contact.ny * sortie
        if (reflechir(b, contact.nx, contact.ny)) entamer(q)
    }

    private fun entamer(q: Brique) {
        q.reste--
        q.touchee = temps
        version++
        if (q.reste > 0) {
            score += 10L * combo
            evenements += Evenement(Fait.CHOC, q.x, q.y, q.teinte)
            return
        }
        val points = q.points * combo
        score += points
        evenements += Evenement(Fait.BRISEE, q.x, q.y, q.teinte, points)
        combo = (combo + 1).coerceAtMost(COMBO_MAX)
        meilleurCombo = maxOf(meilleurCombo, combo)
        restantes--
        // Le tirage a toujours lieu : bonus éteints ou non, la suite de la partie reste la même.
        val chance = des.unite()
        val genre = BonusArcade.entries[des.tirer() % BonusArcade.entries.size]
        if (options.bonus && chance < CHANCE_BONUS) chutes += Chute(genre, q.x, q.y)
        if (restantes == 0) finirLeNiveau()
    }

    // ---------------------------------------------------------------------------- vies et bonus

    private fun perdue(b: Balle) =
        if (mode.rond) hypot(b.x - CENTRE, b.y - CENTRE) > RAYON_PERTE
        else b.y > HAUTEUR_BRIQUES + RAYON_BALLE

    private fun perdreLaBalle() {
        evenements += Evenement(Fait.PERDUE, CENTRE, CENTRE)
        if (!options.entrainement) vies--
        if (vies > 0) preparerLaBalle(2f) else finir(EtapeArcade.PERDU, Fait.FIN)
    }

    private fun finirLeNiveau() {
        // Vite fait, bien fait : chaque seconde gagnée sur une minute et demie rapporte.
        bonusDeNiveau = 1_000 + vies * 250 + (90f - dureeNiveau).coerceAtLeast(0f).toInt() * 20
        score += bonusDeNiveau
        finir(EtapeArcade.NIVEAU_FINI, Fait.NIVEAU)
    }

    private fun finir(etape: EtapeArcade, fait: Fait) {
        this.etape = etape
        evenements += Evenement(fait, CENTRE, CENTRE)
        choix = 0
        tourne = 0f
        enAttente = 0f
        // Le doigt tourne encore quand la partie s'arrête : on ne valide rien dans la foulée.
        verrou = 0.8f
    }

    private fun avancerLesChutes() {
        for (i in chutes.indices.reversed()) {
            val c = chutes[i]
            c.avantX = c.x
            c.avantY = c.y
            val prise: Boolean
            val loin: Boolean
            if (mode.rond) {
                val r = hypot(c.x - CENTRE, c.y - CENTRE)
                c.x += (c.x - CENTRE) / r * CHUTE_ROND * PAS
                c.y += (c.y - CENTRE) / r * CHUTE_ROND * PAS
                val ecart = angleCourt(atan2(c.y - CENTRE, c.x - CENTRE) - raquette)
                prise = r in RAYON_RAQUETTE - 24f..RAYON_RAQUETTE + 40f && abs(ecart) < demi + 0.06f
                loin = r > RAYON_PERTE
            } else {
                c.y += CHUTE_DROITE * PAS
                prise = c.y in HAUT_RAQUETTE - 24f..HAUT_RAQUETTE + 44f &&
                    abs(c.x - raquette) < demi + 28f
                loin = c.y > HAUTEUR_BRIQUES + 30f
            }
            if (prise) prendre(c)
            if (prise || loin) chutes.removeAt(i)
        }
    }

    private fun prendre(c: Chute) {
        when (c.genre) {
            BonusArcade.LARGE -> large = c.genre.duree
            BonusArcade.LENTE -> lente = c.genre.duree
            BonusArcade.AIMANT -> aimant = true
            BonusArcade.BOUCLIER -> bouclier = true
            BonusArcade.DOUBLE -> balles.toList().forEach { b ->
                if (balles.size >= BALLES_MAX) return@forEach
                // La jumelle part de l'autre côté de la même trajectoire.
                val a = 0.45f
                balles += Balle(
                    b.x, b.y, b.vx * cos(a) - b.vy * sin(a), b.vx * sin(a) + b.vy * cos(a)
                ).also { redresser(it); it.fantome = b.fantome }
            }
        }
        score += 100
        evenements += Evenement(Fait.BONUS, c.x, c.y, c.genre.ordinal)
    }

    companion object {
        const val VIES = 3
        const val COMBO_MAX = 8
        const val CHANCE_BONUS = 0.15f
        const val BALLES_MAX = 4
        /** Quatre-vingt-seize crans fins par tour de molette. */
        const val DEGRES_PAR_CRAN = 3.75f
        /** Degrés de raquette par cran, selon la sensibilité. */
        val CRAN_VORTEX = floatArrayOf(1.9f, 2.7f, 3.8f)
        /** Unités logiques par cran. */
        val CRAN_BRIQUES = floatArrayOf(3f, 4.3f, 6f)
        /** Une minute et quart pour gagner la moitié de sa vitesse de départ. */
        const val ACCELERATION = 0.5f
        const val MONTEE = 75f
        private const val CHUTE_ROND = 150f
        private const val CHUTE_DROITE = 300f
        private const val AIDE = 0.17f
        /** Le pouce n'a pas à sortir de l'anneau pour amener la raquette contre le mur. */
        const val PORTEE_DU_POUCE = 0.78f
    }
}
