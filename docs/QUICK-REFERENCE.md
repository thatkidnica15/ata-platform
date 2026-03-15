# ⚡ QUICK REFERENCE - ATĀ PLATFORM

One-page command cheat sheet. Pin this for quick access!

---

## 🚀 DAILY WORKFLOW

```bash
# Start development
cd ~/projects/ata-platform

# Terminal 1 - Frontend
cd ata-web
npm run dev
# → http://localhost:3000

# Terminal 2 - Backend  
cd ata-api
source venv/bin/activate  # Windows: venv\Scripts\activate
uvicorn main:app --reload
# → http://localhost:8000
```

---

## 📦 INSTALLATION

### First Time Setup
```bash
# Clone
git clone https://github.com/yourusername/ata-platform.git
cd ata-platform

# Frontend
cd ata-web
npm install
cp .env.example .env.local
# Edit .env.local with your keys

# Backend
cd ../ata-api
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your keys
```

---

## 🔑 ENVIRONMENT SETUP

### Frontend (.env.local)
```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (.env)
```bash
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
DATABASE_URL=postgresql://postgres:PASSWORD@db...
ANTHROPIC_API_KEY=sk-ant-...
DAILY_API_KEY=your-daily-key
QDRANT_URL=https://your-cluster.qdrant.cloud
QDRANT_API_KEY=your-qdrant-key
JWT_SECRET=your-32-char-secret
FRONTEND_URL=http://localhost:3000
```

---

## 🛠️ COMMON COMMANDS

### Frontend (ata-web)
```bash
npm run dev          # Development server
npm run build        # Production build
npm run start        # Start production server
npm run lint         # Check for errors
npm install PKG      # Install package
npm update           # Update dependencies
```

### Backend (ata-api)
```bash
uvicorn main:app --reload              # Dev server
uvicorn main:app --host 0.0.0.0        # All interfaces
python -m pytest                        # Run tests
pip install PACKAGE                     # Install package
pip freeze > requirements.txt           # Save dependencies
pip install --break-system-packages PKG # Force install
```

---

## 🗄️ DATABASE

### Supabase SQL Commands
```sql
-- View all tables
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public';

-- View all users
SELECT id, email, name FROM users;

-- View all skills
SELECT id, name, category FROM skills LIMIT 10;

-- Check swipes
SELECT * FROM swipes WHERE swiper_id = 'USER_ID';

-- Check matches
SELECT * FROM matches WHERE user1_id = 'USER_ID' OR user2_id = 'USER_ID';

-- Reset data (careful!)
TRUNCATE swipes, matches, sessions CASCADE;
```

### Reset Database
```sql
-- In Supabase SQL Editor
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

-- Then re-run migrations
-- supabase/migrations/001_initial_schema.sql
-- supabase/seed/skills.sql
```

---

## 🔐 GIT COMMANDS

```bash
# Daily workflow
git status                   # Check changes
git add .                    # Stage all
git commit -m "message"      # Commit
git push                     # Push to GitHub

# Branches
git checkout -b feat/NAME    # Create branch
git checkout main            # Switch to main
git merge feat/NAME          # Merge branch

# Undo
git reset HEAD~1             # Undo last commit (keep changes)
git reset --hard HEAD~1      # Undo last commit (discard changes)
git checkout -- FILE         # Discard file changes

# History
git log --oneline            # Compact history
git log --graph --all        # Visual history
```

---

## 🚀 DEPLOYMENT

### Vercel (Frontend)
```bash
# One-time setup
npm install -g vercel
vercel login

# Deploy
vercel

# Production deploy
vercel --prod
```

### Railway (Backend)
```bash
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Push to git
git push origin main

# Railway auto-deploys from GitHub
```

---

## 🧪 TESTING

### Test API Endpoints
```bash
# Health check
curl http://localhost:8000/health

# Get swipe candidates
curl -X GET "http://localhost:8000/api/swipe/candidates?user_id=USER_ID" \
  -H "Authorization: Bearer TOKEN"

# Submit swipe
curl -X POST "http://localhost:8000/api/swipe" \
  -H "Content-Type: application/json" \
  -d '{"swiper_id":"USER1","swiped_id":"USER2","direction":"right"}'
```

### Test Frontend
```bash
# Open browser
open http://localhost:3000

# Check console (F12)
# Network tab for API calls
# React DevTools for component state
```

---

## 🔍 DEBUGGING

### Frontend Debugging
```bash
# Clear cache
rm -rf .next
npm run dev

# Check environment
node -e "console.log(process.env)"

# Build errors
npm run build 2>&1 | grep error
```

### Backend Debugging
```bash
# Verbose logging
uvicorn main:app --reload --log-level debug

