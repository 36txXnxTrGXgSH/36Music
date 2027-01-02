# Performances et batterie

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : seuils, mesures, méthode.
> Voir aussi : [TESTING.md](TESTING.md) · [ANIMATIONS-ET-JEUX.md](ANIMATIONS-ET-JEUX.md)

Appareil : motorola edge 60, Android 15, écran 120 Hz, version optimisée par R8. Les volumes de 50 000 titres
sont mesurés **sur ordinateur** (Robolectric) : ils disent si un algorithme tient, pas ce que vit le téléphone.

## Seuils et mesures

| Mesure | Seuil, et pourquoi | Relevé | |
| --- | --- | --- | --- |
| Démarrage à froid | < 1 s : au-delà, on croit que rien ne se passe | 371 ms avec 3 869 titres | ✅ |
| Analyse au démarrage, rien de changé | < 10 s, en fond | 2,9 s pour 3 869 titres | ✅ |
| Images en retard, jeu Glisse | < 5 % : au-delà, la main le sent | 1,7 % ; 9 images sur 10 en moins de 17 ms | ✅ |
| Coupures de son | 0 | 0 après sauts frénétiques et plusieurs minutes d'animation | ✅ |
| Mémoire, lecteur animé | < 250 Mo | 140 Mo, stable | ✅ |
| Processeur, lecture en fond | < 20 % d'un cœur | 15 % | ✅ |
| Processeur en pause | ≈ 0 | 0,2 % | ✅ |
| Taille de l'APK | < 10 Mo | 3,6 Mo | ✅ |
| Recherche, 50 000 titres | < 300 ms | 166 ms (ordinateur) | ✅ |
| Tri, 50 000 titres | < 500 ms | 190 ms (ordinateur) | ✅ |
| Lecture de la base, 50 000 titres | < 1 s | 308 ms (ordinateur) | ✅ |
| Écriture de 50 000 titres | < 15 s | 6,3 s (ordinateur) | ✅ |
| M3U de 10 000 lignes | < 500 ms | 65 ms (ordinateur) | ✅ |

Non mesurés : analyse de 50 000 vrais fichiers, défilement à 50 000 lignes, latence d'un saut, une heure
d'écoute sur batterie. Voir [TESTING.md](TESTING.md#ce-qui-manque).

## Les animations

En pour cent d'un seul cœur : l'application, puis l'affichage du système (`surfaceflinger`).

| Vue | À 120 Hz | À 60 Hz (6.2) |
| --- | --- | --- |
| Paroles | 31 / 4 | 19 / 2 |
| Spectre | 108 / 37 | 50 à 73 / 15 à 20 |
| Halo | 121 / 37 | 54 à 85 / 15 à 20 |
| Ondes | 120 / 30 | 99 / 16 |
| Vinyle | 111 / 38 | 80 / 20 |
| Aiguilles | 106 / 38 | 79 / 20 |
| Plateforme | 100 / 38 | 72 / 20 |
| Paysage, Tunnel, Couronne (3D) | 67 à 79 / 29 à 37 | 55 / 20 |

**Les trois animations en volume coûtent moins que la plupart des autres** : la puce graphique fait le travail.

### Les grandes animations (7.0)

Relevé dans l'application, sur motorola edge 60 (Mali-G615), morceau en lecture, écran à 60 Hz.

| Animation | Images par seconde | Un cœur occupé à |
| --- | --- | --- |
| Pochette, barre ondulée, avant la 7.0 | — | 95 %, et autant en pause |
| Pochette, barre ondulée | — | 38 %, zéro en pause |
| Tunnel, sculpture, nuée | 56 à 60 | 130 à 134 % |
| Ville, maison, grille | 48 à 57 | 113 à 125 % |
| Paysage, monde, objet | 30, choisi par l'application | 106 à 113 % |
| Diaporama, vinyle, plateforme, visage | 60 | 145 à 155 % (avant l'allègement de la barre) |

- **Animations de la 7.3**, au banc d'essai, en 1220 × 1180 : 8 à 21 ms par image sur motorola edge 60, sauf Dessin
  animé, Plage et les deux grands hublots (23 à 47 ms), que `Allure` ramène à 30 images par seconde. 4,5 à 9 ms sur la tablette.
- **Scratch** dans « Vinyle dansant » (7.1) : 99 % pendant le geste, 155 % sans y toucher ; aucune coupure de son.
- Cinq minutes en « Automatique » : 27 °C du début à la fin, aucun plantage.
- ⚠️ La barre ondulée lisait sa phase dans la composition, et recalculait sa courbe à chaque image. La phase se
  lit maintenant dans le dessin, et la courbe, faite une fois, glisse.
- Mémoire : 200 à 350 Mo pendant une grande animation, contre 190 à 210 Mo sur la pochette.
- 116 shaders compilés en 57 s la toute première fois, à part et un par un (Affiches : 10 s à elle seule) ; ensuite relus
  du cache.
- La plateforme et l'analyse du son tiennent dans 2 ms par image.
- ⚠️ **Ne pas mesurer avec `glFinish`** à chaque image : la puce s'endort entre deux et paraît deux à cinq fois
  plus lente. `Allure` se fie donc aux images en retard, et au chronomètre de la puce quand il existe (absent ici).

- **Mots animés** (7.5), en 1220 × 1180 sur motorola edge 60 : 6 à 16 ms par image pour « Texte », 2 à 3 ms de plus
  pour un mot simple posé sur une animation, jusqu'à 11 ms pour « Feu ».
- **Écoute d'un morceau entier** (7.4), trois minutes en stéréo, sans le décodage : 1,5 s sur motorola edge 60,
  1,1 s sur la tablette TB373FU. Une fois par titre, puis la carte est gardée.

## Batterie

Téléphone branché sur un port limité à 500 mA : la **différence** de courant de charge entre deux vues donne
leur écart de consommation. Relevés de 7 s, luminosité inchangée.

- Une animation coûte **60 à 90 mA de plus** que les paroles, presque fixes.
- Écran allumé, sur 4 920 mAh : de l'ordre de **18 h** sans animation, **14 à 15 h** avec. C'est une
  **estimation**, pas une décharge mesurée.
- Écran éteint, rien n'est dessiné : les animations ne coûtent plus rien.
- En économie d'énergie, elles passent à 30 images par seconde.

## Mesurer

⚠️ Comparer des mesures faites pareil : le système baisse la fréquence du processeur quand on ne touche plus
l'écran, et le pourcentage monte.

```bash
adb shell am start -W -n com.music36.app/.MainActivity     # démarrage, application arrêtée
adb shell dumpsys gfxinfo com.music36.app                  # images en retard
adb shell dumpsys meminfo com.music36.app                  # TOTAL PSS
adb shell dumpsys media.audio_flinger                      # colonne Underruns
adb shell cat /proc/PID/stat                               # champs 14 et 15, deux fois
```

## Pistes

1. Module Macrobenchmark et **profil de démarrage** : gain attendu au premier lancement.
2. « Ondes » reste la plus coûteuse : la passer en OpenGL comme les trois autres.
3. Au-delà de 100 000 titres : paginer, et déplacer la recherche dans la base.
