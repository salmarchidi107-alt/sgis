"""Routes RH"""
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from models.candidature  import Candidature
from models.stagiaire    import Stagiaire
from models.encadrant    import Encadrant
from models.badge        import Badge
from models.notification import Notification
from services.notif_service  import notifier_candidat, notifier_badge
from services.badge_service  import generer_badge
import json

rh_bp = Blueprint("rh", __name__)

def get_id():
    raw = get_jwt_identity()
    return json.loads(raw) if isinstance(raw, str) else raw

def rh_check():
    identity = get_id()
    return identity["role"] == "rh", identity

@rh_bp.route("/dashboard", methods=["GET"])
@jwt_required()
def dashboard():
    ok, _ = rh_check()
    if not ok:
        return jsonify({"error": "Acces reserve au RH"}), 403
    total      = Candidature.query.count()
    en_attente = Candidature.query.filter(Candidature.statut.in_(["soumise","en_ocr","en_analyse","en_attente"])).count()
    acceptees  = Candidature.query.filter_by(statut="acceptee").count()
    refusees   = Candidature.query.filter(Candidature.statut.in_(["refusee","refusee_auto"])).count()
    scores     = db.session.query(db.func.avg(Candidature.score_ia)).scalar()
    recentes   = Candidature.query.order_by(Candidature.created_at.desc()).limit(5).all()
    return jsonify({
        "stats": {"total":total,"en_attente":en_attente,"acceptees":acceptees,"refusees":refusees,"score_moyen":round(scores or 0,1)},
        "recentes": [c.to_dict() for c in recentes],
    }), 200

@rh_bp.route("/decision/<int:cid>", methods=["PUT"])
@jwt_required()
def decision(cid):
    ok, _ = rh_check()
    if not ok:
        return jsonify({"error": "Acces refuse"}), 403
    data   = request.get_json()
    action = data.get("action")
    if action not in ["accepter","refuser"]:
        return jsonify({"error": "Action invalide"}), 400
    cand = db.session.get(Candidature, cid)
    if not cand:
        return jsonify({"error": "Candidature non trouvee"}), 404
    cand.statut         = "acceptee" if action == "accepter" else "refusee"
    cand.commentaire_rh = data.get("commentaire","")
    db.session.commit()
    s = cand.stagiaire
    notifier_candidat(s.user.email, s.telephone, s.user.nom, cand.statut, cand.commentaire_rh)
    notif = Notification(user_id=s.user_id, type_notif="systeme", titre="Decision RH",
                         message=f"Votre candidature a ete {cand.statut}. {cand.commentaire_rh}")
    db.session.add(notif)
    db.session.commit()
    return jsonify({"message": f"Candidature {cand.statut}", "candidature": cand.to_dict()}), 200

@rh_bp.route("/affecter/<int:cid>", methods=["PUT"])
@jwt_required()
def affecter(cid):
    ok, _ = rh_check()
    if not ok:
        return jsonify({"error": "Acces refuse"}), 403
    data         = request.get_json()
    encadrant_id = data.get("encadrant_id")
    enc = db.session.get(Encadrant, encadrant_id)
    if not enc:
        return jsonify({"error": "Encadrant non trouve"}), 404
    cand = db.session.get(Candidature, cid)
    if not cand:
        return jsonify({"error": "Candidature non trouvee"}), 404
    cand.encadrant_id = encadrant_id
    db.session.commit()
    s = cand.stagiaire
    notif = Notification(user_id=s.user_id, type_notif="systeme", titre="Encadrant affecte",
                         message=f"Votre encadrant est {enc.nom} — {enc.division}")
    db.session.add(notif)
    db.session.commit()
    return jsonify({"message": "Encadrant affecte", "candidature": cand.to_dict()}), 200

@rh_bp.route("/badge/<int:cid>", methods=["POST"])
@jwt_required()
def generer(cid):
    ok, _ = rh_check()
    if not ok:
        return jsonify({"error": "Acces refuse"}), 403
    cand = db.session.get(Candidature, cid)
    if not cand:
        return jsonify({"error": "Candidature non trouvee"}), 404
    if cand.statut != "acceptee":
        return jsonify({"error": "Candidature non acceptee"}), 400
    s = cand.stagiaire
    existing = Badge.query.filter_by(stagiaire_id=s.id).first()
    if existing:
        return jsonify({"badge": existing.to_dict()}), 200
    result = generer_badge(s, cand)
    badge  = Badge(stagiaire_id=s.id, numero=result["numero"], qr_code_path=result["qr_code_path"])
    db.session.add(badge)
    db.session.commit()
    notifier_badge(s.user.email, s.telephone, s.user.nom, result["numero"])
    return jsonify({"badge": badge.to_dict()}), 201

@rh_bp.route("/stats", methods=["GET"])
@jwt_required()
def stats():
    ok, _ = rh_check()
    if not ok:
        return jsonify({"error": "Acces refuse"}), 403
    from sqlalchemy import func
    by_statut = db.session.query(Candidature.statut, func.count()).group_by(Candidature.statut).all()
    by_type   = db.session.query(Stagiaire.type_stage, func.count()).join(Candidature, Stagiaire.id == Candidature.stagiaire_id).group_by(Stagiaire.type_stage).all()
    return jsonify({
        "par_statut": [{"statut":s,"count":c} for s,c in by_statut],
        "par_type":   [{"type":t,"count":c}   for t,c in by_type],
    }), 200
