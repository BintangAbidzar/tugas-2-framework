"""Settings for the existing Vercel backend and Supabase services."""
import os
from django.core.exceptions import ImproperlyConfigured
from .settings import *  # noqa: F403

DEBUG = False
if not os.environ.get("SECRET_KEY", "").strip():
    raise ImproperlyConfigured("SECRET_KEY is required.")
if not DATABASE_URL or DATABASES["default"]["ENGINE"] != "django.db.backends.postgresql":
    raise ImproperlyConfigured("Production requires a PostgreSQL DATABASE_URL.")
for name in ("ALLOWED_HOSTS", "CORS_ALLOWED_ORIGINS", "CSRF_TRUSTED_ORIGINS"):
    if not os.environ.get(name) or "*" in os.environ[name]:
        raise ImproperlyConfigured(f"Set explicit production domains in {name}.")
DATABASES["default"]["OPTIONS"].setdefault("sslmode", "require")
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_SSL_REDIRECT = True
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_HSTS_SECONDS = 3600
SECURE_HSTS_INCLUDE_SUBDOMAINS = False
SECURE_HSTS_PRELOAD = False
