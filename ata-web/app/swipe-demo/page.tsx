"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
  PanInfo,
} from "framer-motion";
import { getSkillGradient } from "@/lib/skill-image-prompt-generator";
import { getSkillById } from "@/lib/skills-database";
import { SkillConstellation } from "@/components/SkillConstellation";
import type { ConstellationUser } from "@/components/SkillConstellation";
import type { SwipeCandidate, SwipeDirection, User } from "@/lib/types";

// ============================================================
// GRAIN TEXTURE
// ============================================================

const GRAIN_STYLE = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
  backgroundSize: "150px 150px",
};

// ============================================================
// HELPER: Convert User to ConstellationUser
// ============================================================

function toConstellationUser(user: User): ConstellationUser {
  return {
    id: user.id,
    name: user.name,
    teachSkills: user.skills_teach.map((s) => ({
      id: s.skill_id,
      name: s.skill_name,
      category: getSkillById(s.skill_id)?.category_id || s.category || "niche",
      proficiency: s.level === "expert" ? 0.95 : s.level === "advanced" ? 0.75 : s.level === "intermediate" ? 0.5 : 0.3,
    })),
    learnSkills: user.skills_learn.map((s) => ({
      id: s.skill_id,
      name: s.skill_name,
      category: getSkillById(s.skill_id)?.category_id || s.category || "niche",
      proficiency: s.level === "expert" ? 0.95 : s.level === "advanced" ? 0.75 : s.level === "intermediate" ? 0.5 : 0.3,
    })),
  };
}

// ============================================================
// MOCK DATA
// ============================================================

const DEMO_CURRENT_USER: User = {
  id: "demo-self",
  email: "demo@ata.app",
  name: "You",
  avatar_url: null,
  bio: "Exploring skills on at\u0101",
  skills_teach: [
    { skill_id: "react", skill_name: "React", category: "technology", level: "advanced" },
    { skill_id: "typescript", skill_name: "TypeScript", category: "technology", level: "intermediate" },
  ],
  skills_learn: [
    { skill_id: "piano", skill_name: "Piano", category: "music", level: "beginner" },
    { skill_id: "italian-cooking", skill_name: "Italian Cooking", category: "culinary", level: "beginner" },
    { skill_id: "photography", skill_name: "Photography", category: "creative-arts", level: "beginner" },
    { skill_id: "yoga", skill_name: "Yoga", category: "fitness", level: "beginner" },
    { skill_id: "spanish", skill_name: "Spanish", category: "languages", level: "beginner" },
    { skill_id: "machine-learning", skill_name: "Machine Learning", category: "technology", level: "beginner" },
  ],
  verifications: {},
  credibility_scores: {},
  badges: [],
  created_at: "2024-01-01T00:00:00Z",
};

