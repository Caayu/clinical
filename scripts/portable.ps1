# Run from a clean Windows CI checkout after scripts/build.ps1.
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$stage = Join-Path ([IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
$root = Join-Path $stage 'Clinical'
$archive = Join-Path $PWD 'build\Clinical-0.4.0-alpha.1-win-x64.zip'
New-Item -ItemType Directory -Force -Path (Split-Path $archive),"$root\scripts","$root\ui\dist","$root\licenses","$root\docs" | Out-Null
try {
    Copy-Item -LiteralPath clinical.exe,START-CLINICAL.bat,LICENSE -Destination $root
    Copy-Item -LiteralPath scripts\launch.ps1 -Destination "$root\scripts"
    Copy-Item -LiteralPath docs\INSTALLATION.md,docs\USAGE.md -Destination "$root\docs"
    foreach ($asset in 'app.css','app.js','app.svg','index.html') {
        Copy-Item -LiteralPath "ui\dist\$asset" -Destination "$root\ui\dist"
    }
    Copy-Item -LiteralPath ui\src\fonts\OFL.txt -Destination "$root\licenses\openmono.txt"
    foreach ($module in 'react','react-dom','scheduler','lucide-react','tailwindcss','@fontsource-variable/inter') {
        $name = $module.Replace('/','-')
        Copy-Item -LiteralPath "ui\node_modules\$module\LICENSE" -Destination "$root\licenses\$name.txt"
    }
    $blood = Split-Path -Parent (Split-Path -Parent (Get-Command blood.exe).Source)
    Copy-Item -LiteralPath "$blood\LICENSE" -Destination "$root\licenses\blood.txt"
    Copy-Item -LiteralPath "$blood\THIRD-PARTY-NOTICES.md" -Destination "$root\licenses"
    Compress-Archive -LiteralPath $root -DestinationPath $archive -Force
    $hash = (Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash.ToLowerInvariant()
    "$hash  $(Split-Path -Leaf $archive)" | Set-Content -LiteralPath "$archive.sha256" -Encoding ascii
    Expand-Archive -LiteralPath $archive -DestinationPath "$stage\test"
    $env:CLINICAL_HOME = "$stage\home"
    $env:CLINICAL_ROOT = "$stage\empty"
    New-Item -ItemType Directory -Path $env:CLINICAL_ROOT | Out-Null
    $env:CLINICAL_PORT = '48797'
    Push-Location "$stage\test\Clinical"
    try {
        & .\scripts\launch.ps1 -Headless
        $panel = Invoke-WebRequest 'http://127.0.0.1:48797/' -UseBasicParsing
        if ($panel.StatusCode -ne 200 -or $panel.Content -notmatch 'app.js') { throw 'Dashboard check failed' }
        foreach ($asset in 'app.js','app.css') {
            if ((Invoke-WebRequest "http://127.0.0.1:48797/$asset" -UseBasicParsing).StatusCode -ne 200) { throw "Missing $asset" }
        }
    } finally {
        & .\clinical.exe stop
        Pop-Location
    }
    Write-Output "Portable ZIP validated. SHA256 $hash"
} finally {
    Remove-Item -LiteralPath $stage -Recurse -Force -ErrorAction SilentlyContinue
}
