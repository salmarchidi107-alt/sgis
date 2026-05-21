"""Routes Stagiaire"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from models.stagiaire    import Stagiaire
from models.evaluation   import Evaluation
from models.notification import Notification
import json

stagiaire_bp = Blueprint("stagiaire", __name__)

def get_id():
    raw = get_jwt_identity()
    return json.loads(raw) if isinstance(raw, str) else raw

@stagiaire_bp.route("/profil", methods=["GET","PUT"])
@jwt_required()
def profil():
    identity  = get_id()
    stagiaire = Stagiaire.query.filter_by(user_id=identity["id"]).first()
    if not stagiaire:
        return jsonify({"error": "Stagiaire non trouve"}), 404
    if request.method == "PUT":
        data = request.get_json()
        for field in ["telephone","etablissement","niveau","filiere","type_stage"]:
            if field in data:
                setattr(stagiaire, field, data[field])
        db.session.commit()
    return jsonify({"stagiaire": stagiaire.to_dict()}), 200

@stagiaire_bp.route("/evaluations", methods=["GET"])
@jwt_required()
def evaluations():
    identity  = get_id()
    stagiaire = Stagiaire.query.filter_by(user_id=identity["id"]).first()
    if not stagiaire:
        return jsonify({"evaluations": []}), 200
    evs = Evaluation.query.filter_by(stagiaire_id=stagiaire.id).order_by(Evaluation.created_at.desc()).all()
    return jsonify({"evaluations": [e.to_dict() for e in evs]}), 200

@stagiaire_bp.route("/notifications", methods=["GET"])
@jwt_required()
def notifications():
    identity = get_id()
    notifs   = Notification.query.filter_by(user_id=identity["id"]).order_by(Notification.created_at.desc()).limit(20).all()
    return jsonify({"notifications": [n.to_dict() for n in notifs]}), 200

@stagiaire_bp.route("/notifications/lire", methods=["PUT"])
@jwt_required()
def lire_notifs():
    identity = get_id()
    Notification.query.filter_by(user_id=identity["id"], lu=False).update({"lu": True})
    db.session.commit()
    return jsonify({"message": "Notifications lues"}), 200
