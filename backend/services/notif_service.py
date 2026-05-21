"""Service Notifications — WhatsApp Twilio + Email SMTP"""
import os, smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def send_whatsapp(to_phone: str, message: str) -> bool:
    sid = os.getenv("TWILIO_ACCOUNT_SID","")
    tok = os.getenv("TWILIO_AUTH_TOKEN","")
    frm = os.getenv("TWILIO_WHATSAPP_FROM","whatsapp:+14155238886")
    if not sid or not tok:
        print(f"[DEMO WA] -> {to_phone}: {message[:80]}")
        return True
    try:
        from twilio.rest import Client
        to_wa = f"whatsapp:{to_phone}" if not to_phone.startswith("whatsapp:") else to_phone
        Client(sid, tok).messages.create(body=message, from_=frm, to=to_wa)
        return True
    except Exception as e:
        print(f"Twilio error: {e}")
        return False

def send_email(to_email: str, subject: str, body_html: str) -> bool:
    host = os.getenv("SMTP_HOST","")
    port = int(os.getenv("SMTP_PORT",587))
    user = os.getenv("SMTP_USER","")
    pw   = os.getenv("SMTP_PASSWORD","")
    if not host or not user:
        print(f"[DEMO EMAIL] -> {to_email}: {subject}")
        return True
    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"]    = user
        msg["To"]      = to_email
        msg.attach(MIMEText(body_html, "html", "utf-8"))
        with smtplib.SMTP(host, port) as s:
            s.starttls()
            s.login(user, pw)
            s.sendmail(user, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"SMTP error: {e}")
        return False

def notifier_candidat(email, telephone, nom, action, details=""):
    tpls = {
        "depot":{
            "sujet":"Votre dossier a ete recu — SGIS Marsa Maroc",
            "corps":f"<p>Bonjour <b>{nom}</b>,</p><p>Votre dossier a bien ete recu et est en cours d'analyse IA.</p>",
            "wa":f"Bonjour {nom}! Votre dossier SGIS Marsa Maroc a ete recu. Nous analysons votre candidature."
        },
        "acceptee":{
            "sujet":"Candidature acceptee — SGIS Marsa Maroc",
            "corps":f"<p>Bonjour <b>{nom}</b>,</p><p>Felicitations! Votre candidature est <b>ACCEPTEE</b>. {details}</p>",
            "wa":f"Felicitations {nom}! Votre stage chez Marsa Maroc est ACCEPTE. {details}"
        },
        "refusee":{
            "sujet":"Resultat candidature — SGIS Marsa Maroc",
            "corps":f"<p>Bonjour <b>{nom}</b>,</p><p>Nous ne pouvons pas donner suite a votre candidature. {details}</p>",
            "wa":f"Bonjour {nom}. Nous ne pouvons pas donner suite a votre candidature. {details}"
        },
        "refusee_auto":{
            "sujet":"Dossier non conforme — SGIS Marsa Maroc",
            "corps":f"<p>Bonjour <b>{nom}</b>,</p><p>Dossier non conforme: {details}. Duree max: 3 mois.</p>",
            "wa":f"Bonjour {nom}. Dossier non conforme: {details}. Duree max autorisee: 3 mois."
        },
    }
    tpl = tpls.get(action, tpls["depot"])
    send_email(email, tpl["sujet"], tpl["corps"])
    if telephone:
        send_whatsapp(telephone, tpl["wa"])

def notifier_badge(email, telephone, nom, num_badge):
    send_email(email, "Badge d'acces genere — Marsa Maroc",
               f"<p>Bonjour <b>{nom}</b>,</p><p>Badge genere. Numero: <b>{num_badge}</b></p>")
    if telephone:
        send_whatsapp(telephone, f"Bonjour {nom}, votre badge Marsa Maroc est pret! N:{num_badge}")
