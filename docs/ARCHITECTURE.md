# Architecture

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : composants, propriété de l'état, fils d'exécution.
> Voir aussi : [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) · [AUDIO_PIPELINE.md](AUDIO_PIPELINE.md) · [DATA_MODEL.md](DATA_MODEL.md)

## Vue d'ensemble

```mermaid
flowchart TB
  subgraph UI["ui/ — Compose"]
    R["retro/EcranRetro"]
    M["EcranPrincipal, EcranLecteur"]
  end
  L["lecture/Lecteur<br/>MediaController"]
  S["lecture/ServiceLecture<br/>ExoPlayer + MediaSession"]
  D["data/Depot"]
  A["data/Analyseur"]
  B[("Room · 36music.db")]
  P[("DataStore")]
  F["Dossiers SAF"]
  R & M -->|commandes| L
  R & M -->|commandes| D
  L -->|StateFlow etat| R & M
  D -->|StateFlow| R & M
  L <-->|session media3| S
  S -->|compteurs, session| D
  S -->|son décodé| E["lecture/EcouteSon"] --> R
  D --> B & P & A
  A --> F & B
```

`Music36App` construit chaque objet une fois, en `lazy`. L'écran et le service vivent dans le même
processus et partagent ces objets. Pas d'injection de dépendances : à 26 000 lignes et un seul module, un
conteneur explicite se lit mieux.

## Une seule source de vérité

| État | Propriétaire | Lu par |
| --- | --- | --- |
| Lecture (titre, file, position) | ExoPlayer, publié par `Lecteur.etat` | tous les écrans |
| Bibliothèque, playlists, favoris, notes | Room, publiés par `Depot` | tous les écrans |
| Réglages, session, vue du lecteur | DataStore, `Depot.etatReglages` | écrans et service |
| Ce que montre le lecteur Rétro | `EtatReglages.vueLecteur` et `fondLecteurRetro` | `VueLecteur.kt` seul les interprète |
| Pile de menus | `EcranRetro`, en mémoire | elle-même ; **perdue** si l'activité est recréée |

Toucher l'écran, le menu du bouton central et les réglages écrivent la même valeur : ils ne peuvent pas se
contredire.

## Fils d'exécution

- `Music36App.portee` : `SupervisorJob` + fil principal, avec un gestionnaire d'exceptions. Une tâche qui
  échoue se journalise et n'emporte pas les autres.
- Base et fichiers sur `Dispatchers.IO` ; tris et regroupements du dépôt sur `Dispatchers.Default`.
- L'analyse des dossiers est protégée par un `Mutex`, quatre lectures de front.
- `EcouteSon` reçoit le son sur le fil d'ExoPlayer et ne fait que recopier.
- Le relief dessine sur le fil d'OpenGL ; `SceneAnimation` et `SceneRelief` lui passent l'image sous verrou.
- Un seul `runBlocking`, volontaire : `imposerLaVueRetroALaPremiereOuverture`, une fois par installation.

## Un toucher, du doigt à l'image

```mermaid
sequenceDiagram
  participant D as Doigt
  participant V as LectureRetro
  participant P as Depot / DataStore
  participant S as ServiceLecture
  D->>V: touche l'écran
  V->>P: vueSuivante(...)
  P-->>V: etatReglages
  P-->>S: etatReglages
  S->>S: garde le son, coupe l'offload
  V->>V: VueAnimation dessine
```

## Points faibles connus

- `EcranRetro` (1 560 lignes) et `EntreesRetro` (1 700) portent beaucoup. Le contenu des menus est déjà
  séparé du rendu ; l'étape suivante serait de sortir la pile et ses actions.
- La pile de menus ne survit pas à un changement de taille de police ni à la mort du processus : on revient
  à l'accueil, la musique et la file sont conservées.
- Textes écrits dans le code, sans `strings.xml` : cohérent avec une application en français seulement,
  mais une traduction demanderait un vrai chantier.
