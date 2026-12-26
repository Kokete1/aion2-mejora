@echo off
title Aion2 - Mejora (Overlay)
cd /d "%~dp0"
if not exist "node_modules\electron\dist\electron.exe" (
  echo Instalando dependencias por primera vez...
  call npm install
)
if not exist "node_modules\koffi\package.json" (
  echo Instalando dependencia de captura de paquetes...
  call npm install
)
start "" "%~dp0node_modules\electron\dist\electron.exe" "%~dp0."
