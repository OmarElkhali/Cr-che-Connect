
#!/usr/bin/env python3
"""
Script de démarrage automatisé pour le projet Bot Crèche
Gère le démarrage de MongoDB, du backend Flask et du bot Telegram
"""

import subprocess
import sys
import time
import os
import signal
import requests
from pathlib import Path
import threading

class ProjectManager:
    def __init__(self):
        self.processes = {}
        self.project_dir = Path(__file__).parent
        self.is_running = True
        
    def log(self, message, level="INFO"):
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        icons = {"INFO": "ℹ️", "ERROR": "❌", "SUCCESS": "✅", "WARNING": "⚠️"}
        icon = icons.get(level, "ℹ️")
        print(f"[{timestamp}] {icon} {message}")
        
    def check_dependencies(self):
        """Vérifier que toutes les dépendances sont installées"""
        self.log("Vérification des dépendances Python...")
        
        required_packages = [
            'pymongo', 'flask', 'flask_cors', 'telebot', 
            'face_recognition', 'cv2', 'numpy', 'requests'
        ]
        
        missing_packages = []
        
        for package in required_packages:
            try:
                if package == 'cv2':
                    import cv2
                elif package == 'telebot':
                    import telebot
                else:
                    __import__(package)
            except ImportError:
                missing_packages.append(package)
        
        if missing_packages:
            self.log(f"Dépendances manquantes: {', '.join(missing_packages)}", "ERROR")
            self.log("Exécutez: pip install -r requirements.txt", "ERROR")
            return False
            
        self.log("Toutes les dépendances Python sont installées", "SUCCESS")
        return True
    
    def check_mongodb(self):
        """Vérifier si MongoDB est disponible"""
        self.log("Vérification de MongoDB...")
        
        try:
            from pymongo import MongoClient
            client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=3000)
            client.admin.command('ping')
            self.log("MongoDB est accessible", "SUCCESS")
            return True
        except Exception as e:
            self.log(f"MongoDB non accessible: {e}", "ERROR")
            return False
    
    def start_mongodb(self):
        """Démarrer MongoDB si nécessaire"""
        if self.check_mongodb():
            return True
            
        self.log("Tentative de démarrage de MongoDB...")
        
        try:
            # Essayer de démarrer MongoDB
            mongo_process = subprocess.Popen(
                ['mongod', '--dbpath', 'data/db', '--quiet'],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            
            self.processes['mongodb'] = mongo_process
            
            # Attendre que MongoDB soit prêt
            for i in range(15):
                if self.check_mongodb():
                    self.log("MongoDB démarré avec succès", "SUCCESS")
                    return True
                time.sleep(1)
                    
            self.log("Timeout lors du démarrage de MongoDB", "ERROR")
            return False
            
        except FileNotFoundError:
            self.log("MongoDB n'est pas installé ou accessible via 'mongod'", "ERROR")
            self.log("Veuillez installer MongoDB: https://www.mongodb.com/try/download/community", "ERROR")
            return False
        except Exception as e:
            self.log(f"Erreur lors du démarrage de MongoDB: {e}", "ERROR")
            return False
    
    def setup_database(self):
        """Configurer la base de données"""
        self.log("Configuration de la base de données...")
        
        try:
            result = subprocess.run(
                [sys.executable, 'setup_database.py'], 
                cwd=self.project_dir, 
                capture_output=True, 
                text=True,
                timeout=30
            )
            
            if result.returncode == 0:
                self.log("Base de données configurée", "SUCCESS")
                return True
            else:
                self.log(f"Erreur configuration DB: {result.stderr}", "ERROR")
                return False
        except subprocess.TimeoutExpired:
            self.log("Timeout lors de la configuration de la base de données", "ERROR")
            return False
        except Exception as e:
            self.log(f"Erreur lors de la configuration DB: {e}", "ERROR")
            return False
    
    def start_backend(self):
        """Démarrer le backend Flask"""
        self.log("Démarrage du backend Flask...")
        
        try:
            flask_process = subprocess.Popen(
                [sys.executable, 'app.py'],
                cwd=self.project_dir
            )
            
            self.processes['flask'] = flask_process
            
            # Attendre que Flask soit prêt
            for i in range(20):
                try:
                    response = requests.get('http://localhost:5000/api/health', timeout=3)
                    if response.status_code == 200:
                        self.log("Backend Flask démarré avec succès", "SUCCESS")
                        return True
                except:
                    pass
                time.sleep(1)
                    
            self.log("Timeout lors du démarrage du backend", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"Erreur lors du démarrage du backend: {e}", "ERROR")
            return False
    
    def start_ngrok(self, port=5000):
        """Démarrer ngrok pour exposer le backend"""
        self.log("Vérification/Démarrage de ngrok...")
        
        try:
            # Vérifier si ngrok est déjà en cours
            response = requests.get('http://localhost:4040/api/tunnels', timeout=3)
            if response.status_code == 200:
                tunnels = response.json().get('tunnels', [])
                if tunnels:
                    public_url = tunnels[0]['public_url']
                    self.log(f"Ngrok déjà actif - URL: {public_url}", "SUCCESS")
                    return True
        except:
            pass
        
        try:
            ngrok_process = subprocess.Popen(
                ['ngrok', 'http', str(port), '--log=stdout'],
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            
            self.processes['ngrok'] = ngrok_process
            
            # Attendre que ngrok soit prêt
            time.sleep(5)
            
            try:
                response = requests.get('http://localhost:4040/api/tunnels', timeout=5)
                if response.status_code == 200:
                    tunnels = response.json()['tunnels']
                    if tunnels:
                        public_url = tunnels[0]['public_url']
                        self.log(f"Ngrok démarré - URL publique: {public_url}", "SUCCESS")
                        
                        # Sauvegarder l'URL
                        with open('ngrok_url.txt', 'w') as f:
                            f.write(public_url)
                            
                        return True
            except Exception as e:
                self.log(f"Erreur récupération URL ngrok: {e}", "WARNING")
                
            return False
            
        except FileNotFoundError:
            self.log("Ngrok n'est pas installé", "WARNING")
            self.log("Téléchargez ngrok: https://ngrok.com/download", "INFO")
            return False
        except Exception as e:
            self.log(f"Erreur démarrage ngrok: {e}", "ERROR")
            return False
    
    def monitor_services(self):
        """Monitorer les services en arrière-plan"""
        while self.is_running:
            try:
                # Vérifier Flask
                try:
                    response = requests.get('http://localhost:5000/api/health', timeout=3)
                    if response.status_code != 200:
                        self.log("Backend Flask ne répond pas", "WARNING")
                except:
                    self.log("Backend Flask inaccessible", "WARNING")
                
                # Vérifier MongoDB
                if not self.check_mongodb():
                    self.log("MongoDB inaccessible", "WARNING")
                
                time.sleep(60)  # Vérifier toutes les minutes
                
            except Exception as e:
                self.log(f"Erreur monitoring: {e}", "ERROR")
                time.sleep(60)
    
    def start_all(self):
        """Démarrer tous les services"""
        self.log("=== Démarrage du projet Bot Crèche ===")
        
        # Vérifier les dépendances
        if not self.check_dependencies():
            return False
        
        # Créer les dossiers nécessaires
        os.makedirs('data/db', exist_ok=True)
        os.makedirs('persons', exist_ok=True)
        os.makedirs('temp', exist_ok=True)
        
        # Démarrer MongoDB
        if not self.start_mongodb():
            self.log("Échec du démarrage de MongoDB", "ERROR")
            return False
        
        # Configurer la base de données
        if not self.setup_database():
            self.log("Échec de la configuration de la base de données", "WARNING")
        
        # Démarrer le backend Flask
        if not self.start_backend():
            self.log("Échec du démarrage du backend", "ERROR")
            return False
        
        # Démarrer ngrok (optionnel)
        self.start_ngrok()
        
        # Démarrer le monitoring
        monitor_thread = threading.Thread(target=self.monitor_services, daemon=True)
        monitor_thread.start()
        
        self.log("=== Projet démarré avec succès ===", "SUCCESS")
        self.log("🌐 Interface admin: http://localhost:3000", "INFO")
        self.log("🔧 Backend API: http://localhost:5000", "INFO")
        self.log("📊 Ngrok Web Interface: http://localhost:4040", "INFO")
        self.log("⌨️ Appuyez sur Ctrl+C pour arrêter tous les services", "INFO")
        
        return True
    
    def stop_all(self):
        """Arrêter tous les services"""
        self.log("Arrêt de tous les services...")
        self.is_running = False
        
        for name, process in self.processes.items():
            try:
                self.log(f"Arrêt de {name}...")
                process.terminate()
                try:
                    process.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    self.log(f"Force kill de {name}")
                    process.kill()
            except Exception as e:
                self.log(f"Erreur lors de l'arrêt de {name}: {e}", "ERROR")
        
        self.log("Tous les services ont été arrêtés", "SUCCESS")
    
    def signal_handler(self, signum, frame):
        """Gestionnaire de signal pour arrêt propre"""
        self.log("Signal d'arrêt reçu")
        self.stop_all()
        sys.exit(0)

def main():
    manager = ProjectManager()
    
    # Configurer la gestion des signaux
    signal.signal(signal.SIGINT, manager.signal_handler)
    signal.signal(signal.SIGTERM, manager.signal_handler)
    
    try:
        if manager.start_all():
            # Maintenir le script en vie
            while manager.is_running:
                time.sleep(1)
        else:
            manager.log("Échec du démarrage du projet", "ERROR")
            sys.exit(1)
            
    except KeyboardInterrupt:
        manager.log("Arrêt demandé par l'utilisateur")
    except Exception as e:
        manager.log(f"Erreur inattendue: {e}", "ERROR")
    finally:
        manager.stop_all()

if __name__ == "__main__":
    main()
