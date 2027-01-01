param([switch]$Isolated)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
blood --version
if ($LASTEXITCODE) { throw 'Blood missing' }
blood check
if ($LASTEXITCODE) { throw 'Check failed' }
$output = 'clinical.exe'
if ($Isolated) {
    New-Item -ItemType Directory -Path build\alpha\ui\dist -Force | Out-Null
    $output = 'build\alpha\clinical.exe'
}
blood build --release -o $output
if ($LASTEXITCODE) { throw 'Build failed. Stop your own development server before rebuilding.' }
Push-Location ui
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'Failed to install UI dependencies' }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'UI build failed' }
} finally { Pop-Location }
if ($Isolated) {
    Copy-Item -LiteralPath ui\dist\app.css,ui\dist\app.js,ui\dist\index.html,ui\dist\app.svg -Destination build\alpha\ui\dist
}
