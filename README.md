# 📌 Crèche Intelligente Basée sur la Reconnaissance Faciale et Telegram Bot

---

## 1. Introduction

Ce projet vise à développer un système intelligent pour la gestion automatisée d'une crèche, combinant la reconnaissance faciale, la communication via Telegram et une interface de gestion connectée à une base de données **MongoDB**.  
Le but principal est de permettre une surveillance intelligente et une communication instantanée avec les parents.

---

## 2. Objectifs du projet

- ✅ Identifier automatiquement les enfants présents dans la crèche à partir d'images ou de vidéos.  
- 📤 Envoyer automatiquement les photos aux parents via Telegram.  
- 🛠 Fournir une interface d'administration pour gérer les enfants, visualiser les statistiques et les logs.  
- 📝 Assurer la traçabilité des activités (photos reçues, enfants reconnus, erreurs...).  

---

## 3. Architecture du Système

### Composants principaux :
- **Flask (Backend API)** : Fournit les endpoints REST pour la gestion des enfants, utilisateurs, logs et stats.  
- **MongoDB** : Base de données NoSQL pour stocker les enfants, utilisateurs, et logs.  
- **Bot Telegram** : Reçoit les photos, analyse et envoie les résultats aux parents.  
- **face_recognition + OpenCV** : Bibliothèques de reconnaissance faciale.  
- **Ngrok** : Tunnel HTTP pour exposer le bot Telegram en local.  

---

## 4. Fonctionnalités principales

### 🔍 Reconnaissance Faciale
- Chargement automatique des visages des enfants.  
- Identification depuis une image téléversée ou un zip.  

### 📸 Communication via Telegram
- Envoi automatique de la photo identifiée au parent associé.  
- Message personnalisé avec le nom de l’enfant.  

### 📊 Interface d'administration
- Visualisation des statistiques : nombre d’enfants, taux de succès, dernière activité.  
- Gestion des enfants (ajout, mise à jour, suppression).  
- Visualisation et nettoyage des logs.  
- Gestion des utilisateurs (inscription, validation par admin).  

### 🌐 API REST
- `/api/children`, `/api/logs`, `/api/stats`, `/api/auth`, `/api/bot`, etc.  

---

## 5. Sécurité et Confidentialité

- 🔒 Hachage des mots de passe (**SHA256**).  
- 👨‍💻 Contrôle d'accès avec validation manuelle par l’admin.  
- 🖼 Stockage local des photos dans un dossier sécurisé.  

---

## 6. Technologies Utilisées

| Technologie       | Rôle                     |
| ----------------- | ------------------------ |
| Flask             | Backend API REST         |
| MongoDB           | Stockage NoSQL           |
| face_recognition  | Analyse et codage facial |
| OpenCV            | Traitement d’image       |
| pyTelegramBotAPI  | Bot Telegram             |
| Ngrok             | Tunnel pour webhook      |
| React (supposé)   | Interface frontend       |

---

## 7. Cas d'utilisation

1. Un parent inscrit son enfant via l'interface.  
2. L'enfant est ajouté avec photo(s) de référence.  
3. Une image ou un dossier est envoyé au bot Telegram.  
4. Le système identifie l'enfant et envoie la photo au parent.  
5. L’admin peut consulter les logs, les statistiques et gérer les utilisateurs.  

---

## 8. Captures d’écran suggérées

| <img width="1483" height="921" alt="Screenshot 2025-06-06 131949" src="https://github.com/user-attachments/assets/81fa2dcd-6967-4c3c-9a7b-8013a2eccc4a" /> | <img width="1557" height="903" alt="Screenshot 2025-06-08 235941" src="https://github.com/user-attachments/assets/56abd82e-9b7b-4aad-88b7-e0786fb48281" /> | <img width="1708" height="939" alt="Screenshot 2025-06-09 000303" src="https://github.com/user-attachments/assets/1094c0b5-e29f-420c-b540-857ce1a4ee49" /> | <img width="884" height="740" alt="Screenshot 2025-06-09 000412" src="https://github.com/user-attachments/assets/426bf209-9c50-4c35-9f15-270bf6293953" />



---

## 9. Évolutions possibles

- 📹 Système de reconnaissance vidéo en temps réel.  
- 📈 Notation automatique de la fréquence de présence.  
- 📊 Tableau de bord avec graphiques dynamiques.  
- 🔑 Authentification **JWT** et rôles utilisateurs avancés.  

---

## 10. Conclusion

Ce projet répond à un besoin réel de **digitalisation dans le secteur de la petite enfance**.  
Il associe des technologies modernes pour offrir une solution fiable, automatisée et facile à utiliser, tout en assurant la sécurité et la satisfaction des parents.
presantation : https://www.canva.com/design/DAGqbpoPpC0/PErtbUfZpWs9YlGjwGuVvg/edit?utm_content=DAGqbpoPpC0&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton

---
