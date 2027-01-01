$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
blood --version
if ($LASTEXITCODE) { throw 'Blood missing' }
blood check
if ($LASTEXITCODE) { throw 'Check failed' }
blood build --release -o clinical.exe
if ($LASTEXITCODE) { throw 'Build failed. Stop your own development server before rebuilding.' }
Push-Location ui
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'Failed to install UI dependencies' }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'UI build failed' }
} finally { Pop-Location }
