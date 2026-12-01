from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Request, Response, UploadFile
from fastapi.responses import FileResponse

from app.files import EmptyFileError, FileTooLargeError, find_file, max_upload_bytes, public_link, save_file
from app.qr import MEDIA_TYPES, Format, QRTooLongError, make_qr

# Cheap early rejection. The real limit is QR byte capacity, enforced by make_qr.
MAX_DATA_LENGTH = 2000

# Uploaded HTML or SVG must not run scripts with this site's origin.
UNTRUSTED_CONTENT_HEADERS = {"Content-Security-Policy": "sandbox", "X-Content-Type-Options": "nosniff"}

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
    return Response(image, media_type=MEDIA_TYPES[format])


@app.post("/api/files", status_code=201)
def upload(file: UploadFile, request: Request) -> dict[str, str]:
    try:
        stored = save_file(file.filename, file.file)
    except EmptyFileError:
        raise HTTPException(422, "That file is empty.")
    except FileTooLargeError:
        raise HTTPException(413, f"Files can be up to {max_upload_bytes() // (1024 * 1024)} MB.")
    return {"url": public_link(stored, str(request.base_url))}


@app.get("/f/{file_id}/{name}")
def download(file_id: str, name: str) -> FileResponse:
    path = find_file(file_id, name)
    if path is None:
        raise HTTPException(404, "File not found.")
    return FileResponse(path, headers=UNTRUSTED_CONTENT_HEADERS)
