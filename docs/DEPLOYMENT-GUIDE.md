# 🚀 DEPLOYMENT GUIDE - ATĀ PLATFORM

Complete step-by-step guide to deploy your project to production.

---

## Quick Deploy (Recommended)

**Frontend**: Vercel (Free)  
**Backend**: Railway (Free tier: $5 credit/month)  
**Database**: Already on Supabase ✅  
**Total Time**: ~20 minutes

---

## PART 1: FRONTEND DEPLOYMENT (Vercel)

### Step 1: Prepare Frontend

```bash
cd ~/projects/ata-platform/ata-web

# Test production build
npm run build

# If build succeeds, you're ready!
```

### Step 2: Deploy to Vercel

1. **Go to**: https://vercel.com
2. **Sign in** with GitHub
3. **Import Project**:
   - Click "Add New..." → "Project"
   - Select your `ata-platform` repository
   - Root Directory: `ata-web`
   - Framework Preset: Next.js (auto-detected)

4. **Environment Variables**:
   Click "Environment Variables" and add:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://lellfkxrwkndqwwbwotx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   NEXT_PUBLIC_API_URL=https://YOUR-BACKEND-URL.railway.app
   ```
   
   ⚠️ **Important**: Use your **new** Supabase keys (after regenerating them)

5. **Deploy**:
   - Click "Deploy"
   - Wait 2-3 minutes
   - You'll get a URL like: `https://ata-platform.vercel.app`

### Step 3: Set Up Custom Domain (Optional)

1. In Vercel dashboard → Settings → Domains
2. Add your domain (e.g., `ata.yourdomain.com`)
3. Update DNS records as instructed

---

## PART 2: BACKEND DEPLOYMENT (Railway)

### Step 1: Prepare Backend

```bash
cd ~/projects/ata-platform/ata-api

# Create runtime.txt (tells Railway which Python version)
echo "python-3.11.7" > runtime.txt

# Create Procfile (tells Railway how to start app)
echo "web: uvicorn main:app --host 0.0.0.0 --port \$PORT" > Procfile
```

### Step 2: Deploy to Railway

1. **Go to**: https://railway.app
2. **Sign in** with GitHub
3. **New Project**:
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose `ata-platform`
   - Root Directory: `ata-api`

4. **Environment Variables**:
   Go to Variables tab and add ALL from your `.env`:
   ```
   SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-new-service-key
   DATABASE_URL=postgresql://postgres:NEW_PASSWORD@db...
   ANTHROPIC_API_KEY=sk-ant-...
   DAILY_API_KEY=your-daily-key
   QDRANT_URL=https://your-cluster.qdrant.cloud
   QDRANT_API_KEY=your-qdrant-key
   JWT_SECRET=your-super-secret-jwt-key
   JWT_ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   FRONTEND_URL=https://ata-platform.vercel.app
   ```

5. **Deploy**:
   - Railway auto-deploys
   - Wait 3-5 minutes
   - You'll get a URL like: `https://ata-api.up.railway.app`

### Step 3: Update Frontend API URL

1. Go back to Vercel
2. Settings → Environment Variables
3. Edit `NEXT_PUBLIC_API_URL`:
   ```
   NEXT_PUBLIC_API_URL=https://ata-api.up.railway.app
   ```
4. Redeploy: Deployments → (latest) → Redeploy

---

## PART 3: CORS UPDATE

Your backend needs to allow requests from your new frontend URL.

### Update CORS in FastAPI

**File**: `ata-api/main.py`

**Change**:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,  # http://localhost:3000
        "https://ata-platform.vercel.app",  # Your Vercel URL
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Or** update environment variable on Railway:
```
FRONTEND_URL=https://ata-platform.vercel.app
```

---

## PART 4: DATABASE (Already Done ✅)

Your Supabase database is already set up! Just ensure:

1. **RLS Policies** are enabled (Settings → Database → Row Level Security)
2. **Connection limit** is sufficient (Free tier: 50 connections)
3. **Backups** are enabled (Project Settings → Database → Daily Backups)

---

## PART 5: VERIFICATION & TESTING

### Test Checklist:

```bash
# 1. Test backend health
curl https://ata-api.up.railway.app/health

# 2. Test frontend loads
open https://ata-platform.vercel.app

# 3. Test auth flow
# - Go to /register
# - Create account
# - Verify email works

# 4. Test swipe
# - Complete onboarding
# - Navigate to /swipe
# - Test card interactions

# 5. Test API calls
# - Open browser DevTools (F12)
# - Network tab
# - Verify API calls to Railway URL work
```

