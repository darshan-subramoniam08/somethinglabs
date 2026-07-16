# SomethingLabs

An interactive scientific-simulation platform (physics + biology) with an AI tutor,
spaced-repetition study tools, an AP-aligned question bank, and a research data explorer.

- **Frontend** — Vite + React + TypeScript + Tailwind + React Three Fiber (`apps/web`)
- **Backend** — FastAPI + Google Gemini AI (`apps/api`)

---

## Running locally

> **TL;DR — start everything with one command:**
> ```bash
> pnpm dev
> ```
> This launches **both** the frontend (http://localhost:5173) **and** the backend
> (http://localhost:8000) together. The AI tutor needs the backend running — if it
> isn't, the app silently falls back to the offline pattern-based tutor (and the AI
> panel now shows a "Can't reach the AI backend" note).

### Prerequisites
- Node 18+ and **pnpm** (`npm i -g pnpm`)
- **Python 3.13** (for the backend venv)

### One-time setup
```bash
pnpm install          # install JS deps for the whole workspace
pnpm setup:api        # create apps/api/.venv and install Python deps
```

Create the env files (both are git-ignored):

`apps/api/.env`
```
GEMINI_API_KEY=your-gemini-key
```

`apps/web/.env` (optional — the app works without these, degrading gracefully)
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
# VITE_API_URL=            # leave blank in dev; Vite proxies /api → localhost:8000
```

### Start commands
| Command | What it runs |
|---|---|
| `pnpm dev` | **Frontend + backend together** (recommended) |
| `pnpm dev:all` | Alias of `pnpm dev` |
| `pnpm dev:web` | Frontend only (Vite, port 5173) |
| `pnpm dev:api` | Backend only (uvicorn, port 8000) |
| `pnpm build` | Production build of the frontend |
| `pnpm typecheck` | `tsc --noEmit` for the frontend |

The backend serves `/api/ai/chat`, `/api/ai/chat/stream`, and `/api/ai/grade-frq`,
and Vite proxies `/api/*` to it in development.

### Health check
```bash
curl http://localhost:8000/health   # → {"status":"ok"}
```

---

## Troubleshooting the AI tutor

If the AI panel says it's running in **offline / SmartStub** mode:
1. **Is the backend running?** `curl http://localhost:8000/health`. If it fails, run `pnpm dev` (or `pnpm dev:api`). This is the most common cause — the panel now shows *"Can't reach the AI backend — is it running?"* for exactly this case.
2. **Is `GEMINI_API_KEY` set** in `apps/api/.env`? Without it the panel shows *"No AI key configured on the server."*
3. **Rate-limited?** The backend allows 30 AI requests/minute; the panel shows a rate-limit note if exceeded.

A standalone Gemini smoke test (bypasses the app):
```bash
apps/api/.venv/bin/python apps/api/scripts/test_gemini_direct.py
```
