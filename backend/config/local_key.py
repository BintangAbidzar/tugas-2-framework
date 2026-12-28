"""Persistent development/Compose key. Hosted deployments supply SECRET_KEY."""
import os
import tempfile
from pathlib import Path

from django.core.exceptions import ImproperlyConfigured
from django.core.management.utils import get_random_secret_key


def signing_key(base_dir, debug):
    if key := os.environ.get("SECRET_KEY", "").strip():
        return key
    location = os.environ.get("SECRET_KEY_FILE")
    if not location and not debug:
        raise ImproperlyConfigured("Set SECRET_KEY for this deployment.")
    path = Path(location) if location else base_dir / ".local" / "django-key"
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        # Publish a complete file atomically if several workers start together.
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False, mode="w") as temporary:
            temporary.write(get_random_secret_key())
        try:
            os.link(temporary.name, path)
        except FileExistsError:
            pass
        finally:
            os.unlink(temporary.name)
    return path.read_text().strip()
