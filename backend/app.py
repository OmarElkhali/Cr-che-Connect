import telebot
import face_recognition
import os
import cv2
import numpy as np
from pymongo import MongoClient
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
import uuid
import base64
import requests
import hashlib
import threading
import time
from bson import ObjectId
import json

app = Flask(__name__)
CORS(app)

# Configuration Telegram
TOKEN = "8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI"
bot = telebot.TeleBot(TOKEN)

# Configuration MongoDB avec auto-retry
client = None
db = None
collection = None
logs_collection = None
users_collection = None

def init_mongodb_connection():
    """Initialiser la connexion MongoDB avec retry automatique"""
    global client, db, collection, logs_collection, users_collection
    
    max_retries = 5
    for attempt in range(max_retries):
        try:
            print(f"🔗 Tentative connexion MongoDB ({attempt + 1}/{max_retries})...")
            client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=3000)
            client.admin.command('ping')
            
            db = client['creche_bot']
            collection = db['enfants']
            logs_collection = db['logs']
            users_collection = db['users']
            
            print("✅ Connexion MongoDB réussie")
            
            # Auto-setup de la base de données
            auto_setup_database()
            return True
            
        except Exception as e:
            print(f"❌ Erreur connexion MongoDB (tentative {attempt + 1}): {e}")
            if attempt < max_retries - 1:
                time.sleep(2)
            else:
                print("⚠️ MongoDB non disponible - Mode dégradé")
                return False
    return False

def auto_setup_database():
    """Configuration automatique de la base de données"""
    if not client:
        return
        
    try:
        print("🔧 Auto-configuration base de données...")
        
        # Créer les index optimisés
        try:
            users_collection.create_index([('username', 1)], unique=True)
            users_collection.create_index([('email', 1)], unique=True)
            collection.create_index([('nom_enfant', 1)])
            collection.create_index([('chat_id', 1)])
            logs_collection.create_index([('timestamp', -1)])
            logs_collection.create_index([('type', 1)])
            print("✅ Index de base de données créés")
        except Exception:
            print("ℹ️ Index déjà existants")
        
        # Créer l'utilisateur admin automatiquement
        admin_exists = users_collection.find_one({'username': 'admin'})
        if not admin_exists:
            admin_user = {
                'username': 'admin',
                'email': 'admin@creche.com',
                'password': hashlib.sha256('creche2024'.encode()).hexdigest(),
                'status': 'approved',
                'userType': 'admin',
                'createdAt': datetime.now().isoformat(),
                'autoCreated': True
            }
            users_collection.insert_one(admin_user)
            print("✅ Utilisateur admin auto-créé (admin/creche2024)")
        
        # Log de configuration
        log_entry = {
            'timestamp': datetime.now().isoformat(),
            'type': 'auto_setup',
            'message': 'Base de données auto-configurée au démarrage',
            'status': 'success',
            'version': '2.0'
        }
        logs_collection.insert_one(log_entry)
        
        print("✅ Auto-configuration base de données terminée")
        
    except Exception as e:
        print(f"❌ Erreur auto-configuration: {e}")

# Variables globales pour ngrok et reconnaissance faciale
current_ngrok_url = None
webhook_configured = False
known_faces = []
classNames = []

def load_images():
    """Charger les images pour la reconnaissance faciale avec amélioration"""
    global known_faces, classNames
    known_faces = []
    classNames = []
    
    persons_path = 'persons'
    if not os.path.exists(persons_path):
        os.makedirs(persons_path)
        print("📁 Dossier 'persons' créé")
        return
    
    loaded_count = 0
    for filename in os.listdir(persons_path):
        if filename.lower().endswith(('.png', '.jpg', '.jpeg')):
            img_path = os.path.join(persons_path, filename)
            try:
                img = face_recognition.load_image_file(img_path)
                encodings = face_recognition.face_encodings(img)
                
                if encodings:
                    known_faces.append(encodings[0])
                    classNames.append(os.path.splitext(filename)[0])
                    loaded_count += 1
                    print(f"✅ Image chargée: {filename}")
                else:
                    print(f"⚠️ Aucun visage dans: {filename}")
            except Exception as e:
                print(f"❌ Erreur chargement {filename}: {e}")
    
    print(f"📸 {loaded_count} images de référence chargées")

