# 📝 GIT WORKFLOW & COMMIT MESSAGE GUIDE

## Professional Git Practices for Your Portfolio

---

## Commit Message Format

Use **Conventional Commits** format:

```
<type>(<scope>): <subject>

[optional body]

[optional footer]
```

### Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semicolons, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Maintenance tasks, dependency updates

### Scopes (optional):

- `frontend`: Changes to Next.js/React code
- `backend`: Changes to FastAPI/Python code
- `db`: Database schema or migrations
- `auth`: Authentication related
- `ui`: User interface components
- `api`: API endpoints

---

## Good Commit Examples

```bash
# Feature additions
git commit -m "feat(swipe): Add skill constellation visualization"
git commit -m "feat(matching): Implement career-enhancement algorithm"
git commit -m "feat(ui): Add animated match reveal sequence"

# Bug fixes
git commit -m "fix(swipe): Resolve card animation jank on mobile"
git commit -m "fix(auth): Handle expired JWT tokens gracefully"
git commit -m "fix(api): Correct match scoring calculation"

# Documentation
git commit -m "docs: Add architecture diagram to README"
git commit -m "docs(api): Document all endpoint parameters"
git commit -m "docs: Update deployment guide with Railway steps"

# Refactoring
git commit -m "refactor(matching): Extract vector search to separate module"
git commit -m "refactor: Consolidate duplicate color constants"

# Performance
git commit -m "perf(db): Add composite index on swipes table"
git commit -m "perf(frontend): Lazy load constellation component"

# Chores
git commit -m "chore: Remove console.logs from production code"
git commit -m "chore: Update dependencies to latest versions"
git commit -m "chore: Add .env.example templates"
```

---

## Bad Commit Examples (Avoid These)

```bash
# Too vague
git commit -m "updates"
git commit -m "fixed stuff"
git commit -m "changes"

# Not descriptive
git commit -m "wip"
git commit -m "oops"
git commit -m "temp"

# Too long (should use body)
git commit -m "Added the new skill constellation feature that shows users their skills in a star map visualization with different colors for each category and animations when hovering"

# Multiple unrelated changes
git commit -m "Fixed swipe bug, updated README, added new API endpoint, changed colors"
```

---

## Recommended Workflow

### Daily Development

```bash
# 1. Start your day - pull latest
git pull origin main

# 2. Create a feature branch (optional for solo projects)
git checkout -b feat/skill-constellations

# 3. Make changes
# ... code, code, code ...

# 4. Check what changed
git status
git diff

# 5. Stage files selectively
git add ata-web/components/SkillConstellation.tsx
git add ata-web/lib/constellation-generator.ts

# 6. Commit with good message
git commit -m "feat(ui): Add skill constellation visualization component"

# 7. Repeat steps 3-6 for each logical change

# 8. Push to GitHub
git push origin feat/skill-constellations

# 9. If working alone, merge to main
git checkout main
git merge feat/skill-constellations
git push origin main
```

---

### Before Portfolio Push

```bash
# Review your commit history
git log --oneline --graph --all

# If you have messy commits, consider interactive rebase
git rebase -i HEAD~5  # Last 5 commits

# Clean up uncommitted changes
git status
git add .
git commit -m "Portfolio ready: Final cleanup and documentation"

# Push
git push origin main
```

---

## Commit Message Templates

### Copy-Paste Templates

**Feature Addition**:
```
feat(<scope>): Add <what>

- Implemented <detail 1>
- Added <detail 2>
- Configured <detail 3>

Closes #<issue-number>
```

**Bug Fix**:
```
fix(<scope>): Resolve <what>

Problem: <describe the bug>
Solution: <how you fixed it>

Tested: <how you verified the fix>
```

**Documentation**:
```
docs: Update <what>

Added:
- <item 1>
- <item 2>

Updated:
- <item 3>
```

**Refactoring**:
```
refactor(<scope>): Improve <what>

Before: <old approach>
After: <new approach>

Benefits:
- <benefit 1>
- <benefit 2>
```

---

## Real Examples from Your Project

### Portfolio Prep Commits

```bash
# Security fix
git commit -m "chore(security): Remove exposed .env files from repository

- Deleted ata-api/.env and ata-web/.env.local
- Added .env.example templates for both
- Updated .gitignore to prevent future commits
- Regenerated Supabase credentials"

# Documentation enhancement
git commit -m "docs: Add comprehensive README with architecture and setup

- Added 'Why I Built This' section
- Documented all 477 skills across 23 categories
- Included deployment guide for Vercel/Railway
- Added technical highlights and project metrics"

# Code cleanup
git commit -m "chore: Remove debug logging from production code

- Removed console.log from match page
- Cleaned up commented-out code
- Standardized error handling"

# License
git commit -m "docs: Add MIT License for open-source portfolio"

# Feature showcase
git commit -m "feat(ui): Add skill constellation visualization

Implemented Co-Star-inspired deterministic SVG generation:
- Mathematical positioning based on skill hash
- Category-based color mapping
- Teach skills on outer ring (filled nodes)
- Learn skills on inner ring (outlined nodes)
- Pure math, no API calls, instant rendering"
```

---

## Branch Naming

If using branches:

