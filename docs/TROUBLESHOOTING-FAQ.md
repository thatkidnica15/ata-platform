# 🔧 TROUBLESHOOTING FAQ - ATĀ PLATFORM

Common issues and how to fix them.

---

## 🚨 CRITICAL ISSUES

### ❌ "Database connection refused"

**Symptom**: Backend won't start, error mentions PostgreSQL connection

**Causes**:
1. Wrong `DATABASE_URL` in environment variables
2. Supabase project paused (free tier after 7 days inactivity)
3. Database password changed

**Solutions**:
```bash
# 1. Check your DATABASE_URL format
# Should be: postgresql://USER:PASSWORD@HOST:PORT/DATABASE
echo $DATABASE_URL

# 2. Verify Supabase project is active
# Go to: https://supabase.com/dashboard
# Check project status

# 3. Get fresh connection string
# Supabase → Project Settings → Database
# Copy "Connection string" (use Transaction mode)

# 4. Update .env
DATABASE_URL="postgresql://postgres:YOUR_NEW_PASSWORD@..."
```

---

### ❌ "CORS error when calling API"

**Symptom**: Frontend shows network error, browser console shows CORS

**Cause**: Backend not configured to accept requests from frontend URL

**Solution**:

**Option A - Environment Variable (Recommended)**:
```bash
# In Railway (or wherever backend is deployed)
# Add/update environment variable:
FRONTEND_URL=https://ata-platform.vercel.app
```

**Option B - Code Change**:
```python
# ata-api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",  # Local dev
        "https://ata-platform.vercel.app",  # Production
        "https://your-preview-url.vercel.app"  # Preview deploys
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Then redeploy backend.

---

### ❌ "Module not found" errors

**Symptom**: `Error: Cannot find module 'react-query'` or similar

**Cause**: Dependencies not installed

**Solution**:
```bash
# Frontend
cd ata-web
rm -rf node_modules package-lock.json
npm install

# Backend
cd ata-api
rm -rf venv
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

---

## 🔐 AUTHENTICATION ISSUES

### ❌ "Invalid JWT token"

**Symptom**: User logged in but API returns 401 Unauthorized

**Causes**:
1. Token expired
2. Wrong `JWT_SECRET` in backend
3. Token not being sent with requests

**Solutions**:
```bash
# 1. Check token expiry
# Frontend - add console.log
const session = await supabase.auth.getSession()
console.log(session.data.session?.expires_at)

# 2. Verify JWT_SECRET matches
# Backend .env should have same secret as Supabase
# Get it from: Supabase → Project Settings → API → JWT Secret

# 3. Check request headers
# In browser DevTools → Network → Select API call → Headers
# Should see: Authorization: Bearer eyJhbG...
```

---

### ❌ "Signup not working"

**Symptom**: User tries to register, nothing happens

**Causes**:
1. Email already exists
2. Email confirmation required
3. Supabase auth not configured

**Solutions**:
```bash
# 1. Check Supabase logs
# Dashboard → Logs → Filter by "auth"

# 2. Check email confirmation setting
# Dashboard → Authentication → Settings
# Disable "Email Confirmations" for testing

# 3. Test auth manually
const { data, error } = await supabase.auth.signUp({
  email: 'test@example.com',
  password: 'password123'
})
console.log({ data, error })
```

---

## 🎨 FRONTEND ISSUES

### ❌ Build fails with TypeScript errors

**Symptom**: `npm run build` shows type errors

**Cause**: Type mismatches or missing types

**Solution**:
```bash
# 1. Check the exact error
npm run build 2>&1 | grep error

# 2. Fix common issues:

# Missing type definitions
npm install --save-dev @types/react @types/node

# Type mismatch - add explicit type
const user: User | null = await getUser()

# Unknown type - add to types.ts
export interface YourType {
  id: string
  name: string
}

# 3. If stuck, temporarily bypass (not recommended for production)
// @ts-ignore
problematicLine()
```

---

### ❌ "Hydration mismatch" error

**Symptom**: React error about server/client mismatch

**Cause**: Server-rendered HTML doesn't match client JavaScript

**Solution**:
```typescript
// Common causes:

// 1. Using Date.now() or random numbers
// ❌ Bad
<div>{Date.now()}</div>

// ✅ Good
const [time, setTime] = useState<number | null>(null)
useEffect(() => setTime(Date.now()), [])
{time && <div>{time}</div>}

// 2. localStorage in server components
// ❌ Bad (server doesn't have localStorage)
const theme = localStorage.getItem('theme')

// ✅ Good
'use client'
const [theme, setTheme] = useState<string | null>(null)
useEffect(() => setTheme(localStorage.getItem('theme')), [])

// 3. Using browser-only APIs
// ❌ Bad
const width = window.innerWidth

// ✅ Good
const [width, setWidth] = useState(0)
useEffect(() => setWidth(window.innerWidth), [])
```

