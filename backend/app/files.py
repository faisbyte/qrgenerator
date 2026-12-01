import os
import re
import secrets
import shutil
from pathlib import Path
from typing import BinaryIO

CHUNK_SIZE = 1024 * 1024


class EmptyFileError(ValueError):
    pass


class FileTooLargeError(ValueError):
    pass


def upload_root() -> Path:
    return Path(os.environ.get("UPLOAD_DIR", "uploads"))


def max_upload_bytes() -> int:
    return int(os.environ.get("MAX_UPLOAD_MB", "25")) * 1024 * 1024


def public_link(stored: str, fallback_base: str) -> str:
    base = os.environ.get("PUBLIC_URL") or fallback_base
    return f"{base.rstrip('/')}/f/{stored}"


def safe_name(name: str | None) -> str:
    """Reduce an uploaded filename to something safe to put in a path and a URL."""
    base = Path(name or "").name
    cleaned = re.sub(r"[^A-Za-z0-9._-]+", "-", base).lstrip(".-")
    return cleaned or "file"


def save_file(name: str | None, stream: BinaryIO) -> str:
    """Copy the stream to disk under a random id. Returns "<id>/<name>"."""
    limit = max_upload_bytes()
    folder = upload_root() / secrets.token_urlsafe(6)
    folder.mkdir(parents=True)
    path = folder / safe_name(name)
    written = 0
    try:
        with path.open("wb") as out:
            while chunk := stream.read(CHUNK_SIZE):
                written += len(chunk)
                if written > limit:
                    raise FileTooLargeError(limit)
                out.write(chunk)
        if written == 0:
            raise EmptyFileError()
    except ValueError:
        shutil.rmtree(folder)
        raise
    return f"{folder.name}/{path.name}"


def find_file(file_id: str, name: str) -> Path | None:
    root = upload_root().resolve()
    path = (root / file_id / name).resolve()
    if path.parent.parent != root or not path.is_file():
        return None
    return path
