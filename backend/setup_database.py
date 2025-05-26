
from pymongo import MongoClient
import os

# Connexion à MongoDB
client = MongoClient('mongodb://localhost:27017/')
db = client['creche_bot']
collection = db['enfants']

# Dossier contenant les images des enfants
path = "persons"  

if not os.path.exists(path):
    os.makedirs(path)
    print(f"Dossier {path} créé. Ajoutez-y les photos des enfants.")

# Insérer les données
if os.listdir(path):
    for filename in os.listdir(path):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png')):
            name = os.path.splitext(filename)[0]
            
            # Vérifier si l'enfant existe déjà
            existing = collection.find_one({"nom_enfant": name})
            if existing:
                print(f"{name} existe déjà dans la base de données.")
                continue
            
            parent_chat_id = input(f"Entrez le chat_id Telegram du parent de {name} : ")
            
            data = {
                "nom_enfant": name,
                "photos": [filename],
                "chat_id": parent_chat_id,
                "statut": "actif",
                "date_ajout": "2024-01-01T00:00:00"
            }
            collection.insert_one(data)
            print(f"{name} ajouté à la base de données.")

print("Configuration de la base de données terminée.")
