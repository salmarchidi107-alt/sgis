"""Routes Encadrant"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from models.encadrant   import Encadrant
from models.candidature import Candidature
from models.evaluation  import Evaluation
import json

encadrant_bp = Blueprint("encadrant", __name__)

def get_id():
    raw = get_jwt_identity()
    return json.loads(raw) if isinstance(raw, str) else raw

@encadrant_bp.route("/", methods=["GET"])
@jwt_required()
def liste():
    encs = Encadrant.query.all()
    return jsonify({"encadrants": [e.to_dict() for e in encs]}), 200

@encadrant_bp.route("/mes-stagiaires", methods=["GET"])
@jwt_required()
def mes_stagiaires():
    identity = get_id()
    enc = Encadrant.query.filter_by(user_id=identity["id"]).first()
    if not enc:
        return jsonify({"stagiaires": []}), 200
    cands = Candidature.query.filter_by(encadrant_id=enc.id, statut="acceptee").all()
    return jsonify({"stagiaires": [c.to_dict() for c in cands]}), 200

@encadrant_bp.route("/evaluer/<int:stagiaire_id>", methods=["POST"])
@jwt_required()
def evaluer(stagiaire_id):
    identity = get_id()
    enc = Encadrant.query.filter_by(user_id=identity["id"]).first()
    if not enc:
        return jsonify({"error": "Profil encadrant introuvable"}), 404
    data = request.get_json()
    ev = Evaluation(stagiaire_id=stagiaire_id, encadrant_id=enc.id,
                    note=data["note"], commentaire=data.get("commentaire",""),
                    semaine=data.get("semaine",1))
    db.session.add(ev)
    db.session.commit()
    return jsonify({"message": "Evaluation enregistree", "evaluation": ev.to_dict()}), 201

@encadrant_bp.route("/valider-rapport/<int:stagiaire_id>", methods=["PUT"])
@jwt_required()
def valider_rapport(stagiaire_id):
    identity = get_id()
    enc = Encadrant.query.filter_by(user_id=identity["id"]).first()
    if not enc:
        return jsonify({"error": "Profil encadrant introuvable"}), 404
    ev = Evaluation.query.filter_by(stagiaire_id=stagiaire_id, encadrant_id=enc.id).order_by(Evaluation.id.desc()).first()
    if ev:
        ev.rapport_valide = True
        db.session.commit()
    return jsonify({"message": "Rapport valide"}), 200
