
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

app = Flask(__name__)
CORS(app)

# Configuration Telegram
TOKEN = "8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI"
bot = telebot.TeleBot(TOKEN)

# Configuration MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['creche_bot']
collection = db['enfants']
logs_collection = db['logs']
users_collection = db['users']

# Variable globale pour l'URL ngrok
current_ngrok_url = None

# Variables globales pour la reconnaissance faciale
known_faces = []
classNames = []

def load_images():
    """Charger les images pour la reconnaissance faciale"""
    global known_faces, classNames
    known_faces = []
    classNames = []
    
    persons_path = 'persons'
    if not os.path.exists(persons_path):
        os.makedirs(persons_path)
        return
    
    for filename in os.listdir(persons_path):
        if filename.lower().endswith(('.png', '.jpg', '.jpeg')):
            img_path = os.path.join(persons_path, filename)
            img = face_recognition.load_image_file(img_path)
            encodings = face_recognition.face_encodings(img)
            
            if encodings:
                known_faces.append(encodings[0])
                classNames.append(os.path.splitext(filename)[0])

def log_event(event_type, message, child_name=None, chat_id=None, status='success', details=None):
    """Logger un événement dans la base de données"""
    try:
        log_entry = {
            '_id': str(uuid.uuid4()),
            'timestamp': datetime.now().isoformat(),
            'type': event_type,
            'message': message,
            'childName': child_name,
            'chatId': chat_id,
            'status': status,
            'details': details
        }
        logs_collection.insert_one(log_entry)
    except Exception as e:
        print(f"Erreur lors de l'enregistrement du log: {e}")

def hash_password(password):
    """Hash du mot de passe"""
    return hashlib.sha256(password.encode()).hexdigest()

def check_ngrok_and_update_webhook():
    """Vérifier ngrok et mettre à jour le webhook automatiquement"""
    global current_ngrok_url
    try:
        response = requests.get('http://localhost:4040/api/tunnels', timeout=5)
        if response.status_code == 200:
            tunnels = response.json().get('tunnels', [])
            if tunnels:
                new_url = tunnels[0]['public_url']
                if new_url != current_ngrok_url:
                    current_ngrok_url = new_url
                    webhook_url = f"{new_url}/{TOKEN}"
                    
                    # Mettre à jour le webhook Telegram
                    bot.remove_webhook()
                    bot.set_webhook(url=webhook_url)
                    
                    log_event('webhook_updated', f'Webhook mis à jour: {webhook_url}')
                    print(f"Webhook mis à jour automatiquement: {webhook_url}")
                    return True
    except Exception as e:
        print(f"Erreur lors de la vérification ngrok: {e}")
    return False

def ngrok_monitor():
    """Monitorer ngrok en arrière-plan"""
    while True:
        check_ngrok_and_update_webhook()
        time.sleep(30)  # Vérifier toutes les 30 secondes

# Démarrer le monitoring ngrok
ngrok_thread = threading.Thread(target=ngrok_monitor, daemon=True)
ngrok_thread.start()

# Charger les images au démarrage
load_images()

# API Endpoints

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'success': True, 'message': 'Backend connecté'})

