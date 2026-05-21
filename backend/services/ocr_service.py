"""
Service OCR — OCR.space API (https://ocr.space/ocrapi)
Fallback demo si clé non configurée
"""
import os
import re
import requests
import base64

OCR_SPACE_URL = "https://api.ocr.space/parse/image"
OCR_SPACE_KEY = os.getenv("OCR_SPACE_API_KEY", "")


def extract_text_from_file(file_path: str) -> str:
    """Extrait le texte d'un fichier image ou PDF via OCR.space."""
    result = _extract_ocrspace(file_path)
    if result:
        return result
    print("⚠️  OCR.space a échoué ou non configuré — texte vide")
    return ""


def _extract_ocrspace(file_path: str) -> str:
    """Appel à l'API OCR.space."""
    try:
        ext = file_path.rsplit(".", 1)[-1].lower()

        # Lire le fichier en base64
        with open(file_path, "rb") as f:
            file_bytes = f.read()

        b64 = base64.b64encode(file_bytes).decode("utf-8")

        # Déterminer le type MIME
        mime_map = {
            "pdf": "application/pdf",
            "png": "image/png",
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "gif": "image/gif",
        }
        mime = mime_map.get(ext, "image/jpeg")

        payload = {
            "apikey":       OCR_SPACE_KEY,
            "base64Image":  f"data:{mime};base64,{b64}",
            "language":     "fre",        # français (fre) + auto-detect
            "isOverlayRequired": False,
            "detectOrientation": True,
            "scale":        True,
            "OCREngine":    2,            # Engine 2 = meilleur pour les CVs
            "isTable":      False,
        }

        response = requests.post(
            OCR_SPACE_URL,
            data=payload,
            timeout=30
        )
        data = response.json()

        # Vérifier les erreurs API
        if data.get("IsErroredOnProcessing"):
            error_msg = data.get("ErrorMessage", ["Erreur inconnue"])
            print(f"OCR.space erreur: {error_msg}")
            return ""

        # Extraire le texte de toutes les pages
        parsed_results = data.get("ParsedResults", [])
        if not parsed_results:
            return ""

        all_text = []
        for page in parsed_results:
            text = page.get("ParsedText", "")
            if text:
                all_text.append(text)

        full_text = "\n".join(all_text).strip()
        print(f" OCR.space: {len(full_text)} caractères extraits")
        return full_text

    except requests.Timeout:
        print("OCR.space timeout (30s)")
        return ""
    except Exception as e:
        print(f"OCR.space erreur: {e}")
        return ""


def _extract_demo() -> str:
    """Texte OCR simulé pour la démo sans clé API."""
    return (
        "CURRICULUM VITAE\n"
        "Nom: Candidat Demo\n"
        "Email: demo@email.com\n"
        "Tel: 0600000000\n"
        "Formation: Genie Informatique - Ecole Nationale\n"
        "Competences: Python, React, SQL, Git, Docker, Linux\n"
        "Projets: Application web, API REST Flask, Dashboard Analytics\n"
        "Langues: Arabe, Francais, Anglais\n"
        "Stage precedent: Developpeur Full-Stack - 2 mois"
    )
