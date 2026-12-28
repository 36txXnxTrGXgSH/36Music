# Chaîne audio

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : du fichier au haut-parleur, en résumé.
> Voir aussi : [LECTURE.md](LECTURE.md) · [SORTIE-AUDIO.md](SORTIE-AUDIO.md) · [ANIMATIONS-ET-JEUX.md](ANIMATIONS-ET-JEUX.md)

Le détail et les pièges sont dans [LECTURE.md](LECTURE.md) (file, session, fondu) et
[SORTIE-AUDIO.md](SORTIE-AUDIO.md) (qualité, DAC, ALAC).

```mermaid
flowchart LR
  F["Document SAF"] --> X["Extracteur media3"]
  X --> C{"ALAC ?"}
  C -->|non| M["MediaCodec"]
  C -->|oui| A["DecodeurAlac"]
  M & A --> T["Vitesse, tonalité<br/>silences"]
  T --> E["SortieEcoutee<br/>copie pour les animations"]
  E --> S["AudioTrack<br/>32 bits flottant"]
  S --> G["Égaliseur système<br/>si allumé"] --> H["Mixeur Android"] --> O["Haut-parleur, DAC, Bluetooth"]
```

## État par sujet

| Sujet | État | Où |
| --- | --- | --- |
| Focus audio, débranchement du casque | confiés à ExoPlayer | `construireLecteur` |
| Enchaînement sans blanc | assuré par ExoPlayer, dans une même file | — |
| Fondu enchaîné | 1 à 12 s, éteint par défaut ; un second lecteur le temps du recouvrement | `Enchaineur.kt`, [LECTURE.md](LECTURE.md) |
| Offload | option, coupée d'office par l'égaliseur, la tonalité, une animation ou le fondu enchaîné | `appliquer` |
| Bit-perfect | signalé quand Android le propose, jamais activé | `SortieMaterielle.kt` |
| ReplayGain | étiquettes non lues ; mesure BS.1770 à −18 LUFS, sans amplifier | `analyse/AnalyseurSon.kt` |
| Erreur de lecture | saut au suivant, arrêt après trois échecs | `actionApresEchec` |
| Recherche dans un FLAC sans index | crans regroupés, un seul saut | `avancerDe` |
| Reprise | file, position, répétition | `enregistrerSession` |

## Entendre ce qui sort

`EcouteSon` garde le son décodé jusqu'à ce qu'il soit entendu, sans rien modifier. media3 demande un
tampon de 2 à 6 s selon l'appareil et la sortie (6 s relevées sans doute en Bluetooth) : la réserve part de quatre secondes et double au besoin, jusqu'à
16 s environ (6.2.1 ; une taille fixe laissait les animations immobiles sur une tablette). Depuis la 6.2 :

- tous les formats PCM sont lus (8, 16, 24, 32 bits et flottant) ; le 24 et le 32 bits étaient ignorés ;
- deux **tronçons** se succèdent, pour qu'un changement de fréquence entre deux titres ne fige pas l'image ;
- le son est gardé tant qu'une animation est choisie : elle repart aussitôt au retour dans l'application.
