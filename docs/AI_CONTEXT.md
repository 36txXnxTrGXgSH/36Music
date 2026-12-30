# Contexte pour reprendre 36Music

> **30/12/2026 · 36Music 7.1 (versionCode 55)** · Périmètre : le minimum pour modifier le code sans rien casser.
> Voir aussi : [ARCHITECTURE.md](ARCHITECTURE.md) · [DECISIONS_LOG.md](DECISIONS_LOG.md) · [DEV_SETUP.md](DEV_SETUP.md)

## En cinq lignes

Lecteur de musique **local** pour Android, piloté par une **molette cliquable** (la « vue Rétro »,
interface par défaut). Il lit les dossiers que l'utilisateur désigne (SAF), sans compte, sans permission
réseau, sans permission de stockage. Il cherche à ne rien abîmer du son. Il n'existe qu'en français.
Projet personnel, dépôt public, licence propriétaire ([LICENSING.md](LICENSING.md)).

## Pile

Kotlin 2.0.21 · Compose Material 3 (BOM 2024.10.01) · media3 1.4.1 · Room 2.6.1 · DataStore 1.1.7 ·
Coil 2.7 · AGP 8.7.2 / Gradle 8.11.1 / **JDK 21** · minSdk 26, targetSdk 35. Un seul module, `app`. Ni
injection de dépendances, ni ViewModel.

## Architecture

`Music36App` crée tout une fois. `ServiceLecture` détient ExoPlayer ; `Lecteur` le commande par un
`MediaController` et publie **le seul** état de lecture, `Lecteur.etat`. `Depot` publie bibliothèque,
playlists et réglages en `StateFlow`. Les écrans lisent ces flux et appellent `Lecteur` ou `Depot`.

## Les fichiers à connaître (`app/src/main/java/com/music36/app/`)

| Fichier | Rôle |
| --- | --- |
| `Music36App.kt` | le conteneur ; impose la vue Rétro à l'installation |
| `lecture/ServiceLecture.kt` | ExoPlayer, session, fondu, volume égalisé, mémoire de session |
| `lecture/Enchaineur.kt` | le second lecteur du fondu enchaîné |
| `lecture/Lecteur.kt` | commandes, file affichée, historique, minuteur |
| `lecture/EcouteSon.kt` | copie du son décodé, pour les animations |
| `lecture/platine/` | le vinyle que l'on scratche : physique, son, relais avec ExoPlayer |
| `lecture/alac/DecodeurAlac.kt` | décodeur ALAC maison |
| `data/Analyseur.kt` | parcours SAF, étiquettes, pochettes, import M3U |
| `data/Depot.kt` | flux de l'interface, playlists et réécriture des `.m3u8` |
| `data/Base.kt` · `data/Modeles.kt` | Room et migrations · types et fonctions pures |
| `data/Reglages.kt` | tous les réglages (`EtatReglages`) |
| `ui/retro/EcranRetro.kt` | pile de menus, gestes, assemblage |
| `ui/retro/EntreesRetro.kt` · `NiveauxExtras.kt` | contenu des menus |
| `ui/retro/Molette.kt` | les gestes de la roue |
| `ui/retro/LectureRetro.kt` · `VueLecteur.kt` | l'écran de lecture et ce qu'il montre |
| `ui/retro/AnimationsRetro.kt` · `ReliefAnime.kt` | animations à plat et en volume |
| `visuels/` · `ui/retro/VueVisuels.kt` | grandes animations de 36MusicPC, sur le fil d'OpenGL |
| `jeux/` · `jeux/arcade/` | règles des jeux, sans Android ni écran |

## Conventions

- Noms, commentaires, interface : **français**. Un commentaire dit *pourquoi* ; ⚠️ signale un défaut vécu.
- Les règles vont dans des fonctions pures, testées sans téléphone.
- La vue Rétro passe d'abord, et **tout doit se faire à la molette**.
- À chaque version : `versionCode`, `versionName` et une entrée en tête de `data/Nouveautes.kt`
  (`NouveautesTest` l'exige).

## Treize pièges

1. **Un dossier muet n'est pas un dossier vide** : carte SD retirée ou pas encore montée. Ne rien effacer
   sans passer par `aDisparu` (`data/CheminSaf.kt`).
2. **Comparer des documents, pas des URI** : le même fichier a plusieurs URI SAF (`cleDeFichier`).
3. **La file affichée commence au morceau en cours**, celle du lecteur au début : convertir par
   `positionsVues`.
4. **Le lecteur a 2 à 6 s d'avance** sur l'oreille, selon l'appareil : `EcouteSon` lit à la position
   entendue et agrandit sa réserve au besoin. Ne jamais lui redonner une taille fixe.
5. **Le déchargement audio (offload) prive l'application du son** : animations immobiles, effets muets.
6. **`pointerInput(Unit)` fige ses fonctions** : `rememberUpdatedState`, sinon la molette commande
   l'ancien menu.
7. **Énumérations enregistrées par leur rang** (`FondLecteur`, `AnimationRetro`, `Tri`…) : ajouter à la fin.
8. **Pas de migration destructive** : playlists, favoris et notes ne se reconstruisent pas.
9. **Pas de permission réseau** : media3 en ajoute une, le manifeste la retire. Ne pas la laisser revenir.
10. **Volume** : passer par `ServiceLecture.niveau`, jamais par `lecteur.volume`.
11. **`ServiceLecture.lecteur` change d'objet** à chaque fondu enchaîné : ne jamais en garder une copie.
12. **Pendant un scratch, ExoPlayer est en pause** : la vérité est dans `Platine.enMain`. `Lecteur.positionExacte`
    et `EtatLecture.enLecture` en tiennent compte ; ne pas lire le contrôleur directement.
13. **Jamais `wm size` ni `wm density` sur un vrai téléphone** : le lanceur se croit sur une tablette et
    réorganise les icônes. Simuler les formats avec Robolectric.

## Commandes

```bash
./gradlew testDebugUnitTest                     # toute la suite, une à deux minutes
./gradlew testDebugUnitTest --tests '*ArcadeTest'
./gradlew assembleTelephone                     # R8, signé avec la clé de développement
MUSIC36_CAPTURES=/dossier ./gradlew testDebugUnitTest --tests '*CapturesPresentationTest'
```

## Glossaire

**Racine** : dossier désigné par l'utilisateur. **Vue** : ce que montre le lecteur (pochette, animation,
paroles). **Cran** : un pas de molette, 1/96 de tour. **Carte** : ce qu'on sait du son d'un titre
(`CarteMorceau`). **Empreinte** : taille et date, pour savoir si un fichier a changé. **Relief** : rendu
OpenGL ES 3. **Orpheline** : titre rangé dans aucune playlist.