---

### ❌ Swipe animations laggy

**Symptom**: Card stutters when swiping

**Cause**: Re-renders during drag

**Solution**:
```typescript
// Use useMotionValue instead of state
const x = useMotionValue(0)
const rotate = useTransform(x, [-200, 200], [-30, 30])

// Don't update state on every drag
<motion.div
  drag="x"
  style={{ x, rotate }}
  onDragEnd={(e, info) => {
    // Only update on end
    if (Math.abs(info.offset.x) > 100) {
      handleSwipe(info.offset.x > 0 ? 'right' : 'left')
    }
  }}
/>
```

---

## 🔙 BACKEND ISSUES

### ❌ "Qdrant connection failed"

**Symptom**: Vector search not working

**Causes**:
1. Wrong `QDRANT_URL` or `QDRANT_API_KEY`
2. Collection doesn't exist
3. Qdrant cluster paused

**Solutions**:
```bash
# 1. Test connection manually
curl -X GET "https://YOUR_CLUSTER.qdrant.cloud:6333/collections" \
  -H "api-key: YOUR_API_KEY"

# 2. Create collection if missing
# In backend code or manually via API
from qdrant_client import QdrantClient

client = QdrantClient(url=QDRANT_URL, api_key=QDRANT_API_KEY)
client.create_collection(
    collection_name="skill_vectors",
    vectors_config={"size": 384, "distance": "Cosine"}
)

# 3. Check Qdrant dashboard
# https://cloud.qdrant.io/clusters
# Ensure cluster is running (not paused)
```

---

### ❌ "Claude API rate limit exceeded"

**Symptom**: Test generation fails with 429 error

**Cause**: Too many requests to Anthropic API

**Solution**:
```python
# Add retry logic with exponential backoff
import time
from anthropic import APIError

def call_claude_with_retry(prompt, max_retries=3):
    for attempt in range(max_retries):
        try:
            response = client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=1000,
                messages=[{"role": "user", "content": prompt}]
            )
            return response
        except APIError as e:
            if e.status_code == 429:
                wait_time = 2 ** attempt  # 1s, 2s, 4s
                time.sleep(wait_time)
            else:
                raise
    raise Exception("Max retries exceeded")
```

---

### ❌ Daily.co room creation fails

**Symptom**: Video sessions can't be created

**Cause**: Invalid `DAILY_API_KEY` or quota exceeded

**Solution**:
```bash
# 1. Test API key
curl -X GET "https://api.daily.co/v1/" \
  -H "Authorization: Bearer YOUR_DAILY_API_KEY"

# Should return domain info

# 2. Check quota
# Daily.co dashboard → Usage
# Free tier: 10,000 minutes/month

# 3. Get new API key if needed
# Dashboard → Developers → API Keys → Create New Key
```

---

## 📦 DEPLOYMENT ISSUES

### ❌ Vercel build fails

**Symptom**: Deployment fails in Vercel dashboard

**Common Causes**:

**1. Build error**:
```bash
# Local test before deploy
cd ata-web
npm run build

# Fix any errors shown
# Then commit and push
```

**2. Missing environment variables**:
```bash
# Vercel → Project Settings → Environment Variables
# Add:
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
NEXT_PUBLIC_API_URL=...

# Redeploy
```

**3. Out of memory**:
```json
// package.json - increase memory
"scripts": {
  "build": "NODE_OPTIONS='--max_old_space_size=4096' next build"
}
```

---

### ❌ Railway deployment stuck

**Symptom**: Build never completes

**Solutions**:
```bash
# 1. Check build logs
# Railway → Your service → Deployments → Select latest → Logs

# 2. Common issues:

# Missing Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile

# Wrong Python version
echo "python-3.11.7" > runtime.txt

# Missing dependencies
pip freeze > requirements.txt

# 3. Force redeploy
# Railway → Deployments → Redeploy
```

---

## 🗄️ DATABASE ISSUES

### ❌ "Relation does not exist" error

**Symptom**: SQL errors mentioning missing tables

**Cause**: Database migrations not run

