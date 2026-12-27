# Analyse du son, animations et jeux

## Écouter un morceau d'avance (`analyse/`)

`CarteMorceau` tient ce qu'on sait d'un titre : niveau perçu (LUFS, BS.1770), crête, onde en trois
bandes, temps, attaques, empreinte. Elle se calcule **à la demande** (barre « Forme d'onde », volume
égalisé, Plateforme, jeux), sur un seul fil, et se garde dans `cacheDir/cartes` — jamais dans la base,
que la sauvegarde d'Android limite à 25 Mo.

⚠️ Trois pièges mesurés sur un motorola edge 60 :

- **La priorité.** À `THREAD_PRIORITY_BACKGROUND`, Android enferme le fil sur les petits cœurs :
  trente secondes au lieu de deux. `DEFAULT + 4` laisse passer la lecture sans cette punition.
- **`MediaCodec` trame par trame** coûte 4 ms d'aller-retour par trame, quel que soit le format :
  30 s pour un MP3 de trois minutes, processeur inactif. Android 15 permet de grouper
  (`queueInputBuffers`, mode asynchrone obligatoire) : 2 s, mêmes échantillons. Avant Android 15,
  l'ancienne boucle reste en place, donc plus lente.
- **`ShortBuffer.get(i)`** en boucle : lire d'un bloc, puis convertir.

## Entendre ce qui sort (`lecture/EcouteSon.kt`)

`SortieEcoutee` enveloppe la sortie d'ExoPlayer et recopie le PCM au passage, sans le modifier ni
demander le micro. Le lecteur prend **près de trois secondes d'avance** : on écoute donc dès que la vue
Rétro est visible, sinon une animation s'ouvre sur du vide. Écran éteint, rien n'est recopié.

## Dessiner

- Soixante images par seconde au plus, et l'horloge s'arrête quand plus rien ne bouge.
- ⚠️ Un `Path` qui change à chaque image est calculé par le processeur : « Ondes » occupait deux
  cœurs. Des segments (`drawLines`) passent par la puce graphique.
- Les décors fixes (disque, cadrans) sont gardés en texture (`CompositingStrategy.Offscreen`).

## Jouer (`jeux/`)

À la molette, il suffit d'**être en place** au bon moment ; aux doigts, il faut toucher en rythme. La
partition vient de l'empreinte du son : le même titre donne toujours la même partie.
