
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

# ... keep existing code (face recognition functions and image loading)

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

# API Endpoints pour la gestion des utilisateurs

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
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>/status', methods=['PUT'])
def update_user_status():
    try:
        from bson import ObjectId
        data = request.get_json()
        status = data.get('status')
        
        users_collection.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': {'status': status}}
        )
        
        log_event('user_status_updated', f'Statut utilisateur mis à jour: {status}')
        return jsonify({'success': True})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['PUT'])
def update_user():
    try:
        from bson import ObjectId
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
        return jsonify({'error': str(e)}), 500

@app.route('/api/users/<user_id>', methods=['DELETE'])
def delete_user():
    try:
        from bson import ObjectId
        users_collection.delete_one({'_id': ObjectId(user_id)})
        log_event('user_deleted', f'Utilisateur supprimé: {user_id}')
        return jsonify({'success': True})
    except Exception as e:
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
        return jsonify({'error': str(e)}), 500

# ... keep existing code (other endpoints and bot handlers)

if __name__ == '__main__':
    print("Démarrage du backend Bot Crèche...")
    print("API disponible sur http://localhost:5000")
    print("Monitoring ngrok automatique activé")
    
    # Vérification initiale de ngrok
    check_ngrok_and_update_webhook()
    
    app.run(host='0.0.0.0', port=5000, debug=True)
