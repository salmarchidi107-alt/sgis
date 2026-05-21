from app import db
from datetime import datetime

class Document(db.Model):
    __tablename__ = "documents"
    id             = db.Column(db.Integer, primary_key=True)
    candidature_id = db.Column(db.Integer, db.ForeignKey("candidatures.id"), nullable=False)
    type_doc       = db.Column(db.String(50))  # cv | cin | lettre | convention
    nom_fichier    = db.Column(db.String(300))
    chemin         = db.Column(db.String(500))
    ocr_texte      = db.Column(db.Text)
    created_at     = db.Column(db.DateTime, default=datetime.utcnow)
    def to_dict(self):
        return {"id": self.id, "type_doc": self.type_doc, "nom_fichier": self.nom_fichier,
                "ocr_texte": self.ocr_texte, "created_at": self.created_at.isoformat()}
