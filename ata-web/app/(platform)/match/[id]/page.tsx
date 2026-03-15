"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { getMatchByUser } from "@/lib/api";
import { getCurrentUser } from "@/lib/supabase";
import { getSkillGradient } from "@/lib/skill-image-prompt-generator";
import { getSkillById } from "@/lib/skills-database";
import type { User } from "@/lib/types";

// ============================================================
// GRAIN TEXTURE
// ============================================================

const GRAIN_STYLE = {
  backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
  backgroundSize: "150px 150px",
};

// ============================================================
// SKILL PANEL — Editorial gradient with skill name
// ============================================================

function SkillPanel({
  skillName,
  skillId,
  ownerName,
  label,
}: {
  skillName: string;
  skillId: string;
  ownerName: string;
  label: string;
}) {
  const skill = getSkillById(skillId);
  const catId = skill?.category_id || "niche";
  const gradient = getSkillGradient(catId);

  return (
    <div className="relative h-full overflow-hidden" style={{ background: gradient }}>
      <div
        className="absolute inset-0 opacity-[0.07] mix-blend-overlay"
        style={GRAIN_STYLE}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/30" />

      <div className="absolute top-5 left-5 flex items-center gap-2">
        <div className="h-[1px] w-5 bg-white/30" />
        <span className="text-white/40 uppercase tracking-[0.2em] text-[9px]">
          {label}
        </span>
      </div>

      <div className="absolute bottom-5 left-5 right-5">
        <p className="text-white/40 text-[10px] uppercase tracking-[0.15em] mb-1">
          {ownerName}
        </p>
        <h3 className="text-white text-2xl font-display font-bold leading-tight tracking-tight">
          {skillName}
        </h3>
      </div>
    </div>
  );
}

// ============================================================
// SESSION BOOKING MODAL
// ============================================================

