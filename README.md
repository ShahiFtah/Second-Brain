# 🧠 Second Brain

A personal knowledge management app with AI-powered semantic search. Write notes, tag them, and find anything instantly using natural language — even when you don't remember the exact words.

## ✨ Features

- **Semantic AI search** — finds notes by *meaning*, not just keywords (uses local embeddings, no API key needed)
- **Full CRUD notes** with tags
- **JWT authentication** — register/login
- **Background embedding** — notes are indexed after saving, so responses stay instant
- **100% free to run** — SQLite locally, free deployment tiers in production

## 🏗 Architecture

```
second-brain/
├── backend/          # FastAPI + SQLAlchemy + sentence-transformers
│   ├── app/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models/       # SQLAlchemy models (User, Note)
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── routers/      # auth, notes, search
│   │   └── services/     # JWT auth, embedding logic
│   └── requirements.txt
├── frontend/         # React + TypeScript + Vite
│   ├── src/
│   │   ├── pages/        # LoginPage, RegisterPage, DashboardPage, NotePage
│   │   └── lib/          # axios API client, Zustand auth store
│   └── package.json
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## 🚀 Running locally

**Option 1 — Docker (recommended)**
```bash
git clone <your-repo>
cd second-brain
docker compose up
```
Frontend: http://localhost:5173 · API docs: http://localhost:8000/docs

**Option 2 — Manual**
```bash
# Backend
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

## 🔧 Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.12, FastAPI, SQLAlchemy (async) |
| AI search | sentence-transformers (`all-MiniLM-L6-v2`) |
| Database | SQLite (local) → PostgreSQL / Supabase (prod) |
| Frontend | React 18, TypeScript, Vite, React Query, Zustand |
| Auth | JWT (python-jose + bcrypt) |
| Deploy | Docker, GitHub Actions CI |

## 🌐 Free deployment

**Backend → [Railway](https://railway.app)** (free tier: 500 hours/month)
1. Push to GitHub
2. New project → Deploy from GitHub repo → select `backend/`
3. Add env vars: `SECRET_KEY`, `DATABASE_URL` (from Supabase)

**Frontend → [Vercel](https://vercel.com)** (free tier: unlimited)
1. Import repo → set root directory to `frontend/`
2. Add env var: `VITE_API_URL=https://your-railway-app.up.railway.app`

**Database → [Supabase](https://supabase.com)** (free tier: 500MB)
1. New project → Settings → Database → copy connection string
2. Use `postgresql+asyncpg://...` format in `DATABASE_URL`

## 🔮 Extending the project

Ideas to add next:
- [ ] Markdown rendering in the editor
- [ ] Note linking (backlinks like Obsidian)
- [ ] File/PDF upload and indexing
- [ ] AI chat over your notes (RAG)
- [ ] Public sharing of individual notes
- [ ] Export to Markdown files
