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

### Comprendre le morceau (7.4)

Repris de 36MusicPC, calculé dans la même passe :

| Fichier | Ce qu'il dit |
| --- | --- |
| `Evenements.kt` | montées, drops, pauses, contretemps ; `Ressenti` les lit à un instant donné |
| `Voix.kt` | la part chantée, au centre de l'image stéréo ; elle est retirée avant de chercher la batterie |
| `Confiance.kt` | si le tempo trouvé mérite d'être suivi, par tranche de cinq secondes |
| `Style.kt` | le style, d'après l'étiquette du genre, sinon d'après le son |

- **Les jeux n'en voient rien** : tempo, temps et attaques se calculent comme avant, les niveaux ne bougent pas.
- **La voix n'est retirée que dans la carte** du morceau entier. L'écoute en direct est mono : sans les deux côtés,
  une voix ne se distingue pas d'un instrument.
- Un changement de ce que contient la carte fait monter `CarteMorceau.VERSION` : les anciennes se recalculent.
- `visuels/Reactions.kt` traduit ce ressenti en vitesse, force, halo, lumière, couleur et taille, couche par couche.
  Les photos n'en prennent qu'une part, pour rester nettes, et « Éventail de cartes » aucune.

## Entendre ce qui sort (`lecture/EcouteSon.kt`)

`SortieEcoutee` enveloppe la sortie d'ExoPlayer et recopie le PCM au passage, sans le modifier ni
demander le micro. Le lecteur prend **deux à six secondes d'avance** : on écoute donc dès que la vue
Rétro est visible, sinon une animation s'ouvre sur du vide. Tant qu'une animation est choisie, la copie continue en fond : au
retour, elle repart aussitôt.

⚠️ Trois causes d'une animation immobile, corrigées en 6.2 : un PCM 24 ou 32 bits ignoré ; un changement de
fréquence entre deux titres, qui effaçait le son pas encore entendu (d'où deux **tronçons**) ; le
déchargement audio, qui décode hors de l'application (il s'efface devant une animation).

## Choisir ce que montre le lecteur (`ui/retro/VueLecteur.kt`)

Pochette, animations, paroles : **une seule valeur**, `EtatReglages.vueLecteur`. L'écran touché, le menu
du bouton central et les réglages de la vue Rétro écrivent la même. Le fond décide de la place de la
pochette ; « Pochette floutée » exclut l'animation, « Uniquement animations » retire la pochette.

### Les dossiers et les doigts (7.7, `Dossiers.kt`, `Touchers.kt`)

Dix dossiers : les sept familles du catalogue, Diaporama et Texte à part entière, et « Autour de la pochette » pour
les petites animations.

| Doigts | Effet |
| --- | --- |
| 1 | une autre animation du dossier, tirée sans répétition (`Hasard`) |
| 2 | le dossier suivant ; après le dernier, la pochette seule, puis le premier |
| 3 | lance le mode aléatoire, ou garde l'animation à l'écran |

- `EtatReglages.apres(toucher, …)` décide, sans rien dessiner : c'est lui que les tests éprouvent.
- Deux doigts comptent quand ils se lèvent, trois dès qu'ils se posent. Un glissement à plusieurs doigts ne compte pas.
- **Mode aléatoire** (`Defile`, dans `Couches.kt`) : il change à un nouveau passage, sur un temps fort, jamais avant
  8 secondes ni après 24. Sans carte du morceau, il écoute les basses. En pause, rien ne défile.
- ⚠️ **Le vinyle** : un second doigt posé avant que le disque soit pris n'est pas un scratch. Posé après, il ferme le
  curseur de la table de mixage, comme avant.
- Une animation qui a besoin de paroles est sautée quand le morceau n'en a pas.
- Certains téléphones font une capture d'écran à trois doigts : le mode aléatoire est donc aussi dans le menu, à la molette.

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

## Les grandes animations (`visuels/`, 7.0)

