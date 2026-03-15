# 🏗️ ATĀ PLATFORM ARCHITECTURE

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER DEVICE                              │
│                    (Browser / Mobile)                            │
└────────────────────┬────────────────────────────────────────────┘
                     │
                     │ HTTPS
                     │
┌────────────────────▼────────────────────────────────────────────┐
│                   FRONTEND (Vercel)                              │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │            Next.js 14 App Router                         │   │
│  │  ┌────────────┬────────────┬────────────┬────────────┐  │   │
│  │  │   Pages    │ Components │   Hooks    │    Lib     │  │   │
│  │  ├────────────┼────────────┼────────────┼────────────┤  │   │
│  │  │ /swipe     │ SwipeCard  │ useSwipe   │ api.ts     │  │   │
│  │  │ /match/[id]│ Calendar   │ useMatch   │ supabase   │  │   │
│  │  │ /profile   │ Constell.  │ useAuth    │ types.ts   │  │   │
│  │  │ /dashboard │ VideoRoom  │ useQuery   │ skills-db  │  │   │
│  │  └────────────┴────────────┴────────────┴────────────┘  │   │
│  │                                                           │   │
│  │  Technologies:                                            │   │
│  │  • TypeScript • Tailwind CSS • Framer Motion             │   │
│  │  • React Query • Supabase Client                         │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────┬──────────────┬──────────────────────────────┘
                     │              │
                     │              │ Auth Token
                     │              │
        ┌────────────▼──────────┐   │
        │   Supabase Auth       │   │
        │   (JWT Tokens)        │   │
        └───────────────────────┘   │
                                    │
                     ┌──────────────▼──────────────────┐
                     │    BACKEND API (Railway)         │
                     │  ┌────────────────────────────┐  │
                     │  │      FastAPI Server        │  │
                     │  │  ┌──────────────────────┐  │  │
                     │  │  │   API Routes:        │  │  │
                     │  │  │  • /api/swipe        │  │  │
                     │  │  │  • /api/matches      │  │  │
                     │  │  │  • /api/sessions     │  │  │
                     │  │  │  • /api/tests        │  │  │
                     │  │  │  • /api/users        │  │  │
                     │  │  └──────────────────────┘  │  │
                     │  │                            │  │
                     │  │  ┌──────────────────────┐  │  │
                     │  │  │   Core Modules:      │  │  │
                     │  │  │  • Hādī Matching     │  │  │
                     │  │  │  • Test Generator    │  │  │
                     │  │  │  • Video Manager     │  │  │
                     │  │  └──────────────────────┘  │  │
                     │  │                            │  │
                     │  │  Technologies:             │  │
                     │  │  • Python 3.11 • SQLAlch. │  │
                     │  │  • Async/Await • Pydantic │  │
                     │  └────────────────────────────┘  │
                     └──────┬──────┬────────┬───────────┘
                            │      │        │
              ┌─────────────┘      │        └───────────────┐
              │                    │                        │
              │                    │                        │
    ┌─────────▼────────┐  ┌────────▼────────┐   ┌──────────▼──────────┐
    │   PostgreSQL     │  │  Anthropic API  │   │   Qdrant Vector     │
    │   (Supabase)     │  │  (Claude 3.5)   │   │     Database        │
    │                  │  │                 │   │                     │
    │  Tables:         │  │  Services:      │   │  Collections:       │
    │  • users         │  │  • Test Gen     │   │  • skill_vectors    │
    │  • skills        │  │  • Grading      │   │  • user_profiles    │
    │  • swipes        │  │  • Study Guides │   │                     │
    │  • matches       │  │                 │   │  Embeddings:        │
    │  • sessions      │  │                 │   │  • 384-dim vectors  │
    │  • tests         │  │                 │   │  • Cosine similarity│
    └──────────────────┘  └─────────────────┘   └─────────────────────┘

    ┌─────────────────────────────────────────────────────────────┐
    │                    Daily.co Video API                        │
    │  • Room Creation • Tokens • WebRTC Streaming                │
    └─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. User Registration & Onboarding