const DEMO_CANDIDATES: SwipeCandidate[] = [
  {
    user: {
      id: "demo-1", email: "maya@example.com", name: "Maya Chen", avatar_url: null,
      bio: "Concert pianist turned tech enthusiast. Music and code share the same DNA \u2014 patterns, rhythm, and creative expression.",
      skills_teach: [
        { skill_id: "piano", skill_name: "Piano", category: "music", level: "expert" },
        { skill_id: "music-theory", skill_name: "Music Theory", category: "music", level: "advanced" },
        { skill_id: "composing", skill_name: "Composing", category: "music", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "react", skill_name: "React", category: "technology", level: "beginner" },
      ],
      verifications: { piano: "ata_certified" }, credibility_scores: { piano: 95 },
      badges: ["ata_adept"], created_at: "2024-02-15T00:00:00Z", school: "Juilliard School",
    },
    compatibility_score: 0.94, shared_interests: ["music"], complementary_skills: ["piano", "react"],
  },
  {
    user: {
      id: "demo-2", email: "marco@example.com", name: "Marco Rossi", avatar_url: null,
      bio: "Third-generation Italian chef. My nonna's recipes meet modern techniques. Food is love, made visible.",
      skills_teach: [
        { skill_id: "italian-cooking", skill_name: "Italian Cooking", category: "culinary", level: "expert" },
        { skill_id: "bread-making", skill_name: "Bread Making", category: "culinary", level: "advanced" },
        { skill_id: "wine-pairing", skill_name: "Wine Pairing", category: "culinary", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "react", skill_name: "React", category: "technology", level: "beginner" },
      ],
      verifications: { "italian-cooking": "hadi_tested" }, credibility_scores: { "italian-cooking": 88 },
      badges: ["hadi_honored"], created_at: "2024-01-20T00:00:00Z", school: "Culinary Institute of America",
    },
    compatibility_score: 0.89, shared_interests: ["culinary"], complementary_skills: ["italian-cooking", "react"],
  },
  {
    user: {
      id: "demo-3", email: "aisha@example.com", name: "Aisha Patel", avatar_url: null,
      bio: "Street photographer capturing stories in every frame. Teaching photography is sharing how to really see the world.",
      skills_teach: [
        { skill_id: "photography", skill_name: "Photography", category: "creative-arts", level: "expert" },
        { skill_id: "lightroom", skill_name: "Lightroom", category: "creative-arts", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "typescript", skill_name: "TypeScript", category: "technology", level: "beginner" },
      ],
      verifications: { photography: "evidence" }, credibility_scores: { photography: 82 },
      badges: [], created_at: "2024-03-01T00:00:00Z", school: "Royal College of Art",
    },
    compatibility_score: 0.86, shared_interests: ["visual arts"], complementary_skills: ["photography", "typescript"],
  },
  {
    user: {
      id: "demo-4", email: "lars@example.com", name: "Lars Eriksson", avatar_url: null,
      bio: "Yoga instructor & mindfulness coach. 10 years of practice from Rishikesh to Stockholm.",
      skills_teach: [
        { skill_id: "yoga", skill_name: "Yoga", category: "fitness", level: "expert" },
        { skill_id: "meditation", skill_name: "Meditation", category: "fitness", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "react", skill_name: "React", category: "technology", level: "beginner" },
      ],
      verifications: { yoga: "ata_certified" }, credibility_scores: { yoga: 91 },
      badges: ["ata_adept"], created_at: "2024-01-10T00:00:00Z",
    },
    compatibility_score: 0.88, shared_interests: ["wellness"], complementary_skills: ["yoga", "react"],
  },
  {
    user: {
      id: "demo-5", email: "sofia@example.com", name: "Sofia Gutierrez", avatar_url: null,
      bio: "Native Spanish speaker from Buenos Aires. Love sharing my language and Latin American culture.",
      skills_teach: [
        { skill_id: "spanish", skill_name: "Spanish", category: "languages", level: "expert" },
        { skill_id: "portuguese", skill_name: "Portuguese", category: "languages", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "typescript", skill_name: "TypeScript", category: "technology", level: "beginner" },
      ],
      verifications: { spanish: "evidence" }, credibility_scores: { spanish: 97 },
      badges: [], created_at: "2024-02-20T00:00:00Z", school: "University of Buenos Aires",
    },
    compatibility_score: 0.82, shared_interests: ["languages"], complementary_skills: ["spanish", "typescript"],
  },
  {
    user: {
      id: "demo-6", email: "james@example.com", name: "James Wright", avatar_url: null,
      bio: "ML engineer at a robotics startup. Turning data into insights and models into products.",
      skills_teach: [
        { skill_id: "machine-learning", skill_name: "Machine Learning", category: "technology", level: "expert" },
        { skill_id: "python", skill_name: "Python", category: "technology", level: "expert" },
        { skill_id: "data-science", skill_name: "Data Science", category: "technology", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "guitar", skill_name: "Guitar", category: "music", level: "beginner" },
      ],
      verifications: { "machine-learning": "hadi_tested", python: "ata_certified" },
      credibility_scores: { "machine-learning": 90, python: 93 },
      badges: ["ata_adept", "hadi_honored"], created_at: "2024-01-05T00:00:00Z", school: "MIT",
    },
    compatibility_score: 0.91, shared_interests: ["technology"], complementary_skills: ["machine-learning", "react"],
  },
  {
    user: {
      id: "demo-7", email: "nina@example.com", name: "Nina Kowalski", avatar_url: null,
      bio: "Digital artist & illustrator. Creating worlds with pixels and vectors.",
      skills_teach: [
        { skill_id: "digital-art", skill_name: "Digital Art", category: "creative-arts", level: "expert" },
        { skill_id: "illustration", skill_name: "Illustration", category: "creative-arts", level: "expert" },
        { skill_id: "figma", skill_name: "Figma", category: "creative-arts", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "react", skill_name: "React", category: "technology", level: "beginner" },
      ],
      verifications: { "digital-art": "evidence" }, credibility_scores: { "digital-art": 85 },
      badges: [], created_at: "2024-03-10T00:00:00Z", school: "RISD",
    },
    compatibility_score: 0.78, shared_interests: ["art"], complementary_skills: ["digital-art"],
  },
  {
    user: {
      id: "demo-8", email: "omar@example.com", name: "Omar Hassan", avatar_url: null,
      bio: "Former boxing champion, now coaching the next generation. Discipline, focus, and respect.",
      skills_teach: [
        { skill_id: "boxing", skill_name: "Boxing", category: "fitness", level: "expert" },
        { skill_id: "personal-training", skill_name: "Personal Training", category: "fitness", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "python", skill_name: "Python", category: "technology", level: "beginner" },
      ],
      verifications: { boxing: "ata_certified" }, credibility_scores: { boxing: 96 },
      badges: ["ata_adept"], created_at: "2024-02-01T00:00:00Z",
    },
    compatibility_score: 0.72, shared_interests: ["fitness"], complementary_skills: ["boxing"],
  },
  {
    user: {
      id: "demo-9", email: "sakura@example.com", name: "Sakura Tanaka", avatar_url: null,
      bio: "Game designer by day, DJ by night. Creating interactive experiences across digital and physical spaces.",
      skills_teach: [
        { skill_id: "game-dev", skill_name: "Game Development", category: "technology", level: "advanced" },
        { skill_id: "unity", skill_name: "Unity", category: "technology", level: "advanced" },
      ],
      skills_learn: [
        { skill_id: "machine-learning", skill_name: "Machine Learning", category: "technology", level: "beginner" },
      ],
      verifications: { "game-dev": "hadi_tested" }, credibility_scores: { "game-dev": 84 },
      badges: ["hadi_honored"], created_at: "2024-03-15T00:00:00Z", school: "Tokyo Institute of Technology",
    },
    compatibility_score: 0.75, shared_interests: ["technology"], complementary_skills: ["game-dev"],
  },
  {
    user: {
      id: "demo-10", email: "emma@example.com", name: "Emma Blackwood", avatar_url: null,
      bio: "Film editor with credits on indie features and music videos. Turning raw footage into stories.",
      skills_teach: [
        { skill_id: "video-editing", skill_name: "Video Editing", category: "creative-arts", level: "expert" },
        { skill_id: "premiere-pro", skill_name: "Premiere Pro", category: "creative-arts", level: "expert" },
      ],
      skills_learn: [
        { skill_id: "react", skill_name: "React", category: "technology", level: "beginner" },
      ],
      verifications: { "video-editing": "ata_certified" }, credibility_scores: { "video-editing": 92 },
      badges: ["ata_adept"], created_at: "2024-01-25T00:00:00Z", school: "USC School of Cinematic Arts",
    },
    compatibility_score: 0.76, shared_interests: ["storytelling"], complementary_skills: ["video-editing"],
  },
];

