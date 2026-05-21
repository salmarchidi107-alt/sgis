"""Routes Documents"""
from flask import Blueprint, jsonify, send_file
from flask_jwt_extended import jwt_required
from models.document import Document
from app import db

documents_bp = Blueprint("documents", __name__)

@documents_bp.route("/<int:doc_id>", methods=["GET"])
@jwt_required()
def get_doc(doc_id):
    doc = db.session.get(Document, doc_id)
    if not doc:
        return jsonify({"error": "Document non trouve"}), 404
    return jsonify(doc.to_dict()), 200

@documents_bp.route("/<int:doc_id>/download", methods=["GET"])
@jwt_required()
def download(doc_id):
    doc = db.session.get(Document, doc_id)
    if not doc:
        return jsonify({"error": "Document non trouve"}), 404
    return send_file(doc.chemin, as_attachment=True, download_name=doc.nom_fichier)
