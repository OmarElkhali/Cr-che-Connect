
@echo off
title Bot Creche - Startup Script

echo ========================================
echo       DEMARRAGE BOT CRECHE PROJECT
echo ========================================
echo.

echo Verification de Python...
python --version >nul 2>&1
if errorlevel 1 (
    echo ERREUR: Python n'est pas installe ou accessible
    echo Installez Python depuis https://python.org
    pause
    exit /b 1
)
echo ✓ Python detecte

echo.
echo Verification des dependances...
pip show flask >nul 2>&1
if errorlevel 1 (
    echo Installation des dependances...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ERREUR: Impossible d'installer les dependances
        pause
        exit /b 1
    )
)
echo ✓ Dependances OK

echo.
echo Creation des dossiers...
if not exist "data\db" mkdir "data\db"
if not exist "persons" mkdir "persons"
echo ✓ Dossiers crees

echo.
echo Demarrage du projet...
python start_project.py

echo.
echo Appuyez sur une touche pour fermer...
pause >nul
