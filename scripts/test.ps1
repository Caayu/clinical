param([switch]$Http,[switch]$Isolated)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
blood check
if ($LASTEXITCODE) { throw "check" }
blood test
if ($LASTEXITCODE) { throw "test" }
if ($Http) {
    $port = if ($env:CLINICAL_PORT) { [int]$env:CLINICAL_PORT } else { 47631 }
    if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
        throw 'Port in use. Choose another port for HTTP tests.'
    }
    $env:TEST_HTTP='1'
}
$exe = if ($Isolated) { 'build\alpha\clinical.exe' } else { 'clinical.exe' }
node tests/integration.mjs $exe
if ($LASTEXITCODE) { throw "integration" }
node tests/queue.mjs $exe
if ($LASTEXITCODE) { throw "queue" }
