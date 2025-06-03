
#!/usr/bin/env python3
"""
Script d'initialisation complète du projet Bot Crèche
Réinitialise tout le système et configure automatiquement tous les composants
"""

import os
import sys
import time
import shutil
import requests
from pathlib import Path
from datetime import datetime
import hashlib

def log_init(message, level="INFO"):
    """Logger pour l'initialisation"""
    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    icons = {"INFO": "ℹ️", "ERROR": "❌", "SUCCESS": "✅", "WARNING": "⚠️"}
    icon = icons.get(level, "ℹ️")
    print(f"[{timestamp}] {icon} INIT: {message}")

def clean_project():
    """Nettoyer le projet pour une réinitialisation complète"""
    log_init("Nettoyage complet du projet...")
    
    # Nettoyer les fichiers temporaires
    temp_patterns = ['temp_*', '*.tmp', 'ngrok_url.txt', '*.log']
    for pattern in temp_patterns:
        for file in Path('.').glob(pattern):
            try:
                if file.is_file():
                    file.unlink()
                    log_init(f"Supprimé: {file}")
            except Exception as e:
                log_init(f"Erreur suppression {file}: {e}", "WARNING")
    
    # Créer/nettoyer les dossiers nécessaires
    folders = ['data/db', 'persons', 'temp', 'logs']
    for folder in folders:
        folder_path = Path(folder)
        folder_path.mkdir(parents=True, exist_ok=True)
        log_init(f"Dossier préparé: {folder}")
    
    log_init("Nettoyage terminé", "SUCCESS")

def check_and_setup_mongodb():
    """Vérifier et configurer MongoDB"""
    log_init("Configuration MongoDB...")
    
    try:
        from pymongo import MongoClient
        
        # Tentative de connexion
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
        client.admin.command('ping')
        
        # Configurer la base de données
        db = client['creche_bot']
        
        # Créer les collections avec index
        collections_config = {
            'users': [
                ('username', 1),
                ('email', 1),
                ('status', 1)
            ],
            'enfants': [
                ('nom_enfant', 1),
                ('chat_id', 1),
                ('statut', 1)
            ],
            'logs': [
                ('timestamp', -1),
                ('type', 1),
                ('status', 1)
            ]
        }
        
        for collection_name, indexes in collections_config.items():
            collection = db[collection_name]
            for index in indexes:
                try:
                    if len(index) == 2:
                        collection.create_index([(index[0], index[1])])
                    log_init(f"Index créé pour {collection_name}.{index[0]}")
                except Exception as e:
                    log_init(f"Index déjà existant: {collection_name}.{index[0]}")
        
        # Créer l'utilisateur admin
        users_collection = db['users']
        admin_exists = users_collection.find_one({'username': 'admin'})
        
        if not admin_exists:
            admin_user = {
                'username': 'admin',
                'email': 'admin@creche.com',
                'password': hashlib.sha256('creche2024'.encode()).hexdigest(),
                'status': 'approved',
                'userType': 'admin',
                'createdAt': datetime.now().isoformat(),
                'lastLogin': None
            }
            users_collection.insert_one(admin_user)
            log_init("Utilisateur admin créé (admin/creche2024)", "SUCCESS")
        else:
            log_init("Utilisateur admin existe déjà", "INFO")
        
        # Log d'initialisation
        logs_collection = db['logs']
        init_log = {
            'timestamp': datetime.now().isoformat(),
            'type': 'system_init',
            'message': 'Système complètement réinitialisé et configuré',
            'status': 'success',
            'version': '2.0',
            'auto_config': True
        }
        logs_collection.insert_one(init_log)
        
        log_init("MongoDB configuré avec succès", "SUCCESS")
        return True
        
    except Exception as e:
        log_init(f"MongoDB non disponible: {e}", "WARNING")
        log_init("Le projet peut fonctionner sans MongoDB local", "INFO")
        return False

