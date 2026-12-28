# Audit du 28 décembre 2026

> **28/12/2026 · 36Music 6.2 (versionCode 51)** · Périmètre : code, tests, essais sur téléphone.
> Voir aussi : [TESTING.md](TESTING.md) · [PERFORMANCE.md](PERFORMANCE.md) · [SECURITY.md](SECURITY.md) · [DECISIONS_LOG.md](DECISIONS_LOG.md)

## 1. Résumé

| Domaine | | En une phrase |
| --- | --- | --- |
| Moteur audio | ✅ | formats, enchaînement et reprise bons ; DAC USB et appels non essayés |
| Bibliothèque | ✅ | un défaut grave corrigé : la carte SD retirée |
| File et aléatoire | ✅ | un défaut corrigé ; l'aléatoire ne favorise aucune place |
| Animations et jeux | ✅ | corrigés et mesurés |
| Performances | ✅ | tous les seuils mesurés sont tenus |
| Architecture | ⚠️ | état unique et clair, mais deux fichiers de 1 600 lignes |
| Accessibilité | ⚠️ | menus lisibles et activables ; la molette reste un geste difficile |
| Sécurité | ✅ | aucune permission superflue ; service de lecture fermé aux autres applications |
| Tests | ⚠️ | bonne suite sur ordinateur, rien d'automatique sur téléphone |
| Documentation | ✅ | complète |

## 2. Les dix risques

| | Risque | État |
| --- | --- | --- |
| **P0** | Carte SD absente au lancement : titres et playlists retirés de la bibliothèque | ✅ corrigé, testé |
| **P1** | File d'attente : retirer ou déplacer touchait un autre titre que celui affiché | ✅ corrigé, testé |
| **P1** | Animations immobiles : fichiers 24 et 32 bits, changement de fréquence, offload | ✅ corrigé, testé sur 12 formats |
| **P1** | DAC USB, Bluetooth, appel entrant : jamais essayés avec le matériel | ouvert |
| **P1** | Un seul téléphone, une seule version d'Android | ouvert |
| **P2** | Une autre application installée peut lire la file et commander la lecture | ✅ corrigé, testé sur téléphone, voir [SECURITY.md](SECURITY.md) |
| **P2** | `EcranRetro.kt` et `EntreesRetro.kt` trop gros | ouvert |
| **P2** | Le bouton « aléatoire » n'est pas retrouvé allumé après un redémarrage ; l'ordre, lui, est conservé | ouvert |
| **P2** | Police ou langue changée, mémoire réclamée par le système : retour à l'accueil de la molette | ouvert |
| **P2** | Pas de mesure automatique des performances | ouvert |

## 3. Corrigé pendant l'audit

| Défaut | Fichier |
| --- | --- |
| Dossier muet pris pour un dossier vide | `data/Analyseur.kt`, `data/Depot.kt`, `data/CheminSaf.kt` |
| Rang affiché confondu avec le rang du lecteur | `lecture/Lecteur.kt` |
| Minuteur « fin du morceau » faux après un saut ou un changement de vitesse | `lecture/Lecteur.kt` |
| Marque « écouté » posée à tort après un redémarrage | `lecture/Lecteur.kt` |
| Année 1904 affichée pour des MP4 sans date | `data/Analyseur.kt` |
| Compteur de l'analyse modifié par quatre tâches à la fois | `data/Analyseur.kt` |
| M3U d'autres logiciels : marque d'ordre des octets, `%20` | `data/M3u.kt` |
| Menus muets pour un lecteur d'écran | `ui/retro/ListeRetro.kt` |
| Fichier ouvert depuis un explorateur relancé quand l'activité est recréée | `MainActivity.kt` |
| Titre en cours et commandes offerts à toute application installée | `lecture/AccesLecture.kt` |
| Schéma de la base non conservé | `data/Base.kt`, `app/schemas/` |

## 4. Revue du code

- **Source de vérité** : une par état ([ARCHITECTURE.md](ARCHITECTURE.md)). Aucune copie divergente trouvée.
- **Concurrence** : pas de `GlobalScope` ; un seul `runBlocking`, justifié ; analyse sous `Mutex`.
- **Cycle de vie** : les 66 flux lus par l'interface s'arrêtent avec elle (`collectAsStateWithLifecycle`).
- **Erreurs** : aucun `catch` vide ; un fichier illisible n'arrête ni l'analyse ni la lecture.
- **Compose** : tris coûteux gardés par `MemoRetro`. La liste de la vue Rétro n'a pas de clés : sans effet visible, à
  ajouter si l'on y anime un jour les lignes.
- **R8** : actif, essayé sur téléphone. **Base** : index utilisés, migrations testées.
- **Langue** : textes français dans le code. L'application est annoncée comme telle.

## 5. Essais sur téléphone

Faits, sans plantage : 12 formats, 11 vues du lecteur, menu du bouton central, paroles, Glisse, Vortex, titres
sautés à toute vitesse, paysage, police à 150 %, retour depuis l'accueil, pause. Non faits : voir
[TESTING.md](TESTING.md#ce-qui-manque).

## 6. Suite proposée

1. Essayer avec un DAC USB et un casque Bluetooth (P1, une demi-heure avec le matériel).
2. Vérifier Android Auto et une montre depuis que le service de lecture filtre ses visiteurs (P2).
3. Retrouver l'état « aléatoire » au redémarrage (P2).
4. Sortir la pile de menus d'`EcranRetro` et la conserver (P2).
5. Module de mesures et profil de démarrage (P2).