Celles de 36MusicPC : matières, 3D, époques, plateforme, diaporama à 63 effets, et 29 scènes qui en mêlent
plusieurs. Pour les réglages, elles forment **une seule** entrée, `AnimationRetro.VISUEL` ; laquelle, c'est
`EtatReglages.visuel` qui le dit, en texte (`paysage:2`, `scene:Karaoké`, vide pour le choix automatique).

| Fichier | Rôle |
| --- | --- |
| `Catalogue.kt`, `Scenes.kt` | ce qui existe, et comment les scènes se composent |
| `Son.kt` | l'écoute : 64 bandes, temps, tempo, frappes, notes |
| `Couches.kt`, `Climat.kt`, `Reperes.kt` | choix automatique, heure et météo, événements en rythme |
| `Moteur.kt` | empile les couches et fond une scène dans la suivante |
| `Monde.kt`, `Silhouette.kt`, `Images.kt`, `Diaporama.kt` | mondes 3D, contour du sujet, photos |
| `Lettres.kt` | le titre et l'artiste, tassés pour être dessinés dans un décor |
| `Brume.kt`, `Etoffe.kt` | le cube de bruit des brouillards, le rideau de scène simulé |
| `Tirage.kt` | un hasard qui ne se répète pas |
| `Atelier.kt` | compile les shaders à part et garde le résultat dans `cacheDir/visuels` |
| `Allure.kt` | finesse et cadence |
| `ui/retro/VueVisuels.kt`, `DessinsAuDessus.kt` | l'écran, et ce que dessine le processeur |

- **Un seul fil** : tout se passe sur celui d'OpenGL. L'écran écrit `Entree`, lit `Moteur.dessus`.
- **Tous les appareils** : `Allure` choisit parmi six finesses, d'après les images en retard : elle descend
  vite, essaie de remonter après quelques secondes sans reprendre une finesse déjà ratée, et suit la chaleur (`PowerManager`) et l'économie d'énergie. Un monde 3D
  sans texture flottante, ou un shader refusé, laisse la place à sa version simple (`plusSimple`). Sans
  OpenGL ES 3, ou si la mémoire de l'appareil est petite, les neuf animations d'origine restent seules proposées.
- **Le diaporama** lit les pochettes de la bibliothèque, ou un dossier choisi par le sélecteur d'Android : aucune
  permission.
- **Ses particules** (`data/Particules.kt`) : le rang de chaque sorte est celui que lit `sparkle` dans `photo_*.frag`.
  Zéro, aucune. Chacune lit le spectre. Les planches, les jeux et les décors n'en ont pas.
- **Ses images** se fondent en deux temps du morceau (`Diaporama.fondu`), entre 0,8 et 1,6 seconde.
- **Les shaders** viennent de 36MusicPC par `scripts/shaders`. Ne pas les corriger à la main, sauf `photo_gribouillis.frag`
  (voir `scripts/shaders/LISEZ-MOI.md`).
- ⚠️ **Un effet ou une variante retirés gardent leur place**, avec un nom vide : les réglages retiennent des rangs.
  `Visuel.proposees` donne ceux à montrer ; un choix enregistré sur un retiré revient à « Automatique ».
- **Tirage du diaporama** (7.3) : `Diaporama.candidats` écarte ce qui va mal à l'image (sujet net ou non, moins de
  quatre images), `Tirage` préfère ce qu'on a vu il y a longtemps, et chaque image retient ses quatre derniers effets.
- ⚠️ **Seize textures au plus** par shader, c'est le minimum garanti : `Atelier.placeDe` les répartit. Le cube de brume
  est en 13, l'étoffe en 15.
- ⚠️ `show.frag` lit la lumière, les couleurs et l'agrandissement de l'image entière dans `look` : laissés à zéro,
  **tout l'écran est noir**, sans une erreur.
- La première construction d'« Affiches » prend dix secondes sur un Mali-G615, puis plus rien : le résultat est gardé.
  `Moteur.attente` fait patienter avec un message.
