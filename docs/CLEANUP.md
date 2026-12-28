# Nettoyage

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : ce qui s'efface, ce qui ne s'efface jamais.
> Voir aussi : [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) · [DEV_SETUP.md](DEV_SETUP.md)

```bash
scripts/clean.sh                 # montre, n'efface rien        (Windows : scripts\clean.ps1)
scripts/clean.sh --apply         # efface
scripts/clean.sh --aggressive    # ajoute les caches Gradle et Kotlin du projet
```

| Quoi | Taille courante | Effacé par | Pour le retrouver |
| --- | --- | --- | --- |
| `app/build/`, `build/` | 650 à 700 Mo | `--apply` | recompiler, 2 à 3 min |
| `*-debug.apk`, `*.log`, `*.tmp`, `*.bak`, `*.hprof` hors git | variable | `--apply` | recompiler |
| `.gradle/`, `.kotlin/` du projet | 20 Mo | `--apply --aggressive` | première compilation plus lente |
| Fichiers suivis par git | — | **jamais** | — |
| `keystore/`, `keystore.properties` | — | **jamais** | irremplaçables |
| APK et AAB signés | — | **jamais** | à la main, une fois publiés |

Les scripts refusent de tourner hors de la racine de 36Music et ignorent les liens symboliques.

Le cache Gradle de l'utilisateur sert à tous ses projets : ils n'y touchent pas. Gradle l'élague de lui-même.
Pour arrêter les processus restés en mémoire : `./gradlew --stop`.

## Réglages Gradle

En place : cache de compilation, exécution parallèle, 3 Go pour le démon. À essayer un jour :
`org.gradle.configuration-cache=true` (quelques secondes par compilation).

## Inventaire du 28/12/2026

Rien d'inutile dans les fichiers versionnés, hormis la fonction jamais appelée `parSource` (`data/Base.kt`),
`parFamille` (`data/Modeles.kt`) qui ne sert plus qu'à un test, l'alias `androidx-media3-ui` et l'image
`06-coverflow.png` que la page n'affiche plus. Leur retrait attend un accord.
