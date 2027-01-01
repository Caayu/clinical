param([switch]$Review,[switch]$Headless)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
function Test-LocalPanel([string]$Address, [string]$Expected) {
    try {
        $response=Invoke-WebRequest -UseBasicParsing -Uri $Address -TimeoutSec 2 -MaximumRedirection 0
        return ($response.Content -eq $Expected)
    } catch { return $false }
}
$exe = "$PWD\clinical.exe"
if ($Review -and (Test-Path -LiteralPath "$PWD\build\alpha\clinical.exe") -and (Test-Path -LiteralPath "$PWD\build\alpha\ui\dist\app.js")) {
    $exe = "$PWD\build\alpha\clinical.exe"
}
$base='http://127.0.0.1:47631'
$hasPanel=Test-LocalPanel "$base/health" 'conductor-001'
if ($Review -or (!$env:CLINICAL_PORT -and !$env:CLINICAL_HOME -and $hasPanel -and !(Test-LocalPanel "$base/candidate" 'clinical-004'))) {
    $env:CLINICAL_PORT='47634'
    $env:CLINICAL_HOME=Join-Path $env:LOCALAPPDATA 'Clinical-004-Review'
    $env:CLINICAL_REVIEW='1'
}
if (!$env:CLINICAL_PORT) { $env:CLINICAL_PORT=if($env:CONDUCTOR_PORT){$env:CONDUCTOR_PORT}else{'47631'} }
if(!$env:CLINICAL_HOME -and $env:CONDUCTOR_HOME){throw 'Set CLINICAL_HOME to an isolated destination before launching.'}
$port=[int]$env:CLINICAL_PORT
if ($port -lt 1024 -or $port -gt 65535) {throw 'Port invalid'}
$url = "http://127.0.0.1:$port"
if (!(Test-LocalPanel "$url/candidate" 'clinical-004')) {
    $arguments='serve'
    if (!$Review -and !$env:CLINICAL_HOME) {
        & $exe migrate
        if ($LASTEXITCODE -notin 0,3) { throw 'Snapshot migration failed.' }
    }
    $server = Start-Process -FilePath $exe -ArgumentList $arguments -WindowStyle Hidden -PassThru
    for ($i=0; $i -lt 30; $i++) {
        Start-Sleep -Milliseconds 150
        if (Test-LocalPanel "$url/candidate" 'clinical-004') { break }
        if ($server.HasExited) { throw "Port $port unavailable" }
    }
}
if (!(Test-LocalPanel "$url/candidate" 'clinical-004')) { throw 'Server unavailable' }
if (!$Headless) {
    Start-Process -FilePath $url
    if ($Review) { Start-Process -FilePath "$url/#usage"; Start-Process -FilePath "$PWD\review\usage.html" }
}
