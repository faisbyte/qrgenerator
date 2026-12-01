from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Response

from app.qr import MEDIA_TYPES, Format, QRTooLongError, make_qr

# Cheap early rejection. The real limit is QR byte capacity, enforced by make_qr.
MAX_DATA_LENGTH = 2000

# The same input always gives the same image, so browsers and the CDN can keep it forever.
CACHE_FOREVER = {"Cache-Control": "public, max-age=31536000, immutable"}

app = FastAPI(title="qrgenerator")


@app.get("/api/qr")
def qr(
    data: Annotated[str, Query(max_length=MAX_DATA_LENGTH)],
    format: Format = "png",
) -> Response:
    data = data.strip()
    if not data:
        raise HTTPException(422, "Enter a link or some text.")
    try:
        image = make_qr(data, format)
    except QRTooLongError:
        raise HTTPException(422, "That's too much text for one QR code.")
    return Response(image, media_type=MEDIA_TYPES[format], headers=CACHE_FOREVER)
