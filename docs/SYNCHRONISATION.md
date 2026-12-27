# Se synchroniser un jour avec 36MusicPC

**Rien n'est synchronisé aujourd'hui.** Cette page garde ce qu'il faut savoir pour le faire plus
tard, sans avoir à défaire ce qui existe. Le but : brancher le téléphone, et retrouver sur les deux
machines les mêmes playlists, notes, favoris et compteurs d'écoute.

## Ce qui se correspond déjà

| 36Music (Room) | 36MusicPC (SQLite) | Remarque |
|---|---|---|
| `note.note` (1 à 5, `date`) | `stats.rating` (0 à 5) | absence de ligne = 0 |
| `favori` | `stats.favorite` | |
| `statistique.lectures` | `stats.plays` | s'additionnent, ne s'écrasent pas |
| `statistique.derniereLecture` (ms) | `stats.last_played` (s) | la plus récente gagne |
| `playlist.regles` | `playlists.rules` | **même JSON**, champ pour champ |
| `playlist` + `playlist_piste` | `playlists` + `playlist_items` | |
| `CarteMorceau.lufs` (cache, pas la base) | `tracks.gain_track` | même référence : gain = −18 − LUFS ; se recalcule, inutile de le transporter |

`PlaylistsIntelligentesTest` relit une playlist écrite par le PC : si ce test casse, le format
commun est perdu. Les champs que le téléphone ne mesure pas (tempo, énergie, passages) sont lus et
conservés tels quels.

## Le vrai problème : reconnaître le même morceau

Une URI de document Android et un chemin Windows n'ont rien en commun. Dans l'ordre :

1. le chemin **relatif** à la racine de musique (`Rock/Album/01 Titre.flac`), casse ignorée ;
2. sinon, titre + artiste + album + durée à une seconde près ;
3. sinon, rien : un doute ne doit jamais écrire une note sur le mauvais titre.

## Le transport

L'application n'a **aucune permission réseau**, et c'est une promesse faite à ses utilisateurs. La
voie qui la respecte : un fichier d'échange posé dans un dossier choisi (carte SD, câble USB), que
chaque côté lit et réécrit. Une synchronisation par Wi-Fi demanderait la permission `INTERNET` :
ce serait une décision à prendre explicitement.
