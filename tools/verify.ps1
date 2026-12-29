$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$vault = Join-Path (Split-Path $root -Parent) 'private'
$items = @(Import-Csv -LiteralPath (Join-Path $root 'inventory/sources.csv'))
if ($items.Count -eq 0) { throw 'Empty inventory' }
foreach ($item in $items) {
    if ($item.path -notmatch '^(mods|legacy|notes)/[^/\\:]+$' -or $item.path -match '/\.{1,2}$') { throw 'Invalid source path' }
    $path = Join-Path $vault $item.path
    if ((Get-Item -LiteralPath $path).Length -ne [long]$item.bytes -or (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $item.sha256) { throw "Mismatch $($item.path)" }
}
Write-Output "Verified $($items.Count) originals (size and SHA-256)."