- ⚠️ Pendant un fondu, deux diaporamas partagent leurs photos : aucune ne s'efface tant que l'un des deux la
  tient (`ImagesEnTexture.trier`), sinon l'image se remplit de blocs.
- **Ne sont pas portées** la fiche d'artiste et celle de la radio : elles demandent Internet.

### Les mots animés (7.5)

Repris de 36MusicPC : vingt-huit effets, chacun en trois shaders. `texte_x` est une scène entière avec son décor
(animation « Texte ») ; `texte_x_pose` dessine le mot seul, à poser sur autre chose ; `texte_x_fond` le dessine
derrière une photo rétrécie.

| Fichier | Son rôle |
| --- | --- |
| `data/Mots.kt` | les réglages, rangés en une seule ligne de texte ; le texte saisi est le dernier champ |
| `visuels/Polices.kt` | cinq polices libres livrées, et celles que tout Android connaît |
| `visuels/Planche.kt` | les lettres d'un mot, en carte des distances au contour ; la mise en lignes |
| `visuels/MotsAnimes.kt` | quel mot, quel effet, à quel moment, à quelle place |
| `visuels/Presse.kt` | la carte graphique : lettres, données, photos qui portent un mot |

- ⚠️ **Une planche se prépare hors du fil d'OpenGL**, toujours un mot d'avance : elle prend plusieurs dizaines de
  millisecondes. Un mot n'entre que si sa planche **et** son shader sont prêts.
- **Le mot n'est pas dessiné sur la photo d'origine, mais sur sa copie** : les effets du diaporama le montrent alors
  déformé et découpé comme le reste. `Diaporama.TROP_DECOUPES` liste ceux où il serait illisible ; il se pose
  alors par-dessus, comme sur les autres animations.
- Les shaders lisent le mot dans le bloc `Words`, branché à part (`Atelier.BLOC_DES_MOTS`) du bloc commun.
- La pochette, le vinyle et les VU-mètres sont dessinés par l'écran, au-dessus d'OpenGL : pas de mot dessus.
- Les rangs des effets, des polices et des places sont enregistrés : on ajoute à la fin, on ne réordonne pas.

### Le banc d'essai (`app/src/essai`)

La variante `essai` s'installe à côté de l'application (`com.music36.app.essai`) et dessine hors de l'écran, sur
la vraie puce, au son d'une musique fabriquée :

```bash
./gradlew :app:assembleEssai && adb install -r app/build/outputs/apk/essai/app-essai.apk
adb shell am instrument -w -r -e quoi shaders com.music36.app.essai/com.music36.app.essais.BancVisuels
```

