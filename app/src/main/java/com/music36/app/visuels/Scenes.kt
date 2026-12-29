package com.music36.app.visuels

import com.music36.app.analyse.Humeur

/** Les scènes de 36MusicPC : des couches empilées, et les moments où le choix automatique les prend. */
val SCENES: List<Scene> by lazy {
    listOf(
        Scene(
            "Route de nuit", "La route des années 80 sous une pluie de lumière", Famille.RELIEF,
            1.5f, 0.35f,
            Quand.Un(Quand.Tous(Quand.Tempo(80f, 125f), Quand.Mineur), Quand.Pendant(Humeur.MONTEE)),
            Couche(Visuel.PAYSAGE, variante = 0, ecoute = Ecoutee.GRAVES),
            Couche(Visuel.PARTICULES, variante = 1, melange = Melange.ECLAIRCIR, opacite = 0.55f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Aurore", "Un voile lent au-dessus des montagnes", Famille.PLATES,
            3f, 0.25f,
            Quand.Un(Quand.Pendant(Humeur.CALME), Quand.Pendant(Humeur.RELACHE), Quand.Sombre(0.35f)),
            Couche(Visuel.AMBIANCE, variante = 1, montee = 0.3f, descente = 1.2f),
            Couche(Visuel.PARTICULES, variante = 2, melange = Melange.ECLAIRCIR, opacite = 0.6f,
                ecoute = Ecoutee.AIGUS, descente = 0.6f)
        ),
        Scene(
            "Feu de camp", "Des flammes qui montent avec les graves", Famille.PLATES,
            2f, 0.4f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.CALME), Quand.Majeur), Quand.Tous(Quand.Domine(0), Quand.Tempo(60f, 100f))),
            Couche(Visuel.ELEMENTS, variante = 0, ecoute = Ecoutee.GRAVES, montee = 0.05f,
                descente = 0.5f),
            Couche(Visuel.PARTICULES, variante = 2, melange = Melange.AJOUTER, opacite = 0.45f,
                ecoute = Ecoutee.AIGUS,
                couleurs = intArrayOf(0xFFAA46, 0xFF5A1E, 0x0C0402))
        ),
        Scene(
            "Plongée", "Un tunnel que les basses font respirer", Famille.PLATES,
            1f, 0.3f,
            Quand.Un(Quand.Pendant(Humeur.PLEIN), Quand.Pendant(Humeur.MONTEE), Quand.Tempo(120f, 200f)),
            Couche(Visuel.TUNNEL, variante = 2, ecoute = Ecoutee.TOUT),
            Couche(Visuel.ONDES, variante = 3, melange = Melange.ECLAIRCIR, opacite = 0.7f,
                ecoute = Ecoutee.MEDIUMS),
            Couche(Visuel.ONDES, variante = 0, melange = Melange.REACTION, opacite = 0.35f,
                ecoute = Ecoutee.GRAVES, montee = 0.02f, descente = 0.3f)
        ),
        Scene(
            "Ville néon", "Une ville la nuit et son spectre au premier plan", Famille.EPOQUES,
            1.2f, 0.45f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.PLEIN), Quand.Mineur), Quand.Tempo(95f, 135f)),
            Couche(Visuel.VILLE, variante = 1, ecoute = Ecoutee.GRAVES),
            Couche(Visuel.SPECTRE, variante = 0, melange = Melange.ECLAIRCIR, opacite = 0.5f,
                miroir = Miroir.COTES)
        ),
        Scene(
            "Cristal", "Un cristal entouré d'anneaux", Famille.PLATES,
            1.5f, 0.35f,
            Quand.Un(Quand.Brillant(0.55f), Quand.Tous(Quand.Majeur, Quand.Pendant(Humeur.PLEIN)), Quand.Pendant(Humeur.RELACHE)),
            Couche(Visuel.SCULPTURE, variante = 1),
            Couche(Visuel.ONDES, variante = 3, melange = Melange.ECLAIRCIR, opacite = 0.65f,
                ecoute = Ecoutee.MEDIUMS, descente = 0.25f)
        ),
        Scene(
            "Voie lactée", "Une galaxie traversée d'étoiles", Famille.PLATES,
            2.5f, 0.3f,
            Quand.Un(Quand.Pendant(Humeur.CALME), Quand.Pendant(Humeur.RELACHE), Quand.Tous(Quand.Mineur, Quand.Sombre(0.5f))),
            Couche(Visuel.ESPACE, variante = 0, descente = 0.6f),
            Couche(Visuel.PARTICULES, variante = 0, melange = Melange.ECLAIRCIR, opacite = 0.6f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Soirée 80", "Soleil rayé, grille et faisceaux de lumière", Famille.EPOQUES,
            1.2f, 0.45f,
            Quand.Un(Quand.Tous(Quand.Tempo(95f, 135f), Quand.Pendant(Humeur.PLEIN)), Quand.Tous(Quand.Pendant(Humeur.MONTEE), Quand.Brillant(0.4f))),
            Couche(Visuel.ANNEES_80, variante = 0, ecoute = Ecoutee.GRAVES,
                couleurs = intArrayOf(0xFF3CAA, 0x28D7FF, 0x100626)),
            Couche(Visuel.ANNEES_80, variante = 3, melange = Melange.ECLAIRCIR, opacite = 0.5f,
                ecoute = Ecoutee.AIGUS,
                couleurs = intArrayOf(0xFF3CAA, 0x28D7FF, 0x000000))
        ),
        Scene(
            "An 2000", "Barres brillantes devant un halo qui tourne", Famille.EPOQUES,
            1f, 0.3f,
            Quand.Un(Quand.Tous(Quand.Tempo(118f, 150f), Quand.Pendant(Humeur.PLEIN)), Quand.Tous(Quand.Majeur, Quand.Brillant(0.5f))),
            Couche(Visuel.ANNEES_2000, variante = 3, ecoute = Ecoutee.MEDIUMS,
                couleurs = intArrayOf(0x96EB3C, 0x288CFF, 0x080E1E)),
            Couche(Visuel.ANNEES_2000, variante = 0, melange = Melange.ECLAIRCIR, opacite = 0.85f,
                couleurs = intArrayOf(0x96EB3C, 0x288CFF, 0x000000))
        ),
        Scene(
            "Salon 70", "Cercles orangés qui respirent avec la basse", Famille.EPOQUES,
            1.5f, 0f,
            Quand.Un(Quand.Tous(Quand.Tempo(70f, 118f), Quand.Majeur), Quand.Tous(Quand.Pendant(Humeur.RELACHE), Quand.Domine(1))),
            Couche(Visuel.ANNEES_70, variante = 0, ecoute = Ecoutee.GRAVES, montee = 0.03f,
                descente = 0.35f,
                couleurs = intArrayOf(0xF49428, 0xC43E1C, 0x421E12)),
            Couche(Visuel.PARTICULES, variante = 2, melange = Melange.ECLAIRCIR, opacite = 0.3f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Galerie", "Des couleurs calmes derrière un verre cannelé", Famille.IMAGES,
            2.5f, 0.1f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.CALME), Quand.Pas(Quand.Mineur)), Quand.Tous(Quand.Pendant(Humeur.RELACHE), Quand.Brillant(0.35f))),
            Couche(Visuel.MODERNE, variante = 3, montee = 0.05f, descente = 0.5f),
            Couche(Visuel.MODERNE, variante = 2, melange = Melange.ECLAIRCIR, opacite = 0.18f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Serre", "Une fleur de graines dans un jardin vivant", Famille.PLATES,
            2f, 0.2f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.CALME), Quand.Domine(1)), Quand.Tous(Quand.Tempo(60f, 110f), Quand.Majeur)),
            Couche(Visuel.ORGANIQUE, variante = 3, ecoute = Ecoutee.MEDIUMS, descente = 0.5f,
                intensite = 0.45f,
                couleurs = intArrayOf(0xAAC85A, 0x286E50, 0x06100E)),
            Couche(Visuel.ORGANIQUE, variante = 2, melange = Melange.TRANSPARENCE,
                couleurs = intArrayOf(0xECBE60, 0x46966E, 0x000000))
        ),
        Scene(
            "Vallée", "Un survol de montagnes nées du son, sous une pluie fine", Famille.RELIEF,
            1.8f, 0.15f,
            Quand.Un(Quand.Tous(Quand.Tempo(75f, 125f), Quand.Pendant(Humeur.MONTEE)), Quand.Tous(Quand.Pendant(Humeur.PLEIN), Quand.Domine(0))),
            Couche(Visuel.MONDE, variante = 0, montee = 0.02f, descente = 0.3f),
            Couche(Visuel.NUEE, variante = 0, melange = Melange.AJOUTER, opacite = 0.45f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Archipel", "Une mer portée par les graves, entre des îles", Famille.RELIEF,
            2.2f, 0.15f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.CALME)), Quand.Tous(Quand.Pendant(Humeur.RELACHE), Quand.Pas(Quand.Brillant(0.5f)))),
            Couche(Visuel.MONDE, variante = 1, montee = 0.05f, descente = 0.5f)
        ),
        Scene(
            "Métropole", "Une ville de néon que le spectre allume, sous les feux", Famille.RELIEF,
            1f, 0.3f,
            Quand.Un(Quand.Tous(Quand.Tempo(110f, 145f), Quand.Pendant(Humeur.PLEIN)), Quand.Tous(Quand.Mineur, Quand.Brillant(0.45f))),
            Couche(Visuel.MONDE, variante = 2, descente = 0.18f),
            Couche(Visuel.NUEE, variante = 1, melange = Melange.AJOUTER, opacite = 0.5f,
                ecoute = Ecoutee.GRAVES)
        ),
        Scene(
            "Feux d'artifice", "Chaque attaque fait partir une gerbe", Famille.RELIEF,
            0.8f, 0.35f,
            Quand.Tous(Quand.Pendant(Humeur.PLEIN), Quand.Domine(0)),
            Couche(Visuel.NUEE, variante = 1)
        ),
        Scene(
            "Constellations", "Douze figures, une par note, qui s'allument quand elle sonne", Famille.RELIEF,
            2.5f, 0.3f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.CALME), Quand.Brillant(0.35f)), Quand.Tous(Quand.Pendant(Humeur.CALME), Quand.Mineur)),
            Couche(Visuel.NUEE, variante = 2, montee = 0.03f, descente = 0.6f)
        ),
        Scene(
            "Courants", "Une matière fluide que la mélodie entraîne", Famille.RELIEF,
            2f, 0.25f,
            Quand.Un(Quand.Tous(Quand.Domine(1), Quand.Pendant(Humeur.MONTEE)), Quand.Tous(Quand.Tempo(80f, 130f), Quand.Domine(1))),
            Couche(Visuel.NUEE, variante = 3, montee = 0.02f, descente = 0.35f)
        ),
        Scene(
            "Colisée", "Des gradins de blocs qui répondent en vague", Famille.RELIEF,
            1.2f, 0.2f,
            Quand.Un(Quand.Tous(Quand.Tempo(118f, 180f), Quand.Pendant(Humeur.PLEIN)), Quand.Tous(Quand.Pendant(Humeur.MONTEE), Quand.Brillant(0.45f))),
            Couche(Visuel.GRILLE, variante = 2)
        ),
        Scene(
            "Onde de choc", "Une plaine de blocs soulevée depuis son centre", Famille.RELIEF,
            1f, 0.2f,
            Quand.Tous(Quand.Domine(0), Quand.Tempo(90f, 150f)),
            Couche(Visuel.GRILLE, variante = 0),
            Couche(Visuel.NUEE, variante = 3, melange = Melange.AJOUTER, opacite = 0.22f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Noyau", "Un métal vivant qui se hérisse avec les aigus", Famille.RELIEF,
            1.4f, 0.25f,
            Quand.Un(Quand.Tous(Quand.Brillant(0.5f), Quand.Pendant(Humeur.PLEIN)), Quand.Tous(Quand.Mineur, Quand.Pendant(Humeur.MONTEE))),
            Couche(Visuel.OBJET, variante = 0)
        ),
        Scene(
            "Platine", "Un disque dont les sillons gardent les dernières secondes", Famille.RELIEF,
            1.6f, 0.2f,
            Quand.Tous(Quand.Tempo(70f, 115f), Quand.Pas(Quand.Brillant(0.5f))),
            Couche(Visuel.OBJET, variante = 1)
        ),
        Scene(
            "Vinyle dansant", "Votre disque au milieu d'un nuage de couleurs", Famille.CLASSIQUES,
            1.5f, 0.15f,
            Quand.Tous(Quand.Tempo(70f, 130f), Quand.Majeur),
            Couche(Visuel.AMBIANCE, variante = 2, ecoute = Ecoutee.GRAVES, montee = 0.05f,
                descente = 0.6f),
            Couche(Visuel.VINYLE, variante = 2, melange = Melange.TRANSPARENCE)
        ),
        Scene(
            "Tempête", "Des éclairs au-dessus d'un océan agité", Famille.PLATES,
            1f, 0.4f,
            Quand.Un(Quand.Tous(Quand.Pendant(Humeur.PLEIN), Quand.Domine(0)), Quand.Tous(Quand.Pendant(Humeur.MONTEE), Quand.Mineur)),
            Couche(Visuel.PAYSAGE, variante = 2, ecoute = Ecoutee.GRAVES, montee = 0.05f,
                descente = 0.4f),
            Couche(Visuel.ELEMENTS, variante = 1, melange = Melange.ECLAIRCIR, opacite = 0.8f,
                ecoute = Ecoutee.AIGUS)
        ),
        Scene(
            "Kaléidoscope", "Des formes en étoile qui se plient au rythme", Famille.PLATES,
            1.2f, 0.3f,
            Quand.Un(Quand.Brillant(0.5f), Quand.Pendant(Humeur.PLEIN), Quand.Tempo(125f, 200f)),
            Couche(Visuel.FRACTALES, variante = 0, miroir = Miroir.ETOILE),
            Couche(Visuel.ELEMENTS, variante = 3, melange = Melange.ECLAIRCIR, opacite = 0.45f,
                ecoute = Ecoutee.MEDIUMS, miroir = Miroir.ETOILE),
            Couche(Visuel.SPECTRE, variante = 4, melange = Melange.REACTION, opacite = 0.25f,
                ecoute = Ecoutee.GRAVES)
        ),
        Scene(
            "Pochette vivante", "La pochette flotte devant ses propres couleurs", Famille.CLASSIQUES,
            1.5f, 0.1f,
            Quand.Toujours,
            Couche(Visuel.AMBIANCE, variante = 0, ecoute = Ecoutee.GRAVES, descente = 0.8f),
            Couche(Visuel.ONDES, variante = 0, melange = Melange.ECLAIRCIR, opacite = 0.4f,
                ecoute = Ecoutee.MEDIUMS),
            Couche(Visuel.POCHETTE, melange = Melange.TRANSPARENCE)
        ),
        Scene(
            "Karaoké", "Les paroles devant un ciel qui danse", Famille.IMAGES,
            1.5f, 0.1f,
            Quand.Jamais,
            Couche(Visuel.AMBIANCE, variante = 1, ecoute = Ecoutee.GRAVES, montee = 0.1f,
                descente = 1f, intensite = 0.6f),
            Couche(Visuel.PAROLES, melange = Melange.TRANSPARENCE)
        ),
        Scene(
            "Écran partagé", "La pochette à gauche, les paroles à droite", Famille.IMAGES,
            1f, 0f,
            Quand.Jamais,
            Couche(Visuel.AMBIANCE, variante = 0, ecoute = Ecoutee.GRAVES, montee = 0.1f,
                descente = 1f, intensite = 0.5f),
            Couche(Visuel.POCHETTE, melange = Melange.TRANSPARENCE, decalage = -0.46f, agrandi = 0.62f),
            Couche(Visuel.PAROLES, melange = Melange.TRANSPARENCE, decalage = 0.46f, agrandi = 0.56f)
        ),
        Scene(
            "Course néon", "Le petit héros court devant un horizon néon", Famille.JEU,
            1f, 0.2f,
            Quand.Jamais,
            Couche(Visuel.GRILLE, variante = 0, ecoute = Ecoutee.GRAVES),
            Couche(Visuel.PLATEFORME, melange = Melange.TRANSPARENCE)
        )
    )
}