```bash
# Feature branches
feat/user-authentication
feat/skill-constellations
feat/video-sessions

# Bug fix branches
fix/swipe-animation
fix/match-scoring

# Documentation branches
docs/api-documentation
docs/deployment-guide

# Refactor branches
refactor/matching-engine
refactor/api-routes
```

---

## Git Aliases (Optional Shortcuts)

Add to `~/.gitconfig`:

```ini
[alias]
    # Quick status
    s = status -sb
    
    # Pretty log
    lg = log --oneline --graph --all --decorate
    
    # Amend last commit
    amend = commit --amend --no-edit
    
    # Undo last commit (keep changes)
    undo = reset HEAD~1
    
    # Quick commit all
    ca = commit -am
    
    # Push current branch
    pushup = push -u origin HEAD
```

Usage:
```bash
git s          # Instead of git status
git lg         # Pretty log
git amend      # Amend last commit
```

---

## Handling Mistakes

### Committed wrong file

```bash
# If you haven't pushed yet
git reset HEAD~1
# Remove the file
git reset HEAD <file>
# Commit again
git commit -m "your message"
```

### Committed to wrong branch

```bash
# Save your commit
git log  # Note the commit hash

# Undo commit on current branch
git reset --hard HEAD~1

# Switch to correct branch
git checkout correct-branch

# Apply the commit
git cherry-pick <commit-hash>
```

### Need to change last commit message

```bash
# If you haven't pushed
git commit --amend -m "New commit message"

# If you already pushed (use with caution)
git commit --amend -m "New commit message"
git push --force-with-lease origin main
```

---

## Pre-Commit Checklist

Before every commit:

```bash
# 1. Run the build
cd ata-web && npm run build

# 2. Check for TypeScript errors
npm run type-check  # or tsc --noEmit

# 3. Check for linting issues
npm run lint

# 4. Format code (if using Prettier)
npm run format

# 5. Review what you're committing
git diff --staged

# 6. Verify no secrets
git diff --staged | grep -i "api_key\|password\|secret"

# 7. Commit
git commit -m "your message"
```

---

## GitHub Best Practices

### Repository Description

```
Atā: Full-stack TypeScript skill-trading platform with AI matchmaking. 
Swipe to match with learning partners for live video sessions. Built 
with Next.js 14, FastAPI, Claude AI, and Supabase.
```

### Topics/Tags

```
nextjs, typescript, fastapi, python, ai, machine-learning, education, 
react, tailwindcss, supabase, postgresql, claude-ai, vector-search, 
peer-to-peer, video-chat
```

### Pinned Repository

- Go to your profile
- Click "Customize your pins"
- Select ata-platform
- It will appear at the top of your profile

---

## Commit Frequency Guidelines

### Too Frequent (Avoid)
```bash
git commit -m "added line"
git commit -m "fixed typo"
git commit -m "removed semicolon"
git commit -m "changed color"
```

### Good Frequency
```bash
git commit -m "feat: Implement user registration flow"
# ... more work ...
git commit -m "feat: Add email verification"
# ... more work ...
git commit -m "refactor: Extract auth logic to separate module"
```

### Rule of Thumb
- Commit when you complete a **logical unit of work**
- Each commit should be able to stand alone
- Each commit should pass tests/build
- Aim for 5-15 commits per feature

---

## Sample Git History (Your Project)

What good commit history looks like:

```
* 2ab3c4d (HEAD -> main) docs: Portfolio ready with comprehensive documentation
* 9ef7a1b chore: Remove environment files from version control
* 4c2e8f3 feat(ui): Add skill constellation visualization component
* 7d1b9a2 feat(matching): Implement vector similarity search with Qdrant
* 3f4e6c8 feat(auth): Integrate Supabase authentication
* 8a2c5d1 feat(swipe): Add Tinder-style swipe interface with animations
* 6b9d2f7 feat(api): Set up FastAPI backend with async routes
* 1e3a7c4 feat(frontend): Initialize Next.js 14 with TypeScript
* 5c8b3e9 Initial commit: Project structure and dependencies
```

---

## Quick Reference

```bash
# Essential commands
git status                    # Check what changed
git add <file>               # Stage a file
git add .                    # Stage all changes
git commit -m "message"      # Commit with message
git push                     # Push to GitHub
git pull                     # Pull latest changes

# Viewing history
git log                      # Full commit history
git log --oneline           # Compact history
git log --graph --all       # Visual branch history

# Undoing things
git reset HEAD <file>       # Unstage a file
git checkout -- <file>      # Discard changes to file
git reset HEAD~1            # Undo last commit (keep changes)
git reset --hard HEAD~1     # Undo last commit (discard changes)

# Branching
git branch                   # List branches
git checkout -b <name>      # Create and switch to branch
git merge <branch>          # Merge branch into current

# Remote
git remote -v               # List remotes
git push origin main        # Push to main branch
git push -u origin <branch> # Push new branch
```

---

## Final Tip

For your university application portfolio:

✅ **DO**: Write clear, descriptive commit messages  
✅ **DO**: Commit logical units of work  
✅ **DO**: Keep commit history clean  

❌ **DON'T**: Have commits like "wip", "test", "asdf"  
❌ **DON'T**: Commit secrets or .env files  
❌ **DON'T**: Have 100 commits for tiny changes  

**A clean git history shows professionalism and attention to detail.**
