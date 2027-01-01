param([switch]$Isolated)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$staging=Join-Path $PWD ("build\package-"+[guid]::NewGuid().ToString('N'))
$target=Join-Path $staging 'Clinical'
if (!(Test-Path -LiteralPath 'review\shots\x-readme.png')) { throw 'Run scripts/review.ps1 first.' }
New-Item -ItemType Directory -Force -Path "$target\scripts","$target\ui" | Out-Null
$exe = if ($Isolated) { 'build\alpha\clinical.exe' } else { 'clinical.exe' }
Copy-Item -LiteralPath $exe,START-CLINICAL.bat,REVIEW.bat,README.md,CHANGELOG.md,LICENSE,CONTRIBUTING.md -Destination $target -Force
# Stage tracked public materials only. Review fixtures are selected separately.
foreach ($path in (git ls-files -- docs skills examples)) {
    if ($path) {
        $destination = Join-Path $target $path
        New-Item -ItemType Directory -Force -Path (Split-Path -Parent $destination) | Out-Null
        Copy-Item -LiteralPath $path -Destination $destination
    }
}
New-Item -ItemType Directory -Force -Path "$target\review\shots" | Out-Null
Copy-Item -LiteralPath review\usage -Destination "$target\review" -Recurse
Copy-Item -LiteralPath review\usage.html,review\index.html,review\demo.html -Destination "$target\review"
foreach ($size in 1366,1920,2560) {
    foreach ($variant in 'a','b','n') {
        foreach ($screen in 0..9) { Copy-Item -LiteralPath "review\shots\$size-$variant-$screen.png" -Destination "$target\review\shots" }
    }
}
foreach ($theme in 'day','night') {
    foreach ($item in 'vitals','registry','inspection','events','tree','timeline','conflicts','gpu','search') {
        Copy-Item -LiteralPath "review\shots\x-$theme-$item.png" -Destination "$target\review\shots"
    }
}
foreach ($state in 'performance','pulse','drawer','events','board','tree','palette','compare','pair','editor','empty','error','brand','social','readme','logoA','logoB','logoC','logoD','logoE','banner','cli') {
    Copy-Item -LiteralPath "review\shots\x-$state.png" -Destination "$target\review\shots"
}
Copy-Item -LiteralPath scripts\launch.ps1 -Destination "$target\scripts" -Force
New-Item -ItemType Directory -Force -Path "$target\ui\dist" | Out-Null
Copy-Item -LiteralPath ui\dist\index.html,ui\dist\app.css,ui\dist\app.js,ui\dist\app.svg -Destination "$target\ui\dist"
New-Item -ItemType Directory -Force -Path "$target\ui\src\fonts" | Out-Null
Copy-Item -LiteralPath ui\src\fonts\OFL.txt -Destination "$target\ui\src\fonts"
Copy-Item -LiteralPath PROGRESS.md,AGENTS.md,CLAUDE.md -Destination $target -Force
$notices=Join-Path $target 'licenses'
New-Item -ItemType Directory -Force -Path $notices | Out-Null
foreach ($module in 'react','react-dom','scheduler','lucide-react','tailwindcss','@fontsource-variable/inter') {
    $name=$module.Replace('/','-')
    Copy-Item -LiteralPath "ui\node_modules\$module\LICENSE" -Destination "$notices\$name.txt" -Force
}
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
$blood=Split-Path -Parent (Split-Path -Parent (Get-Command blood.exe).Source)
Copy-Item -LiteralPath "$blood\LICENSE" -Destination "$notices\blood.txt" -Force
Copy-Item -LiteralPath "$blood\THIRD-PARTY-NOTICES.md" -Destination $notices -Force
Copy-Item -LiteralPath ui\src\fonts\OFL.txt -Destination "$notices\openmono.txt"
if (Get-ChildItem -LiteralPath $target -Recurse -File -Force | Where-Object Name -Match '(\.sqlite|\.db$|\.env|\.log$|\.pfx|\.pem$|\.key$)') { throw 'Unexpected local files.' }
Compress-Archive -LiteralPath $target -DestinationPath build\Clinical-0.4.0-alpha.1-win-x64.zip -Force
