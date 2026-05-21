# SGIS — Système de Gestion Intelligente des Stagiaires
## Marsa Maroc · React + Flask + IA + OCR

---

## 🚀 Démarrage rapide

```bash
# Cloner / décompresser le projet
chmod +x start.sh
./start.sh
```

Ou manuellement :

```bash
# Terminal 1 — Backend
cd backend
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # puis renseigner vos clés API
python app.py

# Terminal 2 — Frontend
cd frontend
npm install
npm start
```

**URLs :**
- Frontend : http://localhost:3000
- API : http://localhost:5000/api
- Health : http://localhost:5000/api/health

---

## 👤 Comptes de démonstration

| Rôle | Email | Mot de passe |
|------|-------|--------------|
| Admin RH | rh@marsaMaroc.ma | admin123 |
| Stagiaire | k.alaoui@gmail.com | stagiaire123 |
| Stagiaire | s.benali@gmail.com | stagiaire123 |
| Encadrant | m.karimi@marsaMaroc.ma | encadrant123 |

---

## 📁 Structure du projet

```
sgis/
├── backend/
│   ├── app.py                    # App Flask principale + seed données
│   ├── requirements.txt
│   ├── .env.example              # Variables d'environnement
│   ├── models/
│   │   ├── user.py               # Utilisateur (rh/stagiaire/encadrant)
│   │   ├── stagiaire.py          # Profil stagiaire
│   │   ├── encadrant.py          # Profil encadrant + capacité
│   │   ├── candidature.py        # Dossier de candidature + score IA
│   │   ├── document.py           # Fichiers uploadés + OCR
│   │   ├── evaluation.py         # Évaluations par encadrant
│   │   ├── badge.py              # Badge d'accès + QR code
│   │   └── notification.py       # Notifications système
│   ├── routes/
│   │   ├── auth.py               # Login / Register / /me
│   │   ├── candidature.py        # Soumettre / consulter dossier
│   │   ├── rh.py                 # Dashboard / Décision / Badge
│   │   ├── encadrant.py          # Mes stagiaires / Évaluer
│   │   ├── stagiaire.py          # Profil / Évaluations / Notifs
│   │   ├── documents.py          # Téléchargement fichiers
│   │   └── notifications.py      # Liste notifications
│   └── services/
│       ├── ocr_service.py        # Google Vision API (+ demo fallback)
│       ├── ia_service.py         # OpenRouter / GPT-4o-mini scoring
│       ├── notif_service.py      # Twilio WhatsApp + SMTP email
│       └── badge_service.py      # Génération QR Code
└── frontend/
    └── src/
        ├── App.js                # Router principal
        ├── context/AuthContext   # JWT auth state
        ├── services/api.js       # Axios + intercepteurs
        ├── components/
        │   ├── common/Utils.js   # StatusBadge, ScoreBar, Modal…
        │   ├── rh/RHLayout       # Sidebar RH
        │   ├── stagiaire/        # Sidebar Stagiaire
        │   └── encadrant/        # Sidebar Encadrant
        └── pages/
            ├── LoginPage         # Connexion + comptes démo
            ├── RegisterPage      # Inscription stagiaire
            ├── rh/
            │   ├── RHDashboard   # Stats + candidatures récentes
            │   ├── Candidatures  # Liste filtrable + recherche
            │   ├── DetailDossier # OCR + IA + décision + badge
            │   ├── Encadrants    # Capacités + disponibilités
            │   └── Statistiques  # Recharts PieChart + BarChart
            ├── stagiaire/
            │   ├── StagDashboard # Statut + IA + notifications
            │   ├── MonDossier    # Upload drag-drop + suivi
            │   └── Evaluations   # Notes + progression
            └── encadrant/
                ├── EncDashboard  # Vue d'ensemble
                └── MesStag       # Évaluer + valider rapport

```

---

## ⚙️ Configuration des APIs