```
User Opens App
     │
     ▼
┌─────────────────┐
│ Landing Page    │
│ (Static)        │
└────────┬────────┘
         │
         │ Click "Join"
         ▼
┌─────────────────┐       ┌──────────────┐
│ Register Form   │──────▶│ Supabase Auth│
│ (Email/Pass)    │       │ Creates User │
└────────┬────────┘       └──────┬───────┘
         │                       │
         │ Success               │ Trigger
         ▼                       ▼
┌─────────────────┐       ┌──────────────┐
│ Onboarding      │       │ DB Creates   │
│ Flow Starts     │       │ Profile Row  │
└────────┬────────┘       └──────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Step 1: Basic Info              │
│ (Name, Location, University)    │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Step 2: Select Skills           │
│ (Teaching + Learning)           │
│ → Saves to users.teach_skills   │
│ → Saves to users.learn_skills   │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Step 3: Verification (Optional) │
│ → Upload evidence/credentials   │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Step 4: AI Analysis             │
│ → Hādī suggests growth paths    │
│ → Generates initial matches     │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Complete → Redirect to /swipe   │
└─────────────────────────────────┘
```

---

### 2. Swipe & Matching Flow

```
User on /swipe
     │
     ▼
┌──────────────────────────────────────┐
│ Frontend calls:                      │
│ GET /api/swipe/candidates            │
│   ?user_id=123                       │
│   &mode=skill|discover|career        │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend (Hādī Engine):               │
│                                      │
│ 1. Get user profile from DB          │
│ 2. Embed teach_skills as vector      │
│ 3. Query Qdrant for similar users    │
│ 4. Filter by complementary skills    │
│ 5. Score by compatibility            │
│ 6. Rank top 50 candidates            │
└────────┬─────────────────────────────┘
         │
         │ Returns: Array of candidates
         │ with match scores
         ▼
┌──────────────────────────────────────┐
│ Frontend displays cards:             │
│ • Top card visible                   │
│ • Next 2-3 preloaded                 │
│ • User swipes left/right             │
└────────┬─────────────────────────────┘
         │
         │ User swipes RIGHT
         ▼
┌──────────────────────────────────────┐
│ POST /api/swipe                      │
│ {                                    │
│   swiper_id: 123,                    │
│   swiped_id: 456,                    │
│   direction: "right"                 │
│ }                                    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend checks:                      │
│ • Save swipe to DB                   │
│ • Check if mutual (456 swiped 123?)  │
└────────┬─────────────────────────────┘
         │
         │ If MUTUAL MATCH
         ▼
┌──────────────────────────────────────┐
│ 1. Create match record in DB         │
│ 2. Return { matched: true, ... }     │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Frontend shows:                      │
│ • Match animation (5 phases)         │
│ • Skill constellation reveal         │
│ • "Connect" button                   │
└──────────────────────────────────────┘
```

---

### 3. Session Booking Flow

```
User clicks "Book Session"
     │
     ▼
┌──────────────────────────────────────┐
│ Match Page shows modal:              │
│ • Date picker                        │
│ • Time slots                         │
│ • Who teaches first selector         │
└────────┬─────────────────────────────┘
         │
         │ User confirms date/time
         ▼
┌──────────────────────────────────────┐
│ POST /api/sessions                   │
│ {                                    │
│   match_id: 789,                     │
│   datetime: "2026-03-20T10:00",      │
│   teach_first: "you"                 │
│ }                                    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend:                             │
│ 1. Create session record             │
│ 2. Call Daily.co API to create room  │
│ 3. Store room_id in sessions table   │
│ 4. Return session details            │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Frontend:                            │
│ • Shows confirmation                 │
│ • Adds to calendar view              │
│ • Sends email notification (future)  │
└──────────────────────────────────────┘

Later, at session time:
     │
     ▼
┌──────────────────────────────────────┐
│ User clicks "Join Session"           │
│ GET /api/sessions/:id/room           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend:                             │
│ 1. Generate Daily.co token           │
│ 2. Return room URL + token           │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Frontend embeds Daily iframe         │
│ • User joins video call              │
│ • Screen share, whiteboard available │
└──────────────────────────────────────┘
```

