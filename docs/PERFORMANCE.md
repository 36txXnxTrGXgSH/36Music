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
