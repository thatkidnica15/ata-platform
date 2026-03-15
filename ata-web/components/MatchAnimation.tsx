"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { getSkillGradient } from "@/lib/skill-image-prompts";
import type { Match, User } from "@/lib/types";

interface MatchAnimationProps {
  match: Match;
  currentUser: User;
  onClose: () => void;
  onMessage: () => void;
}

type Phase = "freeze" | "expand" | "merge" | "reveal" | "actions";

export function MatchAnimation({
  match,
  currentUser,
  onClose,
  onMessage,
}: MatchAnimationProps) {
  const [phase, setPhase] = useState<Phase>("freeze");

  const otherUser =
    match.user1.id === currentUser.id ? match.user2 : match.user1;

  const myTeachSkill = currentUser.skills_teach[0]?.skill_name || "Your Skill";
  const theirTeachSkill = otherUser.skills_teach[0]?.skill_name || "Their Skill";

  const mySkillId = currentUser.skills_teach[0]?.skill_id || "";
  const theirSkillId = otherUser.skills_teach[0]?.skill_id || "";

  useEffect(() => {
    const timers = [
      setTimeout(() => setPhase("expand"), 200),
      setTimeout(() => setPhase("merge"), 700),
      setTimeout(() => setPhase("reveal"), 2700),
      setTimeout(() => setPhase("actions"), 3200),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
    >
      {/* Backdrop with blur */}
      <motion.div
        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      />

      {/* Confetti particles */}
      {phase === "reveal" || phase === "actions" ? (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 40 }).map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                backgroundColor: ["#FAF8F3", "#1A1A1A", "#C77866", "#C4A97D", "#5B7B5E"][
                  i % 5
                ],
              }}
              initial={{ y: -20, opacity: 1, scale: 1 }}
              animate={{
                y: window.innerHeight + 20,
                opacity: [1, 1, 0],
                rotate: Math.random() * 720,
                x: (Math.random() - 0.5) * 200,
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                delay: Math.random() * 1,
                ease: "easeIn",
              }}
            />
          ))}
        </div>
      ) : null}

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Image Merge Sequence */}
        <AnimatePresence mode="wait">
          {(phase === "freeze" || phase === "expand" || phase === "merge") && (
            <motion.div
              className="flex items-center justify-center gap-4"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 30 }}
            >
              {/* My skill image */}
              <motion.div
                className="relative rounded-2xl overflow-hidden shadow-2xl"
                style={{ background: getSkillGradient(mySkillId) }}
                animate={
                  phase === "merge"
                    ? { x: 60, rotate: 5, scale: 1.1 }
                    : { x: 0, rotate: -5, scale: 1 }
                }
                transition={{ duration: 1, ease: "easeInOut" }}
              >
                <div className="w-36 h-36 flex items-center justify-center">
                  <span className="text-5xl">
                    {currentUser.skills_teach[0]?.skill_name?.[0] || "🍒"}
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-black/40 backdrop-blur-sm px-3 py-1.5">
                  <p className="text-white text-xs font-medium truncate">
                    {myTeachSkill}
                  </p>
                </div>
                {/* Blend overlay on merge */}
                {phase === "merge" && (
                  <motion.div
                    className="absolute inset-0"
                    style={{ mixBlendMode: "screen" }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ duration: 1, delay: 0.5 }}
                  >
                    <div
                      className="w-full h-full"
                      style={{ background: getSkillGradient(theirSkillId) }}
                    />
                  </motion.div>
                )}
              </motion.div>

              {/* Merge particles */}
              {phase === "merge" && (
                <div className="absolute inset-0 pointer-events-none">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-1.5 h-1.5 rounded-full bg-white"
                      style={{
                        left: "50%",
                        top: "50%",
                      }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{
                        scale: [0, 1.5, 0],
                        opacity: [0, 1, 0],
                        x: Math.cos((i / 12) * Math.PI * 2) * 80,
                        y: Math.sin((i / 12) * Math.PI * 2) * 80,
                      }}
                      transition={{
                        duration: 1.5,
                        delay: 0.3 + i * 0.05,
                        ease: "easeOut",
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Their skill image */}
              <motion.div
                className="relative rounded-2xl overflow-hidden shadow-2xl"
                style={{ background: getSkillGradient(theirSkillId) }}
                animate={
                  phase === "merge"
                    ? { x: -60, rotate: -5, scale: 1.1 }
                    : { x: 0, rotate: 5, scale: 1 }
                }
                transition={{ duration: 1, ease: "easeInOut" }}
              >
                <div className="w-36 h-36 flex items-center justify-center">
                  <span className="text-5xl">
                    {otherUser.skills_teach[0]?.skill_name?.[0] || "👁️"}
                  </span>
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-black/40 backdrop-blur-sm px-3 py-1.5">
                  <p className="text-white text-xs font-medium truncate">
                    {theirTeachSkill}
                  </p>
                </div>
                {phase === "merge" && (
                  <motion.div
                    className="absolute inset-0"
                    style={{ mixBlendMode: "screen" }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ duration: 1, delay: 0.5 }}
                  >
                    <div
                      className="w-full h-full"
                      style={{ background: getSkillGradient(mySkillId) }}
                    />
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
          )}

          {/* Reveal Phase */}
          {(phase === "reveal" || phase === "actions") && (
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 100, damping: 30 }}
              className="text-center"
            >
              {/* Unified merged visual */}
              <motion.div
                className="w-40 h-40 mx-auto rounded-3xl overflow-hidden shadow-2xl mb-6 relative"
                style={{
                  background: `${getSkillGradient(mySkillId)}`,
                }}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background: getSkillGradient(theirSkillId),
                    mixBlendMode: "screen",
                    opacity: 0.7,
                  }}
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center">
                  <span className="text-6xl">✨</span>
                </div>
              </motion.div>

              <motion.h2
                className="text-3xl font-bold text-white mb-2"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                It&apos;s a Match!
              </motion.h2>

              <motion.p
                className="text-white/70 mb-8"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <span className="font-medium text-white">{otherUser.name}</span>{" "}
                can teach you{" "}
                <span className="font-medium text-terracotta">{theirTeachSkill}</span>
              </motion.p>

              {/* Profile cards side by side */}
              <motion.div
                className="flex gap-3 mb-8"
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <div className="flex-1 bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-charcoal mx-auto flex items-center justify-center text-white font-bold text-lg mb-2">
                    {currentUser.name[0]}
                  </div>
                  <p className="text-white text-sm font-medium">{currentUser.name}</p>
                  <p className="text-white/50 text-xs mt-1">
                    Teaches {myTeachSkill}
                  </p>
                </div>
                <div className="flex items-center">
                  <span className="text-2xl">🤝</span>
                </div>
                <div className="flex-1 bg-white/10 backdrop-blur rounded-2xl p-4 text-center">
                  <div className="w-12 h-12 rounded-full bg-charcoal mx-auto flex items-center justify-center text-white font-bold text-lg mb-2">
                    {otherUser.name[0]}
                  </div>
                  <p className="text-white text-sm font-medium">{otherUser.name}</p>
                  <p className="text-white/50 text-xs mt-1">
                    Teaches {theirTeachSkill}
                  </p>
                </div>
              </motion.div>

              {/* Action buttons */}
              {phase === "actions" && (
                <motion.div
                  className="space-y-3"
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <button
                    onClick={onMessage}
                    className="w-full py-4 rounded-2xl bg-charcoal text-cream font-medium text-lg hover:bg-charcoal/90 transition-all duration-700"
                  >
                    Send Message
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full py-4 rounded-2xl border border-white/20 text-white font-medium hover:bg-white/10 transition-all duration-700"
                  >
                    Keep Swiping
                  </button>
                  <button
                    onClick={onClose}
                    className="text-white/40 text-sm hover:text-white/60 transition-colors"
                  >
                    View Full Profile
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
