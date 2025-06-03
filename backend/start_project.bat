
@echo off
chcp 65001 >nul
title Bot Creche V2.0 - Backend Auto-Config

echo.
echo ========================================
echo     DEMARRAGE BACKEND BOT CRECHE V2.0
echo        AUTO-CONFIGURATION ACTIVE
echo ========================================
echo.

REM Vérification de Python
echo [1/4] Verification de Python...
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
echo [2/4] Verification de pip...
pip --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERREUR: pip n'est pas accessible
    pause
    exit /b 1
)
echo ✅ pip detecte

REM Installation/Vérification des dépendances
echo.
echo [3/4] Installation/Verification dependances automatique...
pip install -r requirements.txt --quiet --disable-pip-version-check
if errorlevel 1 (
    echo ❌ ERREUR: Impossible d'installer les dependances
    echo 💡 Verifiez votre connexion internet et les permissions
    pause
    exit /b 1
)
echo ✅ Dependances Python OK

REM Initialisation complète si nécessaire
echo.
echo [4/4] Initialisation complete automatique...
if not exist "init_status.json" (
    echo 🔧 Premiere initialisation - Configuration complete...
    python init_complete.py
    if errorlevel 1 (
        echo ⚠️ Probleme initialisation - Continue quand meme...
    ) else (
        echo ✅ Initialisation complete reussie
    )
) else (
    echo ✅ Systeme deja initialise
)

echo.
echo 🚀 Demarrage du backend avec auto-configuration...
echo 📊 API Health: http://localhost:5000/api/health
echo 🌐 Interface admin: http://localhost:3000
echo 🔧 Auto-config ngrok, MongoDB et webhook active
echo ⌨️ Appuyez sur Ctrl+C pour arreter
echo.

REM Démarrer le projet avec gestion améliorée
python start_project.py

echo.
echo 🔄 Le backend s'est arrete
echo 📝 Verifiez les logs ci-dessus pour plus d'informations
echo 💡 Tous les services ont ete arretes proprement
echo.
pause