**Solution**:
```bash
# 1. Go to Supabase dashboard
# SQL Editor

# 2. Run migrations in order
# supabase/migrations/001_initial_schema.sql
# Copy entire file, paste in SQL Editor, run

# 3. Run seed data
# supabase/seed/skills.sql
# Copy entire file, paste in SQL Editor, run

# 4. Verify tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

---

### ❌ Row Level Security blocking queries

**Symptom**: Queries work in SQL Editor but fail from API

**Cause**: RLS policies preventing access

**Solution**:
```sql
-- Temporarily disable RLS for testing (not recommended for production)
ALTER TABLE users DISABLE ROW LEVEL SECURITY;

-- Or add proper policies
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid() = id);
```

---

## 🎥 VIDEO ISSUES

### ❌ Daily.co iframe not loading

**Symptom**: Black screen instead of video

**Solutions**:
```typescript
// 1. Check room URL format
const roomUrl = `https://YOUR_DOMAIN.daily.co/ROOM_NAME`

// 2. Verify iframe permissions
<iframe
  allow="camera; microphone; fullscreen; display-capture"
  src={roomUrl}
/>

// 3. Check CORS on Daily.co
// Dashboard → Domains → CORS Settings
// Add your frontend URL

// 4. Test room manually
// Open room URL directly in browser
// Should show video interface
```

---

## 🧪 DEVELOPMENT ENVIRONMENT

### ❌ "Port 3000 already in use"

**Solution**:
```bash
# Find process using port
lsof -i :3000  # Mac/Linux
netstat -ano | findstr :3000  # Windows

# Kill process
kill -9 <PID>  # Mac/Linux
taskkill /PID <PID> /F  # Windows

# Or use different port
npm run dev -- -p 3001
```

---

### ❌ Hot reload not working

**Symptom**: Changes not showing without manual refresh

**Solutions**:
```bash
# 1. Too many files being watched
# Increase limit (Mac/Linux)
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p

# 2. Check Next.js config
// next.config.js
module.exports = {
  webpack: (config) => {
    config.watchOptions = {
      poll: 1000,  # Check every second
      aggregateTimeout: 300,
    }
    return config
  }
}

# 3. Clear .next folder
rm -rf .next
npm run dev
```

---

## 🔍 DEBUGGING TIPS

### Enable verbose logging

**Frontend**:
```typescript
// Add to api.ts
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
})

api.interceptors.request.use(request => {
  console.log('Starting Request', request)
  return request
})

api.interceptors.response.use(response => {
  console.log('Response:', response)
  return response
})
```

**Backend**:
```python
# Add to main.py
import logging
logging.basicConfig(level=logging.DEBUG)

# Or use uvicorn with debug
uvicorn main:app --reload --log-level debug
```

---

### Check environment variables

**Frontend**:
```typescript
// Add to any page
console.log({
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
  apiUrl: process.env.NEXT_PUBLIC_API_URL,
})
```

**Backend**:
```python
# Add to main.py
from core.config import settings
print(f"Database URL: {settings.database_url}")
print(f"Frontend URL: {settings.frontend_url}")
```

---

## 🆘 STILL STUCK?

### Debugging Checklist

1. ✅ Check browser console for errors (F12 → Console)
2. ✅ Check network tab for failed requests (F12 → Network)
3. ✅ Check backend logs (Railway/local terminal)
4. ✅ Check database logs (Supabase → Logs)
5. ✅ Verify all environment variables set correctly
6. ✅ Test API endpoints directly (Postman/curl)
7. ✅ Check your git history for recent changes
8. ✅ Try clearing cache and hard refresh (Ctrl+Shift+R)

### Error Message Format

When asking for help, provide:

```
**Issue**: [Brief description]

**Expected**: [What should happen]

**Actual**: [What actually happens]

**Error message**: 
```
[Paste full error with stack trace]
```

**Environment**:
- OS: [Mac/Windows/Linux]
- Node version: [Run: node -v]
- Python version: [Run: python --version]
- Browser: [Chrome/Firefox/Safari]

**Steps to reproduce**:
1. [Step 1]
2. [Step 2]
3. [Error occurs]

**What I've tried**:
- [Solution 1]
- [Solution 2]
```

---

## 📞 Getting Help

1. **Check this FAQ first**
2. **Search GitHub Issues** in similar projects
3. **Check documentation**:
   - Next.js: https://nextjs.org/docs
   - FastAPI: https://fastapi.tiangolo.com
   - Supabase: https://supabase.com/docs
4. **Stack Overflow** with specific error message
5. **Discord/Slack** communities for each technology

---

**Remember**: 95% of errors are:
1. Missing environment variables
2. Wrong file paths
3. Dependencies not installed
4. CORS issues
5. Authentication misconfiguration

Work through those first! 🔍
