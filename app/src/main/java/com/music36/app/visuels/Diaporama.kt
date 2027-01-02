package com.music36.app.visuels

import com.music36.app.analyse.Suivi
import com.music36.app.data.Particules
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

/**
 * La première entrée choisit pour chaque image ; les suivantes sont dans l'ordre des shaders. Un nom vide est
 * un effet retiré : sa place reste, car les réglages retiennent les rangs.
 */
val STYLES_DIAPORAMA = arrayOf(
    "Automatique", "Mouvement simple", "", "", "Contours néon", "Cercle",
    "Barres", "", "Glitch", "Mur de blocs 3D", "Kaléidoscope", "Cassette vidéo",
    "Reflet sur l'eau", "Mosaïque", "Éclatement", "Tranches", "Vitrail", "Fenêtres", "Forme vivante",
    "Carrousel", "Image dans le spectre", "Cadre qui respire", "Tunnel d'images", "Mur de pochettes",
    "Éventail de cartes", "Liquide", "Double exposition", "Éclairs d'images", "Collage", "Table de jeu",
    "Glitch classique", "Cassette classique", "Choc d'animé", "Grain de BD", "Page de BD", "Zoom rythmé",
    "Séisme", "Jeu : Pistes", "Jeu : Cibles", "Jeu : Glisse", "", "Buée sur le miroir",
    "Miroir essuyé", "Page tournée", "Page déchirée", "Peinture", "Vieux téléviseur", "Mur de téléviseurs", "",
    "Planètes d'images", "Cinéma en plein air", "Fenêtre du train", "Mur d'affiches", "Marée",
    "Cercle d'incantation", "Impact dessiné", "Brouillard", "", "Traînées", "Gribouillis animés",
    "Projecteurs", "Trois couleurs", "Lumière noire", "Lampe torche", "Persiennes", "Rideau de scène",
    "Nuit d'orage", "", "Musée", "Miroir brisé", "Pluie sur la vitre"
)

/** Le shader de chaque effet, dans le même ordre, sans « Automatique ». Un tiret : effet retiré. */
private val EFFETS = (
    "simple - - neon cercle barres - glitch blocs kaleidoscope cassette eau mosaique " +
        "eclatement tranches vitrail fenetres forme carrousel spectre cadre tunnel mur eventail liquide double " +
        "eclairs collage table glitch_classique cassette_classique choc grain_bd page_bd zoom seisme " +
        "jeu_pistes jeu_cibles jeu_glisse - buee essuie page_tournee page_dechiree peinture " +
        "televiseur mur_ecrans - planetes plein_air wagon affiches maree incantation impact brouillard - " +
        "trainees gribouillis projecteurs trois_couleurs lumiere_noire lampe persiennes rideau orage - musee " +
        "miroir_brise pluie"
    ).split(' ')

/** Les effets rangés pour le menu : titre du rayon, puis rangs dans [STYLES_DIAPORAMA]. */
val RAYONS_DIAPORAMA: List<Pair<String, IntArray>> = listOf(
    "Image entière" to intArrayOf(1, 12, 25, 21, 8, 30, 11, 31, 26),
    "Manga et BD" to intArrayOf(32, 35, 36, 33, 34),
    "Dessin animé" to intArrayOf(55, 58, 59),
    "Lumières" to intArrayOf(60, 61, 62, 63, 64, 65, 66, 56),
    "Contours" to intArrayOf(4, 5, 6, 20, 18),
    "Matières" to intArrayOf(41, 42, 70, 43, 44, 45),
    "Découpée" to intArrayOf(13, 14, 15, 16, 9, 10, 69),
    "Décors" to intArrayOf(54, 46, 50, 51, 53),
    "Plusieurs images" to intArrayOf(17, 19, 22, 23, 24, 29, 27, 28, 52, 47, 49, 68),
    "Jeux" to intArrayOf(37, 38, 39)
)

/**
 * Le diaporama : quelles images, quel effet, et quand en changer.
 *
 * Les images viennent d'un dossier choisi, sinon des pochettes de la bibliothèque. Rien ne sort de
 * l'appareil : tout est lu et calculé ici.
 */
