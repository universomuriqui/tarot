@echo off
chcp 65001 >nul
title Entrecartas
cd /d "%~dp0"
where node >nul 2>nul || (echo Este computador precisa do Node.js para abrir o jogo: https://nodejs.org & pause & exit /b 1)
node ferramentas\servir.mjs --abrir
if errorlevel 1 pause
