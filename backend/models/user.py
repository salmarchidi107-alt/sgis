from app import db
from datetime import datetime

class User(db.Model):
    __tablename__ = "users"
    id         = db.Column(db.Integer, primary_key=True)
    nom        = db.Column(db.String(120), nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(256), nullable=False)
    role       = db.Column(db.String(20), nullable=False, default="stagiaire")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    stagiaire  = db.relationship("Stagiaire", backref="user", uselist=False)
    encadrant  = db.relationship("Encadrant", backref="user", uselist=False, foreign_keys="Encadrant.user_id")
    def to_dict(self):
        return {"id": self.id, "nom": self.nom, "email": self.email, "role": self.role, "created_at": self.created_at.isoformat()}
