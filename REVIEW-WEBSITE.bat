@echo off
setlocal
cd /d "%~dp0website"
if not exist "..\ui\node_modules\.bin\vite.cmd" (
 call npm.cmd --prefix ..\ui ci --no-audit --no-fund
 if errorlevel 1 goto failed
)
if not exist "node_modules\.bin\tsc.cmd" (
 call npm.cmd ci --ignore-scripts --no-audit --no-fund
 if errorlevel 1 goto failed
)
if not exist "dist\social.png" (
 call npm.cmd run build
 if errorlevel 1 goto failed
)
if not exist "review-output\checks.json" (
 call npm.cmd test
 if errorlevel 1 goto failed
)
if not exist "review-output\items.js" (
 call npm.cmd run capture
 if errorlevel 1 goto failed
)
node tools\serve.mjs --open
exit /b %errorlevel%
:failed
echo Website review could not start. See website\README.md.
pause
exit /b 1