---

### 4. Credibility Testing Flow

```
User claims "Expert" in Python
     │
     ▼
┌──────────────────────────────────────┐
│ System triggers test requirement     │
│ (14-day deadline after adding skill) │
└────────┬─────────────────────────────┘
         │
         │ User clicks "Take Test"
         ▼
┌──────────────────────────────────────┐
│ POST /api/tests                      │
│ {                                    │
│   user_id: 123,                      │
│   skill_id: "python",                │
│   claimed_level: "expert"            │
│ }                                    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend calls Claude API:            │
│                                      │
│ Prompt:                              │
│ "Generate a Python test for Expert   │
│  level. 10 questions, mixed types    │
│  (multiple choice, code completion,  │
│  debugging). Return as JSON."        │
└────────┬─────────────────────────────┘
         │
         │ Claude returns structured JSON
         ▼
┌──────────────────────────────────────┐
│ Backend:                             │
│ • Saves test to DB                   │
│ • Returns test_id + questions        │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Frontend displays test:              │
│ • 10 questions                       │
│ • 30-minute timer                    │
│ • User answers                       │
└────────┬─────────────────────────────┘
         │
         │ Time up or Submit clicked
         ▼
┌──────────────────────────────────────┐
│ POST /api/tests/:id/submit           │
│ { answers: {...} }                   │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend calls Claude for grading:   │
│                                      │
│ Prompt:                              │
│ "Grade these answers. For each Q:    │
│  score (0-10), feedback. Return as   │
│  JSON with total score."             │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Backend calculates:                  │
│ • Total score (0-100)                │
│ • Pass/Fail (threshold: 70)          │
│                                      │
│ If PASS:                             │
│   → Badge: "Hādī Tested"             │
│   → skill.verified = true            │
│                                      │
│ If FAIL:                             │
│   → Generate study guide (Claude)    │
│   → Email resources                  │
│   → Suggest retake in 7 days         │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│ Frontend shows results page:         │
│ • Score                              │
│ • Badge (if passed)                  │
│ • Study guide (if failed)            │
└──────────────────────────────────────┘
```

---

## Technology Stack Details

### Frontend Layer
```
├── Next.js 14.1.0 (React 18.2)
│   ├── App Router (RSC + Client Components)
│   ├── Server Actions (future)
│   └── API Routes (auth callbacks)
│
├── TypeScript 5.3
│   ├── Strict mode enabled
│   └── Full type coverage
│
├── Styling
│   ├── Tailwind CSS 3.4
│   ├── Custom design tokens
│   └── Framer Motion 11.0 (animations)
│
├── State Management
│   ├── TanStack React Query 5.17
│   ├── useState/useReducer (local)
│   └── Supabase Realtime (future)
│
└── Auth & Data
    ├── Supabase JS Client 2.39
    └── Custom API client (axios/fetch)
```

### Backend Layer
```
├── FastAPI 0.109+
│   ├── Async/Await throughout
│   ├── Pydantic v2 schemas
│   └── Auto-generated OpenAPI docs
│
├── Database ORM
│   ├── SQLAlchemy 2.0 (async)
│   ├── Alembic (migrations)
│   └── PostgreSQL driver (asyncpg)
│
├── AI/ML Services
│   ├── Anthropic Claude API (sonnet-4)
│   ├── sentence-transformers
│   └── Qdrant client (vector DB)
│
└── External APIs
    ├── Daily.co (video)
    └── Supabase Admin SDK
```

