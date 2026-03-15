"use client";

import {
  motion,
  useMotionValue,
  useTransform,
  useSpring,
  PanInfo,
} from "framer-motion";
import Image from "next/image";
import { getSkillGradient } from "@/lib/skill-image-prompts";
import { getSkillImageUrl } from "@/lib/skill-images";
import { getSkillById } from "@/lib/skills-database";
import type { SwipeCandidate, SwipeDirection, User } from "@/lib/types";

const SWIPE_THRESHOLD = 150;

interface SwipeCardProps {
  candidate: SwipeCandidate;
  currentUser: User;
  onSwipe: (candidate: SwipeCandidate, direction: SwipeDirection) => void;
  isTop?: boolean;
}

export function SwipeCard({
  candidate,
  currentUser,
  onSwipe,
  isTop = true,
}: SwipeCardProps) {
  const x = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 100, damping: 30 });

  const rotate = useTransform(springX, [-300, 300], [-20, 20]);
  const scale = useTransform(
    springX,
    [-300, -50, 0, 50, 300],
    [0.9, 0.95, 1, 0.95, 0.9]
  );

  // Swipe indicator opacities
  const passOpacity = useTransform(springX, [-150, -80, 0], [1, 0.5, 0]);
  const matchOpacity = useTransform(springX, [0, 80, 150], [0, 0.5, 1]);

  // Tint overlays
  const redTint = useTransform(
    springX,
    [-200, -100, 0],
    ["rgba(26,26,26,0.15)", "rgba(26,26,26,0.08)", "rgba(26,26,26,0)"]
  );
  const greenTint = useTransform(
    springX,
    [0, 100, 200],
    ["rgba(199,120,102,0)", "rgba(199,120,102,0.08)", "rgba(199,120,102,0.15)"]
  );

  const { user } = candidate;

  // Primary teaching skill for hero image
  const primaryTeachSkill = user.skills_teach[0];
  const primarySkillId = primaryTeachSkill?.skill_id || "";
  const heroGradient = getSkillGradient(primarySkillId);

  // Find matching skill — what they teach that you want to learn
  const userLearnIds = new Set(
    currentUser.skills_learn.map((s) => s.skill_id)
  );
  const matchingSkill = user.skills_teach.find((s) =>
    userLearnIds.has(s.skill_id)
  );
  const matchingSkillId = matchingSkill?.skill_id || primarySkillId;
  const matchGradient = getSkillGradient(matchingSkillId);

  // Verification badge
  const highestTier = Object.values(user.verifications || {}).reduce(
    (best, tier) => {
      const rank = { unverified: 0, evidence: 1, hadi_tested: 2, ata_certified: 3 };
      return (rank[tier as keyof typeof rank] || 0) >
        (rank[best as keyof typeof rank] || 0)
        ? tier
        : best;
    },
    "unverified"
  );
  const verificationBadge: Record<string, string> = {
    evidence: "📋",
    hadi_tested: "🧪 Hadi Tested",
    ata_certified: "✅ Certified",
  };

  // Skill emoji from database
  const skillData = getSkillById(primarySkillId);
  const skillEmoji = skillData?.emoji || "🎯";

  // Skill image URL
  const heroImageUrl = getSkillImageUrl(primarySkillId);

  function handleDragEnd(_: unknown, info: PanInfo) {
    const velocity = info.velocity.x;
    const offset = info.offset.x;

    if (offset > SWIPE_THRESHOLD || velocity > 500) {
      onSwipe(candidate, "right");
    } else if (offset < -SWIPE_THRESHOLD || velocity < -500) {
      onSwipe(candidate, "left");
    }
  }

  return (
    <motion.div
      className={`absolute inset-0 ${isTop ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"}`}
      style={
        isTop
          ? { x: springX, rotate, scale }
          : { scale: 0.95, opacity: 0.3 }
      }
      drag={isTop ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      onDragEnd={isTop ? handleDragEnd : undefined}
    >
      <div className="h-full rounded-3xl overflow-hidden shadow-sm border border-black/5 bg-cream flex flex-col relative">
        {/* Tint overlays */}
        <motion.div
          className="absolute inset-0 z-20 pointer-events-none rounded-3xl"
          style={{ backgroundColor: redTint }}
        />
        <motion.div
          className="absolute inset-0 z-20 pointer-events-none rounded-3xl"
          style={{ backgroundColor: greenTint }}
        />

        {/* PASS indicator */}
        <motion.div
          className="absolute top-8 left-6 z-30 px-5 py-2.5 rounded-2xl border-[3px] border-charcoal text-charcoal text-xl font-black -rotate-12"
          style={{ opacity: passOpacity }}
        >
          PASS
        </motion.div>

        {/* MATCH indicator */}
        <motion.div
          className="absolute top-8 right-6 z-30 px-5 py-2.5 rounded-2xl border-[3px] border-terracotta text-terracotta text-xl font-black rotate-12"
          style={{ opacity: matchOpacity }}
        >
          MATCH!
        </motion.div>

        {/* ============================================ */}
        {/* SECTION 1: Hero Skill Image (50%) */}
        {/* ============================================ */}
        <div className="relative flex-[5] overflow-hidden">
          {/* Gradient fallback */}
          <div
            className="absolute inset-0"
            style={{ background: heroGradient }}
          />
          {/* Real skill image */}
          <Image
            src={heroImageUrl}
            alt={primaryTeachSkill?.skill_name || "Skill"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 400px"
            priority={isTop}
          />
          {/* Warm tint overlay for brand consistency */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(26,26,26,0.1) 0%, rgba(26,26,26,0.4) 100%)",
            }}
          />

          {/* Skill emoji badge */}
          <div className="absolute top-4 left-4 z-10">
            <span className="text-3xl drop-shadow-lg">{skillEmoji}</span>
          </div>

          {/* Skill name overlay bottom-left */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-5 pt-16">
            <p className="text-white/70 text-xs font-medium uppercase tracking-wider mb-1">
              Can teach you
            </p>
            <h3 className="text-white text-2xl font-bold drop-shadow-sm">
              {primaryTeachSkill?.skill_name || "Skill"}
            </h3>
            {user.skills_teach.length > 1 && (
              <p className="text-white/60 text-sm mt-1">
                +{user.skills_teach.length - 1} more skill
                {user.skills_teach.length > 2 ? "s" : ""}
              </p>
            )}
          </div>
        </div>

        {/* ============================================ */}
        {/* SECTION 2: User Profile Info (30%) */}
        {/* ============================================ */}
        <div className="flex-[3] p-5 flex gap-4">
          {/* Profile photo */}
          <div className="shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-charcoal flex items-center justify-center text-cream text-2xl font-bold shadow-sm">
              {user.name[0]}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold truncate">{user.name}</h2>
              {highestTier !== "unverified" && (
                <span className="text-xs px-2 py-0.5 bg-amber-50 text-amber-700 rounded-full border border-amber-200 shrink-0">
                  {verificationBadge[highestTier]}
                </span>
              )}
            </div>

            <p className="text-gray-400 text-sm mt-1 line-clamp-2">
              {user.bio || "Ready to trade skills and grow together"}
            </p>

            {/* Badges */}
            {user.badges.length > 0 && (
              <div className="flex gap-1.5 mt-2">
                {user.badges.map((badge) => (
                  <span
                    key={badge}
                    className="text-xs px-2 py-0.5 bg-purple-50 text-purple-600 rounded-full"
                  >
                    {badge === "ata_adept" ? "At\u0101 Adept" : "Hadi Honored"}
                  </span>
                ))}
              </div>
            )}

            {/* What they want to learn */}
            {user.skills_learn.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {user.skills_learn.slice(0, 3).map((skill) => (
                  <span
                    key={skill.skill_id}
                    className="text-xs px-2 py-0.5 bg-charcoal/5 text-charcoal rounded-full"
                  >
                    wants {skill.skill_name}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ============================================ */}
        {/* SECTION 3: Matching Skill (20%) */}
        {/* ============================================ */}
        <div className="flex-[2] border-t border-black/5 px-5 py-3 flex items-center gap-4 bg-black/[0.02]">
          {/* Matching skill thumbnail */}
          <div
            className="w-14 h-14 rounded-xl shrink-0 overflow-hidden shadow-sm relative"
            style={{ background: matchGradient }}
          >
            <Image
              src={getSkillImageUrl(matchingSkillId)}
              alt={matchingSkill?.skill_name || "Skill"}
              fill
              className="object-cover"
              sizes="56px"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
              <span className="text-xl drop-shadow-sm">
                {getSkillById(matchingSkillId)?.emoji || "🎯"}
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
              You can learn from them
            </p>
            <p className="font-medium text-sm truncate">
              {matchingSkill?.skill_name || primaryTeachSkill?.skill_name || "Skill Exchange"}
            </p>

            {/* Compatibility bar */}
            <div className="flex items-center gap-2 mt-1.5">
              <div className="flex-1 h-1.5 bg-black/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "linear-gradient(90deg, #1A1A1A, #C77866)" }}
                  initial={{ width: 0 }}
                  animate={{
                    width: `${Math.round(candidate.compatibility_score * 100)}%`,
                  }}
                  transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs font-bold text-charcoal shrink-0">
                {Math.round(candidate.compatibility_score * 100)}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
