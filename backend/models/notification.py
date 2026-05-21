from app import db
from datetime import datetime

class Notification(db.Model):
    __tablename__ = "notifications"
    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    type_notif = db.Column(db.String(50))  # email | whatsapp | systeme
    titre      = db.Column(db.String(200))
    message    = db.Column(db.Text)
    lu         = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    user       = db.relationship("User")
    def to_dict(self):
        return {"id": self.id, "type_notif": self.type_notif, "titre": self.titre,
                "message": self.message, "lu": self.lu, "created_at": self.created_at.isoformat()}