class Diaporama(private val lecteur: LecteurDImages, private val tirage: Tirage = Tirage()) {
    /** Ce qu'il faut dessiner. */
    class Vue(
        val maintenant: Photo, val avant: Photo, val apres: Photo?, val pile: Pile?,
        /** Le décor continue d'une image à l'autre : c'est la photo d'avant qu'il faut garder. */
        val continu: Boolean,
        /** Le rideau de scène, pour le seul effet qui en a un. */
        val etoffe: Etoffe? = null
    )

    private class Source(val photo: Photo, val adresse: String)

    private var sources: List<String> = emptyList()
    private var prochaine = 0
    private var rates = 0
    /** Le dossier se lit encore : rien à montrer, mais pas « aucune image » non plus. */
    private var attend = false
    private var montree: Source? = null
    private var ancienne: Source? = null
    @Volatile private var prete: Source? = null
    @Volatile private var enLecture = false
    @Volatile private var ratee = false
    private var attendue = 0f
    private var pile: Pile? = null
    private var age = LONGTEMPS
    private var derniersTemps = 0
    private var compte = 0
    private val repere = Repere()
    private var propres = 0f
    private var dernier = -1
    private var usee = 0f
    private var continu = false
    private var fondu = 1.3f
    private val notes = NotesDeJeu()
    private val climat = Climat()
    private val ciel = Ciel()
    private val lettres = Lettres()
    /** Effet automatique de l'image montrée, et celui de la suivante ; −1 : à tirer. */
    private var auto = -1
    private var prevu = -1
    /** Les derniers effets que chaque image a portés, le plus récent d'abord. */
    private val portes = HashMap<String, List<Int>>()
    /** Ce que la dernière carte posée sur la table a subi. */
    private var pose = 0
    private val cartes = Tirage(tirage.lancer(1 shl 20).toLong())
    /** Le rideau était déjà à l'écran. */
    private var ouvert = false
    private val etoffe by lazy(LazyThreadSafetyMode.NONE) { Etoffe() }

    /** L'effet à l'écran : un rang de [STYLES_DIAPORAMA], ou 0 avant la première image. */
    val effet: Int get() = dernier + 1

    /** Rang de l'image montrée : un mot change avec elle. */
    val rang: Int get() = compte
    /** L'effet à l'écran est un jeu : sa photo ne se réduit pas. */
    val enJeu: Boolean get() = jeuDe(dernier) != null
    /** Un mot peut être posé dans la photo même. Sinon, elle est trop petite ou trop découpée. */
    val porteUnMot: Boolean get() = dernier !in TROP_DECOUPES

    var secondes = 8f
    /** Les particules posées sur les images. */
    var particules = Particules.AUTOMATIQUE
    var auRythme = true

    /** Les images à montrer, `null` si on ne les connaît pas encore. La même liste ne recommence rien. */
    fun ouvrir(liste: List<String>?) {
        attend = liste == null
        if (liste == null || liste === sources || liste == sources) return
        sources = liste
        prochaine = 0
        rates = 0
        prete = null
        pile?.fermee = true
        pile = null
        age = LONGTEMPS
        prevu = -1
    }

    val vide: Boolean get() = !attend && (sources.isEmpty() || (rates >= sources.size && montree == null))

    private fun prevoir() {
        if (ratee) {
            ratee = false
            rates++
        }
        if (enLecture || prete != null || rates >= sources.size) return
        // Une seule image : inutile de la relire sans fin.
        if (sources.size == 1 && montree != null) return
        val adresse = sources[prochaine++ % sources.size]
        enLecture = true
        lecteur.lancer {
            val p = runCatching { lecteur.photo(adresse) }.getOrNull()
            if (p == null) ratee = true else {
                attendue = 0f
                prete = Source(p, adresse)
            }
            enLecture = false
        }
    }

    /** L'effet demandé, sinon le choix automatique. Un effet retiré depuis lui laisse la main. */
    private fun style(voulu: Int, auto: Int) =
        if (voulu > 0 && STYLES_DIAPORAMA[voulu].isNotEmpty()) voulu - 1 else auto

