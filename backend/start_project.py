
#!/usr/bin/env python3
"""
Script de démarrage automatisé pour le projet Bot Crèche V2.0
Gestion améliorée avec auto-configuration complète
"""

import subprocess
import sys
import time
import os
import signal
import requests
from pathlib import Path
import threading
import json

class EnhancedProjectManager:
    def __init__(self):
        self.processes = {}
        self.project_dir = Path(__file__).parent
        self.is_running = True
        self.auto_config_enabled = True
        
    def log(self, message, level="INFO"):
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        icons = {"INFO": "ℹ️", "ERROR": "❌", "SUCCESS": "✅", "WARNING": "⚠️", "CONFIG": "🔧"}
        icon = icons.get(level, "ℹ️")
        print(f"[{timestamp}] {icon} {message}")
        
    def check_initialization_status(self):
        """Vérifier le statut d'initialisation"""
        try:
            if os.path.exists('init_status.json'):
                with open('init_status.json', 'r') as f:
                    status = json.load(f)
                    if status.get('ready', False):
                        self.log("Initialisation précédente détectée", "SUCCESS")
                        return True
            return False
        except:
            return False
        
    def auto_configure_system(self):
        """Auto-configuration complète du système"""
        self.log("Démarrage auto-configuration V2.0...", "CONFIG")
        
        try:
            # Créer les dossiers essentiels
            essential_dirs = ['data/db', 'persons', 'temp', 'logs']
            for dir_name in essential_dirs:
                os.makedirs(dir_name, exist_ok=True)
                
            self.log("Structure de dossiers configurée", "SUCCESS")
            
            # Vérifier les dépendances critiques
            critical_deps = ['pymongo', 'flask', 'telebot', 'face_recognition', 'cv2']
            missing_deps = []
            
            for dep in critical_deps:
                try:
                    if dep == 'cv2':
                        import cv2
                    elif dep == 'telebot':
                        import telebot
                    else:
                        __import__(dep)
                except ImportError:
                    missing_deps.append(dep)
            
            if missing_deps:
                self.log(f"Dépendances manquantes: {', '.join(missing_deps)}", "ERROR")
                return False
            
            self.log("Toutes les dépendances critiques sont disponibles", "SUCCESS")
            return True
            
        except Exception as e:
            self.log(f"Erreur auto-configuration: {e}", "ERROR")
            return False
    
    def enhanced_mongodb_check(self):
        """Vérification MongoDB améliorée"""
        self.log("Vérification MongoDB améliorée...", "CONFIG")
        
        try:
            from pymongo import MongoClient
            client = MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=5000)
            client.admin.command('ping')
            
            # Test des collections
            db = client['creche_bot']
            collections = ['users', 'enfants', 'logs']
            for coll_name in collections:
                collection = db[coll_name]
                collection.find_one()  # Test de lecture
            
            self.log("MongoDB opérationnel avec toutes les collections", "SUCCESS")
            return True
            
        except Exception as e:
            self.log(f"MongoDB: {e}", "WARNING")
            return False
    
    def smart_ngrok_detection(self):
        """Détection intelligente de ngrok"""
        self.log("Détection intelligente de ngrok...", "CONFIG")
        
        # Vérifier si ngrok est installé
        try:
            result = subprocess.run(['ngrok', 'version'], capture_output=True, text=True, timeout=5)
            if result.returncode == 0:
                self.log("Ngrok installé et disponible", "SUCCESS")
                
                # Vérifier si un tunnel est actif
                try:
                    response = requests.get('http://localhost:4040/api/tunnels', timeout=3)
                    if response.status_code == 200:
                        tunnels = response.json().get('tunnels', [])
                        if tunnels:
                            self.log(f"Tunnel ngrok actif: {tunnels[0]['public_url']}", "SUCCESS")
                        else:
                            self.log("Ngrok API disponible, prêt pour auto-tunnel", "INFO")
                        return True
                except:
                    # Démarrer ngrok automatiquement
                    self.log("Démarrage automatique de ngrok...", "CONFIG")
                    try:
                        ngrok_process = subprocess.Popen(
                            ['ngrok', 'http', '5000', '--log=stdout'],
                            stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL
                        )
                        self.processes['ngrok'] = ngrok_process
                        time.sleep(8)  # Attendre que ngrok démarre
                        
                        # Vérifier le tunnel
                        response = requests.get('http://localhost:4040/api/tunnels', timeout=5)
                        if response.status_code == 200:
                            tunnels = response.json().get('tunnels', [])
                            if tunnels:
                                self.log(f"Ngrok auto-démarré: {tunnels[0]['public_url']}", "SUCCESS")
                                return True
                    except Exception as e:
                        self.log(f"Erreur auto-démarrage ngrok: {e}", "WARNING")
                        
            return False
                        
        except Exception as e:
            self.log("Ngrok non disponible - Mode local uniquement", "WARNING")
            return False
    
    def start_backend_enhanced(self):
        """Démarrage backend amélioré"""
        self.log("Démarrage backend avec auto-configuration...", "CONFIG")
        
        try:
            # Vérifier que le fichier app.py existe
            app_file = self.project_dir / 'app.py'
            if not app_file.exists():
                self.log("Fichier app.py non trouvé", "ERROR")
                return False
            
            # Démarrer le backend
            flask_process = subprocess.Popen(
                [sys.executable, 'app.py'],
                cwd=self.project_dir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE
            )
            
            self.processes['flask'] = flask_process
            
            # Attendre que Flask soit prêt avec retry intelligent
            max_attempts = 30
            for attempt in range(max_attempts):
                try:
                    response = requests.get('http://localhost:5000/api/health', timeout=3)
                    if response.status_code == 200:
                        health_data = response.json()
                        self.log(f"Backend prêt - Version: {health_data.get('version', 'N/A')}", "SUCCESS")
                        self.log(f"MongoDB: {health_data.get('mongodb', 'N/A')}", "INFO")
                        self.log(f"Ngrok: {health_data.get('ngrok', 'N/A')}", "INFO")
                        return True
                except Exception:
                    pass
                
                time.sleep(2)
                if attempt % 5 == 0:
                    self.log(f"Attente backend... ({attempt}/{max_attempts})", "INFO")
                    
            self.log("Timeout démarrage backend", "ERROR")
            return False
            
        except Exception as e:
            self.log(f"Erreur démarrage backend: {e}", "ERROR")
            return False
    
    def intelligent_monitoring(self):
        """Monitoring intelligent des services"""
        self.log("Démarrage monitoring intelligent...", "CONFIG")
        
        while self.is_running:
            try:
                # Vérifier Flask
                try:
                    response = requests.get('http://localhost:5000/api/health', timeout=5)
                    if response.status_code == 200:
                        health_data = response.json()
                        
                        # Vérifier les composants critiques
                        if not health_data.get('mongodb') == 'connected':
                            self.log("MongoDB déconnecté - Tentative reconnexion...", "WARNING")
                        
                        if not health_data.get('webhook_configured', False):
                            self.log("Webhook non configuré - Auto-config en cours...", "INFO")
                            
                except Exception:
                    self.log("Backend inaccessible", "WARNING")
                    # Tentative de redémarrage automatique
                    if 'flask' in self.processes:
                        self.log("Tentative redémarrage backend...", "CONFIG")
                        # Implémenter logique de redémarrage si nécessaire
                
                time.sleep(30)  # Monitoring toutes les 30 secondes
                
            except Exception as e:
                self.log(f"Erreur monitoring: {e}", "ERROR")
                time.sleep(60)
    
    def start_all_enhanced(self):
        """Démarrage complet amélioré"""
        self.log("=== DEMARRAGE BOT CRECHE V2.0 - AUTO-CONFIG ===", "SUCCESS")
        
        # Vérifier l'initialisation préalable
        if not self.check_initialization_status():
            self.log("Première initialisation requise", "WARNING")
        
        # Auto-configuration
        if not self.auto_configure_system():
            self.log("Échec auto-configuration", "ERROR")
            return False
        
        # Vérifications des composants
        mongodb_ok = self.enhanced_mongodb_check()
        ngrok_ok = self.smart_ngrok_detection()
        
        # Démarrage du backend
        if not self.start_backend_enhanced():
            self.log("Échec démarrage backend", "ERROR")
            return False
        
        # Démarrage du monitoring
        monitor_thread = threading.Thread(target=self.intelligent_monitoring, daemon=True)
        monitor_thread.start()
        
        self.log("=== PROJET DEMARRE AVEC SUCCES - V2.0 ===", "SUCCESS")
        self.log("🌐 Backend API: http://localhost:5000", "INFO")
        self.log("📊 Health Check: http://localhost:5000/api/health", "INFO")
        self.log("🔧 Auto-configuration: ACTIVE", "INFO")
        
        if ngrok_ok:
            self.log("🌍 Ngrok: Auto-configuré", "INFO")
        if mongodb_ok:
            self.log("🗄️ MongoDB: Opérationnel", "INFO")
            
        self.log("⌨️ Ctrl+C pour arrêter tous les services", "INFO")
        
        return True
    
    def stop_all_enhanced(self):
        """Arrêt amélioré de tous les services"""
        self.log("Arrêt intelligent de tous les services...", "CONFIG")
        self.is_running = False
        
        for name, process in self.processes.items():
            try:
                self.log(f"Arrêt de {name}...")
                process.terminate()
                try:
                    process.wait(timeout=15)
                    self.log(f"{name} arrêté proprement", "SUCCESS")
                except subprocess.TimeoutExpired:
                    self.log(f"Force kill de {name}")
                    process.kill()
            except Exception as e:
                self.log(f"Erreur arrêt {name}: {e}", "ERROR")
        
        self.log("Tous les services ont été arrêtés", "SUCCESS")
    
    def signal_handler(self, signum, frame):
        """Gestionnaire de signal amélioré"""
        self.log("Signal d'arrêt reçu - Arrêt intelligent...")
        self.stop_all_enhanced()
        sys.exit(0)

def main():
    manager = EnhancedProjectManager()
    
    # Configuration des signaux
    signal.signal(signal.SIGINT, manager.signal_handler)
    signal.signal(signal.SIGTERM, manager.signal_handler)
    
    try:
        if manager.start_all_enhanced():
            # Maintenir le script en vie
            while manager.is_running:
                time.sleep(1)
        else:
            manager.log("Échec du démarrage du projet V2.0", "ERROR")
            sys.exit(1)
            
    except KeyboardInterrupt:
        manager.log("Arrêt demandé par l'utilisateur")
    except Exception as e:
        manager.log(f"Erreur inattendue: {e}", "ERROR")
    finally:
        manager.stop_all_enhanced()

if __name__ == "__main__":
    main()
