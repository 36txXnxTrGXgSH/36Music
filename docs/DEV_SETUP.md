# Installer, compiler, livrer

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : du clone à l'APK signé.
> Voir aussi : [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) · [TESTING.md](TESTING.md) · [CLEANUP.md](CLEANUP.md)

## Il faut

- **JDK 21**. Gradle 8.11.1 et AGP 8.7.2 refusent le JDK 25 livré avec les Android Studio récents.
- Le SDK Android 35. Son chemin va dans `local.properties` (non versionné), avec des **barres obliques** :
  `sdk.dir=/chemin/vers/Sdk`.
- Environ 1 Go libre pour les sorties de compilation.

```bash
export JAVA_HOME=/chemin/vers/jdk-21
./gradlew assembleDebug testDebugUnitTest
```

## Les trois variantes

| Commande | Pour quoi |
| --- | --- |
| `assembleDebug` | développer ; lente à l'usage, ne pas la mesurer |
| `assembleTelephone` | la version optimisée, signée avec la clé de développement : se pose sur une installation « debug » sans perdre ses données |
| `assembleRelease` | la version publiée ; signée si `keystore.properties` existe, sinon non signée |

La création de la clé est décrite dans le [README](../README.md#signer-la-release).

## Essayer sans toucher à l'application installée

Un script d'initialisation, gardé hors du projet, change l'identifiant :

```groovy
allprojects { afterEvaluate { p ->
  if (p.extensions.findByName('android') != null)
    p.extensions.getByName('android').buildTypes.all { applicationIdSuffix '.essai' }
} }
```

```bash
./gradlew -I essai.gradle assembleTelephone
grep applicationId app/build/outputs/apk/telephone/output-metadata.json   # …app.essai, sinon on arrête
adb install -r app/build/outputs/apk/telephone/app-telephone.apk
```

⚠️ Vérifier l'identifiant **avant** `adb install` : sans le suffixe, on remplace la vraie application.

## Livrer

1. `versionCode`, `versionName`, entrée en tête de `data/Nouveautes.kt`.
2. Toute la suite, puis l'essai sur téléphone de [TESTING.md](TESTING.md).
3. Captures : `MUSIC36_CAPTURES=docs/images ./gradlew testDebugUnitTest --tests '*CapturesPresentationTest'`.
   La page n'emploie pas `06-coverflow.png` : ne pas l'ajouter.
4. Contrôle des secrets de [SECURITY.md](SECURITY.md).
5. `assembleRelease`, puis publication de l'APK en « release » GitHub, jamais dans le dépôt.

## En cas d'échec

| Message | Cause |
| --- | --- |
| `JAVA_HOME is not set`, `Unsupported class file` | mauvais JDK |
| `NouveautesTest` échoue | version changée sans son entrée au journal |
| `INSTALL_FAILED_UPDATE_INCOMPATIBLE` | signature différente ; ne pas désinstaller sans exporter ses playlists |