def enhanced_ngrok_monitor():
    """Monitoring ngrok amélioré avec auto-configuration webhook"""
    global current_ngrok_url, webhook_configured
    
    while True:
        try:
            # Vérifier si ngrok est disponible
            response = requests.get('http://localhost:4040/api/tunnels', timeout=5)
            if response.status_code == 200:
                tunnels = response.json().get('tunnels', [])
                if tunnels:
                    new_url = tunnels[0]['public_url']
                    
                    # Si l'URL a changé ou webhook pas configuré
                    if new_url != current_ngrok_url or not webhook_configured:
                        current_ngrok_url = new_url
                        webhook_url = f"{new_url}/{TOKEN}"
                        
                        try:
                            # Configuration webhook améliorée
                            bot.remove_webhook()
                            time.sleep(2)
                            
                            webhook_result = bot.set_webhook(
                                url=webhook_url,
                                max_connections=100,
                                allowed_updates=['message']
                            )
                            
                            if webhook_result:
                                webhook_configured = True
                                log_event('webhook_auto_updated', f'Webhook auto-configuré: {webhook_url}')
                                print(f"🔗 Webhook auto-configuré: {webhook_url}")
                                
                                # Sauvegarder l'URL
                                with open('ngrok_url.txt', 'w') as f:
                                    f.write(current_ngrok_url)
                            else:
                                print("❌ Échec configuration webhook")
                                webhook_configured = False
                                
                        except Exception as e:
                            print(f"❌ Erreur configuration webhook: {e}")
                            webhook_configured = False
                            
                else:
                    if current_ngrok_url:
                        print("⚠️ Ngrok tunnel fermé")
                        current_ngrok_url = None
                        webhook_configured = False
            else:
                if current_ngrok_url:
                    print("⚠️ Ngrok non accessible")
                    current_ngrok_url = None
                    webhook_configured = False
                    
        except Exception as e:
            if current_ngrok_url:
                print(f"⚠️ Perte connexion ngrok: {e}")
                current_ngrok_url = None
                webhook_configured = False
        
        time.sleep(10)  # Vérifier toutes les 10 secondes

def log_event(event_type, message, child_name=None, chat_id=None, status='success', details=None):
    """Logger un événement dans la base de données avec fallback"""
    if not client:
        print(f"[LOG] {event_type}: {message}")
        return
        
    try:
        log_entry = {
            '_id': str(uuid.uuid4()),
            'timestamp': datetime.now().isoformat(),
            'type': event_type,
            'message': message,
            'childName': child_name,
            'chatId': chat_id,
            'status': status,
            'details': details,
            'version': '2.0'
        }
        logs_collection.insert_one(log_entry)
        print(f"✅ Log: {message}")
    except Exception as e:
        print(f"❌ Erreur log: {e}")

# Initialisation au démarrage
print("🚀 Initialisation Backend Bot Crèche V2.0...")
mongodb_ready = init_mongodb_connection()
load_images()

# Démarrer le monitoring ngrok amélioré
print("🔄 Démarrage monitoring ngrok automatique...")
ngrok_thread = threading.Thread(target=enhanced_ngrok_monitor, daemon=True)
ngrok_thread.start()

# Configuration initiale ngrok
time.sleep(2)
try:
    response = requests.get('http://localhost:4040/api/tunnels', timeout=3)
    if response.status_code == 200:
        tunnels = response.json().get('tunnels', [])
        if tunnels:
            current_ngrok_url = tunnels[0]['public_url']
            print(f"🌐 Ngrok détecté: {current_ngrok_url}")
        else:
            print("⚠️ Ngrok disponible mais aucun tunnel actif")
    else:
        print("⚠️ Ngrok non disponible au démarrage")
