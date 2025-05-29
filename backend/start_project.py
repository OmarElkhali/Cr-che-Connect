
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

class ProjectManager:
    def __init__(self):
        self.processes = {}
        self.project_dir = Path(__file__).parent
        
    def log(self, message, level="INFO"):
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] [{level}] {message}")
        
    def check_dependencies(self):
        """Vérifier que toutes les dépendances sont installées"""
        self.log("Vérification des dépendances...")
        
        try:
            import pymongo
            import flask
            import telebot
            import face_recognition
            import cv2
            self.log("✓ Toutes les dépendances Python sont installées")
        except ImportError as e:
            self.log(f"✗ Dépendance manquante: {e}", "ERROR")
            self.log("Exécutez: pip install -r requirements.txt", "ERROR")
            return False
            
        return True
    
    def start_mongodb(self):
        """Démarrer MongoDB"""
        self.log("Démarrage de MongoDB...")
        
        try:
            # Vérifier si MongoDB est déjà en cours d'exécution
            result = subprocess.run(['mongod', '--version'], 
                                  capture_output=True, text=True)
            if result.returncode != 0:
                self.log("✗ MongoDB n'est pas installé", "ERROR")
                return False
                
            # Démarrer MongoDB
            mongo_process = subprocess.Popen(
                ['mongod', '--dbpath', 'data/db'],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            
            self.processes['mongodb'] = mongo_process
            
            # Attendre que MongoDB soit prêt
            for i in range(10):
                try:
                    from pymongo import MongoClient
                    client = MongoClient('mongodb://localhost:27017/')
                    client.admin.command('ping')
                    self.log("✓ MongoDB démarré avec succès")
                    return True
                except:
                    time.sleep(1)
                    
            self.log("✗ Timeout lors du démarrage de MongoDB", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"✗ Erreur lors du démarrage de MongoDB: {e}", "ERROR")
            return False
    
    def setup_database(self):
        """Configurer la base de données"""
        self.log("Configuration de la base de données...")
        
        try:
            result = subprocess.run([sys.executable, 'setup_database.py'], 
                                  cwd=self.project_dir, 
                                  capture_output=True, text=True)
            if result.returncode == 0:
                self.log("✓ Base de données configurée")
                return True
            else:
                self.log(f"✗ Erreur configuration DB: {result.stderr}", "ERROR")
                return False
        except Exception as e:
            self.log(f"✗ Erreur lors de la configuration DB: {e}", "ERROR")
            return False
    
    def start_backend(self):
        """Démarrer le backend Flask"""
        self.log("Démarrage du backend Flask...")
        
        try:
            flask_process = subprocess.Popen(
                [sys.executable, 'app.py'],
                cwd=self.project_dir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            
            self.processes['flask'] = flask_process
            
            # Attendre que Flask soit prêt
            for i in range(15):
                try:
                    response = requests.get('http://localhost:5000/api/health', timeout=2)
                    if response.status_code == 200:
                        self.log("✓ Backend Flask démarré avec succès")
                        return True
                except:
                    time.sleep(1)
                    
            self.log("✗ Timeout lors du démarrage du backend", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"✗ Erreur lors du démarrage du backend: {e}", "ERROR")
            return False
    
    def start_ngrok(self, port=5000):
        """Démarrer ngrok pour exposer le backend"""
        self.log("Démarrage de ngrok...")
        
        try:
            ngrok_process = subprocess.Popen(
                ['ngrok', 'http', str(port)],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL
            )
            
            self.processes['ngrok'] = ngrok_process
            
            # Attendre que ngrok soit prêt et récupérer l'URL
            time.sleep(3)
            
            try:
                response = requests.get('http://localhost:4040/api/tunnels')
                if response.status_code == 200:
                    tunnels = response.json()['tunnels']
                    if tunnels:
                        public_url = tunnels[0]['public_url']
                        self.log(f"✓ Ngrok démarré - URL publique: {public_url}")
                        
                        # Sauvegarder l'URL pour l'interface admin
                        with open('ngrok_url.txt', 'w') as f:
                            f.write(public_url)
                            
                        return True
            except:
                pass
                
            self.log("✗ Impossible de récupérer l'URL ngrok", "WARNING")
            return False
            
        except FileNotFoundError:
            self.log("✗ Ngrok n'est pas installé ou accessible", "WARNING")
            self.log("Téléchargez ngrok depuis: https://ngrok.com/download", "INFO")
            return False
        except Exception as e:
            self.log(f"✗ Erreur lors du démarrage de ngrok: {e}", "ERROR")
            return False
    
    def start_all(self):
        """Démarrer tous les services"""
        self.log("=== Démarrage du projet Bot Crèche ===")
        
        # Vérifier les dépendances
        if not self.check_dependencies():
            return False
        
        # Créer les dossiers nécessaires
        os.makedirs('data/db', exist_ok=True)
        os.makedirs('persons', exist_ok=True)
        
        # Démarrer MongoDB
        if not self.start_mongodb():
            self.log("Échec du démarrage de MongoDB", "ERROR")
            return False
        
        # Configurer la base de données
        if not self.setup_database():
            self.log("Échec de la configuration de la base de données", "ERROR")
            return False
        
        # Démarrer le backend Flask
        if not self.start_backend():
            self.log("Échec du démarrage du backend", "ERROR")
            return False
        
        # Démarrer ngrok (optionnel)
        self.start_ngrok()
        
        self.log("=== Projet démarré avec succès ===")
        self.log("Interface admin disponible sur: http://localhost:3000")
        self.log("Backend API disponible sur: http://localhost:5000")
        self.log("Appuyez sur Ctrl+C pour arrêter tous les services")
        
        return True
    
    def stop_all(self):
        """Arrêter tous les services"""
        self.log("Arrêt de tous les services...")
        
        for name, process in self.processes.items():
            try:
                self.log(f"Arrêt de {name}...")
                process.terminate()
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.log(f"Force kill de {name}")
                process.kill()
            except Exception as e:
                self.log(f"Erreur lors de l'arrêt de {name}: {e}", "ERROR")
        
        self.log("Tous les services ont été arrêtés")
    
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
            while True:
                time.sleep(1)
        else:
            manager.log("Échec du démarrage du projet", "ERROR")
            sys.exit(1)
            
    except KeyboardInterrupt:
        manager.log("Arrêt demandé par l'utilisateur")
    finally:
        manager.stop_all()

if __name__ == "__main__":
    main()
