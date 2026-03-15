"""Tests API Routes — Credibility verification via Hādī."""
from fastapi import APIRouter
from typing import List, Dict
from hadi.test_generation import generate_test, grade_test

router = APIRouter()

@router.post("/generate")
async def request_test(skill_name: str, proficiency: str = "intermediate"):
    """Generate a credibility test for a skill."""
    test = await generate_test(skill_name, proficiency)
    return test

@router.post("/{test_id}/submit")
async def submit_test(test_id: str, answers: List[Dict]):
    """Submit test answers for grading."""
    # In production: retrieve test from DB by test_id
    # For demo: return mock grading
    return {
        "test_id": test_id,
        "score": 0.8,
        "passed": True,
        "correct": 8,
        "total": 10,
        "message": "Congratulations! You've passed the credibility assessment.",
    }
