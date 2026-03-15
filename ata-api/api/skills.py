"""Skills API Routes."""
from fastapi import APIRouter, Query
from typing import Optional
router = APIRouter()

# Skills database (subset — full list in supabase/seed/skills.sql)
SKILLS = [
    {"id": "python", "name": "Python", "category": "coding"},
    {"id": "javascript", "name": "JavaScript", "category": "coding"},
    {"id": "ml", "name": "Machine Learning", "category": "coding"},
    {"id": "react", "name": "React", "category": "coding"},
    {"id": "guitar", "name": "Guitar", "category": "music"},
    {"id": "piano", "name": "Piano", "category": "music"},
    {"id": "singing", "name": "Singing", "category": "music"},
    {"id": "photography", "name": "Photography", "category": "arts"},
    {"id": "drawing", "name": "Drawing", "category": "arts"},
    {"id": "spanish", "name": "Spanish", "category": "languages"},
    {"id": "french", "name": "French", "category": "languages"},
    {"id": "yoga", "name": "Yoga", "category": "wellness"},
    {"id": "cooking", "name": "Cooking", "category": "cooking"},
    {"id": "biology", "name": "Biology", "category": "science"},
    {"id": "neuroscience", "name": "Neuroscience", "category": "science"},
]

@router.get("/")
async def list_skills(category: Optional[str] = None, q: Optional[str] = None):
    """List all skills, optionally filtered by category or search query."""
    results = SKILLS
    if category:
        results = [s for s in results if s["category"] == category]
    if q:
        results = [s for s in results if q.lower() in s["name"].lower()]
    return {"skills": results, "total": len(results)}

@router.get("/{skill_id}")
async def get_skill(skill_id: str):
    """Get details for a specific skill."""
    skill = next((s for s in SKILLS if s["id"] == skill_id), None)
    if not skill:
        return {"error": "Skill not found"}
    return skill
