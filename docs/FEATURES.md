# Fonctionnalités

> **02/01/2027 · 36Music 7.6 (versionCode 60)** · Périmètre : ce qui existe, où, et comment c'est vérifié.
> Voir aussi : [TESTING.md](TESTING.md) · [ARCHITECTURE.md](ARCHITECTURE.md)

« Téléphone » : essayé à la main sur un motorola edge 60, Android 15.

| Fonction | Code | Vérification |
| --- | --- | --- |
| Dossiers choisis, analyse incrémentale | `data/Analyseur.kt` | `AnalyseurTest`, `BaseTest` |
| Carte SD absente : rien n'est effacé | `data/CheminSaf.kt` (`aDisparu`) | `AnalyseurTest` |
| Recherche à jokers, tris | `data/RechercheEtTri.kt` | `RechercheEtTriTest`, `GrandeBibliothequeTest` |
| Playlists, réécriture du `.m3u8`, export M3U/XSPF | `data/Depot.kt`, `M3u.kt`, `ExportPlaylist.kt` | `ReecriturePlaylistTest`, `ExportPlaylistTest`, `LogiqueTest` |
| Playlists intelligentes, notes | `data/PlaylistsIntelligentes.kt` | `PlaylistsIntelligentesTest`, `DepotIntelligentTest` |
| File, aléatoire, répétition, reprise | `lecture/Lecteur.kt` | `FileAttenteTest`, `SessionAllerRetourTest`, `RepriseSessionTest` |
| Fichier illisible : on passe au suivant | `lecture/Lecteur.kt` | `RepriseApresEchecTest` |
| Fondu, minuteur, vitesse, tonalité, passage A/B | `lecture/ServiceLecture.kt`, `BoucleAB.kt` | `ParolesTest`, `FileAttenteTest`, téléphone |
| Fondu enchaîné, albums respectés | `lecture/Enchainement.kt`, `Enchaineur.kt` | `EnchainementTest`, `SessionAllerRetourTest`, tablette, téléphone |
| Volume égalisé, forme d'onde | `analyse/` | `AnalyseSonTest` |
| ALAC embarqué | `lecture/alac/` | `DecodeurAlacTest`, téléphone |
| DAC USB, sortie 32 bits | `lecture/SortieMaterielle.kt` | affichage testé ; **pas essayé avec un DAC** |
| Lecture fermée aux autres applications | `lecture/AccesLecture.kt` | `AccesLectureTest`, téléphone |
| Égaliseur et effets | `lecture/Egaliseur.kt` | à la main |
| Paroles `.lrc` et étiquettes | `data/Paroles.kt`, `lecture/ParolesEtiquetees.kt` | `ParolesTest`, téléphone |
| Molette, menus, Cover Flow | `ui/retro/` | `MoletteTest`, `EcranRetroTest`, `CoverFlowTest` |
| Vues du lecteur : pochette, 9 animations, paroles | `ui/retro/VueLecteur.kt`, `Dossiers.kt`, `Touchers.kt`, `AnimationsRetro.kt`, `ReliefAnime.kt` | `VueLecteurTest`, `AnimationLecteurTest`, `EcouteSonTest`, téléphone |
| Grandes animations, scènes, diaporama | `visuels/`, `ui/retro/VueVisuels.kt`, `EntreesVisuels.kt` | `VisuelsTest`, `PlateformeTest`, `VueLecteurTest`, banc d'essai sur téléphone |
| Widget d'écran d'accueil | `lecture/WidgetLecture.kt`, `res/layout/widget_*.xml` | `WidgetLectureTest` |
| Mots animés : animation « Texte », mots sur les animations, dans et derrière les photos | `data/Mots.kt`, `visuels/MotsAnimes.kt`, `Planche.kt`, `Polices.kt`, `Presse.kt` | `MotsAnimesTest`, `AnimationLecteurTest`, banc d'essai sur téléphone et tablette |
| Réactions au morceau, variantes à tour de rôle | `analyse/`, `visuels/Reactions.kt`, `Couches.kt` (`Tournee`) | `EvenementsTest`, banc d'essai sur téléphone et tablette |
| Vinyle à scratcher, au doigt et à la molette | `lecture/platine/`, `ui/retro/Scratch.kt` | `PlatineTest`, `ScratchEcranTest`, téléphone ; second doigt simulé seulement |
| Pistes, Cibles, Glisse, Esquive | `jeux/` | `JeuxTest`, `GlisseTest`, téléphone |
| Vortex, Casse-briques, Bibliothèque | `jeux/arcade/` | `ArcadeTest`, `ArcadeEcranTest`, téléphone |
| Couleurs, configurations enregistrées | `ui/Theme.kt`, `data/ConfigurationApparence.kt` | `ContrasteTest`, `ThemesCouleurTest`, `ConfigurationsRetroTest` |

## Ce que l'application ne fait pas

Bit-perfect Android 14, ReplayGain lu
dans les étiquettes (le volume égalisé mesure lui-même), Chromecast, mise à jour automatique, WMA, DSD,
APE. La modification d'étiquettes et la recherche de doublons sont écartées, voir
[DECISIONS_LOG.md](DECISIONS_LOG.md).
