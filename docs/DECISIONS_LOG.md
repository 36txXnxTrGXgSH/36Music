# Journal des décisions

> **02/01/2027 · 36Music 7.5 (versionCode 59)** · Périmètre : les choix qui engagent, du plus récent au plus ancien.
> Voir aussi : [ARCHITECTURE.md](ARCHITECTURE.md) · [AI_CONTEXT.md](AI_CONTEXT.md)

| Date | Décision | Contexte | Justification | Écarté | Impact | Réversible | Statut |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 02/01/2027 | Calculer les lettres sur l'appareil, en cartes de distances | vingt-huit effets, toutes les tailles, n'importe quel texte | un trait, une lueur et une épaisseur se calculent sans perdre de netteté | une image de texte par taille | quelques dizaines de millisecondes par mot, hors du dessin | oui | en place |
| 02/01/2027 | Livrer cinq polices libres | 36MusicPC lit les polices de Windows, interdites de redistribution | même esprit, licence OFL, 0,7 Mo | les seules polices du système, différentes selon la marque | l'aspect n'est pas identique à celui du PC | oui | en place |
| 02/01/2027 | Faire réagir toute l'image, pas chaque shader | les événements du morceau (montée, drop, pause) | un seul endroit, toutes les animations en profitent, même futures | un paramètre de plus par shader | une animation ne choisit pas sa propre réaction | oui | en place |
| 02/01/2027 | Ne retirer la voix que dans la carte du morceau | l'écoute en direct est mono | le centre et les côtés sont nécessaires | écouter en stéréo, deux fois plus de calcul pendant la lecture | les premières secondes d'un titre jamais écouté en tiennent moins bien compte | oui | en place |
| 02/01/2027 | Retirer quatre effets du diaporama | accord de l'utilisateur ; 36MusicPC les a retirés | les trois premiers faisaient double emploi, le jeu du tambour n'existe plus | les garder | un choix enregistré revient à « Automatique » | oui | en place |
| 02/01/2027 | Simuler le rideau et calculer la brume sur l'appareil | reprise fidèle de 36MusicPC | le même dessin, sans une image à livrer | une vidéo ou une texture toute faite | 1 Mo de mémoire graphique ; le rideau coûte du processeur quand il est à l'écran | oui | en place |
| 01/01/2027 | Garder dans un `.m3u8` tout ce que 36Music ne connaît pas | un ajout effaçait remarques, radios et titres absents | ce fichier sert aussi à d'autres lecteurs | ne jamais réécrire un fichier importé | une ligne inconnue suit le titre qui la précédait | oui | en place |
| 01/01/2027 | Supprimer une playlist met son fichier de côté, sans l'effacer | elle revenait à l'analyse suivante | aucun fichier de l'utilisateur ne part sans qu'il le demande | effacer le fichier | « Reprendre les fichiers écartés » dans les réglages des playlists | oui | en place |
| 01/01/2027 | Une partie musicale se met en pause quand l'application est cachée | la musique faisait passer toutes les notes | on ne peut pas jouer sans voir | arrêter la partie | un saut de plus de trois secondes arrête la partie, sans record | oui | en place |
| 01/01/2027 | Dire qu'AIFF, APE, WavPack et MIDI ne s'ouvrent pas, et que l'ALAC sort en 16 bits | les textes promettaient le contraire | media3 n'a pas de quoi les lire | écrire les extracteurs manquants | possible plus tard : AIFF et ALAC 24 bits d'abord | oui | en place |
| 30/12/2026 | Au doigt, les jeux suivent la place du pouce, plus ses écarts | demande de l'utilisateur, pour Vortex | l'œil et la main au même endroit, rien ne dérive | un réglage pour choisir | la sensibilité ne sert plus qu'aux souris et boutons rotatifs | oui | en place |
| 30/12/2026 | Scratch rendu par une sortie à part, ExoPlayer en silence | ExoPlayer ne lit ni à l'envers ni à vitesse libre | rien ne change tant qu'on ne touche pas le disque | un traitement dans la chaîne d'ExoPlayer, qui a 2 à 6 s d'avance | un second décodage pendant que Vinyle est affiché | oui | en place |
| 30/12/2026 | Aucun réglage d'affichage du téléphone changé pour un essai | `wm size` a fait réorganiser l'écran d'accueil de l'utilisateur | les formats se simulent dans les tests | `wm size`, `wm density` | — | non | en place |
| 29/12/2026 | Reprendre les shaders de 36MusicPC par traduction (naga) | demande de l'utilisateur : toutes ses animations | mêmes images des deux côtés, un seul original | tout réécrire ; Vulkan, absent de vieux appareils | 1,7 Mo de shaders ; Rust pour les régénérer seulement | oui | en place |
| 29/12/2026 | Finesse choisie d'après les images en retard, animation par animation | appareils et animations très inégaux | aucune liste de modèles à tenir | un réglage de qualité | l'image peut s'affiner après quelques secondes | oui | en place |
| 29/12/2026 | Fiche d'artiste et radio non portées | elles demandent Internet | « aucune connexion » est une promesse | — | — | oui | écarté |
| 28/12/2026 | Fondu enchaîné par relais entre deux lecteurs | demande de l'utilisateur | aucun raccord au milieu d'un titre, chaque titre à sa fréquence | un renfort pour la fin du titre ; mélanger dans un seul lecteur, qui impose de tout rééchantillonner | deux décodages le temps du recouvrement ; l'offload s'efface | oui | en place |
| 28/12/2026 | Fondu enchaîné éteint par défaut, et jamais entre deux plages d'un même album | le sans-blanc des concerts et disques mixés | c'est l'enchaînement voulu en studio | mêler partout | un réglage de plus | oui | en place |
| 28/12/2026 | Fermer la session de lecture aux applications ordinaires | toute application installée lisait le titre en cours | vie privée | tout laisser ouvert ; se fier au nom de paquet, falsifiable | une montre ou un outil relié doit avoir l'accès aux notifications | oui | en place |
| 28/12/2026 | Ne rien retirer quand un dossier ne répond pas | une carte SD retirée vidait la bibliothèque | perdre des données est pire qu'afficher un titre absent | demander confirmation à chaque retrait | un dossier vraiment supprimé reste listé tant qu'on ne le retire pas des dossiers surveillés | oui | en place |
| 28/12/2026 | Une seule valeur, `vueLecteur`, pour ce que montre le lecteur | trois endroits pour en changer | ils ne peuvent plus se contredire | un état propre à l'écran | configurations au format `a2` | oui | en place |
| 28/12/2026 | Pochette floutée sans animation | demande de l'utilisateur | image chargée illisible | superposer | la choisir éteint l'animation | oui | en place |
| 28/12/2026 | Animations 3D en OpenGL ES 3 direct | pas de moteur 3D dans l'application | 200 lignes, aucun octet de plus ; retour à plat si refus | Filament, SceneView | code de nuanceurs à maintenir | oui | en place |
| 28/12/2026 | Écran à 60 Hz pendant une animation, 30 images/s en économie d'énergie | 110 % d'un cœur à 120 Hz | moitié moins de travail, différence invisible ici | 30 images/s pour tous | seul l'écran de lecture animé est concerné | oui | en place |
| 28/12/2026 | L'offload s'efface devant une animation | son décodé hors de l'application | sans lui, rien ne bouge | prévenir seulement | un peu plus d'énergie si les deux sont allumés | oui | en place |
| 28/12/2026 | Raquettes et balles ralenties au départ | trop rapide dès le début | montée progressive sur 75 s | un réglage de vitesse | anciens scores conservés | oui | en place |
| 28/12/2026 | Lignes des menus activables par un lecteur d'écran seulement | la molette ne se tourne pas avec TalkBack | accessible sans changer le geste | rendre les listes tactiles | aucun pour les autres | oui | en place |
| 28/12/2026 | Schéma Room versionné | migrations écrites à la main | une référence pour chaque version | — | un fichier par version | oui | en place |
| 12/2026 | Pas de modification d'étiquettes ni de recherche de doublons | reprise des idées de 36MusicPC | refus de l'utilisateur | — | — | oui | écarté |
| 12/2026 | Mise à jour automatique remise à plus tard | exigerait la permission réseau | « aucune connexion » est une promesse | — | mise à jour à la main | oui | reporté |
| 10/2026 | Vue Rétro imposée à l'installation | une sauvegarde restaurée ramenait l'autre interface | c'est l'identité de l'application | valeur par défaut seule | une écriture bloquante, une fois | oui | en place |
| 10/2026 | Pas de permission réseau | lecteur de fichiers locaux | confiance vérifiable | télécharger pochettes et paroles | — | oui | en place |
| 09/2026 | Décodeur ALAC embarqué | certains téléphones restent muets | lecture partout | extension FFmpeg de media3 | 800 lignes | oui | en place |
| 09/2026 | SAF plutôt que MediaStore | ne lire que ce qui est désigné | aucune permission de stockage | MediaStore | parcours plus lent | difficile | en place |

## AGENTS

Mission du 28/12/2026 (fonctions 6.2, audit, documentation) : **aucun sous-agent**. L'audit lisait les
fichiers que les correctifs modifiaient ; deux agents auraient travaillé sur des versions différentes. Un
seul téléphone et un seul dossier de compilation interdisaient aussi de paralléliser les mesures.

Si l'on en emploie : périmètres disjoints, lecture seule pour l'analyse, jamais deux écritures à la fois,
aucune suppression.
