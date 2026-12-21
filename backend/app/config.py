import os
from datetime import timedelta

from dotenv import load_dotenv

load_dotenv()


def _require(name):
    value = os.environ.get(name)
    if not value:
        raise RuntimeError(f"Missing required environment variable: {name}")
    return value


def _database_url():
    url = os.environ.get("DATABASE_URL", "sqlite:///rapidrescue.db").strip()
    # Hosted databases give "postgres://" or "postgresql://", but we installed
    # psycopg2, so name that driver explicitly.
    for prefix in ("postgres://", "postgresql://"):
        if url.startswith(prefix):
            return "postgresql+psycopg2://" + url[len(prefix):]
    return url


class Config:
    APP_ENV = os.environ.get("APP_ENV", "development")
    SECRET_KEY = _require("SECRET_KEY")
    JWT_SECRET_KEY = _require("JWT_SECRET_KEY")
    SQLALCHEMY_DATABASE_URI = _database_url()
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {
        "pool_pre_ping": True,  # test a connection before using it
        "pool_recycle": 300,  # replace connections older than 5 minutes
    }
    MAX_CONTENT_LENGTH = 16 * 1024  # reject oversized request bodies
    FRONTEND_ORIGIN = os.environ.get("FRONTEND_ORIGIN", "http://localhost:5173")

    # Number of reverse proxies in front of Flask. Leave 0 unless you deploy behind one,
    # otherwise attackers can fake their IP and dodge the rate limits.
    PROXY_COUNT = int(os.environ.get("PROXY_COUNT", "0"))

    # Auth tokens live in httpOnly cookies with CSRF protection
    JWT_TOKEN_LOCATION = ["cookies"]
    JWT_COOKIE_SECURE = os.environ.get("COOKIE_SECURE", "false").lower() == "true"
    JWT_COOKIE_SAMESITE = "Lax"
    JWT_COOKIE_CSRF_PROTECT = True
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)

    RATELIMIT_STORAGE_URI = os.environ.get("RATELIMIT_STORAGE_URI", "memory://")


def check_production(config):
    """Refuse to start in production with unsafe settings."""
    problems = []
    if not config["JWT_COOKIE_SECURE"]:
        problems.append("COOKIE_SECURE must be true (HTTPS only cookies)")
    for key in ("SECRET_KEY", "JWT_SECRET_KEY"):
        value = config[key]
        if len(value) < 32 or value.startswith("change-me"):
            problems.append(f"{key} is too weak")
    if config["SECRET_KEY"] == config["JWT_SECRET_KEY"]:
        problems.append("SECRET_KEY and JWT_SECRET_KEY must be different")
    if problems:
        raise RuntimeError("Unsafe production config: " + "; ".join(problems))