"""Sessions API Routes."""
from fastapi import APIRouter
router = APIRouter()

@router.post("/")
async def create_session(match_id: str, skill_id: str, scheduled_at: str):
    """Book a learning session."""
    return {"session_id": "s_demo", "match_id": match_id, "status": "scheduled"}

@router.get("/{session_id}")
async def get_session(session_id: str):
    """Get session details."""
    return {"session_id": session_id, "status": "scheduled"}

@router.get("/{session_id}/room")
async def get_session_room(session_id: str):
    """Get video room URL for a session."""
    return {"session_id": session_id, "meeting_url": "https://demo.daily.co/ata-room", "token": "demo"}
