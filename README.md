# Atā — Skill Trading Platform

> Swipe to match with learning partners. Trade skills through live video sessions. Powered by AI matchmaking.

**Atā** (Māori for "essence") is a full-stack platform where users exchange skills through live video sessions. A photographer teaches composition to a guitarist, who teaches music theory back. Everyone is both teacher and student.

---

## Why I Built This

Traditional online learning is expensive, impersonal, and one-directional. I wanted to create a platform where a pianist can teach music theory to a programmer, who teaches Python back. The best teachers are often people who've walked the same learning path.

---

## What Makes It Unique

### Hādī AI Matchmaking
Not keyword matching. Three algorithms using vector similarity search:
- **Skill-based**: Complementary teach/learn pairing
- **Discovery**: Unexpected but valuable skill connections  
- **Career-enhancement**: Professional growth-oriented matches

### Generative Skill Constellations
Every user gets a unique, deterministic SVG star map of their skills. No two are identical. Pure mathematics, no API calls.

### Credibility System
AI-generated skill tests (Claude API) adapted to proficiency level, with auto-grading and personalised study guides.

### Dating-App UX
Swipe right to learn, left to pass. Spring-physics card animations (Framer Motion). Mutual matches trigger cinematic constellation reveals.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, Framer Motion |
| Backend | FastAPI (Python), async/await |
| Database | PostgreSQL (Supabase), Row Level Security |
| AI | Anthropic Claude (test generation), vector similarity matching |
| Video | Daily.co WebRTC |
| Auth | Supabase Auth |

---

## Architecture

```
ata-platform/
├── ata-web/              # Next.js 14 frontend
│   ├── app/              # App Router pages
│   ├── components/       # React components
│   └── lib/              # API client, types, utilities
├── ata-api/              # FastAPI backend
│   ├── api/              # Route handlers
│   ├── core/             # Config, database
│   ├── hadi/             # AI matching engine + test generation
│   └── schemas/          # Pydantic models
├── supabase/             # Database schema + migrations
└── docs/                 # Architecture, deployment, guides
```

---

## Setup

### Frontend
```bash
cd ata-web
npm install
cp .env.example .env.local   # Add your Supabase keys
npm run dev                   # http://localhost:3000
```

### Backend
```bash
cd ata-api
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # Add your API keys
uvicorn main:app --reload     # http://localhost:8000
```

### Database
Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/swipe/candidates` | Get ranked skill partners |
| POST | `/api/swipe` | Record swipe decision |
| GET | `/api/matches` | Get your matches |
| POST | `/api/sessions` | Book a learning session |
| GET | `/api/skills` | Browse skill taxonomy |
| POST | `/api/tests/generate` | Request credibility test |

Full API docs at http://localhost:8000/docs when running.

---

## Status

Active development. Frontend UI is functional, backend API is operational, AI matching engine is complete. Video integration and deployment are in progress.

---

## Author

**Veronica Pilagov** — BSc Medical Innovation & Enterprise, UCL  
Conceptualised July 2025. Built with Next.js, TypeScript, FastAPI, and Claude AI.

## License

MIT
