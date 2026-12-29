# Modèle de données

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : base Room version 3, réglages, caches.
> Voir aussi : [SCAN_AND_LIBRARY.md](SCAN_AND_LIBRARY.md) · [SECURITY.md](SECURITY.md)

## La base (`36music.db`, `data/Base.kt`)

```mermaid
erDiagram
  RACINE ||--o{ PISTE : contient
  PLAYLIST ||--o{ PLAYLIST_PISTE : range
  PISTE ||--o{ PLAYLIST_PISTE : "par uri"
  PISTE ||--o| FAVORI : "par uri"
  PISTE ||--o| NOTE : "par uri"
  PISTE ||--o| STATISTIQUE : "par uri"
  PISTE { string uri PK
    string racine
    string dossier
    string titre
    long duree
    long dateFichier
    long dateAjout }
  RACINE { string uri PK
    string nom
    bool active }
  PLAYLIST { long id PK
    string nom
    string source "fichier m3u"
    string empreinte
    string regles "intelligente" }
  PLAYLIST_PISTE { long playlistId PK
    int position PK
    string uri }
  NOTE { string uri PK
    int note }
  STATISTIQUE { string uri PK
    int lectures
    long reprise }
```

**Pas de clés étrangères**, exprès : favoris, notes et playlists sont liés à l'URI du fichier, et doivent
survivre à une réanalyse qui remplace la ligne de la piste.

Index sur `piste` : `album`, `artiste`, `dossier`, `racine` ; sur `playlist_piste` : `playlistId`, `uri`.
`GrandeBibliothequeTest` vérifie par `EXPLAIN QUERY PLAN` que les requêtes ciblées les utilisent.

## Migrations

| De | Vers | Version de l'app | Changement |
| --- | --- | --- | --- |
| 1 | 2 | avant 5.3 | `playlist.empreinte` |
| 2 | 3 | 5.5 | `playlist.regles`, table `note` |

Jamais destructives. `MigrationBaseTest` vérifie qu'aucune ne manque et rejoue une base 5.4. Le schéma
courant est écrit dans `app/schemas/` à chaque compilation et se versionne avec le code.

## Les réglages (`data/Reglages.kt`)

Un seul objet, `EtatReglages`, dans DataStore : apparence, lecture, son, jeux, et la session (file,
position). `vueLecteur` vaut le rang de l'animation, `-1` pour la pochette, `-2` pour les paroles.
`ConfigurationApparence` range l'apparence en texte : format `a3` depuis la 7.0, `a1` et `a2` restent
lisibles. `visuel` dit laquelle des grandes animations, en texte.

## Ce qui se reconstruit

| Dossier | Contenu |
| --- | --- |
| `cacheDir/pochettes` | pochettes extraites, 720 px au plus |
| `cacheDir/cartes` | ce qu'on sait du son des titres |
| `cacheDir/partage` | playlists le temps d'un partage |

La base et les réglages partent dans la sauvegarde Android ; les caches, non.
