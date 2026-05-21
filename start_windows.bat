@echo off
:: ============================================================
::  SGIS — Installation & Démarrage  (Windows)
::  Compatible Python 3.10 / 3.11 / 3.12 / 3.13 / 3.14
:: ============================================================
chcp 65001 > nul
setlocal EnableDelayedExpansion

echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║   SGIS — Marsa Maroc  v1.0                   ║
echo  ║   Installation et demarrage                  ║
echo  ╚══════════════════════════════════════════════╝
echo.

:: ─── Vérifier Python ───────────────────────────────────────
python --version > nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERREUR] Python non trouve. Installez Python depuis https://python.org
    pause & exit /b 1
)

for /f "tokens=2" %%v in ('python --version 2^>^&1') do set PYVER=%%v
echo  Python detecte : %PYVER%

:: ─── Vérifier Node.js ──────────────────────────────────────
node --version > nul 2>&1
if %errorlevel% neq 0 (
    echo  [ERREUR] Node.js non trouve. Installez Node.js depuis https://nodejs.org
    pause & exit /b 1
)
echo  Node.js detecte : OK

echo.
echo  [1/4] Installation du backend Flask...
cd /d "%~dp0backend"

:: Upgrade pip silencieusement
python -m pip install --upgrade pip --quiet

:: Installer les dépendances (sans les optionnelles commentées)
echo       ^> Installation des packages Python (peut prendre 1-2 min)...
python -m pip install flask flask-cors flask-sqlalchemy flask-jwt-extended werkzeug requests python-dotenv "Pillow>=10.4.0" PyPDF2 "qrcode[pil]" --quiet

if %errorlevel% neq 0 (
    echo  [ERREUR] Echec installation Python. Voir message ci-dessus.
    pause & exit /b 1
)
echo       > Packages Python installes avec succes

:: Créer .env si absent
if not exist ".env" (
    copy ".env.example" ".env" > nul
    echo       > Fichier .env cree depuis .env.example
)

echo.
echo  [2/4] Demarrage du backend Flask (port 5000)...
start "SGIS Backend" cmd /k "cd /d "%~dp0backend" && python app.py"
timeout /t 3 /nobreak > nul

echo.
echo  [3/4] Installation du frontend React...
cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo       ^> Installation npm (premiere fois, ~2 min)...
    call npm install --silent
    if %errorlevel% neq 0 (
        echo  [ERREUR] Echec npm install.
        pause & exit /b 1
    )
)

echo.
echo  [4/4] Demarrage du frontend React (port 3000)...
start "SGIS Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

timeout /t 5 /nobreak > nul

echo.
echo  ╔══════════════════════════════════════════════╗
echo  ║   Application demarree !                     ║
echo  ╠══════════════════════════════════════════════╣
echo  ║   Frontend  ^>  http://localhost:3000         ║
echo  ║   Backend   ^>  http://localhost:5000/api     ║
echo  ╠══════════════════════════════════════════════╣
echo  ║   COMPTES DEMO :                             ║
echo  ║   RH        rh@marsaMaroc.ma / admin123      ║
echo  ║   Stagiaire k.alaoui@gmail.com / stagiaire123║
echo  ║   Encadrant m.karimi@marsaMaroc.ma / enc123  ║
echo  ╚══════════════════════════════════════════════╝
echo.
echo  Deux fenetres de terminal ont ete ouvertes.
echo  Fermez-les pour arreter les serveurs.
echo.
pause
