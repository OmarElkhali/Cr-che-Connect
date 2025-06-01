
#!/usr/bin/env python3
"""
Script de configuration de la base de données MongoDB pour Bot Crèche
"""

from pymongo import MongoClient
from datetime import datetime
import hashlib
import os

def hash_password(password):
    """Hash du mot de passe"""
    return hashlib.sha256(password.encode()).hexdigest()

def setup_database():
    """Configurer la base de données MongoDB"""
    try:
        print("🔗 Connexion à MongoDB...")
        client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
        
        # Test de connexion
        client.admin.command('ping')
        print("✅ Connexion MongoDB réussie")
        
        # Créer la base de données
        db = client['creche_bot']
        
        # Collections
        users_collection = db['users']
        children_collection = db['enfants']
        logs_collection = db['logs']
        
        # Créer l'utilisateur admin par défaut
        print("👨‍💼 Configuration utilisateur admin...")
        admin_exists = users_collection.find_one({'username': 'admin'})
        if not admin_exists:
            admin_user = {
                'username': 'admin',
                'email': 'admin@creche.com',
                'password': hash_password('creche2024'),
                'status': 'approved',
                'userType': 'admin',
                'createdAt': datetime.now().isoformat()
            }
            users_collection.insert_one(admin_user)
            print("✅ Utilisateur admin créé")
        else:
            print("ℹ️ Utilisateur admin existe déjà")
        
        # Créer des index pour optimiser les performances
        print("📊 Création des index...")
        
        # Index pour les utilisateurs
        users_collection.create_index([('username', 1)], unique=True)
        users_collection.create_index([('email', 1)], unique=True)
        
        # Index pour les enfants
        children_collection.create_index([('nom_enfant', 1)])
        children_collection.create_index([('chat_id', 1)])
        
        # Index pour les logs
        logs_collection.create_index([('timestamp', -1)])
        logs_collection.create_index([('type', 1)])
        
        print("✅ Index créés")
        
        # Créer les dossiers nécessaires
        print("📁 Création des dossiers...")
        os.makedirs('data/db', exist_ok=True)
        os.makedirs('persons', exist_ok=True)
        os.makedirs('temp', exist_ok=True)
        print("✅ Dossiers créés")
        
        # Log de configuration
        log_entry = {
            'timestamp': datetime.now().isoformat(),
            'type': 'system_setup',
            'message': 'Base de données configurée avec succès',
            'status': 'success'
        }
        logs_collection.insert_one(log_entry)
        
        print("🎉 Base de données configurée avec succès !")
        return True
        
    except Exception as e:
        print(f"❌ Erreur configuration base de données: {e}")
        return False

if __name__ == "__main__":
    setup_database()