### Common Issues:

**Issue**: "CORS error"  
**Fix**: Update `FRONTEND_URL` in Railway env vars

**Issue**: "Failed to fetch candidates"  
**Fix**: Check `NEXT_PUBLIC_API_URL` in Vercel env vars

**Issue**: "Database connection failed"  
**Fix**: Verify `DATABASE_URL` in Railway (regenerate if exposed)

---

## PART 6: MONITORING & LOGS

### Vercel Logs:
1. Go to dashboard
2. Select deployment
3. Click "Logs" tab
4. Watch real-time logs

### Railway Logs:
1. Go to dashboard
2. Select service
3. Click "Logs" tab
4. Filter by level (error, warn, info)

### Supabase Logs:
1. Project dashboard
2. Logs & Metrics
3. Filter by API errors

---

## PART 7: CUSTOM DOMAIN (Optional)

### For Frontend (Vercel):
1. Buy domain (Namecheap, Google Domains, etc.)
2. Vercel → Settings → Domains → Add
3. Update DNS:
   - Type: `A`
   - Name: `@` (or subdomain)
   - Value: Vercel's IP (shown after adding domain)

### For Backend (Railway):
1. Railway → Settings → Domains → Generate Domain
2. Or add custom domain and update DNS

---

## PART 8: ENVIRONMENT SETUP SUMMARY

### Your Live URLs:
- **Frontend**: `https://ata-platform.vercel.app`
- **Backend**: `https://ata-api.up.railway.app`
- **Database**: `https://lellfkxrwkndqwwbwotx.supabase.co`

### Environment Variables Needed:

**Vercel** (Frontend):
```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_API_URL=https://ata-api.up.railway.app
```

**Railway** (Backend):
```env
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key
DATABASE_URL=postgresql://...
ANTHROPIC_API_KEY=sk-ant-...
DAILY_API_KEY=your-daily-key
QDRANT_URL=https://...
QDRANT_API_KEY=your-key
JWT_SECRET=your-secret
FRONTEND_URL=https://ata-platform.vercel.app
```

---

## PART 9: CONTINUOUS DEPLOYMENT

Both Vercel and Railway auto-deploy on git push:

```bash
# Make changes locally
git add .
git commit -m "feat: Add new feature"
git push origin main

# Vercel rebuilds frontend automatically
# Railway rebuilds backend automatically
# Check deployment status in dashboards
```

---

## PART 10: COST BREAKDOWN

### Free Tier Limits:

**Vercel**:
- ✅ Unlimited bandwidth
- ✅ Automatic SSL
- ✅ 100 GB-hours/month
- ⚠️ Limit: 6,000 build minutes/month

**Railway**:
- ✅ $5 free credit/month
- ✅ ~500 hours/month runtime
- ⚠️ Charges after $5 used

**Supabase**:
- ✅ 500 MB database
- ✅ 2 GB bandwidth
- ✅ 50k monthly active users
- ⚠️ Pauses after 1 week inactivity (free tier)

**Total**: $0/month (within free limits)

### If You Need More:

**Vercel Pro**: $20/month  
**Railway Hobby**: $5/month + usage  
**Supabase Pro**: $25/month

---

## TROUBLESHOOTING

### Build Fails on Vercel:
```bash
# Check build logs
# Common fix: Install missing dependency
npm install missing-package
git push
```

### Backend Won't Start on Railway:
```bash
# Check logs for errors
# Common fix: Missing environment variable
# Add it in Railway dashboard → Variables
```

### Database Connection Issues:
```bash
# Verify DATABASE_URL format:
postgresql://USER:PASSWORD@HOST:PORT/DATABASE

# Test connection:
psql "postgresql://..."
```

---

## SECURITY CHECKLIST (Production)

- [ ] All secrets in environment variables (never in code)
- [ ] HTTPS enabled (automatic on Vercel/Railway)
- [ ] CORS properly configured
- [ ] Supabase RLS policies enabled
- [ ] Rate limiting enabled (optional but recommended)
- [ ] Error messages don't expose sensitive info

---

## SUCCESS! 🎉

Your app is now live at:
- **Frontend**: https://ata-platform.vercel.app
- **Backend**: https://ata-api.up.railway.app/docs

Add these links to:
- Your GitHub README
- Your university application
- Your portfolio
- Your LinkedIn

---

## Next Steps:

1. Test all features in production
2. Share with friends for feedback
3. Add analytics (Google Analytics, PostHog)
4. Set up error tracking (Sentry)
5. Monitor performance (Vercel Analytics)

**You're deployed!** 🚀