# Check Python path
which python
python -c "import sys; print(sys.path)"

# Test imports
python -c "from main import app; print('OK')"
```

### Database Debugging
```bash
# Test connection
psql "postgresql://postgres:PASSWORD@db..."

# Or in Python
python -c "from core.database import engine; print(engine)"
```

---

## 📝 CODE SNIPPETS

### Add New API Route
```python
# ata-api/api/new_route.py
from fastapi import APIRouter, Depends
from schemas.user import User
from core.auth import get_current_user

router = APIRouter()

@router.get("/endpoint")
async def my_endpoint(user: User = Depends(get_current_user)):
    return {"message": "Hello"}
```

```python
# ata-api/main.py
from api.new_route import router as new_router
app.include_router(new_router, prefix="/api/new", tags=["new"])
```

### Add New Frontend Page
```typescript
// ata-web/app/new-page/page.tsx
export default function NewPage() {
  return (
    <div className="min-h-screen p-8">
      <h1 className="text-4xl font-display">New Page</h1>
    </div>
  )
}
```

### Call API from Frontend
```typescript
// ata-web/lib/api.ts
export async function getMyData() {
  const response = await fetch(`${API_URL}/api/my-endpoint`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  })
  return response.json()
}
```

---

## 🐛 QUICK FIXES

```bash
# Port already in use
lsof -i :3000        # Find process
kill -9 PID          # Kill it

# Module not found
rm -rf node_modules package-lock.json
npm install

# Python import error
pip install --break-system-packages PACKAGE

# Build cache issues
rm -rf .next
rm -rf node_modules
npm install

# Git merge conflict
git status           # See conflicted files
# Edit files, remove <<<< ==== >>>> markers
git add .
git commit
```

---

## 📊 MONITORING

### Check Logs

**Vercel**:
```
Dashboard → Deployments → Select → Logs
```

**Railway**:
```
Dashboard → Service → Deployments → Logs
```

**Supabase**:
```
Project → Logs → Filter by level/type
```

### Performance Metrics
```bash
# Frontend bundle size
npm run build
# Check ".next/static/chunks" sizes

# Backend response time
# Check Railway metrics or add:
import time
start = time.time()
# ... your code ...
print(f"Took {time.time() - start}s")
```

---

## 🔐 SECURITY CHECKLIST

```bash
# Before every commit
grep -r "sk-" .                      # Check for API keys
grep -r "password" .                  # Check for passwords
git diff --staged | grep -i "secret"  # Check for secrets

# Before pushing to GitHub
git log --all --full-history -- .env  # Check if .env was ever committed
# If yes:
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch .env" \
  --prune-empty --tag-name-filter cat -- --all
```

---

## 📞 GET HELP

1. Check `TROUBLESHOOTING-FAQ.md`
2. Search error message on Google
3. Check official docs:
   - Next.js: https://nextjs.org/docs
   - FastAPI: https://fastapi.tiangolo.com
   - Supabase: https://supabase.com/docs

---

## 🎯 MOST COMMON ISSUES

| Issue | Quick Fix |
|-------|-----------|
| CORS error | Check `FRONTEND_URL` in backend env |
| 401 Unauthorized | Check JWT token / re-login |
| Port in use | `lsof -i :3000` then `kill -9 PID` |
| Build fails | `rm -rf .next && npm run build` |
| Import error | `rm -rf node_modules && npm install` |
| Database error | Check `DATABASE_URL` in env |
| API not responding | Check backend is running on :8000 |

---

## ⚡ KEYBOARD SHORTCUTS

**VS Code**:
```
Cmd/Ctrl + P       Quick file open
Cmd/Ctrl + Shift + F   Search all files
Cmd/Ctrl + `       Toggle terminal
Cmd/Ctrl + /       Comment line
```

**Browser DevTools**:
```
F12 or Cmd+Opt+I   Open DevTools
Cmd/Ctrl + Shift + C   Inspect element
Cmd/Ctrl + R       Hard refresh
```

---

## 📚 FILE STRUCTURE REMINDER

```
ata-platform/
├── ata-web/              Frontend (Next.js)
│   ├── app/             Pages & routing
│   ├── components/      React components
│   ├── lib/            Utilities, API client
│   └── public/         Static assets
│
├── ata-api/             Backend (FastAPI)
│   ├── api/            Route handlers
│   ├── core/           Config, database
│   ├── hadi/           AI matching engine
│   ├── models/         Database models
│   └── schemas/        Pydantic schemas
│
└── supabase/           Database
    ├── migrations/     SQL migrations
    └── seed/          Seed data
```

---

**🎯 PRO TIP**: Bookmark this file in your browser for instant access to commands!

**Print-friendly version**: `Cmd/Ctrl + P` in browser, save as PDF
