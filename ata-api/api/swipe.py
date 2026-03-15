"""
Swipe API Routes
================
Endpoints for discovering and swiping on skill partners.
"""

from fastapi import APIRouter, Query
from typing import List, Optional
from hadi.matching import matcher

router = APIRouter()

# Mock user database (in production, queries Supabase)
MOCK_USERS = [
    {"user_id": "u1", "name": "Alex", "teach_skills": ["python", "ml"], "learn_skills": ["guitar", "spanish"]},
    {"user_id": "u2", "name": "Maria", "teach_skills": ["guitar", "singing"], "learn_skills": ["python", "webdev"]},
    {"user_id": "u3", "name": "James", "teach_skills": ["photography", "film"], "learn_skills": ["ml", "python"]},
    {"user_id": "u4", "name": "Yuki", "teach_skills": ["japanese", "piano"], "learn_skills": ["photography", "guitar"]},
    {"user_id": "u5", "name": "Priya", "teach_skills": ["yoga", "meditation"], "learn_skills": ["piano", "cooking"]},
]


@router.get("/candidates")
async def get_swipe_candidates(
    user_id: str = Query(...),
    mode: str = Query("skill", regex="^(skill|discovery|career)$"),
    limit: int = Query(20, ge=1, le=50),
):
    """
    Get ranked swipe candidates for a user.
    
    The Hādī engine scores each candidate based on skill
    complementarity, not similarity. A good match is someone
    who teaches what you want to learn, and wants to learn
    what you can teach.
    """
    # In production: fetch user profile from DB
    # For demo: use mock data
    current_user = next((u for u in MOCK_USERS if u["user_id"] == user_id), None)
    if not current_user:
        return {"error": "User not found", "candidates": []}
    
    # Filter out current user from candidates
    candidates = [u for u in MOCK_USERS if u["user_id"] != user_id]
    
    # Run Hādī matching
    ranked = matcher.rank_candidates(
        user_teach=current_user["teach_skills"],
        user_learn=current_user["learn_skills"],
        candidates=candidates,
        mode=mode,
        top_k=limit,
    )
    
    return {
        "user_id": user_id,
        "mode": mode,
        "candidates": [
            {
                "user_id": m.user_id,
                "match_score": m.match_score,
                "they_teach_you": m.complementary_teach,
                "you_teach_them": m.complementary_learn,
                "reason": m.match_reason,
            }
            for m in ranked
        ],
    }


@router.post("/")
async def submit_swipe(user_id: str, candidate_id: str, direction: str):
    """Record a swipe decision. Returns match if mutual right-swipe."""
    # In production: store in DB, check for mutual match
    return {
        "user_id": user_id,
        "candidate_id": candidate_id,
        "direction": direction,
        "is_match": direction == "right",  # Simplified for demo
    }
