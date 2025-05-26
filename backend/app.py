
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

app = Flask(__name__)
CORS(app)  # Permet les requêtes depuis le frontend React

# Configuration Telegram
TOKEN = "8027350723:AAFqeG2zIm_hi3lUinA1tQC2VhggWIUG1eI"
bot = telebot.TeleBot(TOKEN)

# Configuration MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['creche_bot']
collection = db['enfants']
logs_collection = db['logs']

# Charger les images de référence
known_faces = []
classNames = []
path = 'persons'

def load_known_faces():
    global known_faces, classNames
    known_faces = []
    classNames = []
    
    if not os.path.exists(path):
        os.makedirs(path)
        return
    
    for cl in os.listdir(path):
        curImg = cv2.imread(f'{path}/{cl}')
        if curImg is None:
            print(f"Erreur : Image non lue {cl}")
            continue
        rgb_img = cv2.cvtColor(curImg, cv2.COLOR_BGR2RGB)
        try:
            encoding = face_recognition.face_encodings(rgb_img)[0]
            known_faces.append(encoding)
            classNames.append(os.path.splitext(cl)[0])
        except IndexError:
            print(f"Aucun visage détecté dans {cl}")

load_known_faces()
print("Images de référence chargées :", len(known_faces))

def log_event(event_type, message, child_name=None, chat_id=None, status='success', details=None):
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

# API Endpoints pour l'interface admin

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'success': True, 'message': 'Backend connecté'})

@app.route('/api/children', methods=['GET'])
def get_children():
    try:
        children = list(collection.find())
        for child in children:
            child['_id'] = str(child['_id'])
        return jsonify(children)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/children', methods=['POST'])
def add_child():
    try:
        nom_enfant = request.form.get('nom_enfant')
        chat_id = request.form.get('chat_id')
        photos = request.files.getlist('photos')
        
        if not nom_enfant or not chat_id or not photos:
            return jsonify({'error': 'Données manquantes'}), 400
        
        # Sauvegarder les photos
        photo_filenames = []
        for i, photo in enumerate(photos):
            filename = f"{nom_enfant}_{i+1}.jpg"
            photo_path = os.path.join(path, filename)
            photo.save(photo_path)
            photo_filenames.append(filename)
        
        child_data = {
            'nom_enfant': nom_enfant,
            'chat_id': chat_id,
            'photos': photo_filenames,
            'statut': 'actif',
            'date_ajout': datetime.now().isoformat()
        }
        
        result = collection.insert_one(child_data)
        child_data['_id'] = str(result.inserted_id)
        
        # Recharger les visages connus
        load_known_faces()
        
        log_event('child_added', f'Enfant {nom_enfant} ajouté', nom_enfant, chat_id)
        
        return jsonify(child_data)
    except Exception as e:
        log_event('error', f'Erreur ajout enfant: {str(e)}', status='error')
        return jsonify({'error': str(e)}), 500

@app.route('/api/children/<child_id>', methods=['PUT'])
def update_child(child_id):
    try:
        from bson import ObjectId
        data = request.get_json()
        
        collection.update_one(
            {'_id': ObjectId(child_id)},
            {'$set': data}
        )
        
        updated_child = collection.find_one({'_id': ObjectId(child_id)})
        updated_child['_id'] = str(updated_child['_id'])
        
        return jsonify(updated_child)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/children/<child_id>', methods=['DELETE'])
def delete_child(child_id):
    try:
        from bson import ObjectId
        
        # Récupérer l'enfant avant suppression
        child = collection.find_one({'_id': ObjectId(child_id)})
        
        # Supprimer les photos
        if child and 'photos' in child:
            for photo in child['photos']:
                photo_path = os.path.join(path, photo)
                if os.path.exists(photo_path):
                    os.remove(photo_path)
        
        collection.delete_one({'_id': ObjectId(child_id)})
        
        # Recharger les visages connus
        load_known_faces()
        
        if child:
            log_event('child_deleted', f'Enfant {child["nom_enfant"]} supprimé')
        
        return jsonify({'success': True})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/logs', methods=['GET'])
