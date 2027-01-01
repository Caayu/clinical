$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$staging=Join-Path $PWD ("build\package-"+[guid]::NewGuid().ToString('N'))
$target=Join-Path $staging 'Conductor'
if (!(Test-Path -LiteralPath 'review\shots\x-readme.png')) { throw 'Run scripts/review.ps1 first.' }
New-Item -ItemType Directory -Force -Path "$target\scripts","$target\ui" | Out-Null
Copy-Item -LiteralPath conductor.exe,INICIAR-CONDUCTOR.bat,AVALIAR.bat,README.md,README.pt-BR.md,CHANGELOG.md,LICENSE,CONTRIBUTING.md -Destination $target -Force
Copy-Item -LiteralPath docs,skills,examples,review -Destination $target -Recurse -Force
Copy-Item -LiteralPath scripts\launch.ps1 -Destination "$target\scripts" -Force
Copy-Item -LiteralPath ui\dist -Destination "$target\ui" -Recurse -Force
Copy-Item -LiteralPath PROGRESSO.md,AGENTS.md,CLAUDE.md -Destination $target -Force
$notices=Join-Path $target 'licenses'
New-Item -ItemType Directory -Force -Path $notices | Out-Null
foreach ($module in 'react','react-dom','scheduler','lucide-react','tailwindcss') {
    $name=$module.Replace('/','-')
    Copy-Item -LiteralPath "ui\node_modules\$module\LICENSE" -Destination "$notices\$name.txt" -Force
}
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
$blood=Split-Path -Parent (Split-Path -Parent (Get-Command blood.exe).Source)
Copy-Item -LiteralPath "$blood\LICENSE" -Destination "$notices\blood.txt" -Force
Copy-Item -LiteralPath "$blood\THIRD-PARTY-NOTICES.md" -Destination $notices -Force
Copy-Item -LiteralPath ui\src\fonts\OFL.txt -Destination "$notices\openmono.txt"
if (Get-ChildItem -LiteralPath $target -Recurse -File -Force | Where-Object Name -Match '(\.sqlite|\.db$|\.env|\.log$|\.pfx|\.pem$|\.key$)') { throw 'Unexpected local files.' }
Compress-Archive -LiteralPath $target -DestinationPath build\Conductor-0.2.0-rc.1-win-x64.zip -Force