function BookingModal({
  matchedUserName,
  onClose,
  onConfirm,
}: {
  matchedUserName: string;
  onClose: () => void;
  onConfirm: (dateTime: string) => void;
}) {
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [which, setWhich] = useState<"teach" | "learn">("learn");

  const times = [
    "09:00", "10:00", "11:00", "14:00", "15:00",
    "16:00", "18:00", "19:00", "20:00",
  ];

  const dates = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return {
      value: d.toISOString().split("T")[0],
      label: d.toLocaleDateString("en", {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    };
  });

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <motion.div
        className="relative w-full max-w-lg border-t border-white/[0.08]"
        style={{ backgroundColor: "#111111" }}
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 30, stiffness: 300 }}
      >
        {/* Handle */}
        <div className="flex justify-center pt-4 pb-2">
          <div className="w-10 h-[2px] bg-white/20 rounded-full" />
        </div>

        <div className="px-6 pb-10 pt-2 space-y-6">
          <div>
            <p className="text-white/30 uppercase tracking-[0.2em] text-[10px] mb-1">
              Book a session
            </p>
            <h3 className="text-white text-2xl font-display font-bold tracking-tight">
              With {matchedUserName}
            </h3>
          </div>

          {/* Teach or Learn first */}
          <div className="space-y-2">
            <p className="text-white/30 uppercase tracking-[0.15em] text-[9px]">
              First session type
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(["learn", "teach"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setWhich(t)}
                  className={`py-3 text-[10px] uppercase tracking-[0.15em] border transition-all ${
                    which === t
                      ? "border-terracotta text-terracotta"
                      : "border-white/10 text-white/30 hover:border-white/20"
                  }`}
                >
                  {t === "learn" ? "Learn from them" : "Teach them"}
                </button>
              ))}
            </div>
          </div>

          {/* Date */}
          <div className="space-y-2">
            <p className="text-white/30 uppercase tracking-[0.15em] text-[9px]">
              Choose date
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {dates.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setSelectedDate(d.value)}
                  className={`shrink-0 px-3 py-2 text-[10px] uppercase tracking-[0.1em] border transition-all ${
                    selectedDate === d.value
                      ? "border-terracotta text-terracotta"
                      : "border-white/10 text-white/30 hover:border-white/20"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time */}
          <div className="space-y-2">
            <p className="text-white/30 uppercase tracking-[0.15em] text-[9px]">
              Choose time
            </p>
            <div className="grid grid-cols-3 gap-2">
              {times.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTime(t)}
                  className={`py-2.5 text-[10px] uppercase tracking-[0.1em] border transition-all ${
                    selectedTime === t
                      ? "border-terracotta text-terracotta"
                      : "border-white/10 text-white/30 hover:border-white/20"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <button
            disabled={!selectedDate || !selectedTime}
            onClick={() => onConfirm(`${selectedDate}T${selectedTime}`)}
            className="w-full py-4 uppercase tracking-[0.2em] text-xs font-medium transition-all disabled:opacity-20"
            style={{ backgroundColor: "#C77866", color: "#FAF8F3" }}
          >
            Request Session
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ============================================================
// MAIN MATCH PAGE
// ============================================================

export default function MatchPage() {
  const { id } = useParams<{ id: string }>();
  const [showBooking, setShowBooking] = useState(false);
  const [sessionRequested, setSessionRequested] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "overview" | "sessions" | "notes"
  >("overview");

  const { data: matchData, isLoading: matchLoading } = useQuery({
    queryKey: ["match", id],
    queryFn: () => getMatchByUser(id),
  });

  const { data: currentUser } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  if (matchLoading || !currentUser) {
    return (
      <div className="h-screen bg-[#0D0D0D] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-white/20 uppercase tracking-[0.3em] text-[10px]"
        >
          Loading
        </motion.div>
      </div>
    );
  }

  // Determine the other user from the match data
  const matchedUser: User =
    matchData && matchData.user1_id === currentUser.id
      ? matchData.user2
      : matchData
        ? matchData.user1
        : ({
            id,
            name: "Your Match",
            email: "",
            avatar_url: null,
            bio: "",
            skills_teach: [],
            skills_learn: [],
            verifications: {},
            credibility_scores: {},
            badges: [],
            created_at: "",
          } as User);

  const theirSkill = matchedUser.skills_teach?.[0];
  const mySkill = currentUser.skills_teach?.[0];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "#0D0D0D" }}
    >
      {/* ─── HERO: Split skill gradients ─── */}
      <div className="h-[40vh] flex relative overflow-hidden">
        {/* Their skill — left */}
        <div className="flex-1">
          <SkillPanel
            skillName={theirSkill?.skill_name || "Their Skill"}
            skillId={theirSkill?.skill_id || ""}
            ownerName={matchedUser.name}
            label="They teach"
          />
        </div>

        {/* Center divider + match badge */}
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-px bg-white/10 z-10 flex items-center justify-center">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center"
            style={{
              backgroundColor: "#0D0D0D",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <span style={{ color: "#C77866", fontSize: "14px" }}>&#9825;</span>
          </div>
        </div>

        {/* My skill — right */}
        <div className="flex-1">
          <SkillPanel
            skillName={mySkill?.skill_name || "Your Skill"}
            skillId={mySkill?.skill_id || ""}
            ownerName="You"
            label="You teach"
          />
        </div>

        {/* Back button */}
        <Link
          href="/swipe"
          className="absolute top-5 left-5 z-20 text-white/40 hover:text-white/70 transition-colors"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M19 12H5M12 5l-7 7 7 7" />
          </svg>
        </Link>
      </div>

      {/* ─── MATCH HEADER ─── */}
      <div className="px-5 py-6 border-b border-white/5">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-[1px] w-6" style={{ backgroundColor: "#C77866" }} />
          <span
            className="text-[10px] uppercase tracking-[0.2em]"
            style={{ color: "#C77866" }}
          >
            Matched
          </span>
        </div>
        <h1 className="text-white text-3xl font-display font-bold tracking-tight">
          {matchedUser.name}
        </h1>
        {matchedUser.bio && (
          <p className="text-white/30 text-sm mt-2 font-light italic leading-relaxed">
            &ldquo;{matchedUser.bio}&rdquo;
          </p>
        )}

        {matchedUser.badges?.length > 0 && (
          <div className="flex gap-2 mt-3">
            {matchedUser.badges.map((badge) => (
              <span
                key={badge}
                className="text-[9px] uppercase tracking-[0.15em] px-2 py-1 border border-white/10 text-white/30"
              >
                {badge === "ata_adept" ? "At\u0101 Adept" : "Hadi Honored"}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* ─── TABS ─── */}
      <div className="flex border-b border-white/5">
        {(["overview", "sessions", "notes"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-4 uppercase tracking-[0.15em] text-[10px] transition-all border-b-2 ${
              activeTab === tab
                ? "border-terracotta text-white"
                : "border-transparent text-white/30 hover:text-white/50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* ─── TAB CONTENT ─── */}
      <div className="flex-1 px-5 py-6">
        {activeTab === "overview" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* The exchange */}
            <div className="space-y-3">
              <p className="text-white/30 uppercase tracking-[0.2em] text-[9px]">
                The exchange
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 border border-white/5">
                  <p className="text-white/30 text-[9px] uppercase tracking-[0.15em] mb-2">
                    You teach
                  </p>
                  <p className="text-white text-sm font-medium">
                    {mySkill?.skill_name || "\u2014"}
                  </p>
                  <p className="text-white/20 text-[10px] mt-1">
                    {getSkillById(mySkill?.skill_id || "")?.description || ""}
                  </p>
                </div>
                <div className="p-4 border border-white/5">
                  <p className="text-white/30 text-[9px] uppercase tracking-[0.15em] mb-2">
                    You learn
                  </p>
                  <p className="text-white text-sm font-medium">
                    {theirSkill?.skill_name || "\u2014"}
                  </p>
                  <p className="text-white/20 text-[10px] mt-1">
                    {getSkillById(theirSkill?.skill_id || "")?.description || ""}
                  </p>
                </div>
              </div>
            </div>

            {/* All their skills */}
            {matchedUser.skills_teach?.length > 1 && (
              <div className="space-y-3">
                <p className="text-white/30 uppercase tracking-[0.2em] text-[9px]">
                  {matchedUser.name} also teaches
                </p>
                <div className="flex flex-wrap gap-2">
                  {matchedUser.skills_teach.slice(1).map((s) => (
                    <span
                      key={s.skill_id}
                      className="text-[10px] uppercase tracking-[0.12em] px-3 py-1.5 border border-white/10 text-white/40"
                    >
                      {s.skill_name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hadi compatibility */}
            <div className="p-4 border border-white/5 space-y-3">
              <p className="text-white/30 uppercase tracking-[0.2em] text-[9px]">
                Hadi says
              </p>
              <p className="text-white/60 text-sm font-light leading-relaxed italic">
                &ldquo;You and {matchedUser.name} have complementary skill sets.
                {theirSkill && mySkill
                  ? ` Teaching ${mySkill.skill_name} while learning ${theirSkill.skill_name} creates a powerful knowledge exchange.`
                  : " This match has high learning potential."}
                &rdquo;
              </p>
            </div>
          </motion.div>
        )}

        {activeTab === "sessions" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {sessionRequested ? (
              <div className="p-6 border border-white/5 text-center space-y-2">
                <span style={{ color: "#C77866" }} className="text-2xl">
                  &#10003;
                </span>
                <p className="text-white text-sm">Session request sent</p>
                <p className="text-white/30 text-xs">
                  {matchedUser.name} will confirm within 24 hours
                </p>
              </div>
            ) : (
              <div className="p-6 border border-white/5 text-center space-y-4">
                <p className="text-white/30 text-xs uppercase tracking-[0.2em]">
                  No sessions yet
                </p>
                <p className="text-white/20 text-xs">
                  Book your first session to start learning
                </p>
              </div>
            )}

            <button
              onClick={() => setShowBooking(true)}
              className="w-full py-4 uppercase tracking-[0.2em] text-xs font-medium transition-all"
              style={{ backgroundColor: "#C77866", color: "#FAF8F3" }}
            >
              Book a Session
            </button>
          </motion.div>
        )}

        {activeTab === "notes" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <textarea
              placeholder="Notes about this exchange..."
              className="w-full h-40 bg-transparent border border-white/10 text-white/60 text-sm p-4 resize-none placeholder-white/20 focus:outline-none focus:border-white/20 font-light"
            />
            <p className="text-white/20 text-xs">
              Notes are private and only visible to you.
            </p>
          </motion.div>
        )}
      </div>

      {/* ─── BOTTOM ACTION BAR ─── */}
      <div
        className="shrink-0 px-5 py-5 border-t border-white/5 flex gap-3"
        style={{ backgroundColor: "#0D0D0D" }}
      >
        <Link
          href={`/messages/${id}`}
          className="flex-1 py-4 text-center uppercase tracking-[0.15em] text-[10px] border border-white/10 text-white/50 hover:border-white/20 hover:text-white/80 transition-all"
        >
          Message
        </Link>
        <button
          onClick={() => setShowBooking(true)}
          className="flex-1 py-4 text-center uppercase tracking-[0.15em] text-[10px] font-medium transition-all"
          style={{ backgroundColor: "#C77866", color: "#FAF8F3" }}
        >
          Book Session
        </button>
      </div>

      {/* ─── BOOKING MODAL ─── */}
      <AnimatePresence>
        {showBooking && (
          <BookingModal
            matchedUserName={matchedUser.name}
            onClose={() => setShowBooking(false)}
            onConfirm={(dateTime) => {
              console.log("Session requested:", dateTime);
              setSessionRequested(true);
              setShowBooking(false);
              setActiveTab("sessions");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
