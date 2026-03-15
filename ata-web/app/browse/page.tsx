"use client";

import { useState, useRef, useMemo, useCallback } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SkillConstellation } from "@/components/SkillConstellation";
import type { ConstellationUser } from "@/components/SkillConstellation";

// ─── DATA ─────────────────────────────────────────────────────

const CAT_COLOR: Record<string, string> = {
  creative: "#C4956A", tech: "#7AA8C4", music: "#9B7BB8",
  culinary: "#C4A055", wellness: "#8AB89A", craft: "#B0906A", default: "#A09080",
};

const CAT_BG: Record<string, string> = {
  creative: "linear-gradient(160deg, #2C1810 0%, #6B3520 40%, #C4956A 100%)",
  tech:     "linear-gradient(160deg, #0a1a2e 0%, #1a4060 40%, #7AA8C4 100%)",
  music:    "linear-gradient(160deg, #1a0a2e 0%, #4a2070 40%, #9B7BB8 100%)",
  culinary: "linear-gradient(160deg, #1a0e00 0%, #5a3a10 40%, #C4A055 100%)",
  wellness: "linear-gradient(160deg, #0a1e10 0%, #2a5a30 40%, #8AB89A 100%)",
  default:  "linear-gradient(160deg, #101010 0%, #303030 40%, #A09080 100%)",
};

interface Skill { name: string; level: string; cat: string; }
interface Credential { title: string; institution: string; year: string; }
interface Review { author: string; rating: number; text: string; date: string; }

interface InstructorUser {
  id: string;
  name: string;
  handle: string;
  location: string;
  about: string;
  teach: Skill[];
  learn: Skill[];
  credentials: Credential[];
  linkedin: string;
  cv: string;
  rating: number;
  sessions: number;
  reviews: Review[];
  catColor: string;
  bgStyle: string;
}

