"""
SGIS — Système de Gestion Intelligente des Stagiaires
Backend Flask — MySQL + PyMySQL
"""

from flask import Flask
from flask_cors import CORS
from app import db, jwt
from datetime import timedelta
import os
from dotenv import load_dotenv

load_dotenv()




def create_app():
    app = Flask(__name__)

    # ── Configuration ──────────────────────────────────────────────────────────
    app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv(
        "DATABASE_URL",
        "mysql+pymysql://root:@localhost/sgis"   # fallback si .env absent
    )
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
        "pool_recycle": 280,
        "pool_pre_ping": True,
    }
    app.config["JWT_SECRET_KEY"]            = os.getenv("JWT_SECRET_KEY", "sgis-dev-secret")
    app.config["JWT_ACCESS_TOKEN_EXPIRES"]  = timedelta(hours=8)
    app.config["MAX_CONTENT_LENGTH"]        = 20 * 1024 * 1024   # 20 MB
    app.config["UPLOAD_FOLDER"]             = os.path.join(os.path.dirname(__file__), "uploads")

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    # ── Extensions ────────────────────────────────────────────────────────────
    CORS(app,
         origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
         supports_credentials=True)
    db.init_app(app)
    jwt.init_app(app)

    # ── Blueprints ────────────────────────────────────────────────────────────
    from routes.auth          import auth_bp
    from routes.candidature   import candidature_bp
    from routes.documents     import documents_bp
    from routes.rh            import rh_bp
    from routes.encadrant     import encadrant_bp
    from routes.stagiaire     import stagiaire_bp
    from routes.notifications import notif_bp

    app.register_blueprint(auth_bp,        url_prefix="/api/auth")
    app.register_blueprint(candidature_bp, url_prefix="/api/candidatures")
    app.register_blueprint(documents_bp,   url_prefix="/api/documents")
    app.register_blueprint(rh_bp,          url_prefix="/api/rh")
    app.register_blueprint(encadrant_bp,   url_prefix="/api/encadrants")
    app.register_blueprint(stagiaire_bp,   url_prefix="/api/stagiaires")
    app.register_blueprint(notif_bp,       url_prefix="/api/notifications")

    # ── Health check ──────────────────────────────────────────────────────────
    @app.route("/api/health")
    def health():
        return {"status": "ok", "app": "SGIS Marsa Maroc v1.0", "db": "MySQL"}

    # ── Init DB + seed ────────────────────────────────────────────────────────
    with app.app_context():
        try:
            db.create_all()
            print("Tables MySQL créées (ou déjà existantes)")
            _seed_demo_data()
        except Exception as e:
            print(f"❌ Erreur DB: {e}")
            print("   Vérifiez que MySQL tourne et que la base 'sgis' existe.")
            print("   Commande: CREATE DATABASE sgis CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;")

    return app


def _seed_demo_data():
    from models.user        import User
    from models.encadrant   import Encadrant
    from models.candidature import Candidature
    from models.stagiaire   import Stagiaire
    from models.evaluation  import Evaluation
    from werkzeug.security  import generate_password_hash
    from datetime import date

    if User.query.first():
        return  # déjà initialisé

    print(" Insertion des données de démo…")

    rh    = User(nom="Admin DRH",        email="rh@marsaMaroc.ma",        role="rh",        password=generate_password_hash("admin123"))
    enc_u = User(nom="Mohammed Karimi",  email="m.karimi@marsaMaroc.ma",  role="encadrant", password=generate_password_hash("encadrant123"))
    s1_u  = User(nom="Karim Alaoui",     email="k.alaoui@gmail.com",      role="stagiaire", password=generate_password_hash("stagiaire123"))
    s2_u  = User(nom="Sara Benali",      email="s.benali@gmail.com",      role="stagiaire", password=generate_password_hash("stagiaire123"))
    s3_u  = User(nom="Youssef Mansouri", email="y.mansouri@yahoo.fr",     role="stagiaire", password=generate_password_hash("stagiaire123"))
    db.session.add_all([rh, enc_u, s1_u, s2_u, s3_u])
    db.session.flush()

    enc1 = Encadrant(nom="Mohammed Karimi", division="Direction Informatique", email="m.karimi@marsaMaroc.ma", telephone="0661234567", capacite=3, user_id=enc_u.id)
    enc2 = Encadrant(nom="Nadia Bensouda",  division="Direction Finance",      email="n.bensouda@marsaMaroc.ma", telephone="0662345678", capacite=2)
    enc3 = Encadrant(nom="Hamid Tazi",      division="Direction Logistique",   email="h.tazi@marsaMaroc.ma",    telephone="0663456789", capacite=3)
    db.session.add_all([enc1, enc2, enc3])
    db.session.flush()

    s1 = Stagiaire(user_id=s1_u.id, telephone="0671234567", etablissement="ENSAM Rabat",      niveau="Bac+5", filiere="Genie Informatique",    type_stage="Passage")
    s2 = Stagiaire(user_id=s2_u.id, telephone="0672345678", etablissement="ISCAE Casablanca", niveau="Bac+5", filiere="Finance Comptabilite",  type_stage="Fin etude")
    s3 = Stagiaire(user_id=s3_u.id, telephone="0673456789", etablissement="FST Fes",          niveau="Bac+3", filiere="Electronique",           type_stage="Passage")
    db.session.add_all([s1, s2, s3])
    db.session.flush()

    c1 = Candidature(stagiaire_id=s1.id, statut="en_analyse",   score_ia=85, date_debut=date(2024,7,1), date_fin=date(2024,8,31),  duree_mois=2, competences_extraites="Python, React, Machine Learning, SQL", theme_suggere="Dashboard Data Logistique",        encadrant_id=enc1.id, ocr_raw="CV Karim Alaoui - Competences: Python, React, ML, SQL", commentaire_ia="Excellent profil technique.")
    c2 = Candidature(stagiaire_id=s2.id, statut="acceptee",     score_ia=92, date_debut=date(2024,7,1), date_fin=date(2024,9,30),  duree_mois=3, competences_extraites="Finance, SAP, Power BI, Excel",       theme_suggere="Optimisation Reporting Financier", encadrant_id=enc2.id, ocr_raw="CV Sara Benali - Competences: SAP, Power BI, Excel",      commentaire_ia="Profil adapte Direction Finance.")
    c3 = Candidature(stagiaire_id=s3.id, statut="refusee_auto", score_ia=30, date_debut=date(2024,6,1), date_fin=date(2024,10,31), duree_mois=5, competences_extraites="Arduino, C++, Electronique",           theme_suggere=None,                               encadrant_id=None,    ocr_raw="CV Youssef Mansouri - Competences: Arduino, C++",          commentaire_ia="REFUS AUTO: Duree 5 mois > 3 mois max.")
    db.session.add_all([c1, c2, c3])
    db.session.flush()

    ev1 = Evaluation(stagiaire_id=s2.id, encadrant_id=enc2.id, note=17, commentaire="Tres bonne integration.", semaine=3)
    db.session.add(ev1)
    db.session.commit()
    print("Données de démo insérées avec succès")


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=int(os.getenv("FLASK_PORT", 5000)))
