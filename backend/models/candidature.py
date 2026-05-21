from app import db
from datetime import datetime, date

class Candidature(db.Model):
    __tablename__ = "candidatures"
    id                   = db.Column(db.Integer, primary_key=True)
    stagiaire_id         = db.Column(db.Integer, db.ForeignKey("stagiaires.id"), nullable=False)
    encadrant_id         = db.Column(db.Integer, db.ForeignKey("encadrants.id"), nullable=True)
    statut               = db.Column(db.String(30), default="soumise")
    # soumise | en_ocr | en_analyse | en_attente | acceptee | refusee | refusee_auto
    score_ia             = db.Column(db.Integer, default=0)
    date_debut           = db.Column(db.Date)
    date_fin             = db.Column(db.Date)
    duree_mois           = db.Column(db.Float, default=0)
    competences_extraites= db.Column(db.Text)
    theme_suggere        = db.Column(db.String(300))
    ocr_raw              = db.Column(db.Text)
    commentaire_ia       = db.Column(db.Text)
    commentaire_rh       = db.Column(db.Text)
    created_at           = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at           = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    documents            = db.relationship("Document", backref="candidature")

    def to_dict(self):
        s = self.stagiaire
        return {
            "id": self.id, "statut": self.statut, "score_ia": self.score_ia,
            "date_debut": self.date_debut.isoformat() if self.date_debut else None,
            "date_fin":   self.date_fin.isoformat()   if self.date_fin   else None,
            "duree_mois": self.duree_mois,
            "competences_extraites": self.competences_extraites,
            "theme_suggere": self.theme_suggere,
            "ocr_raw": self.ocr_raw,
            "commentaire_ia": self.commentaire_ia,
            "commentaire_rh": self.commentaire_rh,
            "created_at": self.created_at.isoformat(),
            "stagiaire": s.to_dict() if s else {},
            "encadrant": self.encadrant.to_dict() if self.encadrant else None,
            "documents": [d.to_dict() for d in self.documents],
        }
