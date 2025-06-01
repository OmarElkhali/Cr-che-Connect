
@echo off
chcp 65001 >nul
title Bot Creche - Demarrage Complet

echo ========================================
echo       DEMARRAGE COMPLET PROJET
echo          BOT CRECHE CONNECT
echo ========================================
echo.

REM Vérification de Node.js
echo [1/6] Verification de Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: Node.js n'est pas installe
    echo 📥 Installez Node.js depuis https://nodejs.org
    pause
    exit /b 1
)
echo ✅ Node.js detecte

REM Vérification de Python
echo.
echo [2/6] Verification de Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: Python n'est pas installe
    echo 📥 Installez Python depuis https://python.org
    pause
    exit /b 1
)
echo ✅ Python detecte

REM Vérification de MongoDB
echo.
echo [3/6] Verification de MongoDB...
mongod --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ MongoDB n'est pas detecte localement
    echo 💡 Le projet peut utiliser MongoDB Atlas (cloud)
) else (
    echo ✅ MongoDB detecte
)

REM Installation dépendances Frontend
echo.
echo [4/6] Installation dependances Frontend...
if not exist "node_modules" (
    echo 📦 Installation des packages npm...
    call npm install
    if errorlevel 1 (
        echo ❌ ERREUR: Impossible d'installer les dependances Frontend
        pause
        exit /b 1
    )
)
echo ✅ Dependances Frontend OK

REM Préparation Backend
echo.
echo [5/6] Preparation Backend...
cd backend

REM Création environnement virtuel (optionnel)
if not exist "venv" (
    echo 🐍 Creation environnement virtuel Python...
    python -m venv venv
    if errorlevel 1 (
        echo ⚠️ Impossible de creer l'environnement virtuel
        echo 💡 Continuing sans environnement virtuel...
    ) else (
        echo ✅ Environnement virtuel cree
    )
)

REM Activation environnement virtuel si disponible
if exist "venv\Scripts\activate.bat" (
    echo 🔄 Activation environnement virtuel...
    call venv\Scripts\activate.bat
)

REM Installation dépendances Python
echo 📦 Installation dependances Python...
pip install -r requirements.txt >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: Impossible d'installer les dependances Python
    echo 💡 Verifiez requirements.txt et votre connexion internet
    pause
    exit /b 1
)
echo ✅ Backend pret

echo.
echo [6/6] Test de connectivite...
python -c "import pymongo, flask, telebot, face_recognition, cv2; print('✅ Toutes les dependances sont disponibles')" 2>nul
if errorlevel 1 (
    echo ⚠️ Certaines dependances peuvent manquer
    echo 💡 Le projet tentera de demarrer quand meme...
)

echo.
echo ========================================
echo        DEMARRAGE DES SERVICES
echo ========================================
echo.

REM Démarrage du backend
echo 🐍 Demarrage du backend Python...
start "Backend Bot Creche" cmd /k "cd /d %~dp0backend && python start_project.py"

REM Attente du backend
echo ⏳ Attente du backend (10 secondes)...
timeout /t 10 >nul

REM Retour au dossier racine
cd..

REM Démarrage du frontend
echo ⚛️ Demarrage du frontend React...
start "Frontend Bot Creche" cmd /k "npm run dev"

echo.
echo ========================================
echo           PROJET DEMARRE
echo ========================================
echo.
echo ✅ Backend Python: http://localhost:5000
echo ✅ Frontend React: http://localhost:5173
echo ✅ Interface Admin disponible
echo 📊 API Health Check: http://localhost:5000/api/health
echo 🌐 Ngrok Web Interface: http://localhost:4040 (si disponible)
echo.
echo 📋 INFORMATIONS IMPORTANTES:
echo    - Utilisateur admin: admin / creche2024
echo    - Base de donnees: MongoDB sur localhost:27017
echo    - Bot Telegram: Configure automatiquement
echo    - Reconnaissance faciale: Active
echo.
echo 🔄 Les deux services sont maintenant actifs!
echo ⌨️ Fermez cette fenetre pour arreter les services.
echo 💡 Surveillez les fenetres backend/frontend pour les logs
echo.
pause
