$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$target=Join-Path $PWD 'build\Conductor'
New-Item -ItemType Directory -Force -Path "$target\scripts","$target\ui" | Out-Null
Copy-Item -LiteralPath conductor.exe,INICIAR-CONDUCTOR.bat,README.md,CHANGELOG.md -Destination $target -Force
Copy-Item -LiteralPath docs,skills,examples -Destination $target -Recurse -Force
Copy-Item -LiteralPath scripts\launch.ps1 -Destination "$target\scripts" -Force
Copy-Item -LiteralPath ui\dist -Destination "$target\ui" -Recurse -Force
Compress-Archive -LiteralPath $target -DestinationPath build\Conductor-win-x64.zip -Force
