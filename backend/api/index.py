import os

# Ensure clean DJANGO_SETTINGS_MODULE without accidental leading whitespace/tabs
os.environ["DJANGO_SETTINGS_MODULE"] = os.environ.get("DJANGO_SETTINGS_MODULE", "config.settings").strip()

from config.wsgi import application as app
