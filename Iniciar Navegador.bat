@echo off
title Aion2 - Mejora (navegador)
cd /d "%~dp0"
start "Aion2 Mejora (servidor web)" cmd /c "node server.js"
timeout /t 2 /nobreak >nul
start "" http://localhost:3210