const USERS: InstructorUser[] = [
  {
    id: "u1", name: "Zara Mendez", handle: "@zaramendez", location: "London, UK",
    about: "Photographer and visual artist obsessed with the intersection of light, texture, and human emotion. I\u2019ve spent 8 years documenting people across 30 countries. I believe photography is the fastest way to understand a culture \u2014 and I want to learn music theory to understand rhythm the same way.",
    teach: [
      { name: "Photography", level: "Expert", cat: "creative" },
      { name: "Visual Design", level: "Advanced", cat: "creative" },
    ],
    learn: [{ name: "Piano", level: "Beginner", cat: "music" }],
    credentials: [
      { title: "BA Fine Art Photography", institution: "Central Saint Martins", year: "2018" },
      { title: "Adobe Certified Expert", institution: "Adobe", year: "2020" },
    ],
    linkedin: "linkedin.com/in/zaramendez", cv: "zaramendez-cv.pdf",
    rating: 4.9, sessions: 142,
    reviews: [
      { author: "Kai T.", rating: 5, text: "Zara completely changed how I see composition. Her feedback is precise, warm, and deeply experienced. I went from knowing nothing to shooting confidently in 6 sessions.", date: "Jan 2026" },
      { author: "Lena P.", rating: 5, text: "The best teacher I\u2019ve had on this platform. She adapts to your level immediately and makes you feel capable from the first minute.", date: "Dec 2025" },
      { author: "Marcus B.", rating: 5, text: "Extraordinary. I hired a professional photographer after our sessions and realised I knew more than them in certain areas.", date: "Nov 2025" },
    ],
    catColor: "#C4956A",
    bgStyle: "linear-gradient(160deg, #2C1810 0%, #6B3520 40%, #C4956A 100%)",
  },
  {
    id: "u2", name: "Kai Tanaka", handle: "@kaitanaka", location: "Tokyo / Berlin",
    about: "Classical guitarist turned composer. I studied at the Tokyo College of Music and have been writing film scores for the past five years. Music theory is my native language \u2014 I can teach you to hear the world differently. Looking to learn Python so I can build generative music tools.",
    teach: [
      { name: "Guitar", level: "Expert", cat: "music" },
      { name: "Music Theory", level: "Expert", cat: "music" },
      { name: "Composing", level: "Advanced", cat: "music" },
    ],
    learn: [{ name: "Python", level: "Beginner", cat: "tech" }],
    credentials: [
      { title: "BM Classical Guitar", institution: "Tokyo College of Music", year: "2017" },
      { title: "Film Scoring Certificate", institution: "Berklee Online", year: "2019" },
    ],
    linkedin: "linkedin.com/in/kaitanaka-music", cv: "kai-tanaka-composer.pdf",
    rating: 4.8, sessions: 89,
    reviews: [
      { author: "Zara M.", rating: 5, text: "I knew nothing about music theory and now I understand why certain photographs feel rhythmic. Kai teaches in metaphors that actually land.", date: "Feb 2026" },
      { author: "Diana H.", rating: 5, text: "Patient, precise, and genuinely brilliant. Rare combination.", date: "Jan 2026" },
    ],
    catColor: "#9B7BB8",
    bgStyle: "linear-gradient(160deg, #1a0a2e 0%, #4a2070 40%, #9B7BB8 100%)",
  },
  {
    id: "u3", name: "Lena Papadopoulos", handle: "@lenapapadopoulos", location: "Athens, Greece",
    about: "Third-generation chef trained in classical Italian technique and modern Greek cuisine. I run supper clubs in Athens and consult for restaurants in London. Food is culture, memory, and love \u2014 I want to learn food photography so what I make gets the visual justice it deserves.",
    teach: [
      { name: "Italian Cooking", level: "Expert", cat: "culinary" },
      { name: "Nutrition Science", level: "Advanced", cat: "culinary" },
    ],
    learn: [{ name: "Photography", level: "Beginner", cat: "creative" }],
    credentials: [
      { title: "Diploma in Culinary Arts", institution: "Le Cordon Bleu Athens", year: "2016" },
      { title: "Nutrition & Dietetics", institution: "University of Athens", year: "2014" },
    ],
    linkedin: "linkedin.com/in/lena-papadopoulos-chef", cv: "lena-chef-cv.pdf",
    rating: 5.0, sessions: 67,
    reviews: [
      { author: "Marcus B.", rating: 5, text: "I have eaten at Michelin-starred restaurants. Lena\u2019s teaching is that level. She doesn\u2019t just show you what to do \u2014 she explains the why behind every technique.", date: "Jan 2026" },
      { author: "Zara M.", rating: 5, text: "Perfect teacher. Warm, exact, endlessly patient.", date: "Dec 2025" },
    ],
    catColor: "#C4A055",
    bgStyle: "linear-gradient(160deg, #1a0e00 0%, #5a3a10 40%, #C4A055 100%)",
  },
];

const GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ─── HELPERS ──────────────────────────────────────────────────

function Stars({ rating }: { rating: number }) {
  return (
    <span className="tracking-wider text-terracotta">
      {"\u2605".repeat(Math.round(rating))}{"\u2606".repeat(5 - Math.round(rating))}
    </span>
  );
}

function toConstellation(user: InstructorUser): ConstellationUser {
  return {
    id: user.id,
    name: user.name,
    teachSkills: user.teach.map((s) => ({
      id: s.name.toLowerCase().replace(/\s+/g, "-"),
      name: s.name,
      category: s.cat,
      proficiency: s.level === "Expert" ? 0.95 : s.level === "Advanced" ? 0.75 : 0.5,
    })),
    learnSkills: user.learn.map((s) => ({
      id: s.name.toLowerCase().replace(/\s+/g, "-"),
      name: s.name,
      category: s.cat,
      proficiency: s.level === "Expert" ? 0.95 : s.level === "Advanced" ? 0.75 : 0.3,
    })),
  };
}

// ─── SWIPE CARD ────────────────────────────────────────────────