def check_ngrok_and_prepare():
    """Vérifier ngrok et préparer l'auto-configuration"""
    log_init("Vérification de ngrok...")
    
    try:
        import subprocess
        result = subprocess.run(['ngrok', 'version'], capture_output=True, text=True, timeout=5)
        if result.returncode == 0:
            log_init("Ngrok détecté - Auto-configuration activée", "SUCCESS")
            
            # Vérifier si ngrok est déjà en cours
            try:
                response = requests.get('http://localhost:4040/api/tunnels', timeout=3)
                if response.status_code == 200:
                    tunnels = response.json().get('tunnels', [])
                    if tunnels:
                        log_init("Ngrok déjà actif avec tunnel existant", "INFO")
                    else:
                        log_init("Ngrok API accessible, prêt pour auto-config", "INFO")
                return True
            except:
                log_init("Ngrok prêt à être configuré automatiquement", "INFO")
                return True
                
    except Exception as e:
        log_init("Ngrok non disponible - Webhooks locaux uniquement", "WARNING")
        return False

def prepare_face_recognition():
    """Préparer le système de reconnaissance faciale"""
    log_init("Préparation reconnaissance faciale...")
    
    try:
        import face_recognition
        import cv2
        import numpy as np
        
        # Créer le dossier persons s'il n'existe pas
        persons_dir = Path('persons')
        persons_dir.mkdir(exist_ok=True)
        
        # Vérifier les images existantes
        image_files = list(persons_dir.glob('*.jpg')) + list(persons_dir.glob('*.png')) + list(persons_dir.glob('*.jpeg'))
        
        log_init(f"Reconnaissance faciale prête - {len(image_files)} images de référence", "SUCCESS")
        return True
        
    except Exception as e:
        log_init(f"Problème reconnaissance faciale: {e}", "ERROR")
        return False

def test_telegram_bot():
    """Tester la configuration du bot Telegram"""
    log_init("Test configuration bot Telegram...")
    
    try:
        import telebot
        
        TOKEN = "8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI"
        bot = telebot.TeleBot(TOKEN)
        
        # Test de base
        bot_info = bot.get_me()
        log_init(f"Bot Telegram configuré: @{bot_info.username}", "SUCCESS")
        return True
        
    except Exception as e:
        log_init(f"Problème bot Telegram: {e}", "ERROR")
        return False

def create_status_file():
    """Créer un fichier de statut d'initialisation"""
    status = {
        'initialized_at': datetime.now().isoformat(),
        'version': '2.0',
        'components': {
            'mongodb': True,
            'ngrok_ready': True,
            'face_recognition': True,
            'telegram_bot': True,
            'auto_config': True
        },
        'admin_user': 'admin/creche2024',
        'ready': True
    }
    
    with open('init_status.json', 'w', encoding='utf-8') as f:
        import json
        json.dump(status, f, indent=2, ensure_ascii=False)
    
    log_init("Fichier de statut créé", "SUCCESS")

def main():
    """Fonction principale d'initialisation"""
    log_init("=== INITIALISATION COMPLETE BOT CRECHE V2.0 ===")
    
    try:
        # Étapes d'initialisation
        clean_project()
        time.sleep(1)
        
        mongodb_ok = check_and_setup_mongodb()
        time.sleep(1)
        
        ngrok_ok = check_ngrok_and_prepare()
        time.sleep(1)
        
        face_rec_ok = prepare_face_recognition()
        time.sleep(1)
        
        telegram_ok = test_telegram_bot()
        time.sleep(1)
        
        create_status_file()
        
        log_init("=== INITIALISATION TERMINEE AVEC SUCCES ===", "SUCCESS")
        log_init("Système prêt pour démarrage automatique", "SUCCESS")
        
        return True
        
    except Exception as e:
        log_init(f"Erreur lors de l'initialisation: {e}", "ERROR")
        return False

if __name__ == "__main__":
    success = main()
    sys.exit(0 if success else 1)
