
#!/bin/bash

# Couleurs pour l'affichage
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}      DEMARRAGE BOT CRECHE PROJECT${NC}"
echo -e "${BLUE}========================================${NC}"
echo

# Vérification de Python
echo -e "${YELLOW}Vérification de Python...${NC}"
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}✗ Python3 n'est pas installé${NC}"
    echo -e "${RED}Installez Python3 depuis https://python.org${NC}"
    exit 1
fi
echo -e "${GREEN}✓ Python3 détecté${NC}"

# Vérification de pip
echo -e "${YELLOW}Vérification de pip...${NC}"
if ! command -v pip3 &> /dev/null; then
    echo -e "${RED}✗ pip3 n'est pas installé${NC}"
    exit 1
fi
echo -e "${GREEN}✓ pip3 détecté${NC}"

# Installation des dépendances
echo -e "${YELLOW}Vérification des dépendances...${NC}"
if ! pip3 show flask > /dev/null 2>&1; then
    echo -e "${YELLOW}Installation des dépendances...${NC}"
    pip3 install -r requirements.txt
    if [ $? -ne 0 ]; then
        echo -e "${RED}✗ Erreur lors de l'installation des dépendances${NC}"
        exit 1
    fi
fi
echo -e "${GREEN}✓ Dépendances OK${NC}"

# Création des dossiers
echo -e "${YELLOW}Création des dossiers...${NC}"
mkdir -p data/db
mkdir -p persons
echo -e "${GREEN}✓ Dossiers créés${NC}"

# Rendre le script Python exécutable
chmod +x start_project.py

echo
echo -e "${BLUE}Démarrage du projet...${NC}"
echo -e "${YELLOW}Appuyez sur Ctrl+C pour arrêter tous les services${NC}"
echo

# Démarrer le projet
python3 start_project.py

echo -e "${BLUE}Projet arrêté${NC}"
