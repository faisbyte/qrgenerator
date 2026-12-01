import io
from typing import Literal

import segno

Format = Literal["png", "svg"]

MEDIA_TYPES: dict[Format, str] = {"png": "image/png", "svg": "image/svg+xml"}


class QRTooLongError(ValueError):
    pass


def make_qr(data: str, kind: Format = "png") -> bytes:
    try:
        code = segno.make(data, error="m")
    except segno.DataOverflowError as error:
        raise QRTooLongError(str(error)) from error
    buffer = io.BytesIO()
    code.save(buffer, kind=kind, scale=10, border=4)
    return buffer.getvalue()