def get_logs():
    try:
        logs = list(logs_collection.find().sort('timestamp', -1).limit(100))
        for log in logs:
            if '_id' in log:
                log['_id'] = str(log['_id'])
        return jsonify(logs)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    try:
        total_children = collection.count_documents({})
        
        # Images traitées aujourd'hui
        today = datetime.now().strftime('%Y-%m-%d')
        images_today = logs_collection.count_documents({
            'type': 'image_received',
            'timestamp': {'$regex': f'^{today}'}
        })
        
        # Taux de succès
        total_processes = logs_collection.count_documents({'type': 'image_received'})
        successful_processes = logs_collection.count_documents({
            'type': 'match_found',
            'status': 'success'
        })
        
        success_rate = (successful_processes / total_processes * 100) if total_processes > 0 else 0
        
        stats = {
            'totalChildren': total_children,
            'imagesProcessedToday': images_today,
            'successRate': round(success_rate, 1),
            'botStatus': 'online',
            'lastActivity': datetime.now().isoformat()
        }
        
        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/bot/restart', methods=['POST'])
def restart_bot():
    try:
        # Redémarrer le bot (simulation)
        log_event('bot_restart', 'Bot redémarré manuellement')
        return jsonify({'success': True, 'message': 'Bot redémarré avec succès'})
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500

# Route pour le webhook Telegram
@app.route('/' + TOKEN, methods=['POST'])
def webhook():
    update = request.get_json()
    bot.process_new_updates([telebot.types.Update.de_json(update)])
    return 'OK', 200

@app.route('/')
def index():
    return 'Bot Crèche - Backend en cours d\'exécution'

# Gérer les images reçues par Telegram
@bot.message_handler(content_types=['photo'])
def handle_photo(message):
    try:
        log_event('image_received', 'Image reçue via Telegram', chat_id=str(message.chat.id))
        
        file_id = message.photo[-1].file_id
        file_info = bot.get_file(file_id)
        downloaded_file = bot.download_file(file_info.file_path)
        
        image_path = 'temp_image.jpg'
        with open(image_path, 'wb') as f:
            f.write(downloaded_file)
        
        img = cv2.imread(image_path)
        rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        face_locations = face_recognition.face_locations(rgb_img)
        face_encodings = face_recognition.face_encodings(rgb_img, face_locations)
        
        print("Visages détectés :", len(face_encodings))
        
        if not face_encodings:
            bot.reply_to(message, "Aucun visage détecté.")
            log_event('error', 'Aucun visage détecté dans l\'image', status='warning')
            return
        
        for encoding in face_encodings:
            matches = face_recognition.compare_faces(known_faces, encoding)
            face_distance = face_recognition.face_distance(known_faces, encoding)
            matchIndex = np.argmin(face_distance)
            
            if matches[matchIndex]:
                name = classNames[matchIndex]
                parent_data = collection.find_one({"nom_enfant": name})
                
                if parent_data:
                    parent_chat_id = parent_data["chat_id"]
                    bot.send_photo(parent_chat_id, open(image_path, 'rb'), 
                                 caption=f"Voici une photo de *{name}* prise à la crèche ! 📸")
                    bot.reply_to(message, f"Image envoyée au parent de {name}.")
                    
                    log_event('match_found', f'Enfant {name} identifié et photo envoyée', 
                             name, parent_chat_id)
                else:
                    bot.reply_to(message, f"Aucun parent trouvé pour {name}.")
                    log_event('error', f'Parent non trouvé pour {name}', name, status='error')
            else:
                bot.reply_to(message, "Aucun enfant identifié.")
                log_event('error', 'Aucun enfant identifié', status='warning')
    
    except Exception as e:
        bot.reply_to(message, f"Erreur : {str(e)}")
        log_event('error', f'Erreur traitement image: {str(e)}', status='error')

if __name__ == '__main__':
    print("Démarrage du backend Bot Crèche...")
    print("API disponible sur http://localhost:5000")
    print("Interface admin disponible sur votre frontend React")
    
    # Configuration webhook
    bot.remove_webhook()
    bot.set_webhook(url='https://0b10-105-155-232-200.ngrok-free.app/' + TOKEN)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
