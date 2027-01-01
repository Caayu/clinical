@echo off
setlocal
cd /d "%~dp0"
if not exist conductor.exe (
  powershell.exe -NoProfile -File ".\scripts\build.ps1"
  if errorlevel 1 goto falhou
)
if not exist ui\dist\app.js (
  powershell.exe -NoProfile -File ".\scripts\build.ps1"
  if errorlevel 1 goto falhou
)
powershell.exe -NoProfile -File ".\scripts\launch.ps1"
if not errorlevel 1 exit /b 0
:falhou
echo Falha ao iniciar. Veja docs\INSTALLATION.md.
pause
exit /b 1