except:
    print("⚠️ Ngrok non accessible au démarrage")

# API Endpoints améliorés

@app.route('/api/health', methods=['GET'])
def health_check():
    """Test de santé de l'API amélioré"""
    try:
        mongo_status = "connected" if client else "disconnected"
        ngrok_status = "active" if current_ngrok_url else "inactive"
        
        return jsonify({
            'success': True, 
            'message': 'Backend Bot Crèche V2.0 - Auto-configuré',
            'mongodb': mongo_status,
            'ngrok': ngrok_status,
            'ngrok_url': current_ngrok_url,
            'webhook_configured': webhook_configured,
            'face_recognition_ready': len(known_faces) > 0,
            'images_loaded': len(known_faces),
            'version': '2.0',
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    """Authentification utilisateur"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'error': 'Données manquantes'}), 400
        
        # Vérifier utilisateur en base
        user = users_collection.find_one({
            'username': username,
            'password': hashlib.sha256(password.encode()).hexdigest(),
            'status': 'approved'
        })
        
        if user:
            log_event('user_login', f'Connexion utilisateur: {username}')
            return jsonify({
                'success': True,
                'user': {
                    'id': str(user['_id']),
                    'username': user['username'],
                    'email': user['email'],
                    'userType': user.get('userType', 'user')
                },
                'token': str(user['_id'])
            })
        else:
            log_event('login_failed', f'Échec connexion: {username}', status='error')
            return jsonify({'error': 'Identifiants incorrects ou compte non approuvé'}), 401
            
    except Exception as e:
        print(f"Erreur login: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/register', methods=['POST'])
def register():
    """Inscription utilisateur"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        data = request.get_json()
        username = data.get('username')
        email = data.get('email')
        password = data.get('password')
        
        if not username or not email or not password:
            return jsonify({'error': 'Données manquantes'}), 400
        
        # Vérifier si l'utilisateur existe
        existing_user = users_collection.find_one({
            '$or': [{'username': username}, {'email': email}]
        })
        
        if existing_user:
            return jsonify({'error': 'Nom d\'utilisateur ou email déjà utilisé'}), 400
        
        # Créer l'utilisateur
        user_data = {
            'username': username,
            'email': email,
            'password': hashlib.sha256(password.encode()).hexdigest(),
            'status': 'pending',
            'userType': 'user',
            'createdAt': datetime.now().isoformat()
        }
        
        result = users_collection.insert_one(user_data)
        log_event('user_registered', f'Nouvel utilisateur enregistré: {username}')
        
        return jsonify({'success': True, 'message': 'Compte créé en attente d\'approbation'})
        
    except Exception as e:
        print(f"Erreur register: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users', methods=['GET'])
def get_users():
    """Récupérer tous les utilisateurs"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        users = list(users_collection.find())
        for user in users:
            user['_id'] = str(user['_id'])
            user.pop('password', None)
        return jsonify(users)
    except Exception as e:
        print(f"Erreur get_users: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>/status', methods=['PUT'])
def update_user_status(user_id):
    """Mettre à jour le statut d'un utilisateur"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        data = request.get_json()
        status = data.get('status')
        
        result = users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {'status': status, 'updatedAt': datetime.now().isoformat()}}
        )
        
        if result.modified_count > 0:
            log_event('user_status_updated', f'Statut utilisateur mis à jour: {status}')
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Utilisateur non trouvé'}), 404
        
    except Exception as e:
        print(f"Erreur update_user_status: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['PUT'])
def update_user(user_id):
    """Mettre à jour un utilisateur"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        data = request.get_json()
        
        update_data = {'updatedAt': datetime.now().isoformat()}
        if 'username' in data:
            update_data['username'] = data['username']
        if 'email' in data:
            update_data['email'] = data['email']
        if 'password' in data:
            update_data['password'] = hashlib.sha256(data['password'].encode()).hexdigest()
        if 'userType' in data:
            update_data['userType'] = data['userType']
        
        result = users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        
        if result.modified_count > 0:
            log_event('user_updated', f'Utilisateur mis à jour: {user_id}')
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Utilisateur non trouvé'}), 404
        
    except Exception as e:
        print(f"Erreur update_user: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    """Supprimer un utilisateur"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        result = users_collection.delete_one({'_id': ObjectId(user_id)})
        if result.deleted_count > 0:
            log_event('user_deleted', f'Utilisateur supprimé: {user_id}')
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Utilisateur non trouvé'}), 404
    except Exception as e:
        print(f"Erreur delete_user: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ngrok/status', methods=['GET'])
def get_ngrok_status():
    """Récupérer le statut de ngrok amélioré"""
    try:
        if current_ngrok_url:
            return jsonify({
                'success': True,
                'url': current_ngrok_url,
                'webhook': f"{current_ngrok_url}/{TOKEN}",
                'webhook_configured': webhook_configured,
                'status': 'active',
                'auto_configured': True
            })
        else:
            # Vérifier en temps réel
            response = requests.get('http://localhost:4040/api/tunnels', timeout=3)
            if response.status_code == 200:
                tunnels = response.json().get('tunnels', [])
                if tunnels:
                    return jsonify({
                        'success': True,
                        'url': tunnels[0]['public_url'],
                        'webhook': f"{tunnels[0]['public_url']}/{TOKEN}",
                        'webhook_configured': False,
                        'status': 'detected',
                        'message': 'Ngrok détecté, configuration en cours...'
                    })
            
            return jsonify({
                'success': False, 
                'message': 'Ngrok non disponible - Démarrez ngrok avec: ngrok http 5000', 
                'status': 'inactive'
            })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e), 'status': 'error'})

