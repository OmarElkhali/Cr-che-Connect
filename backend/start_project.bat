
@echo off
chcp 65001 >nul
title Bot Creche - Startup Script

echo.
echo ========================================
echo       DEMARRAGE BOT CRECHE PROJECT
echo ========================================
echo.

REM Vérification de Python
echo [1/5] Verification de Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: Python n'est pas installe ou accessible
    echo 📥 Installez Python depuis https://python.org
    echo 💡 Assurez-vous que Python est dans le PATH
    pause
    exit /b 1
)
echo ✅ Python detecte

REM Vérification de pip
echo.
echo [2/5] Verification de pip...
pip --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: pip n'est pas accessible
    pause
    exit /b 1
)
echo ✅ pip detecte

REM Installation des dépendances
echo.
echo [3/5] Verification des dependances...
pip show flask >nul 2>&1
if errorlevel 1 (
    echo 📦 Installation des dependances Python...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ❌ ERREUR: Impossible d'installer les dependances
        echo 💡 Verifiez votre connexion internet et les permissions
        pause
        exit /b 1
    )
)
echo ✅ Dependances Python OK

REM Vérification de MongoDB
echo.
echo [4/5] Verification de MongoDB...
mongod --version >nul 2>&1
if errorlevel 1 (
    echo ⚠️ MongoDB n'est pas installe ou accessible
    echo 📥 Installez MongoDB Community: https://www.mongodb.com/try/download/community
    echo 💡 Ou utilisez MongoDB Atlas (cloud)
    echo.
    choice /c YN /m "Continuer sans MongoDB local (Y/N)?"
    if errorlevel 2 exit /b 1
) else (
    echo ✅ MongoDB detecte
)

REM Création des dossiers
echo.
echo [5/5] Creation des dossiers...
if not exist "data\db" mkdir "data\db"
if not exist "persons" mkdir "persons"
if not exist "temp" mkdir "temp"
echo ✅ Dossiers crees

echo.
echo 🚀 Demarrage du projet...
echo 📊 Monitorer sur http://localhost:5000/api/health
echo 🌐 Interface admin sur http://localhost:3000
echo ⌨️ Appuyez sur Ctrl+C pour arreter
echo.

REM Démarrer le projet
python start_project.py

echo.
echo 🔄 Le projet s'est arrete
echo 📝 Verifiez les logs ci-dessus pour plus d'informations
echo.
pause