function SwipeCard({ user, onSwipe, isBack }: {
  user: InstructorUser;
  onSwipe: (dir: string) => void;
  isBack: boolean;
}) {
  const [drag, setDrag] = useState({ x: 0, dragging: false });
  const startX = useRef(0);
  const constellation = useMemo(() => toConstellation(user), [user]);

  function onPointerDown(e: React.PointerEvent) {
    startX.current = e.clientX;
    setDrag(d => ({ ...d, dragging: true }));
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: React.PointerEvent) {
    if (!drag.dragging) return;
    setDrag(d => ({ ...d, x: e.clientX - startX.current }));
  }
  function onPointerUp() {
    if (Math.abs(drag.x) > 100) onSwipe(drag.x > 0 ? "right" : "left");
    setDrag({ x: 0, dragging: false });
  }

  const rot = drag.x / 18;

  return (
    <div
      onPointerDown={isBack ? undefined : onPointerDown}
      onPointerMove={isBack ? undefined : onPointerMove}
      onPointerUp={isBack ? undefined : onPointerUp}
      className="absolute inset-0 select-none rounded-2xl overflow-hidden"
      style={{
        transform: `rotate(${rot}deg) scale(${isBack ? 0.96 : 1})`,
        opacity: isBack ? 0.35 : 1,
        transition: drag.dragging ? "none" : "transform 0.4s cubic-bezier(0.16,1,0.3,1), opacity 0.4s",
        cursor: isBack ? "default" : "grab",
        touchAction: "none",
      }}
    >
      {/* Swipe indicators */}
      {!isBack && (
        <>
          <div className="absolute top-9 left-6 z-20 border-2 border-white/70 px-4 py-1 -rotate-[10deg] text-white/85 text-[10px] lg:text-xs tracking-[4px] font-sans uppercase"
            style={{ opacity: Math.max(0, -drag.x / 100) }}>PASS</div>
          <div className="absolute top-9 right-6 z-20 border-2 border-white/70 px-4 py-1 rotate-[10deg] text-white/85 text-[10px] lg:text-xs tracking-[4px] font-sans uppercase"
            style={{ opacity: Math.max(0, drag.x / 100) }}>LEARN</div>
        </>
      )}

      {/* Card background */}
      <div className="absolute inset-0 overflow-hidden" style={{ background: user.bgStyle }}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }} />
        <div className="absolute inset-[30%_0_0_0] bg-gradient-to-b from-transparent to-black/85" />

        {/* Constellation behind content */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/4 opacity-30 pointer-events-none">
          <SkillConstellation user={constellation} size={320} animate={false} />
        </div>

        {/* Content */}
        <div className="absolute bottom-0 inset-x-0 p-7 lg:p-9">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="h-[1px] w-6" style={{ backgroundColor: user.catColor }} />
            <span className="font-sans text-[9px] lg:text-[10px] tracking-[3px] uppercase" style={{ color: user.catColor }}>
              {user.teach[0]?.name}
            </span>
          </div>

          <h2 className="font-display text-[28px] lg:text-[34px] font-normal text-white/90 tracking-tight leading-[1.05] mb-2">
            {user.name}
          </h2>

          <p className="text-white/35 text-[10px] lg:text-[11px] tracking-[2px] uppercase font-sans mb-4">
            {user.location}
          </p>

          <div className="flex gap-1.5 flex-wrap mb-4">
            {user.teach.map(s => (
              <span key={s.name} className="px-3 py-1 border border-white/15 text-white/60 text-[9px] lg:text-[10px] tracking-[2px] uppercase font-sans">
                {s.name}
              </span>
            ))}
          </div>

          <div className="h-[1px] bg-white/10 mb-3.5" />

          <div className="flex items-center gap-4">
            <Stars rating={user.rating} />
            <span className="text-white/30 text-[9px] lg:text-[10px] tracking-[2px] font-sans">
              {user.rating} &middot; {user.sessions} sessions
            </span>
          </div>
        </div>

        {/* Match % */}
        <div className="absolute top-6 right-6 text-right">
          <p className="text-white/20 text-[8px] tracking-[2px] font-sans mb-0.5">MATCH</p>
          <p className="text-white/75 text-[22px] lg:text-[26px] font-display">94%</p>
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE VIEW ─────────────────────────────────────────────

function ProfileView({ user, onBack }: { user: InstructorUser; onBack: () => void }) {
  const [activeTab, setActiveTab] = useState("about");
  const constellation = useMemo(() => toConstellation(user), [user]);

  return (
    <div className="min-h-screen overflow-y-auto bg-cream" style={{ WebkitOverflowScrolling: "touch" }}>
      {/* Hero */}
      <div className="h-[50vh] lg:h-[45vh] relative flex-shrink-0 overflow-hidden" style={{ background: user.bgStyle }}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }} />
        <div className="absolute inset-[40%_0_0_0] bg-gradient-to-b from-transparent to-black/80" />

        {/* Constellation */}
        <div className="absolute top-8 right-4 lg:right-12 opacity-50 pointer-events-none">
          <SkillConstellation user={constellation} size={140} animate={false} />
        </div>

        <button onClick={onBack} className="absolute top-5 left-5 lg:left-10 z-10 bg-black/20 backdrop-blur-md border border-white/15 text-white/80 text-xs px-3.5 py-2 font-sans tracking-wider hover:bg-black/30 transition-colors">
          &larr; Back
        </button>

        <div className="absolute bottom-7 left-6 lg:left-0 right-6 lg:right-0 lg:max-w-3xl lg:mx-auto lg:px-8">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="h-[1px] w-5" style={{ backgroundColor: user.catColor }} />
            <span className="text-[8.5px] lg:text-[10px] tracking-[3px] uppercase font-sans" style={{ color: user.catColor }}>{user.teach[0]?.name}</span>
          </div>
          <h1 className="font-display text-[32px] lg:text-[40px] font-normal text-white/92 tracking-tight mb-1">{user.name}</h1>
          <p className="text-white/40 text-[9.5px] lg:text-[11px] tracking-[2.5px] uppercase font-sans">
            {user.location} &middot; {user.handle}
          </p>
        </div>

        <div className="absolute top-6 right-6 lg:right-12 text-right">
          <p className="text-white/85 text-[24px] lg:text-[28px] font-display mb-0.5">{user.rating}</p>
          <Stars rating={user.rating} />
          <p className="text-white/30 text-[8px] lg:text-[9px] tracking-[2px] font-sans mt-0.5">{user.sessions} sessions</p>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="sticky top-0 z-20 bg-cream border-b border-charcoal/[0.07]">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 py-3 flex gap-2.5">
          <button className="flex-1 py-3.5 bg-charcoal text-cream text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:bg-charcoal/90 transition-colors">
            Book a Session
          </button>
          <button className="px-5 py-3.5 bg-transparent text-charcoal border-[1.5px] border-charcoal/20 text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:border-charcoal/40 transition-colors">
            Message
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-charcoal/[0.08] bg-cream">
        <div className="max-w-3xl mx-auto flex px-5 lg:px-8">
          {["about", "credentials", "reviews"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`py-3.5 mr-6 lg:mr-8 text-[8.5px] lg:text-[10px] tracking-[3px] uppercase font-sans transition-all border-b-[1.5px] ${activeTab === tab ? "text-charcoal border-terracotta" : "text-charcoal/30 border-transparent hover:text-charcoal/50"}`}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div className="max-w-3xl mx-auto px-6 lg:px-8 py-7 lg:py-10 pb-16">
        {activeTab === "about" && (
          <div className="flex flex-col gap-7 lg:gap-10">
            <p className="font-display text-[15px] lg:text-[17px] leading-[1.75] text-[#2C2C2C] italic">
              &ldquo;{user.about}&rdquo;
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
              <div className="p-4 lg:p-6 border border-charcoal/[0.08]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-3">Teaches</p>
                {user.teach.map(s => (
                  <div key={s.name} className="mb-1.5">
                    <p className="font-display text-sm lg:text-base text-charcoal">{s.name}</p>
                    <p className="text-[8px] lg:text-[9px] tracking-[2px] uppercase text-charcoal/35 font-sans">{s.level}</p>
                  </div>
                ))}
              </div>
              <div className="p-4 lg:p-6 border border-charcoal/[0.08]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-3">Learning</p>
                {user.learn.map(s => (
                  <div key={s.name} className="mb-1.5">
                    <p className="font-display text-sm lg:text-base text-charcoal">{s.name}</p>
                    <p className="text-[8px] lg:text-[9px] tracking-[2px] uppercase text-charcoal/35 font-sans">{s.level}</p>
                  </div>
                ))}
              </div>
              <div className="col-span-2 lg:col-span-1 p-4 lg:p-6 border border-charcoal/[0.08]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-3">Availability</p>
                <div className="flex gap-1.5 flex-wrap mb-2.5">
                  {["Mon", "Tue", "Thu", "Fri"].map(d => (
                    <span key={d} className="px-3.5 py-1.5 border border-charcoal/[0.12] text-[9px] lg:text-[10px] tracking-[2px] font-sans text-charcoal/55 uppercase">{d}</span>
                  ))}
                </div>
                <p className="text-[10px] lg:text-[11px] text-charcoal/40 font-sans tracking-wide">
                  Evenings (18:00&ndash;21:00 GMT) &middot; 30 min sessions
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "credentials" && (
          <div className="flex flex-col">
            <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-4">Education & Certifications</p>
            {user.credentials.map((c, i) => (
              <div key={i} className="py-5 lg:py-6 border-b border-charcoal/[0.07] flex gap-4 lg:gap-6">
                <span className="text-[9px] lg:text-[10px] text-charcoal/30 font-sans tracking-wider min-w-[36px] lg:min-w-[48px] pt-0.5">{c.year}</span>
                <div>
                  <p className="font-display text-[15px] lg:text-[17px] text-charcoal mb-0.5">{c.title}</p>
                  <p className="text-[9.5px] lg:text-[11px] text-charcoal/45 font-sans tracking-wide">{c.institution}</p>
                </div>
              </div>
            ))}

            {user.linkedin && (
              <div className="py-6 border-b border-charcoal/[0.07]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-2.5">LinkedIn</p>
                <span className="font-display text-sm lg:text-base text-charcoal underline underline-offset-4 decoration-charcoal/20">
                  {user.linkedin}
                </span>
              </div>
            )}

            {user.cv && (
              <div className="py-6 border-b border-charcoal/[0.07]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-3.5">CV / Portfolio</p>
                <button className="flex items-center gap-2.5 px-4 py-3.5 border border-charcoal/[0.12] hover:border-charcoal/25 transition-colors">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-charcoal/50">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span className="text-[9px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/60">{user.cv}</span>
                  <span className="text-[9px] lg:text-[10px] tracking-wider text-terracotta font-sans ml-auto">Download</span>
                </button>
              </div>
            )}

            <div className="mt-2 p-4 lg:p-5 bg-terracotta/[0.06] border border-terracotta/15 flex items-center gap-3">
              <div className="w-7 h-7 rounded-full border border-terracotta/40 flex items-center justify-center text-terracotta text-xs shrink-0">H</div>
              <div>
                <p className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase text-terracotta font-sans mb-0.5">H&#257;d&#299; Verified</p>
                <p className="text-[10px] lg:text-[11px] text-charcoal/50 font-sans">Skill test passed &middot; {user.teach[0]?.level}</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="flex flex-col">
            <div className="flex items-center gap-5 lg:gap-8 pb-6 border-b border-charcoal/[0.07] mb-6">
              <div>
                <p className="font-display text-[52px] lg:text-[60px] text-charcoal leading-none">{user.rating}</p>
                <Stars rating={user.rating} />
                <p className="text-[9px] lg:text-[10px] text-charcoal/40 font-sans mt-1 tracking-wider">{user.reviews.length} reviews &middot; {user.sessions} sessions</p>
              </div>
              <div className="flex-1 flex flex-col gap-1.5">
                {[5, 4, 3].map(n => (
                  <div key={n} className="flex items-center gap-2">
                    <span className="text-[8px] lg:text-[9px] text-charcoal/35 font-sans w-1.5">{n}</span>
                    <div className="flex-1 h-0.5 bg-charcoal/[0.07] relative">
                      <div className="absolute inset-y-0 left-0 bg-terracotta" style={{ width: n === 5 ? "90%" : n === 4 ? "8%" : "2%" }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:grid lg:grid-cols-2 lg:gap-6">
              {user.reviews.map((r, i) => (
                <div key={i} className="py-5 border-b border-charcoal/[0.06] lg:border-b-0 lg:p-5 lg:border lg:border-charcoal/[0.08]">
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-[30px] h-[30px] rounded-full bg-charcoal/[0.07] flex items-center justify-center font-display text-[13px] text-charcoal">
                        {r.author.charAt(0)}
                      </div>
                      <div>
                        <p className="font-display text-[13px] lg:text-[14px] text-charcoal">{r.author}</p>
                        <Stars rating={r.rating} />
                      </div>
                    </div>
                    <span className="text-[8.5px] lg:text-[9px] text-charcoal/30 font-sans tracking-wider">{r.date}</span>
                  </div>
                  <p className="font-display text-[13.5px] lg:text-[14.5px] leading-[1.7] text-charcoal/70 italic">
                    &ldquo;{r.text}&rdquo;
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MATCH OVERLAY ─────────────────────────────────────────────

function MatchOverlay({ user, onClose }: { user: InstructorUser; onClose: () => void }) {
  const constellation = useMemo(() => toConstellation(user), [user]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
      style={{ backgroundColor: "#0a0a0f" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <p className="text-white/20 text-[8px] lg:text-[10px] tracking-[5px] uppercase font-sans mb-2">
        It&apos;s a match
      </p>
      <h2 className="font-display text-[28px] lg:text-[36px] text-white/85 tracking-tight mb-1.5">
        You & {user.name}
      </h2>
      <p className="text-white/25 text-[10px] lg:text-xs tracking-wider font-sans mb-10">
        can teach each other
      </p>

      <div className="mb-10 opacity-90">
        <SkillConstellation user={constellation} size={180} animate />
      </div>

      <div className="flex flex-col gap-2.5 w-[260px] lg:w-[300px]">
        <button className="py-4 bg-terracotta text-cream text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:bg-terracotta/90 transition-colors">
          Connect Now
        </button>
        <button onClick={onClose} className="py-4 bg-transparent border border-white/10 text-white/35 text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:text-white/60 transition-colors">
          Keep Swiping
        </button>
      </div>
    </motion.div>
  );
}

// ─── SWIPE VIEW ────────────────────────────────────────────────

function SwipeView({ onViewProfile, onMatch }: {
  onViewProfile: (u: InstructorUser) => void;
  onMatch: (u: InstructorUser) => void;
}) {
  const [idx, setIdx] = useState(0);

  const handleSwipe = useCallback((dir: string) => {
    if (dir === "right") onMatch(USERS[idx % USERS.length]);
    setIdx(i => i + 1);
  }, [idx, onMatch]);

  const current = USERS[idx % USERS.length];
  const next = USERS[(idx + 1) % USERS.length];

  return (
    <div className="min-h-screen flex flex-col bg-cream">
      {/* Top bar */}
      <div className="shrink-0 border-b border-charcoal/[0.06]">
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-4 flex items-center justify-between">
          <Link href="/" className="font-display text-xl text-charcoal">at&#257;</Link>
          <div className="flex">
            <button className="px-3.5 lg:px-5 py-1.5 text-[8.5px] lg:text-[10px] tracking-[2.5px] uppercase font-sans transition-all border-b-[1.5px] text-terracotta border-terracotta">
              skill
            </button>
            <Link href="/discover" className="px-3.5 lg:px-5 py-1.5 text-[8.5px] lg:text-[10px] tracking-[2.5px] uppercase font-sans transition-all border-b-[1.5px] text-charcoal/30 border-transparent hover:text-charcoal/50">
              discover
            </Link>
            <Link href="/career" className="px-3.5 lg:px-5 py-1.5 text-[8.5px] lg:text-[10px] tracking-[2.5px] uppercase font-sans transition-all border-b-[1.5px] text-charcoal/30 border-transparent hover:text-charcoal/50">
              career
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/discover" className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block">
              Discover
            </Link>
            <Link href="/discover" className="p-1">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-charcoal/40">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
            </Link>
            <div className="border-l border-charcoal/10 h-5 mx-2" />
            <Link href="/login" className="text-[8.5px] lg:text-[10px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block">
              Sign In
            </Link>
            <Link href="/register" className="px-3.5 py-2 bg-charcoal text-cream text-[8px] lg:text-[9px] tracking-[2.5px] uppercase font-sans hover:bg-charcoal/90 transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </div>

      {/* Card + Actions */}
      <div className="flex-1 flex flex-col items-center justify-center py-4 lg:py-8 px-4">
        {/* Card */}
        <div className="relative w-full max-w-[400px] lg:max-w-[440px] aspect-[3/4]">
          <SwipeCard key={next.id + "bg"} user={next} onSwipe={() => {}} isBack />
          <SwipeCard key={current.id + idx} user={current} onSwipe={handleSwipe} isBack={false} />

          <button onClick={() => onViewProfile(current)} className="absolute bottom-5 right-5 z-30 bg-cream/15 backdrop-blur-md border border-white/20 text-white/70 text-[8px] lg:text-[9px] tracking-[2.5px] uppercase font-sans px-3.5 py-2 hover:bg-cream/25 transition-colors">
            View Profile &rarr;
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-center gap-4 lg:gap-5 mt-5 lg:mt-8">
          <button onClick={() => handleSwipe("left")} className="w-[52px] h-[52px] lg:w-[56px] lg:h-[56px] rounded-full border-[1.5px] border-charcoal/15 flex items-center justify-center text-charcoal/40 text-lg hover:border-charcoal/30 hover:text-charcoal/60 transition-colors">
            &times;
          </button>
          <button onClick={() => handleSwipe("right")} className="w-16 h-16 lg:w-[72px] lg:h-[72px] rounded-full border-[1.5px] border-terracotta flex items-center justify-center text-terracotta text-xl hover:bg-terracotta/5 transition-colors">
            &hearts;
          </button>
          <button className="w-[52px] h-[52px] lg:w-[56px] lg:h-[56px] rounded-full border-[1.5px] border-charcoal/15 flex items-center justify-center text-charcoal/40 text-base hover:border-charcoal/30 transition-colors">
            &#8634;
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────

export default function BrowsePage() {
  const [view, setView] = useState<"swipe" | "profile">("swipe");
  const [profileUser, setProfileUser] = useState<InstructorUser | null>(null);
  const [matchUser, setMatchUser] = useState<InstructorUser | null>(null);

  return (
    <div className="min-h-screen bg-cream relative">
      {view === "swipe" && (
        <SwipeView
          onViewProfile={(u) => { setProfileUser(u); setView("profile"); }}
          onMatch={(u) => setMatchUser(u)}
        />
      )}
      {view === "profile" && profileUser && (
        <ProfileView user={profileUser} onBack={() => setView("swipe")} />
      )}

      <AnimatePresence>
        {matchUser && (
          <MatchOverlay user={matchUser} onClose={() => setMatchUser(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
