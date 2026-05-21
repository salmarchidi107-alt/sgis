from app import db
from datetime import datetime

class Badge(db.Model):
    __tablename__ = "badges"
    id           = db.Column(db.Integer, primary_key=True)
    stagiaire_id = db.Column(db.Integer, db.ForeignKey("stagiaires.id"), nullable=False)
    numero       = db.Column(db.String(50), unique=True)
    qr_code_path = db.Column(db.String(500))
    actif        = db.Column(db.Boolean, default=True)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    def to_dict(self):
        return {"id": self.id, "numero": self.numero, "qr_code_path": self.qr_code_path,
                "actif": self.actif, "created_at": self.created_at.isoformat()}
