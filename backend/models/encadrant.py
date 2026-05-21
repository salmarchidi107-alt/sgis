from app import db

class Encadrant(db.Model):
    __tablename__ = "encadrants"
    id         = db.Column(db.Integer, primary_key=True)
    nom        = db.Column(db.String(120), nullable=False)
    division   = db.Column(db.String(200))
    email      = db.Column(db.String(120))
    telephone  = db.Column(db.String(20))
    capacite   = db.Column(db.Integer, default=2)
    user_id    = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    stagiaires = db.relationship("Candidature", backref="encadrant")
    def to_dict(self):
        nb = len([c for c in self.stagiaires if c.statut == "acceptee"])
        return {"id": self.id, "nom": self.nom, "division": self.division,
                "email": self.email, "telephone": self.telephone,
                "capacite": self.capacite, "nb_stagiaires": nb, "disponible": nb < self.capacite}
