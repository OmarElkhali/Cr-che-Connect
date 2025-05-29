
# Backend Bot Crèche

## Installation Rapide

### Windows
```bash
# Double-cliquer sur start_project.bat
# OU en ligne de commande :
start_project.bat
```

### Linux/Mac
```bash
chmod +x start_project.sh
./start_project.sh
```

### Manuel
```bash
pip install -r requirements.txt
python start_project.py
```

## Installation Détaillée

1. **Installer les dépendances Python :**
```bash
pip install -r requirements.txt
```

2. **Démarrer MongoDB :**
```bash
mongod --dbpath data/db
```

3. **Configurer la base de données :**
```bash
python setup_database.py
```

4. **Démarrer le backend :**
```bash
python app.py
```

## Configuration

- **Backend :** `http://localhost:5000`
- **MongoDB :** `mongodb://localhost:27017/`
- **Interface Admin :** `http://localhost:3000`
- **Dossier photos :** `persons/`

## Nouvelles Fonctionnalités

### 🔐 Authentification Admin
- Login sécurisé avec JWT
- Session persistante
- Identifiants par défaut : `admin` / `creche2024`

### 📁 Upload de Dossiers
- Upload de dossiers entiers de photos
- Traitement automatique de plusieurs images
- Prévisualisation des photos

### 🔧 Gestionnaire de Projet
- Démarrage/arrêt automatisé des services
- Surveillance de l'état des services
- Scripts de build et test intégrés

### 📊 Logs Avancés
- Pagination des logs (10-100 par page)
- Filtrage par type et statut
- Suppression sélective (10, 25, 50 logs)
- Export CSV
- Actualisation automatique

### 🌐 Intégration Ngrok
- Démarrage automatique de ngrok
- Génération d'URL webhook Telegram
- Interface de gestion intégrée
- Copie automatique des URLs

### 🔔 Notifications
- Notifications visuelles et sonores
- Types : succès, erreur, avertissement, info
- Contrôle du son activé/désactivé
- Durée personnalisable

### ⚠️ Confirmations
- Pop-ups de confirmation pour actions critiques
- Suppression sécurisée des enfants
- Redémarrage des services
- Nettoyage des logs

## Endpoints API

- `GET /api/health` - Test de connexion
- `GET /api/children` - Liste des enfants
- `POST /api/children` - Ajouter un enfant (avec upload de dossier)
- `PUT /api/children/<id>` - Modifier un enfant  
- `DELETE /api/children/<id>` - Supprimer un enfant
- `GET /api/logs` - Historique des logs
- `GET /api/stats` - Statistiques système
- `POST /api/bot/restart` - Redémarrer le bot

## Scripts de Démarrage

### Automatique (Recommandé)
```bash
# Windows
start_project.bat

# Linux/Mac
./start_project.sh

# Python direct
python start_project.py
```

Le script automatique :
- ✅ Vérifie les dépendances
- ✅ Démarre MongoDB
- ✅ Configure la base de données
- ✅ Lance le backend Flask
- ✅ Démarre ngrok (optionnel)
- ✅ Gère l'arrêt propre avec Ctrl+C

### Build et Test
```bash
# Test du backend
python -m pytest

# Setup base de données
python setup_database.py

# Test connexion MongoDB
python -c "from pymongo import MongoClient; MongoClient().admin.command('ping'); print('MongoDB OK')"
```

## Utilisation Interface Admin

1. **Connexion :** Utilisez `admin` / `creche2024`
2. **Gestion Projet :** Onglet "Projet" pour contrôler les services
3. **Upload Dossier :** Onglet "Upload Dossier" pour ajouter plusieurs photos
4. **Logs Avancés :** Onglet "Logs" avec pagination et filtres
5. **Ngrok :** Onglet "Ngrok" pour exposer le serveur public
6. **Paramètres :** Configuration avancée du système

## Dépannage

### MongoDB ne démarre pas
```bash
# Créer le dossier de données
mkdir -p data/db
# Démarrer avec chemin spécifique
mongod --dbpath ./data/db
```

### Port déjà utilisé
```bash
# Trouver le processus utilisant le port 5000
lsof -i :5000
# Tuer le processus
kill -9 <PID>
```

### Ngrok non trouvé
1. Télécharger depuis https://ngrok.com/download
2. Ajouter au PATH système
3. Créer un compte gratuit si nécessaire

### Reconnaissance faciale
- Assurez-vous que `dlib` est installé
- Utilisez des photos bien éclairées
- Un seul visage par photo recommandé

## Support

- Interface Admin complète avec notifications
- Logs détaillés pour le débogage
- Scripts automatisés pour le déploiement
- Documentation intégrée dans l'interface