// ============================================================
// SPLIT CARD with Constellation
// ============================================================

function DemoSplitCard({
  candidate,
  currentUser,
  onSwipe,
  isTop,
}: {
  candidate: SwipeCandidate;
  currentUser: User;
  onSwipe: (c: SwipeCandidate, dir: SwipeDirection) => void;
  isTop: boolean;
}) {
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 120, damping: 20 });
  const rotate = useTransform(springX, [-350, 350], [-18, 18]);
  const scale = useTransform(springX, [-350, 0, 350], [0.94, 1, 0.94]);
  const passOpacity = useTransform(springX, [-160, -60, 0], [1, 0.4, 0]);
  const matchOpacity = useTransform(springX, [0, 60, 160], [0, 0.4, 1]);
  const redOverlay = useTransform(springX, [-200, -80, 0], ["rgba(180,60,40,0.25)", "rgba(180,60,40,0.08)", "rgba(180,60,40,0)"]);
  const greenOverlay = useTransform(springX, [0, 80, 200], ["rgba(60,120,80,0)", "rgba(60,120,80,0.08)", "rgba(60,120,80,0.25)"]);

  const { user } = candidate;
  const primarySkill = user.skills_teach[0];
  const categoryId = getSkillById(primarySkill?.skill_id || "")?.category_id || "niche";
  const heroGradient = getSkillGradient(categoryId);

  const userLearnIds = new Set(currentUser.skills_learn.map((s) => s.skill_id));
  const matchedSkill = user.skills_teach.find((s) => userLearnIds.has(s.skill_id));
  const displaySkill = matchedSkill || primarySkill;

  const constellationUser = useMemo(() => toConstellationUser(user), [user]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 160 || info.velocity.x > 600) onSwipe(candidate, "right");
    else if (info.offset.x < -160 || info.velocity.x < -600) onSwipe(candidate, "left");
  }

  if (!isTop) {
    return (
      <div className="absolute inset-0" style={{ transform: "scale(0.96) translateY(8px)", opacity: 0.4, pointerEvents: "none" }}>
        <div className="h-full w-full" style={{ background: heroGradient }} />
      </div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      style={{ x: springX, rotate, scale }}
      drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.85}
      onDragEnd={handleDragEnd}
    >
      <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ backgroundColor: redOverlay }} />
      <motion.div className="absolute inset-0 z-10 pointer-events-none" style={{ backgroundColor: greenOverlay }} />

      <motion.div style={{ opacity: passOpacity }} className="absolute top-8 left-6 z-20 px-6 py-2 border-[3px] border-white/80 text-white/90 uppercase tracking-[0.2em] text-sm font-medium -rotate-12">
        Pass
      </motion.div>
      <motion.div style={{ opacity: matchOpacity }} className="absolute top-8 right-6 z-20 px-6 py-2 border-[3px] border-white/80 text-white/90 uppercase tracking-[0.2em] text-sm font-medium rotate-12">
        Learn
      </motion.div>

      <div className="absolute inset-0 overflow-hidden" style={{ background: heroGradient }}>
        {/* Constellation overlay — centered, covers the card */}
        <div className="absolute inset-0 flex items-center justify-center opacity-60 pointer-events-none">
          <SkillConstellation user={constellationUser} size={480} animate={false} />
        </div>

        {/* Grain texture overlay */}
        <div className="absolute inset-0 opacity-[0.06] mix-blend-overlay" style={GRAIN_STYLE} />

        {/* Bottom gradient for text legibility */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Skill info bottom-left */}
        <div className="absolute bottom-0 inset-x-0 p-6">
          {matchedSkill && (
            <div className="mb-3 inline-flex items-center gap-2">
              <div className="h-[1px] w-8 bg-terracotta" />
              <span className="text-terracotta uppercase tracking-[0.2em] text-[10px] font-medium">
                Matches what you want to learn
              </span>
            </div>
          )}
          <h2 className="text-white font-display font-bold text-4xl leading-[1.05] mb-2 tracking-tight">
            {displaySkill?.skill_name || "Skill Exchange"}
          </h2>
          <div className="flex items-center gap-3">
            <p className="text-white/60 text-sm font-light tracking-wide">{user.name}</p>
            {Object.values(user.verifications).some((v) => v === "ata_certified" || v === "hadi_tested") && (
              <span className="text-[10px] uppercase tracking-[0.15em] text-white/50 border border-white/20 px-2 py-0.5">Verified</span>
            )}
          </div>
          {user.skills_teach.length > 1 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {user.skills_teach.slice(1, 4).map((s) => (
                <span key={s.skill_id} className="text-[10px] text-white/40 uppercase tracking-[0.15em] border border-white/10 px-2 py-1">
                  {s.skill_name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Compatibility score — top right */}
        <div className="absolute top-6 right-6 flex flex-col items-end z-20">
          <span className="text-white/30 text-[10px] uppercase tracking-[0.15em]">Match</span>
          <span className="text-white font-display text-2xl font-bold">{Math.round(candidate.compatibility_score * 100)}%</span>
        </div>

        {/* Bio — middle overlay */}
        {user.bio && (
          <div className="absolute top-1/3 -translate-y-1/2 inset-x-0 px-6 pointer-events-none">
            <p className="text-white/20 text-xs font-light italic leading-relaxed line-clamp-2 text-center">
              &ldquo;{user.bio}&rdquo;
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ============================================================
// YOUR SKILL PANEL with Constellation
// ============================================================

function DemoYourSkillPanel({ user }: { user: User }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const skill = user.skills_teach[activeIdx] || user.skills_teach[0];
  if (!skill) return null;

  const categoryId = getSkillById(skill.skill_id)?.category_id || "niche";
  const gradient = getSkillGradient(categoryId);
  const constellationUser = toConstellationUser(user);

  return (
    <div className="h-full relative overflow-hidden" style={{ background: gradient }}>
      {/* Constellation — subtle background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
        <SkillConstellation user={constellationUser} size={360} animate={false} />
      </div>

      <div className="absolute inset-0 opacity-[0.08] mix-blend-overlay" style={GRAIN_STYLE} />
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/60 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />

      <div className="absolute top-4 left-5 flex items-center gap-2 z-10">
        <div className="h-[1px] w-6 bg-white/40" />
        <span className="text-white/50 uppercase tracking-[0.2em] text-[9px] font-medium">You teach</span>
      </div>

      <div className="absolute inset-0 flex items-center justify-start px-5">
        <h3 className="text-white font-display font-bold text-3xl leading-tight tracking-tight">{skill.skill_name}</h3>
      </div>

      {user.skills_teach.length > 1 && (
        <div className="absolute bottom-4 left-5 flex items-center gap-2 z-10">
          {user.skills_teach.slice(0, 5).map((_, i) => (
            <button key={i} onClick={() => setActiveIdx(i)} className={`h-[2px] transition-all duration-300 ${i === activeIdx ? "w-8 bg-white" : "w-3 bg-white/30"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// MATCH OVERLAY with Constellation
// ============================================================

function DemoMatchOverlay({
  matched,
  currentUser,
  onClose,
}: {
  matched: SwipeCandidate;
  currentUser: User;
  onClose: () => void;
}) {
  const theirSkill = matched.user.skills_teach[0];
  const mySkill = currentUser.skills_teach[0];
  const theirCatId = getSkillById(theirSkill?.skill_id || "")?.category_id || "niche";
  const myCatId = getSkillById(mySkill?.skill_id || "")?.category_id || "niche";

  const theirConstellation = useMemo(() => toConstellationUser(matched.user), [matched.user]);
  const myConstellation = useMemo(() => toConstellationUser(currentUser), [currentUser]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ backgroundColor: "#0D0D0D" }}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex-1 flex">
        <motion.div className="flex-1 relative overflow-hidden" style={{ background: getSkillGradient(theirCatId) }}
          initial={{ x: "-100%" }} animate={{ x: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
            <SkillConstellation user={theirConstellation} size={300} animate={false} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
          <div className="absolute bottom-8 left-6 right-6">
            <p className="text-white/40 uppercase tracking-[0.2em] text-[9px] mb-2">They teach</p>
            <p className="text-white text-2xl font-display font-bold tracking-tight">{theirSkill?.skill_name}</p>
            <p className="text-white/40 text-xs mt-1">{matched.user.name}</p>
          </div>
        </motion.div>

        <motion.div className="flex-1 relative overflow-hidden" style={{ background: getSkillGradient(myCatId) }}
          initial={{ x: "100%" }} animate={{ x: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
            <SkillConstellation user={myConstellation} size={300} animate={false} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
          <div className="absolute bottom-8 left-6 right-6">
            <p className="text-white/40 uppercase tracking-[0.2em] text-[9px] mb-2">You teach</p>
            <p className="text-white text-2xl font-display font-bold tracking-tight">{mySkill?.skill_name}</p>
            <p className="text-white/40 text-xs mt-1">You</p>
          </div>
        </motion.div>
      </div>

      <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/10 z-10" />

      <motion.div className="shrink-0 px-6 py-8 flex flex-col items-center gap-5 border-t border-white/5"
        style={{ backgroundColor: "#0D0D0D" }}
        initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-[1px] w-8" style={{ backgroundColor: "#C77866" }} />
            <span className="uppercase tracking-[0.2em] text-[10px]" style={{ color: "#C77866" }}>It&apos;s a match</span>
            <div className="h-[1px] w-8" style={{ backgroundColor: "#C77866" }} />
          </div>
          <h2 className="text-white text-3xl font-display font-bold text-center tracking-tight">You & {matched.user.name}</h2>
          <p className="text-white/30 text-xs tracking-wide text-center">can teach each other</p>
        </div>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button onClick={onClose} className="w-full py-4 text-center uppercase tracking-[0.2em] text-xs font-medium" style={{ backgroundColor: "#C77866", color: "#FAF8F3" }}>
            Connect Now
          </button>
          <button onClick={onClose} className="w-full py-4 text-center uppercase tracking-[0.2em] text-xs text-white/30 hover:text-white/60 transition-colors border border-white/10 hover:border-white/20">
            Keep Swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// DEMO PAGE
// ============================================================

export default function SwipeDemoPage() {
  const [swipedIndex, setSwipedIndex] = useState(0);
  const [showMatch, setShowMatch] = useState<SwipeCandidate | null>(null);
  const [swipeHistory, setSwipeHistory] = useState<{ name: string; direction: SwipeDirection }[]>([]);

  const current = DEMO_CANDIDATES[swipedIndex];
  const next = DEMO_CANDIDATES[swipedIndex + 1];

  const handleSwipe = useCallback((candidate: SwipeCandidate, direction: SwipeDirection) => {
    setSwipeHistory((prev) => [{ name: candidate.user.name, direction }, ...prev]);
    if (direction === "right" && Math.random() < 0.4) {
      setShowMatch(candidate);
    }
    setSwipedIndex((prev) => prev + 1);
  }, []);

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden" style={{ backgroundColor: "#0D0D0D" }}>
      {/* Match Overlay */}
      <AnimatePresence>
        {showMatch && (
          <DemoMatchOverlay
            matched={showMatch}
            currentUser={DEMO_CURRENT_USER}
            onClose={() => setShowMatch(null)}
          />
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/5 z-40">
        <Link href="/" className="text-white/80 text-xl font-display font-bold">at&#257;</Link>
        <div className="flex items-center gap-1">
          <span className="px-4 py-1.5 uppercase tracking-[0.15em] text-[10px] text-terracotta border-b border-terracotta">Skill</span>
          <Link href="/discover" className="px-4 py-1.5 uppercase tracking-[0.15em] text-[10px] text-white/30 hover:text-white/60 transition-colors">Discover</Link>
          <Link href="/career" className="px-4 py-1.5 uppercase tracking-[0.15em] text-[10px] text-white/30 hover:text-white/60 transition-colors">Career</Link>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/browse" className="hidden lg:inline-block text-[10px] uppercase tracking-[0.15em] text-white/30 hover:text-white/60 transition-colors">
            Browse
          </Link>
          <Link href="/discover" className="hidden lg:inline-block text-[10px] uppercase tracking-[0.15em] text-white/30 hover:text-white/60 transition-colors">
            Discover
          </Link>
          <div className="border-l border-white/10 h-5 mx-1" />
          <Link href="/login" className="hidden lg:inline-block text-[10px] uppercase tracking-[0.15em] text-white/30 hover:text-white/60 transition-colors">
            Sign In
          </Link>
          <Link href="/register" className="px-3.5 py-2 bg-white/10 backdrop-blur-sm text-white/70 text-[9px] tracking-[2px] uppercase font-sans hover:bg-white/20 transition-colors">
            Get Started
          </Link>
        </div>
      </div>

      {/* Top Half: Their skill (swipeable) */}
      <div className="flex-[55] relative overflow-hidden">
        {current ? (
          <>
            {next && (
              <DemoSplitCard key={next.user.id + "-bg"} candidate={next} currentUser={DEMO_CURRENT_USER} onSwipe={() => {}} isTop={false} />
            )}
            <AnimatePresence mode="wait">
              <DemoSplitCard key={current.user.id} candidate={current} currentUser={DEMO_CURRENT_USER} onSwipe={handleSwipe} isTop={true} />
            </AnimatePresence>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-4">
            <p className="text-white/20 uppercase tracking-[0.2em] text-[10px]">Demo complete</p>
            <p className="text-white/40 text-xs">
              {swipeHistory.filter((s) => s.direction === "right").length} liked out of {DEMO_CANDIDATES.length}
            </p>
            <button onClick={() => { setSwipedIndex(0); setSwipeHistory([]); }}
              className="text-white/40 hover:text-white/70 text-xs uppercase tracking-[0.15em] border border-white/10 px-5 py-2.5 transition-all">
              Start Over
            </button>
          </div>
        )}

        {swipedIndex === 0 && current && (
          <div className="absolute bottom-4 inset-x-0 flex justify-center pointer-events-none">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.5, duration: 1 }}
              className="text-white/20 text-[10px] uppercase tracking-[0.2em] flex items-center gap-3">
              <span>&larr;</span><span>Swipe to decide</span><span>&rarr;</span>
            </motion.div>
          </div>
        )}
      </div>

      {/* Divider */}
      <div className="relative z-30 h-px flex items-center justify-center">
        <div className="absolute inset-x-0 h-[1px] bg-white/10" />
        <div className="relative bg-[#0D0D0D] border border-white/10 px-4 py-1.5 flex items-center gap-3">
          <div className="h-[1px] w-4 bg-white/20" />
          <span className="text-white/30 uppercase tracking-[0.2em] text-[9px]">at&#257;</span>
          <div className="h-[1px] w-4 bg-white/20" />
        </div>
      </div>

      {/* Bottom Half: Your skill (fixed) */}
      <div className="flex-[45] relative overflow-hidden">
        <DemoYourSkillPanel user={DEMO_CURRENT_USER} />
      </div>

      {/* Swipe Buttons */}
      <div className="absolute left-0 right-0 z-40 flex items-center justify-center gap-6 pointer-events-none" style={{ top: "calc(55% - 28px)" }}>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => current && handleSwipe(current, "left")}
          className="pointer-events-auto w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/50 hover:text-white/90 hover:border-white/30 transition-all">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </motion.button>
        <motion.button whileTap={{ scale: 0.88 }} onClick={() => current && handleSwipe(current, "right")}
          className="pointer-events-auto w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm border border-terracotta/30 flex items-center justify-center text-terracotta hover:border-terracotta/60 transition-all">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </motion.button>
      </div>

      {/* Swipe History */}
      {swipeHistory.length > 0 && (
        <div className="absolute bottom-4 left-4 right-4 z-30">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex gap-2 justify-center">
            {swipeHistory.slice(0, 6).map((entry, i) => (
              <div key={i} className={`text-[9px] uppercase tracking-[0.1em] px-2 py-1 border ${entry.direction === "right" ? "border-terracotta/30 text-terracotta/60" : "border-white/10 text-white/20"}`}>
                {entry.name.split(" ")[0]}
              </div>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
}
