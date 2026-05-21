"""Routes Authentification — compatible Flask-JWT-Extended >= 4.6"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from app import db
from models.user import User
from models.stagiaire import Stagiaire
import json

auth_bp = Blueprint("auth", __name__)

def make_token(user):
    """Crée un token JWT. L'identity doit être une string en JWT-Extended >= 4.6"""
    identity = json.dumps({"id": user.id, "role": user.role})
    return create_access_token(identity=identity)

def get_identity():
    """Decode l'identity depuis le token JWT."""
    raw = get_jwt_identity()
    if isinstance(raw, dict):
        return raw
    return json.loads(raw)

@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Donnees JSON manquantes"}), 400
    if not data.get("email") or not data.get("password") or not data.get("nom"):
        return jsonify({"error": "Nom, email et mot de passe sont obligatoires"}), 400

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Cet email est deja utilise"}), 409

    user = User(
        nom=data["nom"],
        email=data["email"],
        password=generate_password_hash(data["password"]),
        role="stagiaire"
    )
    db.session.add(user)
    db.session.flush()

    stagiaire = Stagiaire(
        user_id=user.id,
        telephone=data.get("telephone", ""),
        etablissement=data.get("etablissement", ""),
        niveau=data.get("niveau", "Bac+3"),
        filiere=data.get("filiere", ""),
        type_stage=data.get("type_stage", "Passage")
    )
    db.session.add(stagiaire)
    db.session.commit()

    token = make_token(user)
    return jsonify({"token": token, "user": user.to_dict()}), 201

@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Donnees JSON manquantes"}), 400

    user = User.query.filter_by(email=data.get("email", "")).first()
    if not user or not check_password_hash(user.password, data.get("password", "")):
        return jsonify({"error": "Email ou mot de passe incorrect"}), 401

    token = make_token(user)
    return jsonify({"token": token, "user": user.to_dict()}), 200

@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    identity = get_identity()
    user = db.session.get(User, identity["id"])
    if not user:
        return jsonify({"error": "Utilisateur non trouve"}), 404
    return jsonify(user.to_dict()), 200
