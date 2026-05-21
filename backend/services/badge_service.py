"""Generation badge QR Code"""
import os, qrcode
from datetime import datetime

def generer_badge(stagiaire, candidature) -> dict:
    numero = f"MM-{datetime.now().year}-{str(stagiaire.id).zfill(4)}"
    upload_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads", "badges")
    os.makedirs(upload_dir, exist_ok=True)
    qr = qrcode.QRCode(version=1, box_size=8, border=2)
    qr.add_data(f"SGIS|{numero}|{stagiaire.user.nom}|{stagiaire.etablissement}")
    qr.make(fit=True)
    img      = qr.make_image(fill_color="black", back_color="white")
    qr_path  = os.path.join(upload_dir, f"qr_{numero}.png")
    img.save(qr_path)
    return {"numero": numero, "qr_code_path": qr_path}
