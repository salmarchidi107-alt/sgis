# ============================================================
#  SGIS — Installation rapide (PowerShell)
#  Coller dans PowerShell depuis le dossier backend/
# ============================================================

Write-Host "`n=== SGIS Installation Backend ===" -ForegroundColor Cyan

# Upgrade pip
Write-Host "> Mise a jour pip..." -ForegroundColor Yellow
python -m pip install --upgrade pip --quiet

# Installer les packages un par un (evite les conflits de version)
$packages = @(
    "flask",
    "flask-cors",
    "flask-sqlalchemy",
    "flask-jwt-extended",
    "werkzeug",
    "requests",
    "python-dotenv",
    "Pillow",
    "PyPDF2",
    "qrcode[pil]"
)

foreach ($pkg in $packages) {
    Write-Host "> Installation $pkg..." -ForegroundColor Yellow
    python -m pip install $pkg --quiet
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ECHEC: $pkg" -ForegroundColor Red
    } else {
        Write-Host "  OK: $pkg" -ForegroundColor Green
    }
}

# Copier .env
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "> Fichier .env cree" -ForegroundColor Green
}

Write-Host "`n=== Installation terminee ===" -ForegroundColor Green
Write-Host "Lancer le backend : python app.py" -ForegroundColor Cyan
