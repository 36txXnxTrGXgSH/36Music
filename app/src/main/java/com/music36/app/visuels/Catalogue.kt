package com.music36.app.visuels

import com.music36.app.analyse.Humeur

/** Rayon où se range une animation dans les menus. */
enum class Famille(val nom: String, val detail: String) {
    SCENES("Scènes", "Plusieurs animations mêlées en une seule image"),
    PLATES("Animations 2D", "Matières et lumières qui suivent la musique"),
    RELIEF("Animations 3D", "Mondes et objets en relief"),
    EPOQUES("Époques", "Les années 70, 80, 2000 et les vieux écrans"),
    IMAGES("Images et textes", "Vos images, la pochette et les paroles"),
    CLASSIQUES("Classiques", "Spectre, ondes, aiguilles et platine"),
    JEU("Jeu vidéo", "Un héros qui court au rythme du morceau")
}

/**
 * Les animations reprises de 36MusicPC, avec leurs mêmes noms, variantes et shaders.
 *
 * [id] est enregistré dans les réglages : il ne change jamais. [fichier] nomme le shader dans
 * `assets/visuels` ; vide, l'animation est dessinée par l'écran, au-dessus des autres.
 *
 * ⚠️ Les réglages retiennent le rang d'une variante : une variante retirée garde sa place, avec un nom vide.
 */
