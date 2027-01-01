param([switch]$Http)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
blood check
if ($LASTEXITCODE) { throw "check" }
blood test
if ($LASTEXITCODE) { throw "test" }
if ($Http) {
    $port = if ($env:CONDUCTOR_PORT) { [int]$env:CONDUCTOR_PORT } else { 47631 }
    if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) {
        throw 'Porta em uso. Encerre o painel com .\conductor.exe stop antes de testar HTTP.'
    }
    $env:TEST_HTTP='1'
}
node tests/integration.mjs
if ($LASTEXITCODE) { throw "integration" }
node tests/queue.mjs
if ($LASTEXITCODE) { throw "queue" }
