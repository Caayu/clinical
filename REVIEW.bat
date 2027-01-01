@echo off
setlocal
cd /d "%~dp0"
if exist build\alpha\ui\dist\app.js if exist build\alpha\clinical.exe goto gallery
if not exist clinical.exe goto build
if exist ui\dist\app.js goto gallery
:build
powershell.exe -NoProfile -File ".\scripts\build.ps1"
if errorlevel 1 goto fail
:gallery
if not exist review\shots\x-performance.png (
  powershell.exe -NoProfile -File ".\scripts\review.ps1"
  if errorlevel 1 goto fail
)
if not exist review\usage\1366-day-0.png (
  node scripts\usage-review.mjs
  if errorlevel 1 goto fail
)
powershell.exe -NoProfile -File ".\scripts\launch.ps1" -Review
if not errorlevel 1 exit /b 0
:fail
echo See docs\INSTALLATION.md.
pause
exit /b 1
