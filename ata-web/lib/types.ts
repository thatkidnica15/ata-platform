/**
 * Atā Platform — Core Type Definitions
 * ======================================
 * Defines the data model for the skill-exchange platform.
 * 
 * @author Veronica Pilagov
 */

// ─── Skills ──────────────────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  category: SkillCategory;
  subcategory?: string;
}

export type SkillCategory =
  | "coding"
  | "music"
  | "sports"
  | "languages"
  | "arts"
  | "science"
  | "business"
  | "cooking"
  | "wellness"
  | "other";

export interface UserSkill extends Skill {
  proficiency: "beginner" | "intermediate" | "advanced" | "expert";
  verified: boolean;
  lastAssessedAt?: string;
}

// ─── Users ───────────────────────────────────────────────────

export type VerificationTier = "unverified" | "basic" | "verified" | "expert";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  bio?: string;
  teachSkills: UserSkill[];
  learnSkills: UserSkill[];
  verificationTier: VerificationTier;
  badges: Badge[];
  rating: number;
  sessionsCompleted: number;
  joinedAt: string;
  timezone?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: string;
}

// ─── Matching ────────────────────────────────────────────────

export type SwipeDirection = "left" | "right";

export interface SwipeCandidate {
  user: User;
  matchScore: number;
  complementarySkills: {
    theyTeach: Skill[];
    theyLearn: Skill[];
  };
}

export interface Match {
  id: string;
  users: [User, User];
  matchedAt: string;
  status: "pending" | "active" | "completed" | "cancelled";
  sharedSkills: {
    userATeaches: Skill[];
    userBTeaches: Skill[];
  };
}

// ─── Sessions ────────────────────────────────────────────────

export type SessionStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled"
  | "no_show";

export interface Session {
  id: string;
  matchId: string;
  scheduledAt: string;
  durationMinutes: number;
  skill: Skill;
  teacher: User;
  learner: User;
  status: SessionStatus;
  meetingUrl?: string;
  recording?: SessionRecording;
  feedback?: SessionFeedback;
}

export interface SessionRecording {
  url: string;
  durationSeconds: number;
  summaryText?: string;
  createdAt: string;
}

export interface SessionFeedback {
  rating: number;
  comment?: string;
  skillImprovement: number;
  wouldRepeat: boolean;
  submittedAt: string;
}

// ─── Calendar ────────────────────────────────────────────────

export interface CalendarSlot {
  id: string;
  startTime: string;
  endTime: string;
  session?: Session;
  available: boolean;
}

// ─── AI / Hādī ───────────────────────────────────────────────

export interface ProfileAnalysisResult {
  suggestedSkillsToLearn: Skill[];
  suggestedSkillsToTeach: Skill[];
  growthPath: string;
  strengthAreas: string[];
  improvementAreas: string[];
}

export interface CredibilityAssessment {
  skillId: string;
  score: number;
  assessedAt: string;
  nextAssessmentAt: string;
  status: "passed" | "failed" | "pending";
}
