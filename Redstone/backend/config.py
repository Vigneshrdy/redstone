import os

# CORS allowed origins — supports exact strings and regex patterns
CORS_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
    # GitHub Codespaces
    r"https://.*\.github\.dev",
    r"https://.*\.app\.github\.dev",
    # ngrok
    r"https://.*\.ngrok\.io",
    r"https://.*\.ngrok-free\.app",
    r"https://.*\.ngrok\.app",
]

SECRET_KEY = os.environ.get("SECRET_KEY", "redstone-dev-secret-change-in-prod")
PORT = int(os.environ.get("PORT", 3000))
DEBUG = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
