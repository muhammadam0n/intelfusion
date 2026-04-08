"""Central configuration from environment variables."""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent

# Writable data directory (default: backend/data). Set on hosts with read-only app dirs (Docker, some PaaS).
_data_override = os.getenv("INTELFUSION_DATA_DIR", "").strip()
DATA_DIR = Path(_data_override).resolve() if _data_override else (BASE_DIR / "data")
UPLOAD_DIR = DATA_DIR / "uploads"
DB_PATH = DATA_DIR / "intelfusion.db"

# SQLite: reduce "database is locked" / connection refused–style failures under load (seconds)
SQLITE_CONNECT_KWARGS = {
    "timeout": float(os.getenv("INTELFUSION_SQLITE_TIMEOUT", "30")),
}

# Optional API keys — modules fall back to mocks or public endpoints when unset
HIBP_API_KEY = os.getenv("HIBP_API_KEY", "")
IPINFO_TOKEN = os.getenv("IPINFO_TOKEN", "")
SHODAN_API_KEY = os.getenv("SHODAN_API_KEY", "")
IPQS_API_KEY = os.getenv("IPQS_API_KEY", "")
HUNTER_API_KEY = os.getenv("HUNTER_API_KEY", "")
REDDIT_CLIENT_ID = os.getenv("REDDIT_CLIENT_ID", "")

USER_AGENT = os.getenv("INTELFUSION_USER_AGENT", "IntelFusion-OSINT/1.0 (research; contact: local)")

# JWT — set INTELFUSION_JWT_SECRET in production
JWT_SECRET_KEY = os.getenv("INTELFUSION_JWT_SECRET", "change-me-in-production-use-openssl-rand-hex-32")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_MINUTES = int(os.getenv("INTELFUSION_JWT_EXPIRE_MINUTES", "10080"))  # 7 days default

for d in (DATA_DIR, UPLOAD_DIR):
    d.mkdir(parents=True, exist_ok=True)
