@echo off
title 8SYSTEM Study Studio
cd /d "%~dp0"
echo Dang khoi dong 8SYSTEM Study Studio (http://127.0.0.1:4173)...
start "" "http://127.0.0.1:4173"
node server.mjs
pause
