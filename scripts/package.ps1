$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$target=Join-Path $PWD 'build\Conductor'
New-Item -ItemType Directory -Force -Path "$target\scripts","$target\ui" | Out-Null
Copy-Item -LiteralPath conductor.exe,INICIAR-CONDUCTOR.bat,README.md,CHANGELOG.md -Destination $target -Force
Copy-Item -LiteralPath docs,skills,examples -Destination $target -Recurse -Force
Copy-Item -LiteralPath scripts\launch.ps1 -Destination "$target\scripts" -Force
Copy-Item -LiteralPath ui\dist -Destination "$target\ui" -Recurse -Force
Copy-Item -LiteralPath PROGRESSO.md,AGENTS.md,CLAUDE.md -Destination $target -Force
$notices=Join-Path $target 'licenses'
New-Item -ItemType Directory -Force -Path $notices | Out-Null
foreach ($module in 'react','react-dom','scheduler','lucide-react','tailwindcss','@fontsource-variable/inter','@fontsource/ibm-plex-mono') {
    $name=$module.Replace('/','-')
    Copy-Item -LiteralPath "ui\node_modules\$module\LICENSE" -Destination "$notices\$name.txt" -Force
}
$env:PATH="$env:LOCALAPPDATA\Programs\Blood\bin;$env:PATH"
$blood=Split-Path -Parent (Split-Path -Parent (Get-Command blood.exe).Source)
Copy-Item -LiteralPath "$blood\LICENSE" -Destination "$notices\blood.txt" -Force
Copy-Item -LiteralPath "$blood\THIRD-PARTY-NOTICES.md" -Destination $notices -Force
Compress-Archive -LiteralPath $target -DestinationPath build\Conductor-win-x64.zip -Force
