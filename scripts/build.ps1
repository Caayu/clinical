$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
blood --version
if ($LASTEXITCODE) { throw 'Blood ausente' }
blood check
if ($LASTEXITCODE) { throw 'Falha na verificacao' }
blood build --release -o conductor.exe
if ($LASTEXITCODE) { throw 'Falha no build. Encerre o servidor antes de recompilar.' }
Push-Location ui
try {
    npm.cmd ci --no-audit --no-fund
    if ($LASTEXITCODE) { throw 'Falha ao instalar dependencias da UI' }
    npm.cmd run build
    if ($LASTEXITCODE) { throw 'Falha na UI' }
} finally { Pop-Location }