enum class Visuel(
    val id: String, val nom: String, val detail: String, val famille: Famille,
    val fichier: String, vararg val variantes: String
) {
    SPECTRE("spectre", "Spectre", "Barres de fréquences et leur reflet", Famille.CLASSIQUES,
        "spectrum", "Segments", "Miroir", "Cercle", "Collines", "Points lumineux"),
    ONDES("ondes", "Ondes", "La forme du son, en rubans lumineux", Famille.CLASSIQUES,
        "waves", "Rubans", "Oscilloscope", "Reliefs", "Anneaux"),
    VUMETRES("vumetres", "VU-mètres", "Deux aiguilles, comme sur un ampli", Famille.CLASSIQUES,
        "", "Ivoire", "Bleu nuit", "Vert studio", "Couleurs de la pochette"),
    VINYLE("vinyle", "Vinyle", "Le disque tourne, le bras avance", Famille.CLASSIQUES,
        "", "Disque noir", "Disque coloré", "Disque illustré"),
    VINYLE_NU("vinyle-nu", "Vinyle sans platine", "Le disque et son bras, en plus grand", Famille.CLASSIQUES,
        "", "Disque noir", "Disque coloré", "Disque illustré"),
    POCHETTE("pochette", "Pochette", "La pochette, qui respire avec les graves", Famille.IMAGES, ""),
    AMBIANCE("ambiance", "Ambiance", "Fond mouvant aux couleurs de la pochette", Famille.PLATES,
        "ambience", "Nuages", "Aurore", "Lampe à lave", "Dunes"),
    PARTICULES("particules", "Particules", "Des points de lumière portés par le son", Famille.PLATES,
        "particles", "Étoiles", "Hyperespace", "Lucioles", "Tourbillon"),
    ALCHIMIE("alchimie", "Alchimie", "Une image qui se transforme sans fin", Famille.PLATES,
        "milk_show", "Classique", "Spirale", "Kaléidoscope", "Fumée"),
    FRACTALES("fractales", "Fractales", "Des motifs qui se répètent à l'infini", Famille.PLATES,
        "fractal", "Mandala", "Cathédrale", "Julia"),
    ELEMENTS("elements", "Éléments", "Feu, éclairs, encre et plasma", Famille.PLATES,
        "elements", "Feu", "Éclairs", "Encre", "Boule de plasma"),
    ESPACE("espace", "Espace", "Galaxie, nébuleuse et trou noir", Famille.PLATES,
        "galaxy", "Galaxie", "Nébuleuse", "Trou noir"),
    ORGANIQUE("organique", "Organique", "Des formes vivantes, douces et colorées", Famille.PLATES,
        "organic", "Liquide", "Orgue", "Tournesol", "Cellules"),
    MODERNE("moderne", "Moderne", "Des dégradés sobres qui bougent peu", Famille.PLATES,
        "modern", "Dégradé", "Vent", "Trame de points", "Verre cannelé"),
    BUEE("buee", "Buée", "Un miroir embué que la musique essuie", Famille.PLATES,
        "mist", "Buée", "Miroir essuyé", "Dessins au doigt"),
    PEINTURE("peinture", "Peinture", "Une toile peinte au rythme du morceau", Famille.PLATES,
        "paint", "Gestes", "Éclaboussures", "Aquarelle", "Formes"),
    AFFICHES("affiches", "Affiches", "Collées, décollées et recouvertes en musique", Famille.PLATES,
        "posters", "Mur de rue", "Grand panneau", "Colonne"),
    CONTEMPLATION("contemplation", "Sous le ciel", "Des amis regardent passer les jours et les nuits",
        Famille.PLATES, "gazers", "Colline", "Toit en ville", "Ponton"),
    TRAIN("train", "Train", "Il traverse villes, campagnes et bords de mer", Famille.PLATES,
        "train", "À vapeur", "Rapide", "À la fenêtre"),
    PLAGE("plage", "Plage", "La mer et le sable vus du ciel, à toute heure", Famille.PLATES,
        "shore", "Grande plage", "Île", "Nuit lumineuse"),
    DESSIN("dessin", "Dessin animé", "Duels et courses dessinés image par image", Famille.PLATES,
        "cel", "Duel", "Brouillard", "", "Traînées"),
    LUMIERES("lumieres", "Lumières de scène", "La lumière révèle une scène cachée dans le noir", Famille.PLATES,
        "scenes_lumiere", "Fresque fluo", "Concert", "", "Vitrail", "Aquarium"),
    PAYSAGE("paysage", "Paysage 3D", "Un relief qui défile avec la musique", Famille.RELIEF,
        "terrain", "Route des années 80", "Montagnes", "Océan"),
    VILLE("ville", "Ville 3D", "Des tours allumées par le spectre", Famille.RELIEF,
        "city", "Tours de spectre", "Ville la nuit"),
    TUNNEL("tunnel", "Tunnel 3D", "Un tunnel que les basses font respirer", Famille.RELIEF,
        "tunnel", "Anneaux", "Hexagones", "Trou de ver"),
    SCULPTURE("sculpture", "Sculpture 3D", "Un objet que le son déforme", Famille.RELIEF,
        "sculpture", "Sphère vivante", "Cristal", "Ruban torsadé", "Métal liquide"),
    MAISON("maison", "Maison 3D", "Une maison qui vit avec la musique", Famille.RELIEF,
        "house", "Jour et nuit", "Nuit de fête", "Belle journée", "Orage"),
    HUBLOT("hublot", "Hublot 3D", "La Terre vue d'une station spatiale", Famille.RELIEF,
        "orbit", "Hublot", "Coupole", "Grande baie"),
    PLANETES("planetes", "Système solaire 3D", "Le Soleil et toutes ses planètes", Famille.RELIEF,
        "planets", "Vue d'ensemble", "Voyage", "Alignement"),
    MONDE("monde", "Monde 3D", "Un vol au-dessus d'un relief né du son", Famille.RELIEF,
        "land", "Montagnes", "Archipel", "Ville filaire"),
    NUEE("nuee", "Nuée 3D", "Des milliers de grains de lumière", Famille.RELIEF,
        "swarm", "Pluie", "Explosion", "Constellation", "Fluide"),
    OBJET("objet", "Objet 3D", "Un objet dont la surface garde le son", Famille.RELIEF,
        "solid", "Sphère", "Vinyle", "Nœud"),
    GRILLE("grille", "Grille 3D", "Des blocs soulevés par la musique", Famille.RELIEF,
        "grid", "Plaine", "Vague", "Colisée"),
    ANNEES_70("annees-70", "Années 70", "Cercles orangés et papier peint", Famille.EPOQUES,
        "seventies", "Cercles", "Rubans", "Spirale", "Papier peint"),
    ANNEES_80("annees-80", "Années 80", "Soleil rayé, néons et lasers", Famille.EPOQUES,
        "eighties", "Soleil et grille", "Triangles de néon", "Arcade", "Lasers"),
    ANNEES_2000("annees-2000", "Années 2000", "Les lecteurs de l'an 2000", Famille.EPOQUES,
        "y2k", "Barres miroir", "Afficheur", "Bulles", "Halo tournant"),
    TELEVISEUR("televiseur", "Vieux téléviseur", "Un poste à tube qui grésille et change de chaîne",
        Famille.EPOQUES, "tube", "Salon", "Mur de postes", "Plein écran"),
    PLATEFORME("plateforme", "Plateforme", "Un héros en gros pixels court au rythme", Famille.JEU,
        "", "Voyage", "Prairie", "Souterrain", "Neige", "Forêt la nuit", "Désert", "Château", "Ciel",
        "Plage", "Ville", "Gothique"),
    RETRO("retro", "Vieux écrans", "Pluie de code, téléviseur et radar", Famille.EPOQUES,
        "retro", "Pluie de code", "Téléviseur", "Radar"),
    DIAPORAMA("diaporama", "Diaporama", "Vos images, animées par la musique", Famille.IMAGES,
        "photo", *STYLES_DIAPORAMA),
    TEXTE("texte", "Texte", "Vos mots, ou le titre, frappés par les basses", Famille.IMAGES,
        "texte", *STYLES_TEXTE),
    PAROLES("paroles", "Paroles", "Les paroles, en grand", Famille.IMAGES, ""),
    VISAGE("visage", "Visage", "Un visage qui réagit à la musique", Famille.IMAGES, "");

    /** Le rang des variantes à proposer. */
    val proposees: List<Int> get() = variantes.indices.filter { variantes[it].isNotEmpty() }

    /** Ses variantes peuvent se montrer à tour de rôle. Images et mots ont leur propre choix automatique. */
    val tourne: Boolean get() = this != DIAPORAMA && this != TEXTE && proposees.size > 1

    /** Un monde 3D : calculé puis dessiné en plusieurs étapes. */
    val monde: Boolean get() = this == MONDE || this == NUEE || this == OBJET || this == GRILLE

    /** Un disque, que la main peut prendre. */
    val disque: Boolean get() = this == VINYLE || this == VINYLE_NU

    /** Dessiné par l'écran, au-dessus de ce que calcule la carte graphique. */
    val dessine: Boolean get() = fichier.isEmpty()

    /** Ce qui remplace une animation, et sa variante, sur une carte graphique limitée. */
    fun plusSimple(variante: Int): Pair<Visuel, Int> = when (this) {
        MONDE -> when (variante) {
            0 -> PAYSAGE to 1
            1 -> PAYSAGE to 2
            else -> VILLE to 1
        }
        NUEE -> PARTICULES to variante
        OBJET -> SCULPTURE to variante
        GRILLE -> VILLE to 0
        HUBLOT, PLANETES -> ESPACE to if (this == HUBLOT) 1 else 0
        CONTEMPLATION -> AMBIANCE to 1
        TRAIN -> PAYSAGE to 1
        PLAGE -> PAYSAGE to 2
        DESSIN -> PARTICULES to 1
        LUMIERES -> ANNEES_80 to 3
        AFFICHES -> PEINTURE to 3
        TELEVISEUR -> RETRO to 1
        else -> this to variante
    }

    companion object {
        fun de(id: String) = entries.firstOrNull { it.id == id }
    }
}

