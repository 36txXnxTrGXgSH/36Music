# Analyse du son, animations et jeux

## Écouter un morceau d'avance (`analyse/`)

`CarteMorceau` tient ce qu'on sait d'un titre : niveau perçu (LUFS, BS.1770), crête, onde en trois
bandes, temps, attaques, empreinte. Elle se calcule **à la demande** (barre « Forme d'onde », volume
égalisé, Plateforme, jeux), sur un seul fil, et se garde dans `cacheDir/cartes` — jamais dans la base,
que la sauvegarde d'Android limite à 25 Mo.

⚠️ Trois pièges mesurés sur un motorola edge 60 :

- **La priorité.** À `THREAD_PRIORITY_BACKGROUND`, Android enferme le fil sur les petits cœurs :
  trente secondes au lieu de deux. `DEFAULT + 4` laisse passer la lecture sans cette punition.
- **`MediaCodec` trame par trame** coûte 4 ms d'aller-retour par trame, quel que soit le format :
  30 s pour un MP3 de trois minutes, processeur inactif. Android 15 permet de grouper
  (`queueInputBuffers`, mode asynchrone obligatoire) : 2 s, mêmes échantillons. Avant Android 15,
  l'ancienne boucle reste en place, donc plus lente.
- **`ShortBuffer.get(i)`** en boucle : lire d'un bloc, puis convertir.

## Entendre ce qui sort (`lecture/EcouteSon.kt`)

`SortieEcoutee` enveloppe la sortie d'ExoPlayer et recopie le PCM au passage, sans le modifier ni
demander le micro. Le lecteur prend **près de trois secondes d'avance** : on écoute donc dès que la vue
Rétro est visible, sinon une animation s'ouvre sur du vide. Tant qu'une animation est choisie, la copie continue en fond : au
retour, elle repart aussitôt.

⚠️ Trois causes d'une animation immobile, corrigées en 6.2 : un PCM 24 ou 32 bits ignoré ; un changement de
fréquence entre deux titres, qui effaçait le son pas encore entendu (d'où deux **tronçons**) ; le
déchargement audio, qui décode hors de l'application (il s'efface devant une animation).

## Choisir ce que montre le lecteur (`ui/retro/VueLecteur.kt`)

Pochette, neuf animations, paroles : **une seule valeur**, `EtatReglages.vueLecteur`. L'écran touché, le menu
du bouton central et les réglages de la vue Rétro écrivent la même. Le fond décide de la place de la
pochette ; « Pochette floutée » exclut l'animation, « Uniquement animations » retire la pochette.

## Dessiner

- **Écran à 60 Hz** pendant une animation (`EcranASoixante`), 30 images par seconde en économie d'énergie.
  Mesures dans [PERFORMANCE.md](PERFORMANCE.md).
- **Paysage, Tunnel, Couronne** (`ReliefAnime.kt`) : une seule grille de 64 × 80 points, déformée par la puce
  graphique d'après une texture qui garde l'histoire du spectre. ⚠️ Un `uniform int` partagé par les deux
  nuanceurs doit porter la même précision (`highp`), sinon certains téléphones refusent le programme.
- Soixante images par seconde au plus, et l'horloge s'arrête quand plus rien ne bouge.
- ⚠️ Un `Path` qui change à chaque image est calculé par le processeur : « Ondes » occupait deux
  cœurs. Des segments (`drawLines`) passent par la puce graphique.
- Les décors fixes (disque, cadrans) sont gardés en texture (`CompositingStrategy.Offscreen`).

## Jouer (`jeux/`)

À la molette, il suffit d'**être en place** au bon moment ; aux doigts, il faut toucher en rythme. La
partition vient de l'empreinte du son : le même titre donne toujours la même partie.

**Glisse** (`jeux/Glisse.kt`, `ui/retro/RouteGlisse.kt`) : une route qui suit le relief du morceau, trois voies,
des blocs à rassembler par trois ou, en Esquive, à éviter. À la molette ou au doigt.

## Vortex, Casse-briques, Bibliothèque (`jeux/arcade/`, `ui/retro/arcade/`)

- **Tout se compte en unités logiques** (1080 de large). La molette, la physique et les collisions
  ignorent les pixels ; `Cadre` pose le terrain dans la place disponible.
- **Physique à pas fixe** (1/120 s) et dessin interpolé : `PartieArcade` n'a ni horloge ni écran. Même
  graine, mêmes gestes, même partie, à 30 comme à 120 images par seconde — un test le vérifie.
- **Sous-pas** d'un demi-rayon de balle, et **une seule brique par coup, la plus proche** : à la
  jointure de deux briques, le rebond partirait sinon dans le mauvais sens.
- **La molette envoie des degrés, pas des crans** (`onAngle`). Un cran vaut 1/96 de tour et déplace la
  raquette selon la sensibilité (`CRAN_VORTEX`, `CRAN_BRIQUES`), avec un élan au-delà de 200 °/s et un lissage de 35 ms. L'écran
  d'entraînement affiche ce que le doigt envoie et l'écrit dans le journal (`36Music/Molette`).
- ⚠️ En pleine partie, un pouce qui se pose et se relève ferait « suivant » ou MENU. MENU **suspend**
  donc d'abord, et ⏮ ⏯ ⏭ n'agissent qu'en pause.
- **Départ lent** (6.2) : la balle part à 285 unités par seconde dans Vortex, 440 ailleurs, et accélère sur
  75 secondes, puis de 6 % par niveau.
- **La difficulté se mesure** : `ArcadeTest` fait jouer un joueur simulé, au doigt limité à un tour par
  seconde et à la visée imparfaite. Un joueur moyen doit tenir quelques minutes.

### Le relief

- Un cylindre de rayon 1 vu dans l'axe, à la profondeur `540 / r`, se projette **exactement** au rayon
  logique `r`. Le puits en volume tombe donc sur le jeu à plat, et la physique n'en sait rien.
- La partie avance sur le fil principal et remplit `SceneRelief` ; le fil d'OpenGL la recopie sous
  verrou. Une seule passe de volumes (briques instanciées), puis halo léger et vignette.
- **Repli à plat** si OpenGL ES 3 manque, si l'appareil a peu de mémoire, si un nuanceur est refusé, ou
  si l'on reste sous 40 images par seconde après avoir baissé la finesse aux trois quarts (`Allure`).

Mesuré sur un motorola edge 60 en pleine partie, tous fils compris : environ 70 % d'un cœur quand le
doigt tourne, 100 à 115 % quand il est levé, à plat (120 images par seconde) comme en relief (105).
Zéro en pause et une fois le niveau fini.

⚠️ Le pourcentage **monte** quand on ne touche plus l'écran : le système baisse alors la fréquence du
processeur, et le même travail prend plus longtemps. Ne comparer que des mesures faites pareil.
