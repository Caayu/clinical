param([switch]$Review,[switch]$Headless)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
function Test-LocalPanel([string]$Address, [string]$Expected) {
    try {
        $response=Invoke-WebRequest -UseBasicParsing -Uri $Address -TimeoutSec 2 -MaximumRedirection 0
        return ($response.Content -eq $Expected)
    } catch { return $false }
}
$base='http://127.0.0.1:47631'
$hasPanel=Test-LocalPanel "$base/health" 'conductor-001'
if ($Review -or (!$env:CONDUCTOR_PORT -and !$env:CONDUCTOR_HOME -and $hasPanel -and !(Test-LocalPanel "$base/candidate" 'conductor-002'))) {
    $env:CONDUCTOR_PORT='47632'
}
if (!$env:CONDUCTOR_PORT) { $env:CONDUCTOR_PORT='47631' }
$port=[int]$env:CONDUCTOR_PORT
if ($port -lt 1024 -or $port -gt 65535) {throw 'Porta invalida'}
$url = "http://127.0.0.1:$port"
if (!(Test-LocalPanel "$url/candidate" 'conductor-002')) {
    $arguments='serve'
    if ($hasPanel -and $port -ne 47631 -and !$env:CONDUCTOR_HOME) { $arguments='serve --companion' }
    $server = Start-Process -FilePath "$PWD\conductor.exe" -ArgumentList $arguments -WindowStyle Hidden -PassThru
    for ($i=0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 150
        if (Test-LocalPanel "$url/candidate" 'conductor-002') { break }
        if ($server.HasExited) { throw "Porta $port indisponivel" }
    }
}
if (!(Test-LocalPanel "$url/candidate" 'conductor-002')) { throw 'Servidor indisponivel' }
if (!$Headless) {
    Start-Process -FilePath $url
    if ($Review) { Start-Process -FilePath "$PWD\review\index.html" }
}
