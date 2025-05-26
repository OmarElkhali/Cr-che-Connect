
# Backend Bot Crèche

## Installation

1. Installer les dépendances Python :
```bash
pip install -r requirements.txt
```

2. Démarrer MongoDB :
```bash
mongod
```

3. Configurer la base de données :
```bash
python setup_database.py
```

4. Démarrer le backend :
```bash
python app.py
```

## Configuration

- Le backend démarre sur `http://localhost:5000`
- MongoDB sur `mongodb://localhost:27017/`
- Dossier `persons/` pour les photos de référence

## Endpoints API

- `GET /api/health` - Test de connexion
- `GET /api/children` - Liste des enfants
- `POST /api/children` - Ajouter un enfant
- `PUT /api/children/<id>` - Modifier un enfant  
- `DELETE /api/children/<id>` - Supprimer un enfant
- `GET /api/logs` - Historique des logs
- `GET /api/stats` - Statistiques système
- `POST /api/bot/restart` - Redémarrer le bot

## Utilisation

1. Placez les photos des enfants dans le dossier `persons/`
2. Lancez `setup_database.py` pour configurer
3. Démarrez le backend avec `python app.py`
4. L'interface admin React se connectera automatiquement
