# Tests

> **02/01/2027 · 36Music 7.6 (versionCode 60)** · Périmètre : la suite automatique, sa couverture, ses trous.
> Voir aussi : [PERFORMANCE.md](PERFORMANCE.md) · [FEATURES.md](FEATURES.md)

```bash
./gradlew testDebugUnitTest
```

656 tests, dont 25 ignorés d'ordinaire : 23 fabriquent les captures, 2 attendent un vrai fichier ALAC. Tout tourne sur l'ordinateur, sans téléphone : JUnit 4, Robolectric (API 34), Compose UI Test. Quatre
processus en parallèle, une à deux minutes.

## Ce qui est couvert

| Sujet | Fichiers | Ce qu'ils prouvent |
| --- | --- | --- |
| Analyse des dossiers | `AnalyseurTest` | incrémental, fichier effacé, **carte SD retirée**, sous-dossier muet, sur un faux fournisseur de documents |
| Base et migrations | `BaseTest`, `MigrationBaseTest` | favoris et playlists survivent ; une base 5.4 passe en version courante |
| Playlists | `PlaylistsFichiersTest`, `M3uTest`, `ReecriturePlaylistTest`, `ExportPlaylistTest`, `RegroupementTest` | les vrais gestes sur une fausse carte (`FausseCarte`) : carte retirée, écriture coupée, fichier changé ailleurs, rien de perdu |
| Reprise au casque | `RepriseServiceTest` | application fermée, titre illisible, file finie |
| File et aléatoire | `FileAttenteTest`, `ListeDeLectureDansLaFileTest`, `SessionAllerRetourTest` | aucune place favorisée (khi²), aucun titre perdu, positions justes après retrait et déplacement |
| Son | `EcouteSonTest`, `EnchainementTest`, `AnalyseSonTest`, `DecodeurAlacTest`, `Mp4Test` | huit encodages PCM, avance de 0,3 à 12 s, changement de fréquence, fondu enchaîné, mesure du volume |
| Écran recréé, gestes interrompus | `RecreationTest`, `PorteeTest`, `RetroListesTest` | menus gardés, geste mené au bout, une écriture ratée ne fige rien |
| Interface | `EcranModerneTest`, `EcranRetroTest`, `EcranLectureRetroTest`, `AnimationLecteurTest`, `ParametresRetroTest`… | les vrais écrans, pilotés à la molette |
| Grandes animations | `VisuelsTest`, `PlateformeTest`, banc d'essai | shaders présents, tempo, choix des scènes, caméra ; images et vitesse sur la vraie puce |
| Widget | `WidgetLectureTest` | les quatre présentations, la taille des boutons, ce qu'ils commandent |
| Mots animés | `MotsAnimesTest` | contour des lettres, accents, mise en lignes, enchaînement sur les basses, place dans une photo, réglages relus |
| Ce qu'on comprend d'un morceau | `EvenementsTest` | montée, drop, pause, contretemps, voix, confiance dans le tempo, style, sur des sons fabriqués |
| Gestes sur le lecteur | `VueLecteurTest`, `AnimationLecteurTest`, `VinyleTest` | tour des dossiers, tirage sans répétition, mode aléatoire, un, deux et trois doigts ; vinyles qui s'allument avec le son |
| Vinyle à scratcher | `PlatineTest`, `ScratchEcranTest` | hauteur, force et vitesse du son mesurées sur des notes ; gestes à un et deux doigts |
| Jeux | `ArcadeTest`, `GlisseTest`, `JeuxTest` | un joueur simulé joue des centaines de parties |
| Lisibilité | `ContrasteTest`, `ThemesCouleurTest` | contrastes de toutes les palettes |
| Volume | `GrandeBibliothequeTest` | 50 000 titres, 10 000 lignes de M3U, index utilisés |
| Livraison | `NouveautesTest` | version et journal d'accord |

## Fichiers audio de test

Aucun n'est versionné : pas de musique dans un dépôt public. Les tests fabriquent leur signal
(sinusoïdes, bruit) en mémoire. Pour un essai sur téléphone, on engendre des fichiers avec `ffmpeg` :

```bash
for f in "wav pcm_s16le" "wav pcm_s24le" "wav pcm_s32le" "flac flac" "m4a alac" "mp3 libmp3lame" "opus libopus"; do
  set -- $f; ffmpeg -f lavfi -i "sine=440:r=48000:d=40" -ac 2 -c:a $2 essai-$2.$1
done
```

`DecodeurAlacTest` accepte un vrai fichier hors dépôt ; sans lui, deux tests s'ignorent.

## Essai sur téléphone, avant une version

1. Installer `assembleTelephone` avec un autre identifiant d'application, à côté de la vraie.
2. Lui donner un dossier d'essai, jamais la bibliothèque de l'utilisateur.
3. Les 12 formats : l'animation bouge, le titre suivant s'enchaîne.
4. Toucher l'écran : un tour complet des vues. Changer d'animation par le bouton central maintenu.
5. Retour à l'accueil et reprise, paysage, police agrandie, titres sautés à toute vitesse.
6. Désinstaller la copie et son dossier.

Fait le 28/12/2026 sur motorola edge 60 (Android 15) : tout passe, aucun plantage.

## Ce qui manque

| Trou | Pourquoi | Priorité |
| --- | --- | --- |
| Tests instrumentés, Macrobenchmark, profil de démarrage | aucun appareil d'intégration ; demande un second module | P2 |
| DAC USB réel, Bluetooth, appel entrant | matériel ou situation non disponibles | P1 |
| Android 8 à 14 sur appareil | un seul téléphone ; Robolectric ne tourne qu'en API 34 | P1 |
| Pliable, multi-fenêtre, écriture de droite à gauche | non essayés | P2 |
| Une heure d'écoute continue sur batterie | le téléphone est resté branché | P2 |
| Android Auto, montre | non essayés | P2 |
