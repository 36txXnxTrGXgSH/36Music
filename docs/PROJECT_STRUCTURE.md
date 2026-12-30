# Organisation du projet

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : où se trouve chaque chose.
> Voir aussi : [ARCHITECTURE.md](ARCHITECTURE.md) · [CLEANUP.md](CLEANUP.md)

```
36Music/
├── app/
│   ├── build.gradle.kts        variantes, signature, dépendances
│   ├── proguard-rules.pro      ce que R8 ne doit pas renommer
│   ├── schemas/                schéma Room de chaque version, écrit par la compilation
│   └── src/
│       ├── main/java/com/music36/app/
│       └── test/java/com/music36/app/     toute la suite
├── docs/                       cette documentation, la page de présentation (index.html), les images
├── gradle/libs.versions.toml   versions des bibliothèques
├── scripts/                    clean.sh, clean.ps1, shaders/ (traducteur)
└── README.md
```

| Paquet | Lignes | Contenu |
| --- | --- | --- |
| `.` | 250 | `Music36App`, `MainActivity` |
| `data/` | 5 800 | base, réglages, analyse des dossiers, playlists, recherche, paroles |
| `lecture/` | 2 300 | service, lecteur, égaliseur, sortie, écoute du son |
| `lecture/alac/` | 800 | décodeur ALAC |
| `lecture/platine/` | 800 | le vinyle à scratcher |
| `analyse/` | 1 200 | volume, tempo, attaques, forme d'onde |
| `jeux/`, `jeux/arcade/` | 1 900 | règles des jeux |
| `visuels/`, `visuels/plateforme/` | 6 300 | moteur des grandes animations |
| `ui/` | 3 400 | thèmes, interface moderne, composants partagés |
| `ui/retro/`, `ui/retro/arcade/` | 10 800 | la vue Rétro, ses animations, le rendu des jeux |

**Où ajouter…** un menu : `NiveauRetro` ou `NiveauExtra`, puis `EntreesRetro` ou `NiveauxExtras`. Un
réglage : `Reglages.kt` (champ, clé, lecture, écriture). Une animation : une entrée **à la fin** de
`AnimationRetro`, son dessin dans `Dessin` ; une grande animation, dans `visuels/Catalogue.kt`. Une colonne : l'entité, une migration, `version`.

**Hors du dépôt**, à la racine du projet : `keystore/`, `keystore.properties`, `local.properties` et les APK.
