"use client";

import { useState, useCallback, useMemo } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useSpring,
  PanInfo,
} from "framer-motion";
import { getSwipeCandidates, submitSwipe } from "@/lib/api";
import { getCurrentUser } from "@/lib/supabase";
import { getSkillGradient } from "@/lib/skill-image-prompt-generator";
import { getSkillById } from "@/lib/skills-database";
import { SkillConstellation } from "@/components/SkillConstellation";
import type { ConstellationUser } from "@/components/SkillConstellation";
import type { SwipeCandidate, SwipeDirection, User } from "@/lib/types";

// ============================================================
// TYPES
// ============================================================

type MatchingMode = "skill" | "discover" | "career";

// ============================================================
// GRAIN TEXTURE (reusable)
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
// SPLIT CARD — The draggable top-half card
// ============================================================

function SplitSwipeCard({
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
  const redOverlay = useTransform(
    springX,
    [-200, -80, 0],
    ["rgba(180,60,40,0.25)", "rgba(180,60,40,0.08)", "rgba(180,60,40,0)"]
  );
  const greenOverlay = useTransform(
    springX,
    [0, 80, 200],
    ["rgba(60,120,80,0)", "rgba(60,120,80,0.08)", "rgba(60,120,80,0.25)"]
  );

  const { user } = candidate;
  const primarySkill = user.skills_teach[0];
  const categoryId =
    getSkillById(primarySkill?.skill_id || "")?.category_id || "niche";
  const heroGradient = getSkillGradient(categoryId);

  // What they teach that you want to learn
  const userLearnIds = new Set(
    currentUser.skills_learn.map((s) => s.skill_id)
  );
  const matchedSkill = user.skills_teach.find((s) =>
    userLearnIds.has(s.skill_id)
  );
  const displaySkill = matchedSkill || primarySkill;

  const constellationUser = useMemo(() => toConstellationUser(user), [user]);

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x > 160 || info.velocity.x > 600) {
      onSwipe(candidate, "right");
    } else if (info.offset.x < -160 || info.velocity.x < -600) {
      onSwipe(candidate, "left");
    }
  }

  if (!isTop) {
    return (
      <div
        className="absolute inset-0"
        style={{
          transform: "scale(0.96) translateY(8px)",
          opacity: 0.4,
          pointerEvents: "none",
        }}
      >
        <div
          className="h-full w-full"
          style={{ background: heroGradient }}
        />
      </div>
    );
  }

  return (
    <motion.div
      className="absolute inset-0 cursor-grab active:cursor-grabbing select-none"
      style={{ x: springX, rotate, scale }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
    >
      {/* Tint overlays */}
      <motion.div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ backgroundColor: redOverlay }}
      />
      <motion.div
        className="absolute inset-0 z-10 pointer-events-none"
        style={{ backgroundColor: greenOverlay }}
      />

      {/* PASS label */}
      <motion.div
        style={{ opacity: passOpacity }}
        className="absolute top-8 left-6 z-20 px-6 py-2 border-[3px] border-white/80 text-white/90 uppercase tracking-[0.2em] text-sm font-medium -rotate-12"
      >
        Pass
      </motion.div>

      {/* LEARN label */}
      <motion.div
        style={{ opacity: matchOpacity }}
        className="absolute top-8 right-6 z-20 px-6 py-2 border-[3px] border-white/80 text-white/90 uppercase tracking-[0.2em] text-sm font-medium rotate-12"
      >
        Learn
      </motion.div>

      {/* Hero gradient / skill image */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ background: heroGradient }}
      >
        {/* Constellation overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-60 pointer-events-none">
          <SkillConstellation user={constellationUser} size={480} animate={false} />
        </div>

        {/* Grain texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
          style={GRAIN_STYLE}
        />

        {/* Bottom gradient for text legibility */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        {/* Skill info bottom-left */}
        <div className="absolute bottom-0 inset-x-0 p-6">
          {/* Matching indicator */}
          {matchedSkill && (
            <div className="mb-3 inline-flex items-center gap-2">
              <div className="h-[1px] w-8 bg-terracotta" />
              <span className="text-terracotta uppercase tracking-[0.2em] text-[10px] font-medium">
                Matches what you want to learn
              </span>
            </div>
          )}

          {/* Skill name */}
          <h2 className="text-white font-display font-bold text-4xl leading-[1.05] mb-2 tracking-tight">
            {displaySkill?.skill_name || "Skill Exchange"}
          </h2>

          {/* Name + verification */}
          <div className="flex items-center gap-3">
            <p className="text-white/60 text-sm font-light tracking-wide">
              {user.name}
            </p>
            {user.verifications &&
              Object.values(user.verifications).some(
                (v) => v === "ata_certified" || v === "hadi_tested"
              ) && (
                <span className="text-[10px] uppercase tracking-[0.15em] text-white/50 border border-white/20 px-2 py-0.5">
                  Verified
                </span>
              )}
          </div>

          {/* Other skills */}
          {user.skills_teach.length > 1 && (
            <div className="flex gap-2 mt-3 flex-wrap">
              {user.skills_teach.slice(1, 4).map((s) => (
                <span
                  key={s.skill_id}
                  className="text-[10px] text-white/40 uppercase tracking-[0.15em] border border-white/10 px-2 py-1"
                >
                  {s.skill_name}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Compatibility score — top right */}
        <div className="absolute top-6 right-6 flex flex-col items-end z-20">
          <span className="text-white/30 text-[10px] uppercase tracking-[0.15em]">
            Match
          </span>
          <span className="text-white font-display text-2xl font-bold">
            {Math.round(candidate.compatibility_score * 100)}%
          </span>
        </div>

        {/* Bio — middle overlay, subtle */}
        {user.bio && (
          <div className="absolute top-1/2 -translate-y-1/2 inset-x-0 px-6 pointer-events-none">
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
// YOUR SKILL PANEL — The fixed bottom half
// ============================================================

function YourSkillPanel({ user }: { user: User }) {
  const [activeSkillIndex, setActiveSkillIndex] = useState(0);
  const mySkills = user.skills_teach;
  const displaySkill = mySkills[activeSkillIndex] || mySkills[0];

  if (!displaySkill) {
    return (
      <div className="h-full bg-[#1A1A1A] flex items-center justify-center">
        <Link
          href="/profile"
          className="text-white/40 uppercase tracking-[0.2em] text-xs border border-white/10 px-6 py-3 hover:border-white/30 transition-colors"
        >
          Add skills to teach
        </Link>
      </div>
    );
  }

  const categoryId =
    getSkillById(displaySkill.skill_id)?.category_id || "niche";
  const myGradient = getSkillGradient(categoryId);
  const constellationUser = toConstellationUser(user);

  return (
    <div
      className="h-full relative overflow-hidden"
      style={{ background: myGradient }}
    >
      {/* Constellation — subtle background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
        <SkillConstellation user={constellationUser} size={360} animate={false} />
      </div>

      {/* Grain */}
      <div
        className="absolute inset-0 opacity-[0.08] mix-blend-overlay"
        style={GRAIN_STYLE}
      />

      {/* Top gradient */}
      <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-black/60 to-transparent" />
      {/* Bottom gradient */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />

      {/* Label */}
      <div className="absolute top-4 left-5 flex items-center gap-2 z-10">
        <div className="h-[1px] w-6 bg-white/40" />
        <span className="text-white/50 uppercase tracking-[0.2em] text-[9px] font-medium">
          You teach
        </span>
      </div>

      {/* Skill name */}
      <div className="absolute inset-0 flex items-center justify-start px-5">
        <h3 className="text-white font-display font-bold text-3xl leading-tight tracking-tight">
          {displaySkill.skill_name}
        </h3>
      </div>

      {/* Switch between skills if you teach multiple */}
      {mySkills.length > 1 && (
        <div className="absolute bottom-4 left-5 flex items-center gap-2 z-10">
          {mySkills.slice(0, 5).map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveSkillIndex(i)}
              className={`h-[2px] transition-all duration-300 ${
                i === activeSkillIndex
                  ? "w-8 bg-white"
                  : "w-3 bg-white/30"
              }`}
            />
          ))}
        </div>
      )}

      {/* Edit link */}
      <Link
        href="/profile"
        className="absolute bottom-4 right-5 text-white/30 text-[10px] uppercase tracking-[0.15em] hover:text-white/60 transition-colors z-10"
      >
        Edit
      </Link>
    </div>
  );
}

// ============================================================
// SWIPE DIVIDER
// ============================================================

function SwipeDivider() {
  return (
    <div className="relative z-30 h-px bg-white/0 flex items-center justify-center">
      <div className="absolute inset-x-0 h-[1px] bg-white/10" />
      <div className="relative bg-[#0D0D0D] border border-white/10 px-4 py-1.5 flex items-center gap-3">
        <div className="h-[1px] w-4 bg-white/20" />
        <span className="text-white/30 uppercase tracking-[0.2em] text-[9px]">
          at&#257;
        </span>
        <div className="h-[1px] w-4 bg-white/20" />
      </div>
    </div>
  );
}

// ============================================================
// MATCHING MODE SELECTOR
// ============================================================

const MODES: { id: MatchingMode; label: string }[] = [
  { id: "skill", label: "Skill" },
  { id: "discover", label: "Discover" },
  { id: "career", label: "Career" },
];

// ============================================================
// MATCH OVERLAY — Cinematic reveal
// ============================================================

function MatchOverlay({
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

  const theirCategoryId =
    getSkillById(theirSkill?.skill_id || "")?.category_id || "niche";
  const myCategoryId =
    getSkillById(mySkill?.skill_id || "")?.category_id || "niche";

  const theirConstellation = useMemo(() => toConstellationUser(matched.user), [matched.user]);
  const myConstellation = useMemo(() => toConstellationUser(currentUser), [currentUser]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden"
      style={{ backgroundColor: "#0D0D0D" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      {/* Split skills — half each */}
      <div className="flex-1 flex">
        {/* Their skill — left */}
        <motion.div
          className="flex-1 relative overflow-hidden"
          style={{ background: getSkillGradient(theirCategoryId) }}
          initial={{ x: "-100%" }}
          animate={{ x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
            <SkillConstellation user={theirConstellation} size={300} animate={false} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
          <div className="absolute bottom-8 left-6 right-6">
            <p className="text-white/40 uppercase tracking-[0.2em] text-[9px] mb-2">
              They teach
            </p>
            <p className="text-white text-2xl font-display font-bold tracking-tight">
              {theirSkill?.skill_name}
            </p>
            <p className="text-white/40 text-xs mt-1">
              {matched.user.name}
            </p>
          </div>
        </motion.div>

        {/* My skill — right */}
        <motion.div
          className="flex-1 relative overflow-hidden"
          style={{ background: getSkillGradient(myCategoryId) }}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="absolute inset-0 flex items-center justify-center opacity-40 pointer-events-none">
            <SkillConstellation user={myConstellation} size={300} animate={false} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 to-black/60" />
          <div className="absolute bottom-8 left-6 right-6">
            <p className="text-white/40 uppercase tracking-[0.2em] text-[9px] mb-2">
              You teach
            </p>
            <p className="text-white text-2xl font-display font-bold tracking-tight">
              {mySkill?.skill_name}
            </p>
            <p className="text-white/40 text-xs mt-1">You</p>
          </div>
        </motion.div>
      </div>

      {/* Center vertical line */}
      <div className="absolute inset-y-0 left-1/2 w-[1px] bg-white/10 z-10" />

      {/* Bottom panel — CTA */}
      <motion.div
        className="shrink-0 px-6 py-8 flex flex-col items-center gap-5 border-t border-white/5"
        style={{ backgroundColor: "#0D0D0D" }}
        initial={{ y: 80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-3 mb-1">
            <div className="h-[1px] w-8" style={{ backgroundColor: "#C77866" }} />
            <span
              className="uppercase tracking-[0.2em] text-[10px]"
              style={{ color: "#C77866" }}
            >
              It&apos;s a match
            </span>
            <div className="h-[1px] w-8" style={{ backgroundColor: "#C77866" }} />
          </div>
          <h2 className="text-white text-3xl font-display font-bold text-center tracking-tight">
            You & {matched.user.name}
          </h2>
          <p className="text-white/30 text-xs tracking-wide text-center">
            can teach each other
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-xs">
          <Link
            href={`/match/${matched.user.id}`}
            className="w-full py-4 text-center uppercase tracking-[0.2em] text-xs font-medium transition-all"
            style={{ backgroundColor: "#C77866", color: "#FAF8F3" }}
          >
            Connect Now
          </Link>
          <button
            onClick={onClose}
            className="w-full py-4 text-center uppercase tracking-[0.2em] text-xs text-white/30 hover:text-white/60 transition-colors border border-white/10 hover:border-white/20"
          >
            Keep Swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// MAIN SWIPE PAGE
// ============================================================

export default function SwipePage() {
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<MatchingMode>("skill");
  const [swipedCount, setSwipedCount] = useState(0);
  const [showMatch, setShowMatch] = useState<SwipeCandidate | null>(null);

  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  const { data: candidates = [], isLoading } = useQuery({
    queryKey: ["swipe-candidates", mode],
    queryFn: getSwipeCandidates,
    enabled: !!currentUser,
  });

  const swipeMutation = useMutation({
    mutationFn: ({
      swipedId,
      direction,
      skillContext,
    }: {
      swipedId: string;
      direction: SwipeDirection;
      skillContext: string;
    }) => submitSwipe(swipedId, direction, skillContext),
    onSuccess: (data, variables) => {
      if (data.matched) {
        const matchedCandidate = candidates.find(
          (c) => c.user.id === variables.swipedId
        );
        if (matchedCandidate) setShowMatch(matchedCandidate);
      }
      setSwipedCount((n) => n + 1);
    },
  });

  const handleSwipe = useCallback(
    (candidate: SwipeCandidate, direction: SwipeDirection) => {
      swipeMutation.mutate({
        swipedId: candidate.user.id,
        direction,
        skillContext: candidate.user.skills_teach[0]?.skill_id || "",
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [swipeMutation]
  );

  const visible = candidates.slice(swipedCount);
  const top = visible[0];
  const next = visible[1];

  if (isLoading || !currentUser) {
    return (
      <div className="h-screen bg-[#0D0D0D] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-white/30 uppercase tracking-[0.3em] text-xs"
        >
          Finding your matches
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="h-screen w-full flex flex-col overflow-hidden"
      style={{ backgroundColor: "#0D0D0D" }}
    >
      {/* ─── TOP BAR: Mode selector ─── */}
      <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-white/5 z-40">
        <span className="text-white/80 text-xl font-display font-bold">
          at&#257;
        </span>
        <div className="flex items-center gap-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setSwipedCount(0);
                queryClient.invalidateQueries({
                  queryKey: ["swipe-candidates"],
                });
              }}
              className={`px-4 py-1.5 uppercase tracking-[0.15em] text-[10px] transition-all duration-300 ${
                mode === m.id
                  ? "text-terracotta border-b border-terracotta"
                  : "text-white/30 hover:text-white/60"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <Link
          href="/dashboard"
          className="text-white/30 hover:text-white/60 transition-colors"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </Link>
      </div>

      {/* ─── TOP HALF: Their skill (swipeable) ─── */}
      <div className="flex-[55] relative overflow-hidden">
        {top ? (
          <>
            {next && (
              <SplitSwipeCard
                key={next.user.id + "-bg"}
                candidate={next}
                currentUser={currentUser}
                onSwipe={() => {}}
                isTop={false}
              />
            )}
            <AnimatePresence mode="wait">
              <SplitSwipeCard
                key={top.user.id}
                candidate={top}
                currentUser={currentUser}
                onSwipe={handleSwipe}
                isTop={true}
              />
            </AnimatePresence>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-[#0D0D0D] gap-4">
            <p className="text-white/20 uppercase tracking-[0.2em] text-[10px]">
              No more profiles right now
            </p>
            <button
              onClick={() => {
                setSwipedCount(0);
                queryClient.invalidateQueries({
                  queryKey: ["swipe-candidates"],
                });
              }}
              className="text-white/40 hover:text-white/70 text-xs uppercase tracking-[0.15em] border border-white/10 px-5 py-2.5 transition-all"
            >
              Refresh
            </button>
          </div>
        )}

        {/* Swipe hint — only first time */}
        {swipedCount === 0 && top && (
          <div className="absolute bottom-4 inset-x-0 flex justify-center pointer-events-none">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 1.5, duration: 1 }}
              className="text-white/20 text-[10px] uppercase tracking-[0.2em] flex items-center gap-3"
            >
              <span>&larr;</span>
              <span>Swipe to decide</span>
              <span>&rarr;</span>
            </motion.div>
          </div>
        )}
      </div>

      {/* ─── DIVIDER ─── */}
      <SwipeDivider />

      {/* ─── BOTTOM HALF: Your skill (fixed) ─── */}
      <div className="flex-[45] relative overflow-hidden">
        <YourSkillPanel user={currentUser} />
      </div>

      {/* ─── SWIPE BUTTONS (accessibility) ─── */}
      <div
        className="absolute left-0 right-0 z-40 flex items-center justify-center gap-6 pointer-events-none"
        style={{ top: "calc(55% - 28px)" }}
      >
        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => top && handleSwipe(top, "left")}
          className="pointer-events-auto w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/50 hover:text-white/90 hover:border-white/30 transition-all"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </motion.button>

        <motion.button
          whileTap={{ scale: 0.88 }}
          onClick={() => top && handleSwipe(top, "right")}
          className="pointer-events-auto w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm border border-terracotta/30 flex items-center justify-center text-terracotta hover:text-terracotta hover:border-terracotta/60 transition-all"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </motion.button>
      </div>

      {/* ─── MATCH OVERLAY ─── */}
      <AnimatePresence>
        {showMatch && (
          <MatchOverlay
            matched={showMatch}
            currentUser={currentUser}
            onClose={() => {
              setShowMatch(null);
              queryClient.invalidateQueries({ queryKey: ["matches"] });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