    /**
     * Effet automatique d'une image, la [rang]-ième : à son avantage sur elle, jamais celui de son dernier
     * passage, et autre que celui de l'écran.
     */
    private fun tirer(s: Source, rang: Int): Int {
        val liste = candidats(s.photo.silhouette.longueur > 0f, sources.size >= 4, rang)
        val eviter = portes[s.adresse].orEmpty().toMutableList()
        eviter.add(minOf(1, eviter.size), dernier)
        return tirage.tirer(liste, eviter) ?: 0
    }

    private fun retenir(adresse: String, style: Int) {
        if (portes.size > 4_000) portes.clear()
        portes[adresse] = (listOf(style) + portes[adresse].orEmpty()).take(4)
    }

    /** Le shader du prochain effet, à préparer. */
    var aPreparer: String? = null
        private set
    var fichier = ""
        private set

    /**
     * Avance d'une image et complète les données [u]. [pret] dit si un shader est construit. Rend `null`
     * tant qu'aucune image n'est lue.
     */
    fun avancer(e: Instant, u: FloatArray, duCadre: Boolean, pret: (String) -> Boolean): Vue? {
        if (sources.isEmpty()) return null
        prevoir()
        age += e.dt
        val s = e.son
        // Au rythme : seizième frappe, avec un minimum de deux secondes ; un drop suffit à lui seul.
        val assez = if (s.source == Suivi.DROP.ordinal) 1 else 16
        val frappes = s.nombreTemps - derniersTemps
        val heure = if (auRythme && e.enLecture) {
            (frappes >= assez && age > 2f) || age > secondes * 3f
        } else age > secondes
        val suivante = prete
        // L'effet de l'image suivante se prépare pendant celle-ci : le changement n'attend rien.
        val aVenir = suivante?.let {
            if (prevu < 0) prevu = tirer(it, compte + 1)
            style(e.variante, prevu)
        }
        aPreparer = aVenir?.let { fichierDe(it) }
        val prepare = montree == null || aVenir != null && pret(fichierDe(aVenir))
        attendue += e.dt
        if (suivante != null && (heure || montree == null) && (prepare || age > secondes * 3f + 4f)) {
            val vieille = montree
            if (vieille != null) pile?.let { p ->
                val pris = jeuDe(dernier)?.let { aLEcran(it, e.temps, e.chemin) } ?: 0
                val libre = (0 until Pile.NOMBRE).map { (compte + it) % Pile.NOMBRE }
                    .firstOrNull { pris shr it and 1 == 0 }
                p.renouveler(libre ?: (compte % Pile.NOMBRE), vieille.adresse)
            }
            ancienne = vieille
            montree = suivante
            prete = null
            auto = prevu
            prevu = -1
            // On ne renonce que si tout un tour échoue : une image lue remet le compte à zéro.
            rates = 0
            usee = propres
            compte++
            age = 0f
            fondu = fondu(s.bpm)
            derniersTemps = s.nombreTemps
            if (compte == 1) repere.partir(tirage.lancer(4_096))
            // Un miroir qu'on vient d'essuyer le reste : l'image change derrière lui.
            if (dernier != ESSUYE || repere.depuis > 7.5f) repere.neuf()
            propres = 0f
        }
        val ici = montree ?: return null
        val photo = ici.photo
        if (auto < 0) auto = tirer(ici, compte)
        val style = style(e.variante, auto)
        if (age == 0f || dernier != style) retenir(ici.adresse, style)
        fichier = fichierDe(style)
        val relais = relais(style)
        // Tant que l'effet reste le même, son décor continue : seule l'image change.
        if (age == 0f) continu = relais > 0f && dernier == style
        val propre = if (relais > 0f && (continu || style == PAGE || style == DECHIREE || style == CERCLE)) relais else 0f
        dernier = style
        val pas = if (ancienne == null) 1f else age / if (propre > 0f) propre else fondu
        // Durée attendue de l'image, pour ce qui doit être fini avant la suivante.
        val bpm = if (s.bpm > 40f) s.bpm else 110f
        val reste = if (auRythme) (960f / bpm).coerceIn(3f, maxOf(3f, secondes * 3f)) else secondes
        // Les vignettes se lisent dès qu'un effet peut en avoir besoin, et partent avec lui.
        val petites = BESOINS[style] and VIGNETTES != 0 || (e.variante == 0 && sources.size >= 4)
        if (!petites) {
            pile?.fermee = true
            pile = null
        } else if (pile == null) pile = Pile(lecteur, sources, prochaine)
        val ecart = ecart(style)
        val signal = repere.avancer(e, ecart[0], ecart[1])
        // Chaque carte posée tire son effet : jamais deux fois de suite le même.
        if (signal[3] != propres && style == TABLE) pose = cartes.tirer(POSES, listOf(pose)) ?: 0
        propres = signal[3]
        val jeu = jeuDe(style)
        if (jeu != null) notes.approcher(e, jeu)
        val ciel = ciel.copier(climat.avancer(e))
        // Le cinéma en plein air ne joue que la nuit tombée.
        if (style == PLEIN_AIR) {
            ciel.heure = (0.90f + 0.10f * sin(e.temps * 0.017).toFloat()).let { it - floor(it) }
            ciel.nuages *= 0.4f
            ciel.pluie = 0f
            ciel.mouille = 0f
        }
        // Une image seule n'a pas de suivante : rien ne se referme sur elle.
        val passee = (age / reste).coerceAtMost(if (sources.size == 1) 0.5f else 4f)
        if (style == RIDEAU) {
            if (age == 0f || !ouvert) etoffe.neuf()
            etoffe.avancer(e.dt, age, passee, s.grave)
        }
        ouvert = style == RIDEAU
        val avant = ancienne?.photo?.takeIf { pas < 1f } ?: photo
        val apres = suivante?.photo?.takeIf { BESOINS[style] and SUIVANTE != 0 && it !== photo }
        if (duCadre) {
            val c = LecteurDImages.paire(photo.dominante)
            Bloc36.couleur(u, Bloc36.VIVE, c[0])
            Bloc36.couleur(u, Bloc36.SECONDE, c[1])
        }
        u[Bloc36.LOOK] = style.toFloat()
        u[Bloc36.LOOK + 2] = age.coerceAtMost(3_600f)
        u[Bloc36.LOOK + 3] = pas.coerceAtMost(1f)
        u[Bloc36.PHOTO] = photo.format
        u[Bloc36.PHOTO + 1] = avant.format
        u[Bloc36.PHOTO + 2] = photo.silhouette.longueur
        u[Bloc36.PHOTO + 3] = (compte % 96).toFloat()
        val k = compte * 2.4f
        u[Bloc36.DERIVE] = cos(k)
        u[Bloc36.DERIVE + 1] = sin(k)
        // Elles se perdraient sur une planche, un tapis ou des notes.
        u[Bloc36.DERIVE + 2] =
            if (style == TABLE || style == 32 || style == 33 || style >= 36) 0f
            else particules.sorte(compte).toFloat()
        u[Bloc36.DERIVE + 3] = (if (propre > 0f) TRANSITIONS else compte % TRANSITIONS).toFloat()
        u[Bloc36.SUJET] = photo.silhouette.centreX
        u[Bloc36.SUJET + 1] = photo.silhouette.centreY
        u[Bloc36.SUJET + 2] = if (photo.silhouette.longueur > 0f) 1f else 0f
        u[Bloc36.SOL] = apres?.format ?: photo.format
        u[Bloc36.SOL + 1] = (pile?.pretes ?: 0).toFloat()
        u[Bloc36.SOL + 2] = if (apres != null) (attendue / 0.8f).coerceAtMost(1f) else 0f
        signal.copyInto(u, Bloc36.OEIL)
        Bloc36.frappes(u, s, passee)
        if (jeu != null) notes.main.copyInto(u, Bloc36.COTE) else if (style == LAMPE) {
            // La lampe torche cherche toute seule, d'un bord à l'autre de l'image.
            val t = e.temps.toFloat() * 0.31f
            u[Bloc36.COTE] = 0.5f + 0.34f * sin(t * 1.13f)
            u[Bloc36.COTE + 1] = 0.46f + 0.26f * sin(t * 1.71f + 0.8f)
        }
        u[Bloc36.COTE + 2] = usee
        u[Bloc36.COTE + 3] = pose.toFloat()
        ciel.ranger(u, Bloc36.CIEL)
        if (jeu != null) notes.notes.copyInto(u, Bloc36.VUE) else lettres.ranger(u, e)
        if (pas >= 1f) ancienne = null
        return Vue(photo, avant, apres, pile, continu, if (style == RIDEAU) etoffe else null)
    }