/** Façon de poser une couche sur celles du dessous. ⚠️ Le rang est lu par le shader. */
enum class Melange { REMPLACER, AJOUTER, ECLAIRCIR, MULTIPLIER, TRANSPARENCE, MASQUE, REACTION }

/** Symétrie d'une couche. ⚠️ Le rang est lu par le shader. */
enum class Miroir { AUCUN, COTES, EAU, QUATRE, ETOILE }

/** La partie du son qu'une couche écoute. */
enum class Ecoutee(val bas: Float, val haut: Float) {
    TOUT(35f, 16_000f), GRAVES(35f, 500f), MEDIUMS(500f, 4_000f), AIGUS(4_000f, 16_000f)
}

class Couche(
    val visuel: Visuel, val variante: Int = 0,
    val melange: Melange = Melange.REMPLACER, val opacite: Float = 1f,
    val ecoute: Ecoutee = Ecoutee.TOUT,
    /** Secondes de montée et de descente ; zéro : la réaction d'origine. */
    val montee: Float = 0f, val descente: Float = 0f,
    /** De −1, à gauche, à 1, à droite. */
    val decalage: Float = 0f, val agrandi: Float = 1f,
    val miroir: Miroir = Miroir.AUCUN,
    val intensite: Float = 1f,
    /** Couleur vive, seconde et fond, en 0xRRGGBB. Sinon, celles de la pochette. */
    val couleurs: IntArray? = null
)

class Scene(
    val nom: String, val detail: String, val famille: Famille,
    val fondu: Float, val halo: Float,
    /** Quand le choix automatique peut la prendre. */
    val quand: Quand, vararg val couches: Couche
) {
    companion object {
        /** Une animation seule, comme scène à une couche. */
        fun simple(visuel: Visuel, variante: Int) = Scene(
            "${visuel.id}:$variante", "", visuel.famille, 0.45f, 0f, Quand.Jamais,
            Couche(visuel, variante)
        )
    }
}

