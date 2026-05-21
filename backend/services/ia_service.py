"""Service IA — OpenRouter API + logique metier"""
import os, re, json, requests

OPENROUTER_URL   = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_KEY   = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")

COMP_MARSA = ["python","react","javascript","java","sql","docker","linux","git",
              "power bi","excel","sap","finance","logistique","supply chain","reseau",
              "cisco","cybersecurite","machine learning","data","flask","nodejs","html",
              "css","c++","c#",".net","php","angular","vue","spark","hadoop"]

def call_openrouter(prompt: str, system: str = "") -> str:
    try:
        msgs = []
        if system:
            msgs.append({"role": "system", "content": system})
        msgs.append({"role": "user", "content": prompt})
        resp = requests.post(OPENROUTER_URL,
            headers={"Authorization": f"Bearer {OPENROUTER_KEY}",
                     "Content-Type": "application/json"},
            json={"model": OPENROUTER_MODEL, "messages": msgs, "max_tokens": 800},
            timeout=30)
        data = resp.json()
        return data["choices"][0]["message"]["content"]
    except Exception as e:
        print(f"⚠️  OpenRouter error: {e} — IA vide")
        return ""

def analyser_candidature(ocr_text: str, date_debut=None, date_fin=None) -> dict:
    duree_mois = 0
    if date_debut and date_fin:
        delta = (date_fin - date_debut).days / 30.44
        duree_mois = round(delta, 1)

    if duree_mois > 3:
        return {"statut_auto":"refusee_auto","score_ia":0,"nom":"","email":"",
                "telephone":"","etablissement":"","competences":[],"duree_mois":duree_mois,
                "theme_suggere":None,
                "commentaire_ia":f"REFUS AUTO: Duree {duree_mois} mois > 3 mois max autorise."}

    prompt = (f"Texte OCR d'un CV. Reponds UNIQUEMENT en JSON valide sans markdown:\n"
              f'{"{"}"nom":"","email":"","telephone":"","etablissement":"","filiere":"",'
              f'"competences":[],"langues":[],"projets":[]{"}"}' 
              f"\n\nTexte:\n{ocr_text[:2000]}")

    raw = call_openrouter(prompt)
    try:
        if raw:
            clean = raw.strip().lstrip("```json").lstrip("```").rstrip("```").strip()
            extracted = json.loads(clean)
        else:
            extracted = {}
    except Exception:
        extracted = _extract_regex(ocr_text)

    competences = extracted.get("competences", [])
    score = _score(ocr_text, competences, duree_mois)
    theme = _theme(competences, extracted.get("filiere",""))
    commentaire = call_openrouter(
        f"Avis RH court (2-3 phrases) sur ce candidat:\n"
        f"Competences: {', '.join(competences)}\nFiliere: {extracted.get('filiere','')}\n"
        f"Score: {score}/100\nDuree: {duree_mois} mois") if ocr_text.strip() else "Aucune analyse IA (OCR vide)"

    return {"statut_auto":"en_attente","score_ia":score,"nom":extracted.get("nom",""),
            "email":extracted.get("email",""),"telephone":extracted.get("telephone",""),
            "etablissement":extracted.get("etablissement",""),"competences":competences,
            "duree_mois":duree_mois,"theme_suggere":theme,"commentaire_ia":commentaire}

def _score(texte, competences, duree):
    s = 0
    tl = texte.lower()
    cl = [c.lower() for c in competences]
    found = sum(1 for c in COMP_MARSA if c in tl or c in cl)
    s += min(found*8, 50)
    s += min(len(competences)*3, 20)
    for kw in ["stage","projet","experience","developpement","realise","cree","concu"]:
        if kw in tl: s += 3
    s = min(s, 65)
    if 1 <= duree <= 3: s += 15
    elif duree < 1:    s += 5
    for lang in ["anglais","english","francais","arabe","espagnol"]:
        if lang in tl: s += 3
    return max(min(s,100), 10)

def _theme(competences, filiere):
    cl = [c.lower() for c in competences]
    fl = filiere.lower() if filiere else ""
    if any(c in cl for c in ["python","machine learning","data","power bi"]):
        return "Developpement d'un systeme d'analyse de donnees portuaires"
    if any(c in cl for c in ["react","javascript","angular","vue","nodejs"]):
        return "Developpement d'un portail web de gestion des operations"
    if any(c in cl for c in ["finance","sap","excel","audit"]):
        return "Optimisation du reporting financier via Power BI"
    if any(c in cl for c in ["reseau","cisco","linux","docker"]):
        return "Securisation et monitoring de l'infrastructure reseau"
    if "logistique" in fl:
        return "Digitalisation des processus logistiques portuaires"
    return "Amelioration des processus de gestion interne"

def _extract_regex(texte):
    email = re.findall(r"[\w.+-]+@[\w-]+\.[\w.]+", texte)
    tel   = re.findall(r"0[67]\d{8}", texte)
    comp  = [c.title() for c in COMP_MARSA if c in texte.lower()]
    return {"nom":"","email":email[0] if email else "","telephone":tel[0] if tel else "",
            "etablissement":"","filiere":"","competences":comp[:10],"langues":[],"projets":[]}

# _fallback_ia supprimé - utilisation OCR/IA réel uniquement
