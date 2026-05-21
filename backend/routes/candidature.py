"""Routes Candidature — upload + OCR + analyse IA"""
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
import os, uuid, json
from datetime import datetime
from app import db
from models.candidature import Candidature
from models.document    import Document
from models.stagiaire   import Stagiaire
from models.notification import Notification
from services.ocr_service   import extract_text_from_file
from services.ia_service    import analyser_candidature
from services.notif_service import notifier_candidat

candidature_bp = Blueprint("candidature", __name__)
ALLOWED = {"png","jpg","jpeg","pdf","gif"}

def get_id():
    raw = get_jwt_identity()
    return json.loads(raw) if isinstance(raw, str) else raw

def allowed(filename):
    return "." in filename and filename.rsplit(".",1)[1].lower() in ALLOWED

@candidature_bp.route("/soumettre", methods=["POST"])
@jwt_required()
def soumettre():
    identity = get_id()
    if identity["role"] != "stagiaire":
        return jsonify({"error": "Acces refuse"}), 403

    stagiaire = Stagiaire.query.filter_by(user_id=identity["id"]).first()
    if not stagiaire:
        return jsonify({"error": "Profil stagiaire introuvable"}), 404

    date_debut_str = request.form.get("date_debut")
    date_fin_str   = request.form.get("date_fin")
    try:
        date_debut = datetime.strptime(date_debut_str, "%Y-%m-%d").date() if date_debut_str else None
        date_fin   = datetime.strptime(date_fin_str,   "%Y-%m-%d").date() if date_fin_str   else None
    except ValueError:
        return jsonify({"error": "Format de date invalide (YYYY-MM-DD)"}), 400

    cand = Candidature.query.filter_by(stagiaire_id=stagiaire.id).first()
    if not cand:
        cand = Candidature(stagiaire_id=stagiaire.id)
    cand.statut     = "en_ocr"
    cand.date_debut = date_debut
    cand.date_fin   = date_fin
    db.session.add(cand)
    db.session.flush()

    upload_dir = current_app.config["UPLOAD_FOLDER"]
    all_ocr_texts = []

    for doc_type in ["cv","cin","lettre","convention"]:
        f = request.files.get(doc_type)
        if not f or not f.filename or not allowed(f.filename):
            continue
        fname    = f"{uuid.uuid4()}_{secure_filename(f.filename)}"
        fpath    = os.path.join(upload_dir, fname)
        f.save(fpath)
        ocr_text = extract_text_from_file(fpath)
        all_ocr_texts.append(ocr_text)
        doc = Document.query.filter_by(candidature_id=cand.id, type_doc=doc_type).first()
        if not doc:
            doc = Document(candidature_id=cand.id, type_doc=doc_type)
        doc.nom_fichier = f.filename
        doc.chemin      = fpath
        doc.ocr_texte   = ocr_text
        db.session.add(doc)

    combined_ocr = "\n\n".join(all_ocr_texts)
    cand.ocr_raw = combined_ocr
    cand.statut  = "en_analyse"
    db.session.commit()

    analyse = analyser_candidature(combined_ocr, date_debut, date_fin)
    cand.statut                = analyse["statut_auto"]
    cand.score_ia              = analyse["score_ia"]
    cand.competences_extraites = ", ".join(analyse.get("competences", []))
    cand.theme_suggere         = analyse.get("theme_suggere")
    cand.commentaire_ia        = analyse.get("commentaire_ia", "")
    if date_debut and date_fin:
        cand.duree_mois = analyse.get("duree_mois", 0)
    db.session.commit()

    nom   = stagiaire.user.nom
    email = stagiaire.user.email
    tel   = stagiaire.telephone
    action = "refusee_auto" if cand.statut == "refusee_auto" else "depot"
    notifier_candidat(email, tel, nom, action, cand.commentaire_ia)

    notif = Notification(user_id=identity["id"], type_notif="systeme",
                         titre="Candidature soumise",
                         message=f"Dossier recu. Statut: {cand.statut}. Score IA: {cand.score_ia}/100")
    db.session.add(notif)
    db.session.commit()

    return jsonify({"message": "Candidature traitee", "candidature": cand.to_dict()}), 201

@candidature_bp.route("/mon-dossier", methods=["GET"])
@jwt_required()
def mon_dossier():
    identity  = get_id()
    stagiaire = Stagiaire.query.filter_by(user_id=identity["id"]).first()
    if not stagiaire:
        return jsonify({"candidature": None}), 200
    cand = Candidature.query.filter_by(stagiaire_id=stagiaire.id).first()
    if not cand:
        return jsonify({"candidature": None}), 200
    return jsonify({"candidature": cand.to_dict()}), 200

@candidature_bp.route("/", methods=["GET"])
@jwt_required()
def liste():
    identity = get_id()
    if identity["role"] not in ["rh","encadrant"]:
        return jsonify({"error": "Acces refuse"}), 403
    statut = request.args.get("statut")
    q = Candidature.query
    if statut:
        q = q.filter_by(statut=statut)
    cands = q.order_by(Candidature.created_at.desc()).all()
    return jsonify({"candidatures": [c.to_dict() for c in cands], "total": len(cands)}), 200

@candidature_bp.route("/<int:cid>", methods=["GET"])
@jwt_required()
def detail(cid):
    cand = db.session.get(Candidature, cid)
    if not cand:
        return jsonify({"error": "Candidature non trouvee"}), 404
    return jsonify(cand.to_dict()), 200
