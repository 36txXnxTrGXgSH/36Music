#!/usr/bin/env bash
# Nettoie ce qui se reconstruit tout seul. Sans option : montre, n'efface rien.
#   scripts/clean.sh                 liste et tailles
#   scripts/clean.sh --apply         efface
#   scripts/clean.sh --aggressive    ajoute les caches Gradle et Kotlin du projet
# Jamais touchés : fichiers versionnés, clés, keystore.properties, .git, APK et AAB signés.
set -euo pipefail

appliquer=0; aggressif=0
for option in "$@"; do
  case "$option" in
    --apply) appliquer=1 ;;
    --aggressive) aggressif=1 ;;
    -h|--help) sed -n '2,7p' "$0" | cut -c3-; exit 0 ;;
    *) echo "Option inconnue : $option" >&2; exit 2 ;;
  esac
done

cd "$(dirname "$0")/.."
if ! grep -q 'rootProject.name = "36Music"' settings.gradle.kts 2>/dev/null; then
  echo "Ce dossier n'est pas la racine de 36Music : rien n'est fait." >&2; exit 1
fi

cibles=()
for dossier in build app/build captures; do
  if [ -d "$dossier" ] && [ ! -L "$dossier" ]; then cibles+=("$dossier"); fi
done
if [ "$aggressif" = 1 ]; then
  for dossier in .gradle .kotlin; do
    if [ -d "$dossier" ] && [ ! -L "$dossier" ]; then cibles+=("$dossier"); fi
  done
fi
while IFS= read -r -d '' fichier; do cibles+=("${fichier#./}"); done < <(
  find . \( -path ./.git -o -path ./build -o -path ./app/build -o -path ./keystore \
      -o -path ./.gradle -o -path ./.kotlin -o -path ./captures \) -prune -o -type f \
    \( -name '*.log' -o -name '*.tmp' -o -name '*.bak' -o -name '*.hprof' -o -name '.DS_Store' \
       -o -name 'Thumbs.db' -o -name '*-debug.apk' \) -print0)

total=0; nombre=0
for cible in ${cibles[@]+"${cibles[@]}"}; do
  # Un fichier suivi par git n'est jamais effacé, où qu'il soit.
  if [ -n "$(git ls-files -- "$cible" | head -n 1)" ]; then
    echo "  gardé (versionné)  $cible"; continue
  fi
  ko=$(du -sk "$cible" | cut -f1); total=$((total + ko)); nombre=$((nombre + 1))
  if [ "$appliquer" = 1 ]; then rm -rf -- "$cible"; echo "  effacé  $((ko / 1024)) Mo  $cible"
  else echo "  à effacer  $((ko / 1024)) Mo  $cible"; fi
done
echo "$nombre élément(s), $((total / 1024)) Mo."
if [ "$appliquer" = 0 ]; then echo "Rien n'a été effacé. Ajouter --apply pour le faire."; fi