### Google Vision OCR

1. https://console.cloud.google.com/ → Créer un projet
2. Activer **Vision API**
3. IAM & Admin → Service Accounts → Générer clé JSON
4. Dans `.env` :
```
GOOGLE_APPLICATION_CREDENTIALS=/chemin/vers/key.json
```
> Sans clé configurée, le système fonctionne en **mode démo** avec données simulées.

### OpenRouter (IA analyse)

1. https://openrouter.ai/ → Créer un compte
2. Générer une clé API
3. Dans `.env` :
```
OPENROUTER_API_KEY=sk-or-v1-xxxxx
OPENROUTER_MODEL=openai/gpt-4o-mini
```
> Sans clé, le scoring est calculé localement (algorithme basé sur mots-clés).

### Twilio WhatsApp

1. https://www.twilio.com/ → Compte gratuit
2. Activer sandbox WhatsApp
3. Dans `.env` :
```
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxx
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

### Email SMTP

```
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre@gmail.com
SMTP_PASSWORD=votre_mot_de_passe_app
```

---

## 🧠 Logique IA

### Règle métier principale
> **Refus automatique si durée de stage > 3 mois**

Dès le calcul des dates, le système refuse sans intervention humaine.

### Calcul du score IA (0–100)

| Critère | Points max |
|---------|-----------|
| Compétences techniques détectées | 50 |
| Nombre total de compétences | 20 |
| Expérience / projets | 15 |
| Durée optimale (1–3 mois) | 15 |
| Langues | 10 |

### Compétences reconnues
Python, React, JavaScript, Java, SQL, Docker, Linux, Git, Power BI, Excel, SAP, Finance, Logistique, Supply Chain, Réseau, Cisco, Cybersécurité, Machine Learning, Data…

---

## 🗄️ Base de données

SQLite en développement (fichier `sgis.db` créé automatiquement).

Pour PostgreSQL en production :
```
DATABASE_URL=postgresql://user:password@localhost:5432/sgis_db
```

### Tables
- `users` — Authentification + rôle
- `stagiaires` — Profil + établissement + filière
- `encadrants` — Division + capacité
- `candidatures` — Dossier complet + score IA + statut
- `documents` — Fichiers + texte OCR extrait
- `evaluations` — Notes + commentaires par semaine
- `badges` — Numéro + QR code
- `notifications` — Email / WhatsApp / système

---

## 📊 API REST — Endpoints principaux

```
POST /api/auth/login              Connexion
POST /api/auth/register           Inscription stagiaire
GET  /api/auth/me                 Utilisateur connecté

POST /api/candidatures/soumettre  Upload documents + OCR + IA
GET  /api/candidatures/mon-dossier Dossier du stagiaire connecté
GET  /api/candidatures/           Liste (RH/Encadrant)

GET  /api/rh/dashboard            Stats + candidatures récentes
PUT  /api/rh/decision/:id         Accepter ou refuser
PUT  /api/rh/affecter/:id         Affecter un encadrant
POST /api/rh/badge/:id            Générer badge QR

GET  /api/encadrants/mes-stagiaires  Stagiaires affectés
POST /api/encadrants/evaluer/:id     Ajouter évaluation
```

---

## 🏗️ Déploiement production

```bash
# Backend (Gunicorn)
pip install gunicorn
gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app()"

# Frontend (build statique)
cd frontend
npm run build
# Servir le dossier build/ avec Nginx ou Vercel
```

---

## 📅 Planning réalisé

| Phase | Durée | Statut |
|-------|-------|--------|
| Analyse & UML | 2 semaines | ✅ |
| Backend Flask + OCR | 4 semaines | ✅ |
| Frontend React | 3 semaines | ✅ |
| Intégration APIs | 2 semaines | ✅ |
| Tests & Déploiement | 2 semaines | 🔄 |

---

*SGIS v1.0 — Marsa Maroc — 2024*
