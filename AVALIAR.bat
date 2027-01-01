@echo off
setlocal
cd /d "%~dp0"
if not exist conductor.exe goto build
if exist ui\dist\app.js goto gallery
:build
powershell.exe -NoProfile -File ".\scripts\build.ps1"
if errorlevel 1 goto fail
:gallery
if not exist review\shots\x-error.png (
  powershell.exe -NoProfile -File ".\scripts\review.ps1"
  if errorlevel 1 goto fail
)
powershell.exe -NoProfile -File ".\scripts\launch.ps1" -Review
if not errorlevel 1 exit /b 0
:fail
echo Consulte docs\INSTALLATION.md.
pause
exit /b 1
