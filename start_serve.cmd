@echo off

REM --- Lancer le serveur HTTP Python sur le port 8282 ---
start "" cmd /k "python -m http.server 8282"

REM --- Attendre une seconde pour laisser Python démarrer ---
timeout /t 1 >nul

REM --- Ouvrir le navigateur par défaut ---
start http://localhost:8282
