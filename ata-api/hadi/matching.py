"""
Hādī — AI Matching Engine
===========================
Intelligent skill matching using vector similarity search and
skill relationship graphs.

Three matching modes:
1. Skill-based: Find users with complementary teach/learn skills
2. Discovery: Surface unexpected but relevant skill connections
3. Career-enhancement: Match based on professional growth paths

The matching pipeline:
1. Encode user skill profiles as dense vectors
2. Compute complementarity scores (not just similarity)
3. Weight by skill relationships (piano → music theory = high)
4. Rank candidates by composite match score

Author: Veronica Pilagov
"""

import numpy as np
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass


# ─── Skill Relationship Graph ─────────────────────────────────

SKILL_RELATIONS: Dict[str, List[str]] = {
    "python": ["ml", "data-science", "pytorch", "sql", "webdev"],
    "javascript": ["typescript", "react", "nextjs", "webdev"],
    "typescript": ["javascript", "react", "nextjs"],
    "react": ["nextjs", "typescript", "javascript", "webdev"],
    "ml": ["python", "pytorch", "data-science", "statistics"],
    "pytorch": ["ml", "python"],
    "piano": ["music-theory", "singing", "composing"],
    "guitar": ["music-theory", "singing", "songwriting"],
    "singing": ["piano", "guitar", "music-theory"],
    "photography": ["graphic-design", "film", "painting"],
    "drawing": ["painting", "graphic-design", "film"],
    "spanish": ["french", "italian", "portuguese"],
    "french": ["spanish", "italian"],
    "biology": ["chemistry", "neuroscience", "biotech"],
    "chemistry": ["biology", "biotech"],
    "yoga": ["meditation", "fitness", "wellness"],
    "cooking": ["baking", "nutrition"],
}


@dataclass
class MatchCandidate:
    user_id: str
    match_score: float
    complementary_teach: List[str]
    complementary_learn: List[str]
    match_reason: str