`-e quoi` : `shaders` (tout compile-t-il ?), `images` (une capture par animation), `suite` (enchaînements),
`vitesse` (durée d'une image), `analyse` (durée d'écoute d'un morceau de trois minutes). `-e seul paysage,scene` en choisit quelques-unes, `-e taille 1220x2200` la toile, `-e mots` les mots animés, tels que `Mots.ecrire` les range.

## Scratcher (`lecture/platine/`, `ui/retro/Scratch.kt`, 7.1)

Dans Vinyle — les deux, et la scène « Vinyle dansant » —, le disque se prend du doigt, ou à la molette (bouton
d'avance rapide, deux fois). Un tour de main vaut un tour de disque, soit 1,8 s de musique à 33 tours ⅓.

- **`Disque`** : la physique, sans Android. Tenu, le disque suit la main, et la vitesse fait la hauteur **et** la force
  du son ; immobile, il se tait. Lâché, la feutrine le ramène à l'allure du plateau (6 par seconde), donc un disque
  lancé en arrière recule encore un peu. Moteur coupé, il s'arrête tout seul.
- **`Bande`, `Rouleau`** : 24 s de son décodé autour de l'aiguille, sur un fil à part. Elle s'arrête avec la vue et
  avec l'écran.
- **`Platine`** : la sortie audio courte (51 ms sur motorola edge 60) et le passage de relais. La main posée fait taire
  ExoPlayer net. Au lâcher, il repart **muet** ; `Platine` mesure l'écart, retient ou pousse le disque de 3,5 % au
  plus, puis s'efface en 50 ms. Mesuré au raccord : 0 à 5 ms.
- ⚠️ Ne pas mesurer l'écart dès la reprise : la position d'ExoPlayer bouge encore de 100 ms pendant sa première
  seconde. D'où `ETABLISSEMENT`.
- **Une vitesse réglée** (1,05×) ne doit pas changer le ton au lâcher : le plateau tourne à la hauteur du lecteur, et
  `sauter` rattrape la différence par petits sauts fondus.
- **Second doigt** : le curseur de la table de mixage, fermé tant qu'il est posé.
- **Coupes automatiques** (7.3, `CoupeScratch`) : Chirp ferme à chaque changement de sens, Transform hache à quatre
  coupures par temps du morceau, Flare donne un clic de 30 ms quand la main ralentit. Décidées tous les 32
  échantillons, elles s'ajoutent au second doigt.
- **L'ambiance** (`DisqueVu`) : pénombre, faisceaux qui tournent avec la main, orange en avant et bleu en arrière,
  éclat à chaque changement de sens. Dans une scène, le temps suit le disque (`Entree.allure`).
- Limites : pas d'effet de tonalité ni d'égaliseur éteint/allumé en plein geste ; dans un MP3 à débit variable, le
  saut de position d'Android peut tomber à quelques centièmes près.

## Jouer (`jeux/`)

À la molette, il suffit d'**être en place** au bon moment ; aux doigts, il faut toucher en rythme. La
partition vient de l'empreinte du son : le même titre donne toujours la même partie.

**Glisse** (`jeux/Glisse.kt`, `ui/retro/RouteGlisse.kt`) : une route qui suit le relief du morceau, trois voies,
des blocs à rassembler par trois ou, en Esquive, à éviter. À la molette ou au doigt.

À la molette aussi, la place du pouce commande (7.1) : la voie est celle qui est au-dessus de lui
(`voieDuPouce`, avec un peu d'attache à la frontière), et le viseur de Cibles est à son angle (`placeDuPouce`).

## Vortex, Casse-briques, Bibliothèque (`jeux/arcade/`, `ui/retro/arcade/`)

- **Tout se compte en unités logiques** (1080 de large). La molette, la physique et les collisions
  ignorent les pixels ; `Cadre` pose le terrain dans la place disponible.
- **Physique à pas fixe** (1/120 s) et dessin interpolé : `PartieArcade` n'a ni horloge ni écran. Même
  graine, mêmes gestes, même partie, à 30 comme à 120 images par seconde — un test le vérifie.
- **Sous-pas** d'un demi-rayon de balle, et **une seule brique par coup, la plus proche** : à la
  jointure de deux briques, le rebond partirait sinon dans le mauvais sens.
- **Au doigt, la raquette est là où est le pouce** (7.1, `onPouce`, `PartieArcade.pointer`) : même angle dans le
  puits de Vortex, même place en travers ailleurs, lissée sur 12 ms. ⚠️ Avant, on n'additionnait que des écarts : à
  chaque reprise du doigt, la raquette et le pouce se décalaient un peu plus.
- **Une souris ou un bouton rotatif** n'a pas de place, seulement des pas : un cran vaut 1/24 de tour et déplace la
  raquette selon la sensibilité (`CRAN_VORTEX`, `CRAN_BRIQUES`), avec un élan au-delà de 200 °/s et un lissage de 35 ms.
- L'écran d'entraînement affiche ce que le doigt envoie et l'écrit dans le journal (`36Music/Molette`).
- ⚠️ En pleine partie, un pouce qui se pose et se relève ferait « suivant » ou MENU. MENU **suspend**
  donc d'abord, et ⏮ ⏯ ⏭ n'agissent qu'en pause. Resté plus de 350 ms, il s'était placé : il n'appuie sur rien.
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