@app.route('/api/system/reinit', methods=['POST'])
def reinitialize_system():
    """Réinitialiser complètement le système"""
    try:
        global current_ngrok_url, webhook_configured
        
        log_event('system_reinit_start', 'Début réinitialisation système')
        
        # Réinitialiser ngrok
        current_ngrok_url = None
        webhook_configured = False
        
        # Recharger les images
        load_images()
        
        # Reconnecter MongoDB si nécessaire
        if not client:
            init_mongodb_connection()
        
        # Tester le bot
        try:
            bot_info = bot.get_me()
            bot_status = f"Bot actif: @{bot_info.username}"
        except Exception as e:
            bot_status = f"Bot erreur: {str(e)}"
        
        log_event('system_reinit_complete', 'Système réinitialisé avec succès')
        
        return jsonify({
            'success': True,
            'message': 'Système complètement réinitialisé',
            'mongodb': client is not None,
            'images_loaded': len(known_faces),
            'bot_status': bot_status,
            'timestamp': datetime.now().isoformat()
        })
        
    except Exception as e:
        log_event('system_reinit_error', f'Erreur réinitialisation: {str(e)}', status='error')
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/project/status', methods=['GET'])
def get_project_status():
    """Récupérer le statut du projet"""
    try:
        services = {}
        
        # MongoDB
        try:
            if client:
                client.admin.command('ping')
                services['mongodb'] = 'running'
            else:
                services['mongodb'] = 'stopped'
        except:
            services['mongodb'] = 'stopped'
        
        # Backend Flask
        services['backend'] = 'running'
        
        # Ngrok
        try:
            response = requests.get('http://localhost:4040/api/tunnels', timeout=2)
            services['ngrok'] = 'running' if response.status_code == 200 else 'stopped'
        except:
            services['ngrok'] = 'stopped'
        
        # Bot Telegram
        try:
            bot_info = bot.get_me()
            services['telegram_bot'] = 'running' if bot_info else 'stopped'
        except:
            services['telegram_bot'] = 'stopped'
        
        return jsonify({
            'services': services,
            'timestamp': datetime.now().isoformat(),
            'database_connected': client is not None
        })
        
    except Exception as e:
        print(f"Erreur project_status: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children', methods=['GET'])
def get_children():
    """Récupérer tous les enfants"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        children = list(collection.find())
        for child in children:
            child['_id'] = str(child['_id'])
        return jsonify(children)
    except Exception as e:
        print(f"Erreur get_children: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children', methods=['POST'])
def add_child():
    """Ajouter un enfant"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        nom_enfant = request.form.get('nom_enfant')
        chat_id = request.form.get('chat_id')
        
        if not nom_enfant or not chat_id:
            return jsonify({'error': 'Données manquantes'}), 400
        
        child_data = {
            'nom_enfant': nom_enfant,
            'chat_id': chat_id,
            'statut': 'actif',
            'date_ajout': datetime.now().isoformat()
        }
        
        # Gérer les photos
        if 'photos' in request.files:
            photos = request.files.getlist('photos')
            photo_names = []
            
            for i, photo in enumerate(photos):
                if photo.filename:
                    # Sauvegarder dans le dossier persons
                    filename = f"{nom_enfant}_{i}.jpg"
                    photo_path = os.path.join('persons', filename)
                    photo.save(photo_path)
                    photo_names.append(filename)
            
            child_data['photos'] = photo_names
        
        result = collection.insert_one(child_data)
        child_data['_id'] = str(result.inserted_id)
        
        # Recharger les images pour la reconnaissance
        load_images()
        
        log_event('child_added', f'Enfant ajouté: {nom_enfant}')
        return jsonify(child_data)
        
    except Exception as e:
        print(f"Erreur add_child: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children/<child_id>', methods=['PUT'])
def update_child(child_id):
    """Mettre à jour un enfant"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        data = request.get_json()
        data['updatedAt'] = datetime.now().isoformat()
        
        result = collection.update_one(
            {'_id': ObjectId(child_id)},
            {'$set': data}
        )
        
        if result.modified_count > 0:
            log_event('child_updated', f'Enfant mis à jour: {child_id}')
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Enfant non trouvé'}), 404
        
    except Exception as e:
        print(f"Erreur update_child: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children/<child_id>', methods=['DELETE'])
def delete_child(child_id):
    """Supprimer un enfant"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        # Récupérer les infos avant suppression
        child = collection.find_one({'_id': ObjectId(child_id)})
        
        result = collection.delete_one({'_id': ObjectId(child_id)})
        
        if result.deleted_count > 0:
            # Supprimer les photos associées
            if child and 'photos' in child:
                for photo in child['photos']:
                    photo_path = os.path.join('persons', photo)
                    if os.path.exists(photo_path):
                        os.remove(photo_path)
            
            # Recharger les images
            load_images()
            
            log_event('child_deleted', f'Enfant supprimé: {child_id}')
            return jsonify({'success': True})
        else:
            return jsonify({'error': 'Enfant non trouvé'}), 404
        
    except Exception as e:
        print(f"Erreur delete_child: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/logs', methods=['GET'])
def get_logs():
    """Récupérer les logs"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        logs = list(logs_collection.find().sort('timestamp', -1).limit(100))
        for log in logs:
            if '_id' in log:
                log['_id'] = str(log['_id'])
        return jsonify(logs)
    except Exception as e:
        print(f"Erreur get_logs: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Récupérer les statistiques"""
    if not client:
        return jsonify({
            'totalChildren': 0,
            'imagesProcessedToday': 0,
            'successRate': 0,
            'botStatus': 'offline',
            'lastActivity': datetime.now().isoformat()
        })
        
    try:
        total_children = collection.count_documents({})
        
        # Images traitées aujourd'hui
        today = datetime.now().date().isoformat()
        images_today = logs_collection.count_documents({
            'type': 'image_received',
            'timestamp': {'$regex': f'^{today}'}
        })
        
        # Taux de succès
        total_matches = logs_collection.count_documents({'type': 'match_found'})
        total_images = logs_collection.count_documents({'type': 'image_received'})
        success_rate = (total_matches / total_images * 100) if total_images > 0 else 0
        
        # Statut du bot
        try:
            bot.get_me()
            bot_status = 'online'
        except:
            bot_status = 'offline'
        
        return jsonify({
            'totalChildren': total_children,
            'imagesProcessedToday': images_today,
            'successRate': round(success_rate, 1),
            'botStatus': bot_status,
            'lastActivity': datetime.now().isoformat()
        })
        
    except Exception as e:
        print(f"Erreur get_stats: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/folders/process', methods=['POST'])
def process_folder():
    """Traiter un dossier d'images"""
    if not client:
        return jsonify({'error': 'Base de données non disponible'}), 500
        
    try:
        files = request.files.getlist('images')
        if not files:
            return jsonify({'error': 'Aucune image fournie'}), 400
        
        results = []
        processed_count = 0
        
        for file in files:
            try:
                log_event('image_received', f'Traitement image: {file.filename}')
                
                # Sauvegarder temporairement
                temp_path = f"temp_{uuid.uuid4().hex}_{file.filename}"
                file.save(temp_path)
                
                # Traitement de reconnaissance faciale
                img = cv2.imread(temp_path)
                if img is None:
                    results.append({
                        'file': file.filename,
                        'status': 'error',
                        'error': 'Impossible de lire l\'image'
                    })
                    continue
                
                rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                face_locations = face_recognition.face_locations(rgb_img)
                face_encodings = face_recognition.face_encodings(rgb_img, face_locations)
                
                if face_encodings and known_faces:
                    match_found = False
                    for encoding in face_encodings:
                        if len(known_faces) > 0:
                            matches = face_recognition.compare_faces(known_faces, encoding, tolerance=0.6)
                            if any(matches):
                                face_distances = face_recognition.face_distance(known_faces, encoding)
                                match_index = np.argmin(face_distances)
                                child_name = classNames[match_index]
                                
                                # Trouver le parent
                                parent_data = collection.find_one({"nom_enfant": child_name})
                                if parent_data:
                                    try:
                                        # Envoyer la photo au parent
                                        with open(temp_path, 'rb') as photo:
                                            bot.send_photo(
                                                parent_data["chat_id"],
                                                photo,
                                                caption=f"Photo de {child_name} prise aujourd'hui ! 📸"
                                            )
                                        
                                        results.append({
                                            'file': file.filename,
                                            'child': child_name,
                                            'status': 'sent'
                                        })
                                        processed_count += 1
                                        match_found = True
                                        
                                        log_event('match_found', f'Enfant {child_name} identifié et photo envoyée', child_name, parent_data["chat_id"])
                                        break
                                    except Exception as e:
                                        results.append({
                                            'file': file.filename,
                                            'child': child_name,
                                            'status': 'error',
                                            'error': f'Erreur envoi Telegram: {str(e)}'
                                        })
                                else:
                                    results.append({
                                        'file': file.filename,
                                        'child': child_name,
                                        'status': 'no_parent'
                                    })
                                    match_found = True
                                    break
                    
                    if not match_found:
                        results.append({
                            'file': file.filename,
                            'status': 'no_match'
                        })
                else:
                    results.append({
                        'file': file.filename,
                        'status': 'no_face' if not face_encodings else 'no_reference'
                    })
                
                # Nettoyer le fichier temporaire
                if os.path.exists(temp_path):
                    os.remove(temp_path)
                
            except Exception as e:
                results.append({
                    'file': file.filename,
                    'status': 'error',
                    'error': str(e)
                })
                if 'temp_path' in locals() and os.path.exists(temp_path):
                    os.remove(temp_path)
        
        log_event('folder_processed', f'{processed_count} photos traitées et envoyées sur {len(files)} total')
        
        return jsonify({
            'success': True,
            'results': results,
            'processed_count': processed_count,
            'total_files': len(files)
        })
        
    except Exception as e:
        print(f"Erreur process_folder: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/bot/restart', methods=['POST'])
def restart_bot():
    """Redémarrer le bot"""
    try:
        # Recharger les images
        load_images()
        
        # Tester la connexion du bot
        try:
            bot.get_me()
            bot_status = 'online'
        except Exception as e:
            bot_status = f'error: {str(e)}'
        
        log_event('bot_restarted', f'Bot redémarré - Statut: {bot_status}')
        return jsonify({
            'success': True, 
            'message': f'Bot redémarré - Statut: {bot_status}',
            'images_loaded': len(known_faces)
        })
    except Exception as e:
        print(f"Erreur restart_bot: {e}")
        return jsonify({'success': False, 'message': str(e)})

# Handlers Telegram
@bot.message_handler(commands=['start'])
def start_message(message):
    """Commande /start du bot"""
    try:
        welcome_msg = """
🤖 Bonjour ! Bot Crèche Connect V2.0 - Auto-configuré !

📸 Envoyez-moi une photo et je vais identifier l'enfant automatiquement.
👨‍👩‍👧‍👦 Les photos seront ensuite envoyées directement aux parents !

✨ Nouvelles fonctionnalités V2.0 :
- Configuration automatique
- Webhook auto-mis à jour
- Reconnaissance améliorée

ℹ️ Commandes : /start, /help
        """
        bot.reply_to(message, welcome_msg)
        log_event('bot_start', f'Commande /start de {message.from_user.username}', chat_id=str(message.chat.id))
    except Exception as e:
        print(f"❌ Erreur start_message: {e}")

@bot.message_handler(commands=['help'])
def help_message(message):
    """Commande /help du bot"""
    try:
        help_msg = """
🆘 Aide Bot Crèche Connect V2.0

📷 Comment ça marche :
1. Envoyez une photo d'un enfant
2. Je reconnais automatiquement l'enfant
3. J'envoie la photo aux parents

⚠️ Important :
- L'enfant doit être enregistré dans le système
- Une seule personne par photo pour une meilleure reconnaissance
- Photos claires et visage bien visible

💬 Support : Contactez l'administrateur de la crèche
        """
        bot.reply_to(message, help_msg)
        log_event('bot_help', f'Commande /help de {message.from_user.username}', chat_id=str(message.chat.id))
    except Exception as e:
        print(f"Erreur help_message: {e}")

@bot.message_handler(content_types=['photo'])
def handle_photo(message):
    """Traiter les photos reçues"""
    if not client:
        bot.reply_to(message, "❌ Base de données non disponible. Contactez l'administrateur.")
        return
        
    try:
        log_event('image_received', 'Image reçue via Telegram', chat_id=str(message.chat.id))
        
        # Télécharger la photo
        file_id = message.photo[-1].file_id
        file_info = bot.get_file(file_id)
        downloaded_file = bot.download_file(file_info.file_path)
        
        # Sauvegarder temporairement
        temp_path = f"temp_{file_id}.jpg"
        with open(temp_path, 'wb') as temp_file:
            temp_file.write(downloaded_file)
        
        # Reconnaissance faciale
        img = cv2.imread(temp_path)
        rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        face_locations = face_recognition.face_locations(rgb_img)
        face_encodings = face_recognition.face_encodings(rgb_img, face_locations)
        
        if face_encodings and known_faces:
            for encoding in face_encodings:
                matches = face_recognition.compare_faces(known_faces, encoding, tolerance=0.6)
                if any(matches):
                    face_distances = face_recognition.face_distance(known_faces, encoding)
                    match_index = np.argmin(face_distances)
                    child_name = classNames[match_index]
                    confidence = 1 - face_distances[match_index]
                    
                    # Trouver le parent
                    parent_data = collection.find_one({"nom_enfant": child_name})
                    if parent_data:
                        try:
                            # Envoyer au parent
                            with open(temp_path, 'rb') as photo:
                                bot.send_photo(
                                    parent_data["chat_id"],
                                    photo,
                                    caption=f"📸 Photo de {child_name} prise aujourd'hui !\n🤖 Confiance: {confidence:.1%}"
                                )
                            
                            log_event('match_found', f'Enfant {child_name} identifié et photo envoyée (confiance: {confidence:.1%})', child_name, parent_data["chat_id"])
                            bot.reply_to(message, f"✅ Photo de {child_name} envoyée au parent ! (Confiance: {confidence:.1%})")
                        except Exception as e:
                            bot.reply_to(message, f"❌ Erreur envoi photo pour {child_name}: {str(e)}")
                            log_event('error', f'Erreur envoi photo: {str(e)}', status='error')
                    else:
                        bot.reply_to(message, f"⚠️ Enfant {child_name} reconnu mais pas de parent associé.")
                        log_event('error', f'Parent non trouvé pour {child_name}', status='warning')
                    break
            else:
                log_event('error', 'Aucun enfant identifié', status='warning')
                bot.reply_to(message, "❌ Désolé, je ne reconnais pas cet enfant. Vérifiez que l'enfant est enregistré dans le système.")
        elif not face_encodings:
            log_event('error', 'Aucun visage détecté dans l\'image', status='warning')
            bot.reply_to(message, "❌ Aucun visage détecté dans l'image. Assurez-vous que le visage est bien visible.")
        else:
            log_event('error', 'Aucune référence d\'enfant dans le système', status='warning')
            bot.reply_to(message, "❌ Aucune référence d'enfant dans le système. Contactez l'administrateur.")
        
        # Nettoyer
        if os.path.exists(temp_path):
            os.remove(temp_path)
        
    except Exception as e:
        print(f"Erreur handle_photo: {e}")
        log_event('error', f'Erreur traitement photo: {str(e)}', status='error')
        bot.reply_to(message, "❌ Erreur lors du traitement de l'image. Réessayez ou contactez l'administrateur.")

@bot.message_handler(func=lambda message: True)
def handle_all_messages(message):
    """Gérer tous les autres types de messages"""
    try:
        help_msg = """
🤖 Je ne comprends que les photos !

📸 Envoyez-moi une photo pour identifier un enfant.
📋 Commandes disponibles : /start, /help
        """
        bot.reply_to(message, help_msg)
    except Exception as e:
        print(f"Erreur handle_all_messages: {e}")

def start_telegram_bot():
    """Démarrer le bot Telegram avec gestion d'erreur améliorée"""
    retry_count = 0
    max_retries = 5
    
    while retry_count < max_retries:
        try:
            print("🤖 Démarrage du bot Telegram...")
            bot.polling(none_stop=True, interval=1, timeout=30)
        except Exception as e:
            retry_count += 1
            print(f"❌ Erreur bot Telegram (tentative {retry_count}/{max_retries}): {e}")
            if retry_count < max_retries:
                wait_time = min(2 ** retry_count, 30)  # Backoff exponentiel
                print(f"⏳ Redémarrage dans {wait_time} secondes...")
                time.sleep(wait_time)
            else:
                print("❌ Impossible de démarrer le bot après plusieurs tentatives")
                break

if __name__ == '__main__':
    print("🚀 Démarrage Backend Bot Crèche V2.0 - Auto-configuré")
    print("📡 API disponible sur http://localhost:5000")
    print("🔄 Monitoring ngrok automatique activé")
    print("🤖 Auto-configuration webhook activée")
    
    # Démarrer le bot Telegram en arrière-plan
    bot_thread = threading.Thread(target=start_telegram_bot, daemon=True)
    bot_thread.start()
    
    # Message de confirmation
    log_event('backend_started', 'Backend V2.0 démarré avec auto-configuration')
    
    # Démarrer le serveur Flask
    try:
        app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
    except Exception as e:
        print(f"❌ Erreur démarrage serveur: {e}")
