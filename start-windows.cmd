@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || goto missing
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>24||(a==24&&b>=12)?0:1)" || goto missing
where npm.cmd >nul 2>nul || goto missing
if exist node_modules\.bin\next.cmd goto setup
echo Installing packages. Please keep this window open.
call npm.cmd ci --no-fund --no-audit
if errorlevel 1 goto failed
:setup
call npm.cmd run setup
if errorlevel 1 goto failed
echo Open http://127.0.0.1:3000 in your browser when the server is ready.
call npm.cmd run dev
if errorlevel 1 goto failed
exit /b
:missing
echo Please install Node.js 24.12 or later from https://nodejs.org/
pause
exit /b 1
:failed
echo Setup or launch failed. Check the message above.
pause
exit /b 1
