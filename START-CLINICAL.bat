@echo off
setlocal
cd /d "%~dp0"
if not exist clinical.exe (
  powershell.exe -NoProfile -File ".\scripts\build.ps1"
  if errorlevel 1 goto fail
)
if not exist ui\dist\app.js (
  powershell.exe -NoProfile -File ".\scripts\build.ps1"
  if errorlevel 1 goto fail
)
powershell.exe -NoProfile -File ".\scripts\launch.ps1"
if not errorlevel 1 exit /b 0
:fail
echo Startup failed. See docs\INSTALLATION.md.
pause
exit /b 1
