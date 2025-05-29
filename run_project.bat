
@echo off
echo ========================================
echo       DEMARRAGE COMPLET PROJET
echo          BOT CRECHE CONNECT
echo ========================================
echo.

echo [1/4] Verification de Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Node.js n'est pas installe
    echo Installez Node.js depuis https://nodejs.org
    pause
    exit /b 1
)
echo ✓ Node.js detecte

echo.
echo [2/4] Verification de Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Python n'est pas installe
    echo Installez Python depuis https://python.org
    pause
    exit /b 1
)
echo ✓ Python detecte

echo.
echo [3/4] Installation dependances Frontend...
if not exist "node_modules" (
    echo Installation des packages npm...
    npm install
    if errorlevel 1 (
        echo ERREUR: Impossible d'installer les dependances Frontend
        pause
        exit /b 1
    )
)
echo ✓ Dependances Frontend OK

echo.
echo [4/4] Preparation Backend...
cd backend
if not exist "venv" (
    echo Creation environnement virtuel Python...
    python -m venv venv
)

echo Activation environnement virtuel...
call venv\Scripts\activate.bat

echo Installation dependances Python...
pip install -r requirements.txt >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Impossible d'installer les dependances Python
    pause
    exit /b 1
)
echo ✓ Backend pret

echo.
echo ========================================
echo        DEMARRAGE DES SERVICES
echo ========================================
echo.

echo Demarrage du backend Python...
start "Backend Bot Creche" cmd /k "cd /d %~dp0backend && call venv\Scripts\activate.bat && python app.py"

echo Attente du backend (5 secondes)...
timeout /t 5 >nul

cd..
echo Demarrage du frontend React...
start "Frontend Bot Creche" cmd /k "npm run dev"

echo.
echo ========================================
echo           PROJET DEMARRE
echo ========================================
echo.
echo ✓ Backend Python: http://localhost:5000
echo ✓ Frontend React: http://localhost:5173
echo ✓ Interface Admin disponible
echo.
echo Les deux services sont maintenant actifs!
echo Fermez cette fenetre pour arreter les services.
echo.
pause