    /** Vrai pour une photo à l'écran, qui le quitte ou qui attend son tour. */
    fun tient(id: Long) =
        montree?.photo?.id == id || ancienne?.photo?.id == id || prete?.photo?.id == id

    /** Plus à l'écran : le moment de rendre ce qui pèse. La suivante sera celle d'après. */
    fun reposer() {
        montree = null
        ancienne = null
        prete = null
        pile?.fermee = true
        pile = null
        age = LONGTEMPS
    }

    /** Secondes entre deux événements d'un effet, au moins et au plus. */
    private fun ecart(style: Int): FloatArray = when (style) {
        // La première carte part vite ; ensuite, le temps de voir son effet et d'en piocher une autre.
        TABLE -> if (propres < 0.5f) floatArrayOf(1.9f, 3.2f) else floatArrayOf(8.2f, 12f)
        // Les cases s'ouvrent vite, puis la page reste.
        33 -> if (propres < 7f) floatArrayOf(0.34f, 0.7f) else floatArrayOf(2f, 5f)
        35 -> floatArrayOf(0.8f, 4f)
        // Les lames s'écartent, restent ouvertes, se referment : le temps de les voir.
        14 -> floatArrayOf(3.2f, 5.8f)
        // Un miroir essuyé le reste un moment ; une page se déchire par étapes.
        ESSUYE -> floatArrayOf(7.5f, 12f)
        DECHIREE -> floatArrayOf(1.7f, 3.6f)
        54 -> floatArrayOf(1.6f, 4f)
        // Une nappe de brouillard passe lentement.
        BROUILLARD -> floatArrayOf(5f, 8f)
        58 -> floatArrayOf(2f, 5f)
        61, 63 -> floatArrayOf(2.4f, 5.5f)
        RIDEAU -> floatArrayOf(7f, 11f)
        // Entre deux éclairs, le temps que l'œil perde l'image.
        65 -> floatArrayOf(2f, 5f)
        MUSEE -> floatArrayOf(3.6f, 6.5f)
        // Le miroir se brise dès les premières secondes ; ensuite, le temps de regarder ses éclats.
        MIROIR_BRISE -> if (propres < 0.5f) floatArrayOf(0.9f, 2.2f) else floatArrayOf(2.6f, 6f)
        // Une averse monte, puis retombe.
        PLUIE -> floatArrayOf(5f, 9f)
        else -> floatArrayOf(1.15f, 4f)
    }