### Infrastructure
```
├── Hosting
│   ├── Vercel (frontend)
│   ├── Railway (backend)
│   └── Supabase (database + auth)
│
├── Vector Search
│   └── Qdrant Cloud
│
└── Video
    └── Daily.co (WebRTC)
```

---

## Database Schema (Simplified)

```sql
-- Users table
users
├── id (uuid, PK)
├── email (text, unique)
├── name (text)
├── location (text)
├── university (text)
├── teach_skills (jsonb)  -- [{ id, name, level, verified }]
├── learn_skills (jsonb)  -- [{ id, name }]
├── created_at (timestamp)
└── updated_at (timestamp)

-- Swipes table
swipes
├── id (uuid, PK)
├── swiper_id (uuid, FK → users)
├── swiped_id (uuid, FK → users)
├── direction (enum: left|right)
└── created_at (timestamp)

-- Matches table
matches
├── id (uuid, PK)
├── user1_id (uuid, FK → users)
├── user2_id (uuid, FK → users)
├── matched_at (timestamp)
└── status (enum: active|archived)

-- Sessions table
sessions
├── id (uuid, PK)
├── match_id (uuid, FK → matches)
├── datetime (timestamp)
├── duration_minutes (int)
├── room_id (text)  -- Daily.co room
├── status (enum: pending|confirmed|completed|cancelled)
└── created_at (timestamp)

-- Tests table
credibility_tests
├── id (uuid, PK)
├── user_id (uuid, FK → users)
├── skill_id (text)
├── questions (jsonb)
├── answers (jsonb)
├── score (int)
├── passed (boolean)
└── created_at (timestamp)
```

---

## Security Architecture

```
┌─────────────────────────────────────────┐
│           Security Layers               │
└─────────────────────────────────────────┘

1. Transport Security
   ├── HTTPS only (TLS 1.3)
   ├── HSTS headers
   └── CSP headers (future)

2. Authentication
   ├── JWT tokens (Supabase)
   ├── HTTP-only cookies
   ├── Refresh token rotation
   └── Session timeout (30min)

3. Authorization
   ├── Row Level Security (PostgreSQL)
   ├── API route guards
   └── Resource ownership checks

4. API Security
   ├── CORS (whitelist domains)
   ├── Rate limiting (future)
   ├── Input validation (Pydantic)
   └── SQL injection prevention (ORM)

5. Data Privacy
   ├── Encrypted at rest (Supabase)
   ├── Encrypted in transit (TLS)
   └── No PII in logs

6. Secrets Management
   ├── Environment variables only
   ├── Never committed to git
   └── Separate dev/prod keys
```

---

## Performance Optimizations

### Frontend
- ✅ Code splitting (Next.js automatic)
- ✅ Image optimization (Next.js Image)
- ✅ Lazy loading (React.lazy)
- ✅ Route prefetching (Link component)
- ✅ React Query caching

### Backend
- ✅ Database connection pooling
- ✅ Async/await (non-blocking I/O)
- ✅ Vector search indexing (Qdrant)
- ✅ Response caching (future: Redis)

### Database
- ✅ Indexed columns (id, user_id, skill_id)
- ✅ Composite indexes for common queries
- ✅ Materialized views (future)

---

## Monitoring & Observability (Future)

```
Logging
├── Frontend: Vercel Analytics
├── Backend: Structured JSON logs
└── Database: Supabase logs

Metrics
├── Response times
├── Error rates
└── User engagement

Alerts
├── Error rate > 5%
├── Response time > 2s
└── Database connection failures
```

---

This architecture supports:
✅ **Scalability**: Stateless services, horizontal scaling  
✅ **Reliability**: Managed infrastructure, auto-scaling  
✅ **Security**: Multi-layer defense, encrypted data  
✅ **Performance**: Optimized queries, caching, CDN  
✅ **Maintainability**: Clean separation, typed code
