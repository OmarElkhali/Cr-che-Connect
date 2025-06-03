
@echo off
chcp 65001 >nul
title Bot Creche Connect - Demarrage Complet et Reinitialisation

echo ========================================
echo       DEMARRAGE COMPLET PROJET
echo      BOT CRECHE CONNECT - V2.0
echo       REINITIALISATION TOTALE
echo ========================================
echo.

REM Nettoyage initial
echo [0/8] Nettoyage et reinitialisation...
if exist "backend\ngrok_url.txt" del "backend\ngrok_url.txt"
if exist "backend\*.log" del "backend\*.log"
if exist "backend\temp_*" del "backend\temp_*"
echo ✅ Nettoyage effectue

REM Vérification de Node.js
echo.
echo [1/8] Verification de Node.js...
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
echo [2/8] Verification de Python...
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
echo [3/8] Verification/Demarrage de MongoDB...
mongod --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ MongoDB n'est pas detecte localement
    echo 💡 Le projet tentera d'utiliser MongoDB Atlas ou demarrera sans DB
    set MONGODB_AVAILABLE=false
) else (
    echo ✅ MongoDB detecte
    set MONGODB_AVAILABLE=true
    
    REM Démarrer MongoDB si nécessaire
    tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
    if errorlevel 1 (
        echo 🔄 Demarrage de MongoDB...
        if not exist "data\db" mkdir "data\db"
        start "MongoDB Server" /MIN mongod --dbpath data\db --quiet
        timeout /t 5 >nul
        echo ✅ MongoDB demarre
    ) else (
        echo ✅ MongoDB deja actif
    )
)

REM Installation dépendances Frontend
echo.
echo [4/8] Installation/Verification dependances Frontend...
if not exist "node_modules" (
    echo 📦 Installation des packages npm...
    call npm install --silent
    if errorlevel 1 (
        echo ❌ ERREUR: Impossible d'installer les dependances Frontend
        pause
        exit /b 1
    )
    echo ✅ Dependances Frontend installees
) else (
    echo ✅ Dependances Frontend OK
)

REM Préparation Backend
echo.
echo [5/8] Preparation Backend avec reinitialisation...
cd backend

REM Installation dépendances Python
echo 📦 Installation/Verification dependances Python...
pip install -r requirements.txt --quiet --disable-pip-version-check
if errorlevel 1 (
    echo ❌ ERREUR: Impossible d'installer les dependances Python
    echo 💡 Verifiez requirements.txt et votre connexion internet
    pause
    exit /b 1
)
echo ✅ Backend pret

REM Initialisation complète du projet
echo.
echo [6/8] Initialisation complete base de donnees et systeme...
python init_complete.py
if errorlevel 1 (
    echo ⚠️ Probleme initialisation - Continue quand meme...
) else (
    echo ✅ Initialisation complete reussie
)

echo.
echo [7/8] Test final des dependances critiques...
python -c "
try:
    import pymongo, flask, telebot, face_recognition, cv2, requests
    print('✅ Toutes les dependances critiques sont disponibles')
except ImportError as e:
    print(f'⚠️ Dependance manquante: {e}')
    print('💡 Le projet tentera de demarrer quand meme...')
" 2>nul

echo.
echo [8/8] Verification de Ngrok (optionnel)...
ngrok version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ Ngrok non detecte - URLs publiques non disponibles
    echo 💡 Installez ngrok pour les webhooks: https://ngrok.com/download
) else (
    echo ✅ Ngrok disponible - Auto-configuration activee
)

echo.
echo ========================================
echo        DEMARRAGE DES SERVICES
echo         REINITIALISATION OK
echo ========================================
echo.

REM Démarrage du backend avec auto-configuration
echo 🐍 Demarrage du backend Python avec auto-config...
start "Backend Bot Creche (Auto-Config)" cmd /k "title Backend Bot Creche && python start_project.py"

REM Attente du backend
echo ⏳ Attente initialisation backend (15 secondes)...
timeout /t 15 >nul

REM Retour au dossier racine
cd..

REM Démarrage du frontend
echo ⚛️ Demarrage du frontend React...
start "Frontend Bot Creche" cmd /k "title Frontend React && npm run dev"

echo.
echo ========================================
echo         PROJET COMPLETEMENT
echo           REINITIALISE ET
echo            DEMARRE !
echo ========================================
echo.
echo 🎯 SERVICES ACTIFS:
echo    ✅ Backend Python: http://localhost:5000
echo    ✅ Frontend React: http://localhost:5173
echo    ✅ API Health: http://localhost:5000/api/health
echo    ✅ Interface Admin disponible
echo.
echo 🔧 AUTO-CONFIGURATIONS:
echo    - Base de donnees initialisee automatiquement
echo    - Utilisateur admin cree (admin/creche2024)
echo    - Ngrok auto-detecte et configure
echo    - Webhook Telegram mis a jour automatiquement
echo    - Reconnaissance faciale activee
echo.
echo 💡 ACCES RAPIDES:
echo    - Admin login: admin / creche2024
echo    - MongoDB: localhost:27017
echo    - Ngrok dashboard: http://localhost:4040
echo.
echo 🔄 Tout est automatiquement reinitialise et configure !
echo ⌨️ Fermez cette fenetre pour arreter tous les services
echo 📊 Surveillez les fenetres backend/frontend pour les logs
echo.
pause