    companion object {
        private const val LONGTEMPS = 1e6f
        /** Une image en remplace une autre en deux temps du morceau. */
        internal fun fondu(bpm: Float) = if (bpm > 40f) (120f / bpm).coerceIn(0.8f, 1.6f) else 1.3f
        private const val TRANSITIONS = 6
        private const val TABLE = 28
        private const val ESSUYE = 41
        private const val PAGE = 42
        private const val DECHIREE = 43
        private const val PLEIN_AIR = 49
        private const val CERCLE = 53
        private const val BROUILLARD = 55
        private const val LAMPE = 62
        private const val RIDEAU = 64
        private const val MUSEE = 67
        private const val MIROIR_BRISE = 68
        private const val PLUIE = 69
        private const val SUIVANTE = 1
        private const val VIGNETTES = 2
        private val BESOINS = intArrayOf(
            0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 2, 1, 2, 0, 0, 2, 2, 2, 1, 1, 2, 2, 2, 0, 0, 0, 0, 1,
            0, 0, 2, 2, 2, 0, 0, 0, 1, 1, 0, 0, 2, 0, 2, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2,
            0, 0
        )
        /** Effets qui ne valent que sur une image au sujet net, et ceux qui n'en veulent pas. */
        private val AVEC = intArrayOf(25)
        private val TROP_DECOUPES = intArrayOf(4, 9, 16, 17, 18, 21, 23, 28, 33, 46, 48, MUSEE)
        private val SANS = intArrayOf(3, 5, 8, 10, 11, 12, 19)
        /** Jamais tirés d'office : trop simples, ou doublés par une version plus belle. */
        private val ECARTES = intArrayOf(0, 7, 9, 29, 30)
        /** Ce qui peut arriver à une carte posée, dans l'ordre de `poses.wgsl`. */
        private val POSES = (0..12).toList()

        fun aVignettes(style: Int) = BESOINS[style] and VIGNETTES != 0

        /**
         * Effets parmi lesquels tirer celui d'une image. [beaucoup] : il y a de quoi remplir les effets à
         * plusieurs images ; une image sur trois en porte un.
         */
        fun candidats(net: Boolean, beaucoup: Boolean, rang: Int): List<Int> {
            val tous = EFFETS.indices.filter { EFFETS[it] != "-" && it !in ECARTES }
            val bons = tous.filter { it !in (if (net) SANS else AVEC) && (beaucoup || !aVignettes(it)) }
            return bons.filter { aVignettes(it) == (rang % 3 == 2) }.ifEmpty { bons }
        }

        fun fichierDe(style: Int): String {
            val nom = EFFETS[style.coerceIn(0, EFFETS.lastIndex)]
            return "photo_${if (nom == "-") EFFETS[0] else nom}.frag"
        }

        private fun jeuDe(style: Int): JeuMontre? = if (style in 36..38) JeuMontre.entries[style - 36] else null

        /** Durée du changement d'image pour les effets qui le mettent eux-mêmes en scène. */
        private fun relais(style: Int): Float = when (style) {
            in 36..38 -> 2.6f
            40, ESSUYE, PLUIE -> 2.4f
            PAGE -> 1.5f
            DECHIREE -> 1.9f
            44 -> 1.2f
            // Un tunnel, une vague ou un coup de brosse le temps de changer.
            45, 46 -> 1.1f
            in 48..50 -> 1.8f
            51 -> 2.2f
            // La grande vague, puis l'image que le sable prend en séchant.
            52 -> 5f
            // La salle prend la place de l'image d'avant, puis l'invocation commence.
            CERCLE -> 0.9f
            // L'image change au plus épais du brouillard.
            BROUILLARD -> 3f
            // Dans le noir, l'image change sans qu'on la voie partir.
            in 59..65 -> 1.4f
            MUSEE -> 2f
            else -> 0f
        }

        /** Vignettes qu'un jeu montre en ce moment, une par bit : en remplacer une se verrait. */
        private fun aLEcran(jeu: JeuMontre, temps: Double, chemin: Double): Int {
            // Même tirage que dans les shaders : rang du panneau et côté de la route.
            fun marque(id: Double, cote: Double): Int {
                val h = (id * 0.3125 + cote * 0.22 + 0.5).mod(1.0)
                return 1 shl (h * 16).toInt().coerceAtMost(15)
            }
            fun rang(premier: Double, n: Int): Int {
                var m = 0
                for (i in 0 until n) m = m or marque(premier + i, -1.0) or marque(premier + i, 1.0)
                return m
            }
            val t = temps % 3_600.0
            return when (jeu) {
                JeuMontre.PISTES -> rang(floor(t * 5.6 / 2.1 * 0.55 / 1.55), 6)
                JeuMontre.GLISSE -> rang(floor(t * 8.5 / 6.5) + 1.0, 6)
                JeuMontre.CIBLES -> {
                    var m = 0
                    for (cote in doubleArrayOf(-1.0, 1.0)) {
                        val course = cote * (t * 0.10 + chemin % 8_192.0 * 0.02)
                        for (i in -3..3) m = m or marque(floor(course + i * 0.9), cote)
                    }
                    m
                }
            }
        }
    }
}
