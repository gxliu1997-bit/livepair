@echo off
chcp 65001 >nul
title LivePair - Family Live Photo & Motion Photo Archiver
echo ========================================================
echo   LivePair Studio (Windows Local-First Photo Archiver)
echo   100%% Offline / Zero Cloud Upload / Live Photo Pairing
echo ========================================================
cd /d "%~dp0"
node src/server.js --open
pause