@app.route('/api/auth/login', methods=['POST'])
def login():
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            return jsonify({'error': 'Données manquantes'}), 400
        
        # Vérifier admin par défaut
        if username == "admin" and password == "creche2024":
            return jsonify({
                'success': True,
                'user': {
                    'username': 'admin',
                    'userType': 'admin',
                    'email': 'admin@creche.com'
                },
                'token': 'admin_token'
            })
        
        # Vérifier utilisateur en base
        user = users_collection.find_one({
            'username': username,
            'password': hash_password(password),
            'status': 'approved'
        })
        
        if user:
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
            return jsonify({'error': 'Identifiants incorrects ou compte non approuvé'}), 401
            
    except Exception as e:
        print(f"Erreur login: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/auth/register', methods=['POST'])
def register():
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
            'password': hash_password(password),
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
    try:
        users = list(users_collection.find())
        for user in users:
            user['_id'] = str(user['_id'])
            user.pop('password', None)  # Ne pas retourner le mot de passe
        return jsonify(users)
    except Exception as e:
        print(f"Erreur get_users: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>/status', methods=['PUT'])
def update_user_status(user_id):
    try:
        data = request.get_json()
        status = data.get('status')
        
        users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {'status': status}}
        )
        
        log_event('user_status_updated', f'Statut utilisateur mis à jour: {status}')
        return jsonify({'success': True})
        
    except Exception as e:
        print(f"Erreur update_user_status: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['PUT'])
def update_user(user_id):
    try:
        data = request.get_json()
        
        update_data = {}
        if 'username' in data:
            update_data['username'] = data['username']
        if 'email' in data:
            update_data['email'] = data['email']
        if 'password' in data:
            update_data['password'] = hash_password(data['password'])
        if 'userType' in data:
            update_data['userType'] = data['userType']
        
        users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        
        return jsonify({'success': True})
        
    except Exception as e:
        print(f"Erreur update_user: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        users_collection.delete_one({'_id': ObjectId(user_id)})
        log_event('user_deleted', f'Utilisateur supprimé: {user_id}')
        return jsonify({'success': True})
    except Exception as e:
        print(f"Erreur delete_user: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/ngrok/status', methods=['GET'])
def get_ngrok_status():
    try:
        response = requests.get('http://localhost:4040/api/tunnels', timeout=5)
        if response.status_code == 200:
            tunnels = response.json().get('tunnels', [])
            if tunnels:
                return jsonify({
                    'success': True,
                    'url': tunnels[0]['public_url'],
                    'webhook': f"{tunnels[0]['public_url']}/{TOKEN}"
                })
        return jsonify({'success': False, 'message': 'Ngrok non disponible'})
    except Exception as e:
        print(f"Erreur ngrok_status: {e}")
        return jsonify({'success': False, 'message': str(e)})

@app.route('/api/project/status', methods=['GET'])
def get_project_status():
    try:
        # Vérifier les services réels
        services = {}
        
        # MongoDB
        try:
            client.admin.command('ping')
            services['mongodb'] = 'running'
        except:
            services['mongodb'] = 'stopped'
        
        # Backend Flask (toujours running si on répond)
        services['backend'] = 'running'
        
        # Ngrok
        try:
            response = requests.get('http://localhost:4040/api/tunnels', timeout=2)
            services['ngrok'] = 'running' if response.status_code == 200 else 'stopped'
        except:
            services['ngrok'] = 'stopped'
        
        return jsonify({'services': services})
        
    except Exception as e:
        print(f"Erreur project_status: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children', methods=['GET'])
def get_children():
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
            
            for photo in photos:
                if photo.filename:
                    # Sauvegarder dans le dossier persons
                    filename = f"{nom_enfant}_{len(photo_names)}.jpg"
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
    try:
        data = request.get_json()
        
        collection.update_one(
            {'_id': ObjectId(child_id)},
            {'$set': data}
        )
        
        return jsonify({'success': True})
        
    except Exception as e:
        print(f"Erreur update_child: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/children/<child_id>', methods=['DELETE'])
def delete_child(child_id):
    try:
        collection.delete_one({'_id': ObjectId(child_id)})
        
        # Recharger les images
        load_images()
        
        log_event('child_deleted', f'Enfant supprimé: {child_id}')
        return jsonify({'success': True})
        
    except Exception as e:
        print(f"Erreur delete_child: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/logs', methods=['GET'])
def get_logs():
    try:
        logs = list(logs_collection.find().sort('timestamp', -1).limit(50))
        for log in logs:
            if '_id' in log:
                log['_id'] = str(log['_id'])
        return jsonify(logs)
    except Exception as e:
        print(f"Erreur get_logs: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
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
        
        return jsonify({
            'totalChildren': total_children,
            'imagesProcessedToday': images_today,
            'successRate': round(success_rate, 1),
            'botStatus': 'online',
            'lastActivity': datetime.now().isoformat()
        })
        
    except Exception as e:
        print(f"Erreur get_stats: {e}")
        return jsonify({'error': str(e)}), 500

@app.route('/api/folders/process', methods=['POST'])
def process_folder():
    try:
        files = request.files.getlist('images')
        if not files:
            return jsonify({'error': 'Aucune image fournie'}), 400
        
        results = []
        processed_count = 0
        
        for file in files:
            try:
                # Sauvegarder temporairement
                temp_path = f"temp_{file.filename}"
                file.save(temp_path)
                
                # Traitement de reconnaissance faciale
                img = cv2.imread(temp_path)
                rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
                face_locations = face_recognition.face_locations(rgb_img)
                face_encodings = face_recognition.face_encodings(rgb_img, face_locations)
                
                if face_encodings:
                    for encoding in face_encodings:
                        matches = face_recognition.compare_faces(known_faces, encoding)
                        if any(matches):
                            match_index = np.argmin(face_recognition.face_distance(known_faces, encoding))
                            child_name = classNames[match_index]
                            
                            # Trouver le parent
                            parent_data = collection.find_one({"nom_enfant": child_name})
                            if parent_data:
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
                                
                                log_event('match_found', f'Enfant {child_name} identifié et photo envoyée', child_name, parent_data["chat_id"])
                            else:
                                results.append({
                                    'file': file.filename,
                                    'child': child_name,
                                    'status': 'no_parent'
                                })
                        else:
                            results.append({
                                'file': file.filename,
                                'status': 'no_match'
                            })
                else:
                    results.append({
                        'file': file.filename,
                        'status': 'no_face'
                    })
                
                # Nettoyer le fichier temporaire
                os.remove(temp_path)
                
            except Exception as e:
                results.append({
                    'file': file.filename,
                    'status': 'error',
                    'error': str(e)
                })
        
        log_event('folder_processed', f'{processed_count} photos traitées et envoyées')
        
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
    try:
        # Recharger les images
        load_images()
        log_event('bot_restarted', 'Bot redémarré manuellement')
        return jsonify({'success': True, 'message': 'Bot redémarré avec succès'})
    except Exception as e:
        print(f"Erreur restart_bot: {e}")
        return jsonify({'success': False, 'message': str(e)})

# Handlers Telegram
@bot.message_handler(commands=['start'])
def start_message(message):
    bot.reply_to(message, "Bonjour ! Envoyez-moi une photo et je vais identifier l'enfant.")

@bot.message_handler(content_types=['photo'])
def handle_photo(message):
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
        
        if face_encodings:
            for encoding in face_encodings:
                matches = face_recognition.compare_faces(known_faces, encoding)
                if any(matches):
                    match_index = np.argmin(face_recognition.face_distance(known_faces, encoding))
                    child_name = classNames[match_index]
                    
                    # Trouver le parent
                    parent_data = collection.find_one({"nom_enfant": child_name})
                    if parent_data:
                        # Envoyer au parent
                        with open(temp_path, 'rb') as photo:
                            bot.send_photo(
                                parent_data["chat_id"],
                                photo,
                                caption=f"Photo de {child_name} prise aujourd'hui ! 📸"
                            )
                        
                        log_event('match_found', f'Enfant {child_name} identifié et photo envoyée', child_name, parent_data["chat_id"])
                        bot.reply_to(message, f"Photo de {child_name} envoyée au parent !")
                    else:
                        bot.reply_to(message, f"Enfant {child_name} reconnu mais pas de parent associé.")
                else:
                    log_event('error', 'Aucun enfant identifié', status='warning')
                    bot.reply_to(message, "Désolé, je ne reconnais pas cet enfant.")
        else:
            log_event('error', 'Aucun visage détecté dans l\'image', status='warning')
            bot.reply_to(message, "Aucun visage détecté dans l'image.")
        
        # Nettoyer
        os.remove(temp_path)
        
    except Exception as e:
        print(f"Erreur handle_photo: {e}")
        log_event('error', f'Erreur traitement photo: {str(e)}', status='error')
        bot.reply_to(message, "Erreur lors du traitement de l'image.")

if __name__ == '__main__':
    print("Démarrage du backend Bot Crèche...")
    print("API disponible sur http://localhost:5000")
    print("Monitoring ngrok automatique activé")
    
    # Vérification initiale de ngrok
    check_ngrok_and_update_webhook()
    
    # Démarrer le bot Telegram en arrière-plan
    def start_bot():
        try:
            bot.polling(none_stop=True)
        except Exception as e:
            print(f"Erreur bot Telegram: {e}")
    
    bot_thread = threading.Thread(target=start_bot, daemon=True)
    bot_thread.start()
    
    app.run(host='0.0.0.0', port=5000, debug=True)
