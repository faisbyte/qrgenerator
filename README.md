# qrgenerator

A QR code generator that doesn't charge you. Paste a link or some text, or drop in a PDF or any other file, and get a QR code you can download as PNG or SVG. No account and no watermark, and the codes don't expire.

- `backend/` is a Python (FastAPI) API that makes the QR codes and stores uploaded files.
- `frontend/` is a Next.js app with the page itself. It proxies `/api` and `/f` to the backend, so both run on one origin.

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Node 20 or newer.

```sh
# Terminal 1: backend on :8000
cd backend
uv run uvicorn app.main:app --reload

# Terminal 2: frontend on :3000
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## How files become QR codes

A QR code can only hold a short piece of text, not a whole PDF. When you upload a file, the backend saves it under a random id and returns a link like `https://your-site/f/x_2xlbyx/menu.pdf`. That link is what goes into the QR code.

So the file has to stay on the server, and the server has to be reachable from the phone that scans the code. On `localhost` you can test the whole flow, but a phone won't be able to open the link. Deploy it somewhere public and set `PUBLIC_URL` for codes that work anywhere.

Anyone with the link can open the file, so don't upload anything private.

## Configuration

Backend environment variables:

| Variable | Default | What it does |
| --- | --- | --- |
| `PUBLIC_URL` | the request's own host | Base URL put into file links, e.g. `https://qr.example.com` |
| `UPLOAD_DIR` | `uploads` | Where uploaded files are stored |
| `MAX_UPLOAD_MB` | `25` | Largest file accepted |

Frontend environment variables:

| Variable | Default | What it does |
| --- | --- | --- |
| `BACKEND_URL` | `http://127.0.0.1:8000` | Where `/api` and `/f` requests are proxied |

## API

- `GET /api/qr?data=<text>&format=png|svg` returns the QR code image. Blank input, or data too large for one QR code, returns `422`.
- `POST /api/files` (multipart, field `file`) returns `201 {"url": "..."}`. Empty files return `422`, and files over the limit return `413`.
- `GET /f/<id>/<name>` serves an uploaded file. Files are sandboxed, so uploaded HTML can't run scripts on your domain.

## Tests

```sh
cd backend && uv run pytest
cd frontend && npm test
```

The backend tests decode the generated images with a real QR reader, so they check that the codes actually scan, not just that an image came back.