/** Moment du morceau où une scène convient. */
sealed interface Quand {
    data object Toujours : Quand
    data object Jamais : Quand
    class Tempo(val de: Float, val a: Float) : Quand
    /** 0 graves, 1 médiums, 2 aigus. */
    class Domine(val part: Int) : Quand
    class Brillant(val seuil: Float) : Quand
    class Sombre(val seuil: Float) : Quand
    data object Mineur : Quand
    data object Majeur : Quand
    class Pendant(val humeur: Humeur) : Quand
    class Tous(vararg val q: Quand) : Quand
    class Un(vararg val q: Quand) : Quand
    class Pas(val q: Quand) : Quand

    fun convient(s: Son, humeur: Humeur?): Boolean = when (this) {
        Toujours -> true
        Jamais -> false
        is Tempo -> s.regularite > 0.3f && s.bpm >= de && s.bpm < a
        is Domine -> s.dominante == part
        is Brillant -> s.couleur > seuil
        is Sombre -> s.couleur < seuil
        Mineur -> s.tonalite >= 12
        Majeur -> s.tonalite in 0..11
        // Sans carte du morceau, l'intensité du moment en tient lieu.
        is Pendant -> if (humeur != null) humeur == this.humeur else when (this.humeur) {
            Humeur.CALME -> s.energie < 0.3f
            Humeur.PLEIN -> s.energie > 0.45f
            else -> false
        }
        is Tous -> q.all { it.convient(s, humeur) }
        is Un -> q.any { it.convient(s, humeur) }
        is Pas -> !q.convient(s, humeur)
    }

    /** Plus une condition est précise, plus la scène est préférée. */
    val poids: Int get() = when (this) {
        Toujours, Jamais -> 0
        is Tous -> q.sumOf { it.poids }
        is Un -> q.minOf { it.poids }
        is Pas -> 1
        else -> 2
    }
}

/** L'animation demandée, telle qu'elle est enregistrée dans les réglages. */
sealed interface Demande {
    val texte: String

    /** Une scène choisie pour chaque passage du morceau. */
    data object Automatique : Demande { override val texte get() = AUTO }
    /** [variante] : un rang, ou [TOUR] pour les montrer à tour de rôle. */
    data class Une(val visuel: Visuel, val variante: Int) : Demande {
        override val texte get() = "${visuel.id}:${if (variante == TOUR) A_TOUR else variante}"
    }
    data class UneScene(val scene: Scene) : Demande { override val texte get() = "$SCENE${scene.nom}" }

    val nom: String get() = when (this) {
        Automatique -> "Automatique"
        is UneScene -> scene.nom
        is Une -> visuel.nom
    }

    /** La précision sous le nom : la variante, quand il y en a. */
    val nuance: String get() = when (this) {
        Automatique -> "Une scène pour chaque passage du morceau"
        is UneScene -> scene.detail
        is Une -> if (variante == TOUR) NOM_TOUR else visuel.variantes.getOrNull(variante) ?: visuel.detail
    }

    companion object {
        private const val AUTO = "auto"
        private const val SCENE = "scene:"
        private const val A_TOUR = "tour"
        /** Toutes les variantes d'une animation, une autre à chaque passage du morceau. */
        const val TOUR = -1
        const val NOM_TOUR = "À tour de rôle"

        /** Un texte inconnu, d'une autre version par exemple, rend le choix automatique. */
        fun lire(texte: String?): Demande {
            if (texte.isNullOrEmpty() || texte == AUTO) return Automatique
            if (texte.startsWith(SCENE)) {
                val nom = texte.removePrefix(SCENE)
                return SCENES.firstOrNull { it.nom == nom }?.let(::UneScene) ?: Automatique
            }
            val v = Visuel.de(texte.substringBefore(':')) ?: return Automatique
            if (texte.endsWith(":$A_TOUR")) return Une(v, if (v.tourne) TOUR else 0)
            val n = (texte.substringAfter(':', "0").toIntOrNull() ?: 0).coerceIn(0, maxOf(0, v.variantes.size - 1))
            // Une variante retirée depuis : la première, qui est « Automatique » pour le diaporama.
            return Une(v, if (v.variantes.getOrNull(n)?.isEmpty() == true) 0 else n)
        }

        /** Tout ce qu'un rayon propose, dans l'ordre des menus. */
        fun duRayon(famille: Famille): List<Demande> =
            if (famille == Famille.SCENES) listOf(Automatique) + SCENES.map(::UneScene)
            else Visuel.entries.filter { it.famille == famille }.map { Une(it, 0) }

        fun rayonDe(d: Demande) = if (d is Une) d.visuel.famille else Famille.SCENES

        fun memeAnimation(a: Demande, b: Demande) =
            if (a is Une && b is Une) a.visuel == b.visuel else a.texte == b.texte
    }
}
