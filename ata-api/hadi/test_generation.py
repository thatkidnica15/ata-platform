"""
Hādī — AI Test Generation
===========================
Generates skill-specific credibility tests using the Anthropic Claude API.
Tests adapt to claimed proficiency level (Beginner → Expert).

Author: Veronica Pilagov
"""

from typing import Dict, List, Optional
import json


# Test templates for when Claude API is unavailable (offline fallback)
FALLBACK_TESTS: Dict[str, Dict[str, List[Dict]]] = {
    "python": {
        "beginner": [
            {"question": "What keyword is used to define a function in Python?",
             "type": "multiple_choice",
             "options": ["func", "def", "function", "define"],
             "correct": "def"},
            {"question": "What does len([1, 2, 3]) return?",
             "type": "multiple_choice",
             "options": ["2", "3", "4", "Error"],
             "correct": "3"},
        ],
        "intermediate": [
            {"question": "What is the difference between a list and a tuple in Python?",
             "type": "free_response",
             "rubric": "Must mention mutability: lists are mutable, tuples are immutable"},
            {"question": "Write a list comprehension that returns squares of even numbers from 0-9.",
             "type": "code",
             "correct": "[x**2 for x in range(10) if x % 2 == 0]"},
        ],
    },
    "guitar": {
        "beginner": [
            {"question": "How many strings does a standard guitar have?",
             "type": "multiple_choice",
             "options": ["4", "5", "6", "8"],
             "correct": "6"},
        ],
    },
}


def generate_test_prompt(skill_name: str, proficiency: str, n_questions: int = 10) -> str:
    """
    Construct a structured prompt for Claude to generate a skill test.
    
    The prompt specifies:
    - Exact number of questions
    - Difficulty calibrated to proficiency level
    - Mix of question types (MCQ, free response, practical)
    - JSON output format for programmatic parsing
    """
    return f"""Generate a {proficiency}-level test for the skill: {skill_name}.

Create exactly {n_questions} questions with a mix of:
- Multiple choice (4 options each)
- Free response (with grading rubric)
- Practical/scenario-based questions

Difficulty calibration:
- Beginner: Fundamental concepts, terminology, basic application
- Intermediate: Applied knowledge, problem-solving, best practices
- Advanced: Edge cases, optimisation, system design
- Expert: Research-level understanding, novel problem solving

Return ONLY valid JSON in this exact format:
{{
  "skill": "{skill_name}",
  "proficiency": "{proficiency}",
  "questions": [
    {{
      "id": 1,
      "question": "...",
      "type": "multiple_choice",
      "options": ["A", "B", "C", "D"],
      "correct_answer": "B",
      "explanation": "..."
    }},
    {{
      "id": 2,
      "question": "...",
      "type": "free_response",
      "rubric": "Key points that must be covered: ...",
      "sample_answer": "..."
    }}
  ]
}}"""


def generate_study_guide_prompt(skill_name: str, failed_topics: List[str]) -> str:
    """
    Generate a personalised study guide for topics where the user
    failed their credibility test.
    """
    topics = ", ".join(failed_topics)
    return f"""Create a concise study guide for someone learning {skill_name} who 
struggled with these topics: {topics}.

For each topic, provide:
1. A clear explanation (2-3 sentences)
2. One practical exercise
3. One recommended resource (book, website, or video)

Keep it encouraging and actionable. Format as JSON:
{{
  "skill": "{skill_name}",
  "topics": [
    {{
      "name": "...",
      "explanation": "...",
      "exercise": "...",
      "resource": "..."
    }}
  ],
  "encouragement": "..."
}}"""


async def generate_test(
    skill_name: str,
    proficiency: str,
    anthropic_client=None,
    n_questions: int = 10,
) -> Dict:
    """
    Generate a skill test, using Claude API if available,
    falling back to templates otherwise.
    
    Parameters
    ----------
    skill_name : str
        The skill to test (e.g., "python", "guitar").
    proficiency : str
        Claimed proficiency level.
    anthropic_client : optional
        Initialised Anthropic client. If None, uses fallback.
    n_questions : int
        Number of questions to generate.
    
    Returns
    -------
    dict
        Test object with questions, answers, and metadata.
    """
    if anthropic_client:
        try:
            prompt = generate_test_prompt(skill_name, proficiency, n_questions)
            response = await anthropic_client.messages.create(
                model="claude-sonnet-4-20250514",
                max_tokens=2000,
                messages=[{"role": "user", "content": prompt}],
            )
            
            # Parse JSON from response
            text = response.content[0].text
            # Strip markdown fences if present
            if text.startswith("```"):
                text = text.split("\n", 1)[1].rsplit("```", 1)[0]
            
            return json.loads(text)
        except Exception:
            pass  # Fall through to fallback
    
    # Fallback: use template tests
    skill_key = skill_name.lower().replace(" ", "-")
    if skill_key in FALLBACK_TESTS:
        level = proficiency.lower()
        questions = FALLBACK_TESTS[skill_key].get(level, [])
        return {
            "skill": skill_name,
            "proficiency": proficiency,
            "questions": questions,
            "source": "template",
        }
    
    return {
        "skill": skill_name,
        "proficiency": proficiency,
        "questions": [],
        "source": "none",
        "message": f"No test available for {skill_name} at {proficiency} level",
    }


def grade_test(test: Dict, answers: List[Dict]) -> Dict:
    """
    Grade a submitted test and return results.
    
    Returns score, per-question feedback, and failed topics
    for study guide generation.
    """
    questions = test.get("questions", [])
    total = len(questions)
    correct = 0
    results = []
    failed_topics = []
    
    for q, a in zip(questions, answers):
        q_type = q.get("type", "")
        is_correct = False
        
        if q_type == "multiple_choice":
            is_correct = a.get("answer", "").strip() == q.get("correct_answer", "").strip()
        elif q_type == "code":
            # Simple string match for code (in production, would use execution)
            is_correct = a.get("answer", "").strip() == q.get("correct", "").strip()
        else:
            # Free response: mark as needs review
            is_correct = None  # Manual grading needed
        
        if is_correct is False:
            failed_topics.append(q.get("question", "")[:50])
        
        if is_correct is True:
            correct += 1
        
        results.append({
            "question_id": q.get("id"),
            "correct": is_correct,
            "explanation": q.get("explanation", ""),
        })
    
    score = correct / total if total > 0 else 0
    passed = score >= 0.7  # 70% pass threshold
    
    return {
        "score": round(score, 2),
        "correct": correct,
        "total": total,
        "passed": passed,
        "results": results,
        "failed_topics": failed_topics,
    }
