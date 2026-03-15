"""Matches API Routes."""
from fastapi import APIRouter
router = APIRouter()

@router.get("/")
async def get_matches(user_id: str):
    """Get all matches for a user."""
    return {"user_id": user_id, "matches": []}

@router.get("/{match_id}")
async def get_match(match_id: str):
    """Get match details."""
    return {"match_id": match_id, "status": "active"}
