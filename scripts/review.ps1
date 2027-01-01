param([switch]$Video)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
if (!(Test-Path -LiteralPath 'ui\dist\app.js')) { & '.\scripts\build.ps1' }
if (!(Test-Path -LiteralPath '.local\legacy\app.js')) {
    $base='b0713d115d8a0be980c9a7fcfd6f77c129a37e88'
    New-Item -ItemType Directory -Force -Path .local\baseline | Out-Null
    git archive $base ui -o .local\baseline.zip
    if ($LASTEXITCODE) { throw 'Fetch the main branch history first.' }
    Expand-Archive -LiteralPath .local\baseline.zip -DestinationPath .local\baseline -Force
    Push-Location .local\baseline\ui
    try {
        npm.cmd ci --no-audit --no-fund
        if ($LASTEXITCODE) { throw 'Legacy dependencies' }
        npm.cmd run build
        if ($LASTEXITCODE) { throw 'Legacy build' }
    } finally { Pop-Location }
    Copy-Item -LiteralPath .local\baseline\ui\dist -Destination .local\legacy -Recurse
}
node scripts/demo.mjs
if ($LASTEXITCODE) {throw 'Offline demo'}
node scripts/shots.mjs
if ($LASTEXITCODE) {throw 'Screenshots'}
if ($Video) {
    $env:PLAYWRIGHT_BROWSERS_PATH="$PWD\.local\browsers"
    & '.\ui\node_modules\.bin\playwright.cmd' install ffmpeg
    if ($LASTEXITCODE) {throw 'FFmpeg'}
    node scripts/interactions.mjs --video
} else { node scripts/interactions.mjs }
if ($LASTEXITCODE) {throw 'Interactions'}
node scripts/brand.mjs
if ($LASTEXITCODE) {throw 'Brand assets'}
