#!/usr/bin/env bash
# ============================================================
#  SGIS — Marsa Maroc  |  Script de démarrage complet
# ============================================================
set -e

RED='\033[0;31m'; GREEN='\033[0;32m'; BLUE='\033[0;34m'
YELLOW='\033[1;33m'; BOLD='\033[1m'; NC='\033[0m'

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo -e "${BOLD}${BLUE}╔══════════════════════════════════════════════╗${NC}"
echo -e "${BOLD}${BLUE}║   SGIS — Marsa Maroc  v1.0                   ║${NC}"
echo -e "${BOLD}${BLUE}║   Système de Gestion Intelligente Stagiaires ║${NC}"
echo -e "${BOLD}${BLUE}╚══════════════════════════════════════════════╝${NC}"
echo ""

# ── Backend ──────────────────────────────────────────────────
echo -e "${YELLOW}[1/4]${NC} Préparation du backend Flask…"
cd "$SCRIPT_DIR/backend"

if [ ! -d "venv" ]; then
  echo "     → Création de l'environnement virtuel Python…"
  python3 -m venv venv
fi

source venv/bin/activate

echo "     → Installation des dépendances Python…"
pip install -r requirements.txt -q

if [ ! -f ".env" ]; then
  echo "     → Copie du fichier .env.example → .env"
  cp .env.example .env
  echo -e "${YELLOW}     ⚠  Pensez à renseigner vos clés API dans backend/.env${NC}"
fi

echo -e "${GREEN}[2/4]${NC} Démarrage du backend Flask (port 5000)…"
python app.py &
FLASK_PID=$!
echo "     PID Flask : $FLASK_PID"
sleep 2

# ── Frontend ─────────────────────────────────────────────────
echo -e "${YELLOW}[3/4]${NC} Préparation du frontend React…"
cd "$SCRIPT_DIR/frontend"

if [ ! -d "node_modules" ]; then
  echo "     → Installation npm (première fois, ~1 min)…"
  npm install --silent
fi

echo -e "${GREEN}[4/4]${NC} Démarrage du frontend React (port 3000)…"
npm start &
REACT_PID=$!

echo ""
echo -e "${BOLD}${GREEN}╔══════════════════════════════════════════════╗${NC}"
echo -e "${BOLD}${GREEN}║   ✅ Application démarrée !                  ║${NC}"
echo -e "${BOLD}${GREEN}╠══════════════════════════════════════════════╣${NC}"
echo -e "${BOLD}${GREEN}║   Frontend → http://localhost:3000           ║${NC}"
echo -e "${BOLD}${GREEN}║   Backend  → http://localhost:5000/api       ║${NC}"
echo -e "${BOLD}${GREEN}╠══════════════════════════════════════════════╣${NC}"
echo -e "${BOLD}${GREEN}║   COMPTES DEMO :                             ║${NC}"
echo -e "${BOLD}${GREEN}║   RH        → rh@marsaMaroc.ma / admin123   ║${NC}"
echo -e "${BOLD}${GREEN}║   Stagiaire → k.alaoui@gmail.com / stag123  ║${NC}"
echo -e "${BOLD}${GREEN}║   Encadrant → m.karimi@marsaMaroc.ma / enc  ║${NC}"
echo -e "${BOLD}${GREEN}╚══════════════════════════════════════════════╝${NC}"
echo ""
echo -e "  Appuyez sur ${BOLD}Ctrl+C${NC} pour arrêter les deux serveurs"

# Arrêt propre
trap "echo ''; echo -e '${RED}Arrêt des serveurs…${NC}'; kill $FLASK_PID $REACT_PID 2>/dev/null; exit 0" INT TERM
wait
