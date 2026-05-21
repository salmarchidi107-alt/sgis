from app import db
from datetime import datetime

class Stagiaire(db.Model):
    __tablename__ = "stagiaires"
    id            = db.Column(db.Integer, primary_key=True)
    user_id       = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    telephone     = db.Column(db.String(20))
    etablissement = db.Column(db.String(200))
    niveau        = db.Column(db.String(50))
    filiere       = db.Column(db.String(200))
    type_stage    = db.Column(db.String(50))  # Passage | Alterné | Fin d'étude
    created_at    = db.Column(db.DateTime, default=datetime.utcnow)
    candidature   = db.relationship("Candidature", backref="stagiaire", uselist=False)
    evaluations   = db.relationship("Evaluation",  backref="stagiaire")
    badge         = db.relationship("Badge",        backref="stagiaire", uselist=False)
    def to_dict(self):
        return {"id": self.id, "user_id": self.user_id, "telephone": self.telephone,
                "etablissement": self.etablissement, "niveau": self.niveau,
                "filiere": self.filiere, "type_stage": self.type_stage,
                "nom": self.user.nom if self.user else "", "email": self.user.email if self.user else ""}
