$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$url = 'http://127.0.0.1:47631'
function Test-ConductorReady {
    try {
        $response=Invoke-WebRequest -UseBasicParsing -Uri "$url/health" -TimeoutSec 2 -MaximumRedirection 0
        return ($response.Content -eq 'conductor-001')
    } catch { return $false }
}
if (-not (Test-ConductorReady)) {
    $server = Start-Process -FilePath "$PWD\conductor.exe" -ArgumentList 'serve' -WindowStyle Hidden -PassThru
    for ($i=0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 150
        if (Test-ConductorReady) { break }
        if ($server.HasExited) { throw 'Servidor indisponivel. Verifique a porta 47631.' }
    }
}
if (-not (Test-ConductorReady)) { throw 'Servidor indisponivel' }
Start-Process -FilePath $url
