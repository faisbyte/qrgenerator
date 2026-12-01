# qrgenerator

A QR code generator that doesn't charge you. Paste a link or some text and get a QR code you can download as PNG or SVG. No account and no watermark.

The link goes straight into the code. There's no redirect service in between, so the codes keep working even if this site goes away.

- `backend/` is a Python (FastAPI) API that makes the QR images.
- `frontend/` is the Next.js page.

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Node 20 or newer.

```sh
# Terminal 1: backend on :8000
cd backend
uv run uvicorn app.main:app --reload

# Terminal 2: frontend on :3000 (proxies /api to the backend)
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

Both halves deploy as one Vercel project using [Vercel Services](https://vercel.com/docs/services) (currently in beta). `vercel.json` at the repo root defines two services:

- `web`, the Next.js app in `frontend/`
- `api`, the FastAPI app in `backend/` (`app.main:app`)

Requests to `/api/*` go to Python, and everything else goes to Next.js.

1. Push the repo to GitHub.
2. In Vercel, choose **Add New → Project** and import the repo.
3. Leave **Root Directory** as the repo root, not `frontend/`, so Vercel finds `vercel.json`.
4. Deploy. No environment variables are needed.

The CLI works too: run `npx vercel` from the repo root.

QR images are sent with `Cache-Control: public, max-age=31536000, immutable`, so Vercel's CDN serves repeat requests without running the Python function again.

## API

`GET /api/qr?data=<text>&format=png|svg` returns the QR code image. Blank input, or data too large for one QR code, returns `422`.

## Tests

```sh
cd backend && uv run pytest
cd frontend && npm test
```

The backend tests decode the generated images with a real QR reader, so they check that the codes actually scan, not just that an image came back.

## Later

File uploads (PDFs and other documents) were taken out for now. A QR code can't hold a file, only a link to one, so they need permanent public storage such as Cloudflare R2 before they come back.
