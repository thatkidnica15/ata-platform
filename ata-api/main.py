"""
Atā Platform — API Server
===========================
FastAPI backend for skill matching, session management,
and AI-powered credibility testing.

Author: Veronica Pilagov
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from core.config import settings
from api.swipe import router as swipe_router
from api.matches import router as matches_router
from api.sessions import router as sessions_router
from api.skills import router as skills_router
from api.tests import router as tests_router

app = FastAPI(
    title="Atā API",
    description="Skill trading platform with AI matchmaking",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(swipe_router, prefix="/api/swipe", tags=["Swipe"])
app.include_router(matches_router, prefix="/api/matches", tags=["Matches"])
app.include_router(sessions_router, prefix="/api/sessions", tags=["Sessions"])
app.include_router(skills_router, prefix="/api/skills", tags=["Skills"])
app.include_router(tests_router, prefix="/api/tests", tags=["Tests"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ata-api"}
