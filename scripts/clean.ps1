<#
Nettoie ce qui se reconstruit tout seul. Sans option : montre, n'efface rien.
  scripts\clean.ps1                liste et tailles
  scripts\clean.ps1 --apply        efface
  scripts\clean.ps1 --aggressive   ajoute les caches Gradle et Kotlin du projet
Jamais touchés : fichiers versionnés, clés, keystore.properties, .git, APK et AAB signés.
#>
$ErrorActionPreference = 'Stop'
$appliquer = $false; $aggressif = $false
foreach ($option in $args) {
    switch ($option) {
        { $_ -in '--apply', '-Apply' } { $appliquer = $true; break }
        { $_ -in '--aggressive', '-Aggressive' } { $aggressif = $true; break }
        default { Write-Error "Option inconnue : $option" }
    }
}

$racine = Split-Path -Parent $PSScriptRoot
$reglages = Join-Path $racine 'settings.gradle.kts'
if (-not (Test-Path $reglages) -or -not (Select-String -Path $reglages -SimpleMatch 'rootProject.name = "36Music"' -Quiet)) {
    Write-Error "Ce dossier n'est pas la racine de 36Music : rien n'est fait."
}
Set-Location $racine

$dossiers = @('build', 'app\build', 'captures')
if ($aggressif) { $dossiers += '.gradle', '.kotlin' }
$cibles = @($dossiers | Where-Object { Test-Path $_ -PathType Container } | Get-Item -Force |
    Where-Object { -not ($_.Attributes -band [IO.FileAttributes]::ReparsePoint) })

$exclus = '^(\.git|build|app\\build|keystore|\.gradle|\.kotlin|captures)(\\|$)'
$motifs = '\.(log|tmp|bak|hprof)$|^\.DS_Store$|^Thumbs\.db$|-debug\.apk$'
# On descend soi-même : inutile de parcourir app\build pour l'écarter ensuite.
$aVisiter = New-Object System.Collections.Stack
$aVisiter.Push((Get-Item -Force $racine))
while ($aVisiter.Count) {
    foreach ($element in Get-ChildItem -Force -LiteralPath $aVisiter.Pop().FullName) {
        $relatif = $element.FullName.Substring($racine.Length + 1)
        if ($relatif -match $exclus -or ($element.Attributes -band [IO.FileAttributes]::ReparsePoint)) { continue }
        if ($element.PSIsContainer) { $aVisiter.Push($element) }
        elseif ($element.Name -match $motifs) { $cibles += $element }
    }
}

$total = 0; $nombre = 0
foreach ($cible in $cibles) {
    $relatif = $cible.FullName.Substring($racine.Length + 1)
    # Un fichier suivi par git n'est jamais effacé, où qu'il soit.
    if (git ls-files -- $relatif | Select-Object -First 1) { Write-Output "  gardé (versionné)  $relatif"; continue }
    $octets = if ($cible.PSIsContainer) {
        (Get-ChildItem -Force -Recurse -File -LiteralPath $cible.FullName | Measure-Object Length -Sum).Sum
    } else { $cible.Length }
    $total += $octets; $nombre++
    $mo = [math]::Floor($octets / 1MB)
    if ($appliquer) {
        Remove-Item -LiteralPath $cible.FullName -Recurse -Force -Confirm:$false
        Write-Output "  effacé  $mo Mo  $relatif"
    } else { Write-Output "  à effacer  $mo Mo  $relatif" }
}
Write-Output "$nombre élément(s), $([math]::Floor($total / 1MB)) Mo."
if (-not $appliquer) { Write-Output "Rien n'a été effacé. Ajouter --apply pour le faire." }
