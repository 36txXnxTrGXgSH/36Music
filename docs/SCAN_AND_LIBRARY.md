# Analyse et bibliothèque

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : des dossiers à l'écran.
> Voir aussi : [ANALYSE.md](ANALYSE.md) · [DATA_MODEL.md](DATA_MODEL.md) · [PERFORMANCE.md](PERFORMANCE.md)

Le pourquoi de SAF, des pochettes et des métadonnées est dans [ANALYSE.md](ANALYSE.md).

```mermaid
flowchart TB
  D["analyser()"] --> P{"Autorisation<br/>encore valide ?"}
  P -->|non| I["Inaccessible : on garde tout"]
  P -->|oui| Q["Parcours des dossiers"]
  Q -->|dossier muet| I
  Q --> N{"Taille ou date changée ?"}
  N -->|non| K["Rien à relire"]
  N -->|oui| L["Étiquettes, 4 de front"] --> B[("Room")]
  Q --> X["Titres absents d'un dossier qui a répondu"] --> R["Retirés"]
  Q --> M["Fichiers .m3u changés"] --> B
```

## Ce qui décide d'un retrait

Un titre quitte la bibliothèque si **son dossier a répondu** et qu'il n'y figure plus. Une playlist la
quitte si son fichier est introuvable **alors que son support répond** (`ContentResolver.aDisparu`).

⚠️ Jusqu'à la 6.1, une carte SD retirée, ou pas encore montée au lancement, vidait la bibliothèque de ses
titres et de ses playlists. Les fichiers n'étaient pas touchés, mais les dates d'ajout et le contenu des
playlists propre à l'application étaient perdus. `AnalyseurTest` rejoue ce cas avec une fausse carte.

Limite : si le système répond « dossier vide » au lieu d'une erreur, le retrait a lieu.

## Playlists lues

`M3u.resoudre` rapproche chaque ligne par le nom du fichier, puis départage par la fin du chemin. Marque
d'ordre des octets, fins de ligne Windows, antislashs et `%20` sont acceptés. Un fichier n'est relu que si
sa taille ou sa date a changé, sinon il annulerait ce qui a été modifié dans l'application. PLS et XSPF ne
sont pas importés ; XSPF s'exporte.

## Recherche, tris, regroupements

Toute la bibliothèque est en mémoire (`Depot.pistes`) et se filtre là. Pas de FTS : sur 50 000 titres une
recherche prend moins de 0,2 s sur ordinateur ([PERFORMANCE.md](PERFORMANCE.md)), et les jokers `emi*`
s'écrivent mal en FTS. À revoir au-delà de 100 000 titres.