class HadiMatcher:
    """
    The Hādī matching engine.
    
    Uses a combination of:
    - Direct skill complementarity (you teach what I learn, vice versa)
    - Skill relationship proximity (related skills get partial credit)
    - Profile diversity bonus (varied skills are more valuable)
    """
    
    # Weights for different signal types
    DIRECT_MATCH_WEIGHT = 1.0
    RELATED_MATCH_WEIGHT = 0.6
    CATEGORY_MATCH_WEIGHT = 0.3
    DIVERSITY_BONUS = 0.1
    
    def __init__(self):
        self.skill_vectors: Dict[str, np.ndarray] = {}
        self._build_skill_vectors()
    
    def _build_skill_vectors(self):
        """
        Build dense vector representations for each skill.
        
        Uses a simple but effective approach: each skill gets a vector
        where dimensions represent relationship strength to other skills.
        This creates a semantic embedding space where related skills
        are geometrically close.
        
        In production, this would use sentence-transformers
        (all-MiniLM-L6-v2) for 384-dim embeddings. Here we use
        the relationship graph to build interpretable vectors.
        """
        # Collect all unique skills
        all_skills = set()
        for skill, related in SKILL_RELATIONS.items():
            all_skills.add(skill)
            all_skills.update(related)
        
        skill_list = sorted(all_skills)
        n = len(skill_list)
        skill_to_idx = {s: i for i, s in enumerate(skill_list)}
        
        for skill in skill_list:
            vec = np.zeros(n)
            vec[skill_to_idx[skill]] = 1.0  # self
            
            if skill in SKILL_RELATIONS:
                for related in SKILL_RELATIONS[skill]:
                    if related in skill_to_idx:
                        vec[skill_to_idx[related]] = 0.6
            
            # Normalise to unit vector
            norm = np.linalg.norm(vec)
            if norm > 0:
                vec = vec / norm
            
            self.skill_vectors[skill] = vec
    
    def _skill_similarity(self, skill_a: str, skill_b: str) -> float:
        """
        Compute similarity between two skills using vector cosine similarity.
        
        Returns:
            float in [0, 1] where 1 = identical, 0 = unrelated
        """
        if skill_a == skill_b:
            return 1.0
        
        vec_a = self.skill_vectors.get(skill_a)
        vec_b = self.skill_vectors.get(skill_b)
        
        if vec_a is None or vec_b is None:
            return 0.0
        
        return float(np.dot(vec_a, vec_b))
    
    def compute_complementarity(
        self,
        user_teach: List[str],
        user_learn: List[str],
        candidate_teach: List[str],
        candidate_learn: List[str],
    ) -> Tuple[float, List[str], List[str]]:
        """
        Compute how complementary two users are.
        
        Complementarity is NOT the same as similarity.
        High complementarity means:
        - What I teach, they want to learn
        - What they teach, I want to learn
        
        This is the core insight: we're matching OPPOSITES, not twins.
        
        Returns:
            (score, skills_they_teach_me, skills_i_teach_them)
        """
        score = 0.0
        they_teach_me = []
        i_teach_them = []
        
        # What can the candidate teach me?
        for my_learn in user_learn:
            best_match = 0.0
            best_skill = None
            for their_teach in candidate_teach:
                sim = self._skill_similarity(my_learn, their_teach)
                if sim > best_match:
                    best_match = sim
                    best_skill = their_teach
            
            if best_match >= 0.5:
                score += best_match * self.DIRECT_MATCH_WEIGHT
                if best_skill:
                    they_teach_me.append(best_skill)
        
        # What can I teach the candidate?
        for their_learn in candidate_learn:
            best_match = 0.0
            best_skill = None
            for my_teach in user_teach:
                sim = self._skill_similarity(their_learn, my_teach)
                if sim > best_match:
                    best_match = sim
                    best_skill = my_teach
            
            if best_match >= 0.5:
                score += best_match * self.DIRECT_MATCH_WEIGHT
                if best_skill:
                    i_teach_them.append(best_skill)
        
        # Normalise by total possible matches
        max_possible = len(user_learn) + len(candidate_learn)
        if max_possible > 0:
            score = score / max_possible
        
        # Diversity bonus: reward candidates with varied skills
        unique_categories = len(set(
            [s.split("-")[0] if "-" in s else s for s in candidate_teach + candidate_learn]
        ))
        score += self.DIVERSITY_BONUS * min(unique_categories / 5, 1.0)
        
        return min(score, 1.0), they_teach_me, i_teach_them
    
    def rank_candidates(
        self,
        user_teach: List[str],
        user_learn: List[str],
        candidates: List[Dict],
        mode: str = "skill",
        top_k: int = 20,
    ) -> List[MatchCandidate]:
        """
        Rank candidate users by match quality.
        
        Parameters
        ----------
        user_teach : list of str
            Skills the current user can teach.
        user_learn : list of str
            Skills the current user wants to learn.
        candidates : list of dict
            Each dict has 'user_id', 'teach_skills', 'learn_skills'.
        mode : str
            'skill' (complementary match), 'discovery' (unexpected connections),
            or 'career' (professional growth).
        top_k : int
            Number of top candidates to return.
        
        Returns
        -------
        list of MatchCandidate
            Sorted by match_score descending.
        """
        scored = []
        
        for candidate in candidates:
            cand_teach = candidate.get("teach_skills", [])
            cand_learn = candidate.get("learn_skills", [])
            
            score, they_teach, i_teach = self.compute_complementarity(
                user_teach, user_learn, cand_teach, cand_learn
            )
            
            if mode == "discovery":
                # Boost unexpected connections (low direct overlap, high related)
                direct_overlap = len(set(user_teach) & set(cand_teach))
                if direct_overlap == 0 and score > 0.2:
                    score *= 1.3
                    reason = "Unexpected skill synergy"
                else:
                    reason = "Complementary skills"
            elif mode == "career":
                # Boost skills that are career-adjacent
                career_skills = {"ml", "python", "product-mgmt", "public-speaking",
                                "marketing", "finance", "data-science"}
                career_overlap = len(set(cand_teach) & career_skills)
                score += 0.15 * career_overlap
                reason = "Career-enhancing match"
            else:
                reason = "Complementary skills"
            
            if score > 0.1:
                scored.append(MatchCandidate(
                    user_id=candidate["user_id"],
                    match_score=round(score, 3),
                    complementary_teach=they_teach,
                    complementary_learn=i_teach,
                    match_reason=reason,
                ))
        
        scored.sort(key=lambda x: x.match_score, reverse=True)
        return scored[:top_k]


# Global matcher instance
matcher = HadiMatcher()
