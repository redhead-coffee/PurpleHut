# PurpleHut

A hybrid, local-first utility workspace for developers and researchers.

## Included in this starter

- Dashboard with category filters and live search
- Central tool registry and dynamic tool routes
- JSON formatter / validator
- Base64 encoder / decoder
- UUID v4 generator
- Unix timestamp converter
- SHA-256 text hash
- CSV analyzer (row/column count, missing cells, duplicate rows, sample preview)
- FastAPI health-check starter

## Requirements

- Node.js 20.9+ recommended
- npm
- Python 3.10+ only if you want to run the optional backend

## Run the frontend

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Run the optional backend

Open another terminal:

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\\Scripts\\Activate.ps1
# macOS/Linux:
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open http://localhost:8000/health and http://localhost:8000/docs.

## Add a tool

1. Add a definition to `lib/tools.ts`.
2. Add a case to `run()` in `components/tool-workspace.tsx`, or create a dedicated component.
3. For file-heavy work, prefer browser APIs and Web Workers.
4. Use FastAPI only when server-side processing, protected API keys, or Python libraries are needed.

## Architecture rules

- Never put secret API keys in `NEXT_PUBLIC_*` variables.
- Tell users clearly when a tool sends data to a server or third-party API.
- Validate file type, size and content; MIME type alone is not sufficient.
- Avoid storing user files unless the user explicitly asks.
- Add tests before shipping tools that transform or delete user data.

## Current limitations

This is a starter scaffold, not a production-ready service. The CSV analyzer loads the selected CSV into browser memory; large-file streaming, robust CSV error handling, accessibility review, tests, rate limiting and deployment configuration are future tasks.
