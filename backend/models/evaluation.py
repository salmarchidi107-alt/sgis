from app import db
from datetime import datetime

class Evaluation(db.Model):
    __tablename__ = "evaluations"
    id           = db.Column(db.Integer, primary_key=True)
    stagiaire_id = db.Column(db.Integer, db.ForeignKey("stagiaires.id"), nullable=False)
    encadrant_id = db.Column(db.Integer, db.ForeignKey("encadrants.id"), nullable=False)
    note         = db.Column(db.Float)
    commentaire  = db.Column(db.Text)
    semaine      = db.Column(db.Integer, default=1)
    rapport_valide = db.Column(db.Boolean, default=False)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    encadrant    = db.relationship("Encadrant")
    def to_dict(self):
        return {"id": self.id, "note": self.note, "commentaire": self.commentaire,
                "semaine": self.semaine, "rapport_valide": self.rapport_valide,
                "encadrant_nom": self.encadrant.nom if self.encadrant else "",
                "created_at": self.created_at.isoformat()}
