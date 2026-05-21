"""Routes Notifications"""
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.notification import Notification
import json

notif_bp = Blueprint("notif", __name__)

def get_id():
    raw = get_jwt_identity()
    return json.loads(raw) if isinstance(raw, str) else raw

@notif_bp.route("/", methods=["GET"])
@jwt_required()
def liste():
    identity = get_id()
    notifs   = Notification.query.filter_by(user_id=identity["id"]).order_by(Notification.created_at.desc()).limit(30).all()
    non_lues = Notification.query.filter_by(user_id=identity["id"], lu=False).count()
    return jsonify({"notifications": [n.to_dict() for n in notifs], "non_lues": non_lues}), 200
