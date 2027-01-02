# Sécurité et vie privée

> **01/01/2027 · 36Music 7.2 (versionCode 56)** · Périmètre : permissions, composants exposés, données, secrets.
> Voir aussi : [DEV_SETUP.md](DEV_SETUP.md) · [DATA_MODEL.md](DATA_MODEL.md)

## Permissions

| Permission | Pourquoi |
| --- | --- |
| `FOREGROUND_SERVICE`, `…_MEDIA_PLAYBACK` | jouer écran éteint |
| `POST_NOTIFICATIONS` | commandes dans la notification ; refusable sans conséquence |
| `WAKE_LOCK` | ne pas s'endormir en jouant |
| `MODIFY_AUDIO_SETTINGS` | égaliseur |
| `BLUETOOTH` (jusqu'à Android 11) | nommer la sortie |

**Aucune permission réseau** : `INTERNET` n'est pas demandée et `ACCESS_NETWORK_STATE`, ajoutée par media3,
est retirée (`tools:node="remove"`). Aucune permission de stockage : seulement les dossiers désignés.
À vérifier sur l'APK final :

```bash
aapt2 dump permissions app-release.apk
```

## Composants exposés

| Composant | Exposé | Risque et état |
| --- | --- | --- |
| `MainActivity` | oui | ouvre un fichier audio à la demande d'une autre application ; il est seulement lu |
| `ServiceLecture` | oui, exigé par la notification, les montres et Android Auto | n'importe quelle application peut s'y présenter ; `accesALaLecture` refuse celles qui n'ont pas déjà ce droit |
| `WidgetLecture` | non | seuls le système et les boutons du widget lui parlent |
| `BoutonDuCasque` | oui | boutons du casque : une application peut au plus simuler un appui |
| `FileProvider` | non | playlists partagées, une par une, `cacheDir/partage` seulement |

**Qui peut se connecter** (`lecture/AccesLecture.kt`, 6.2) : l'application, le système et le Bluetooth, les
porteurs de `MEDIA_CONTENT_CONTROL` (écran verrouillé, voiture), et les applications à qui l'utilisateur a donné
l'accès aux notifications (montre). On juge sur l'uid : le nom de paquet est fourni par celui qui appelle.

Vérifié sur téléphone avec une application témoin sans permission : elle lisait le titre en cours, elle est
désormais refusée ; notification et boutons du casque marchent. Pas essayé : Android Auto, montre.

## Données

- Titres, playlists et habitudes d'écoute restent dans l'espace privé de l'application.
- La **sauvegarde Android** (compte Google de l'utilisateur, s'il l'a activée) emporte la base et les
  réglages. C'est voulu : les playlists survivent à un changement de téléphone.
- Le journal système reçoit des noms de playlists et de fichiers en cas d'incident. Seul un ordinateur
  branché en débogage peut les lire.
- Les images choisies pour Bibliothèque sont copiées dans l'application, pas référencées.
- Le dossier d'images du diaporama (7.0) garde un droit de lecture durable, rendu quand on en choisit un autre.

## Secrets

`keystore/`, `*.jks`, `*.keystore`, `keystore.properties`, APK, AAB et WAV sont ignorés par git. Perdre la
clé interdit toute mise à jour par-dessus l'application installée : la sauvegarder ailleurs.

Avant chaque envoi vers le dépôt public :

```bash
git grep --cached -nIiE "[A-Z]:[/\\](Users|home)|storePassword=.+[^…]$|BEGIN .*PRIVATE KEY"
git diff --cached --stat
```

Un secret publié est un secret perdu, même effacé ensuite : il faut le remplacer.
