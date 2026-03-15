"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { SkillConstellation } from "@/components/SkillConstellation";
import type { ConstellationUser } from "@/components/SkillConstellation";

// ─── COLOUR SYSTEM ────────────────────────────────────────────

const CAT_COLOR: Record<string, string> = {
  creative: "#C4956A", tech: "#7AA8C4", music: "#9B7BB8",
  culinary: "#C4A055", wellness: "#8AB89A", craft: "#B0906A",
  business: "#A89898", finance: "#7A9870", language: "#88A8C0",
  fitness: "#C47A70", default: "#A09080",
};

const CAT_BG: Record<string, string> = {
  creative: "linear-gradient(150deg,#2C1810,#6B3520,#C4956A)",
  tech:     "linear-gradient(150deg,#0a1a2e,#1a4060,#7AA8C4)",
  music:    "linear-gradient(150deg,#1a0a2e,#4a2070,#9B7BB8)",
  culinary: "linear-gradient(150deg,#1a0e00,#5a3a10,#C4A055)",
  wellness: "linear-gradient(150deg,#0a1e10,#2a5a30,#8AB89A)",
  business: "linear-gradient(150deg,#141010,#3a2828,#A89898)",
  finance:  "linear-gradient(150deg,#081408,#1a3a18,#7A9870)",
  language: "linear-gradient(150deg,#080e18,#1a2e50,#88A8C0)",
  fitness:  "linear-gradient(150deg,#1e0a08,#5a2018,#C47A70)",
  default:  "linear-gradient(150deg,#101010,#303030,#A09080)",
};

const GRAIN = `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

// ─── TYPES ────────────────────────────────────────────────────

interface SkillItem { id: string; name: string; cat: string; }
interface MySkill extends SkillItem { level: string; prof: number; }

interface SuggestedUser {
  id: string;
  name: string;
  location: string;
  teach: MySkill[];
  learn: MySkill[];
  rating: number;
  sessions: number;
  match: number;
  hadiNote: string;
  about?: string;
  credentials?: { title: string; institution: string; year: string }[];
  linkedin?: string;
  cv?: string;
  reviews?: { author: string; rating: number; text: string; date: string }[];
}

// ─── SKILL DATABASE ──────────────────────────────────────────

const ALL_SKILLS: SkillItem[] = [
  { id:"photography", name:"Photography", cat:"creative" },
  { id:"visual-design", name:"Visual Design", cat:"creative" },
  { id:"illustration", name:"Illustration", cat:"creative" },
  { id:"video-editing", name:"Video Editing", cat:"creative" },
  { id:"drawing", name:"Drawing", cat:"creative" },
  { id:"python", name:"Python", cat:"tech" },
  { id:"react", name:"React", cat:"tech" },
  { id:"web-dev", name:"Web Development", cat:"tech" },
  { id:"data-science", name:"Data Science", cat:"tech" },
  { id:"machine-learning", name:"Machine Learning", cat:"tech" },
  { id:"ux-design", name:"UX Design", cat:"tech" },
  { id:"piano", name:"Piano", cat:"music" },
  { id:"guitar", name:"Guitar", cat:"music" },
  { id:"music-theory", name:"Music Theory", cat:"music" },
  { id:"composing", name:"Composing", cat:"music" },
  { id:"singing", name:"Singing", cat:"music" },
  { id:"drums", name:"Drums", cat:"music" },
  { id:"italian-cooking", name:"Italian Cooking", cat:"culinary" },
  { id:"baking", name:"Artisan Baking", cat:"culinary" },
  { id:"nutrition", name:"Nutrition", cat:"culinary" },
  { id:"pastry", name:"Pastry Arts", cat:"culinary" },
  { id:"yoga", name:"Yoga", cat:"wellness" },
  { id:"meditation", name:"Meditation", cat:"wellness" },
  { id:"breathwork", name:"Breathwork", cat:"wellness" },
  { id:"copywriting", name:"Copywriting", cat:"business" },
  { id:"marketing", name:"Marketing", cat:"business" },
  { id:"public-speaking", name:"Public Speaking", cat:"business" },
  { id:"negotiation", name:"Negotiation", cat:"business" },
  { id:"investing", name:"Investing", cat:"finance" },
  { id:"trading", name:"Trading", cat:"finance" },
  { id:"spanish", name:"Spanish", cat:"language" },
  { id:"mandarin", name:"Mandarin", cat:"language" },
  { id:"french", name:"French", cat:"language" },
  { id:"japanese", name:"Japanese", cat:"language" },
  { id:"strength-training", name:"Strength Training", cat:"fitness" },
  { id:"boxing", name:"Boxing", cat:"fitness" },
  { id:"running", name:"Running", cat:"fitness" },
  { id:"swimming", name:"Swimming", cat:"fitness" },
];

const LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert"];

// ─── SUGGESTED MATCHES ────────────────────────────────────────

const SUGGESTED: SuggestedUser[] = [
  {
    id: "u1", name: "Zara Mendez", location: "London, UK",
    teach: [{ id: "photography", name: "Photography", cat: "creative", prof: 0.92, level: "Expert" }, { id: "visual-design", name: "Visual Design", cat: "creative", prof: 0.75, level: "Advanced" }],
    learn: [{ id: "piano", name: "Piano", cat: "music", prof: 0.3, level: "Beginner" }],
    rating: 4.9, sessions: 142, match: 96,
    hadiNote: "Zara\u2019s photography expertise perfectly complements your music skills. Her visual precision mirrors musical rhythm.",
    about: "Photographer and visual artist obsessed with the intersection of light, texture, and human emotion.",
    credentials: [{ title: "BA Fine Art Photography", institution: "Central Saint Martins", year: "2018" }],
    linkedin: "linkedin.com/in/zaramendez", cv: "zaramendez-cv.pdf",
    reviews: [{ author: "Kai T.", rating: 5, text: "Zara completely changed how I see composition. Her feedback is precise, warm, and deeply experienced.", date: "Jan 2026" }],
  },
  {
    id: "u2", name: "Kai Tanaka", location: "Tokyo / Berlin",
    teach: [{ id: "guitar", name: "Guitar", cat: "music", prof: 0.88, level: "Expert" }, { id: "music-theory", name: "Music Theory", cat: "music", prof: 0.80, level: "Advanced" }],
    learn: [{ id: "python", name: "Python", cat: "tech", prof: 0.3, level: "Beginner" }],
    rating: 4.8, sessions: 89, match: 91,
    hadiNote: "Kai teaches music theory with the same logical rigour you apply to code. Rare combination of analytical and creative thinking.",
    about: "Classical guitarist turned composer. Music theory is my native language.",
    credentials: [{ title: "BM Classical Guitar", institution: "Tokyo College of Music", year: "2017" }],
    reviews: [{ author: "Zara M.", rating: 5, text: "I knew nothing about music theory and now I understand why certain photographs feel rhythmic.", date: "Feb 2026" }],
  },
  {
    id: "u3", name: "Lena Papadopoulos", location: "Athens, Greece",
    teach: [{ id: "italian-cooking", name: "Italian Cooking", cat: "culinary", prof: 0.96, level: "Expert" }, { id: "nutrition", name: "Nutrition", cat: "culinary", prof: 0.70, level: "Advanced" }],
    learn: [{ id: "photography", name: "Photography", cat: "creative", prof: 0.4, level: "Beginner" }],
    rating: 5.0, sessions: 67, match: 88,
    hadiNote: "Lena\u2019s culinary mastery opens unexpected connections to your creative skills. Food and photography share the same grammar of light.",
    about: "Third-generation chef trained in classical Italian technique and modern Greek cuisine.",
    credentials: [{ title: "Diploma in Culinary Arts", institution: "Le Cordon Bleu Athens", year: "2016" }],
    reviews: [{ author: "Marcus B.", rating: 5, text: "I have eaten at Michelin-starred restaurants. Lena\u2019s teaching is that level.", date: "Jan 2026" }],
  },
  {
    id: "u4", name: "Marcus Bellamy", location: "New York, USA",
    teach: [{ id: "investing", name: "Investing", cat: "finance", prof: 0.85, level: "Expert" }, { id: "negotiation", name: "Negotiation", cat: "business", prof: 0.78, level: "Advanced" }],
    learn: [{ id: "spanish", name: "Spanish", cat: "language", prof: 0.35, level: "Beginner" }],
    rating: 4.7, sessions: 203, match: 84,
    hadiNote: "Marcus\u2019s finance background combined with your skills creates a powerful cross-disciplinary exchange. High career-growth potential.",
    about: "Investor and negotiation coach with 15 years on Wall Street.",
    credentials: [{ title: "MBA Finance", institution: "Columbia Business School", year: "2012" }],
    reviews: [{ author: "Diana H.", rating: 5, text: "Marcus breaks down complex financial concepts into clear, actionable knowledge.", date: "Jan 2026" }],
  },
];

// ─── HELPERS ──────────────────────────────────────────────────

function Stars({ rating, small }: { rating: number; small?: boolean }) {
  return <span className={`tracking-wider text-terracotta ${small ? "text-[10px]" : "text-[11px]"}`}>{"\u2605".repeat(Math.round(rating))}</span>;
}

function toConstellation(user: SuggestedUser): ConstellationUser {
  return {
    id: user.id, name: user.name,
    teachSkills: user.teach.map(s => ({ id: s.id, name: s.name, category: s.cat, proficiency: s.prof })),
    learnSkills: user.learn.map(s => ({ id: s.id, name: s.name, category: s.cat, proficiency: s.prof })),
  };
}

// ─── SKILL SEARCH MODAL ──────────────────────────────────────

function SkillSearchModal({ mode, existing, onAdd, onClose }: {
  mode: "teach" | "learn";
  existing: MySkill[];
  onAdd: (skills: MySkill[]) => void;
  onClose: () => void;
}) {
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<SkillItem[]>([]);
  const [levelMap, setLevelMap] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const existingIds = new Set(existing.map(s => s.id));
  const filtered = ALL_SKILLS.filter(s =>
    !existingIds.has(s.id) &&
    (q === "" || s.name.toLowerCase().includes(q.toLowerCase()) || s.cat.toLowerCase().includes(q.toLowerCase()))
  );
  const cats = Array.from(new Set(filtered.map(s => s.cat)));

  function toggleSkill(skill: SkillItem) {
    setSelected(prev => prev.find(s => s.id === skill.id) ? prev.filter(s => s.id !== skill.id) : [...prev, skill]);
    if (!levelMap[skill.id]) setLevelMap(m => ({ ...m, [skill.id]: "Intermediate" }));
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/50 backdrop-blur-sm flex items-end lg:items-center lg:justify-center">
      <div className="w-full lg:max-w-xl lg:rounded-xl bg-cream max-h-[82%] lg:max-h-[75vh] flex flex-col border-t lg:border border-charcoal/[0.08]">
        <div className="px-5 lg:px-7 pt-5 lg:pt-7 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <div>
              <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-1">
                {mode === "teach" ? "Add a skill you teach" : "Add a skill you want to learn"}
              </p>
              <h3 className="font-display text-xl lg:text-2xl text-charcoal font-normal">
                {mode === "teach" ? "What can you offer?" : "What do you want to learn?"}
              </h3>
            </div>
            <button onClick={onClose} className="text-charcoal/35 text-xl p-1 hover:text-charcoal/60 transition-colors">&times;</button>
          </div>

          <div className="relative mb-4">
            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8" className="text-charcoal/30" /><line x1="21" y1="21" x2="16.65" y2="16.65" className="text-charcoal/30" />
            </svg>
            <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} placeholder="Search skills..."
              className="w-full py-3 pl-10 pr-3.5 border border-charcoal/[0.12] bg-transparent font-display text-sm text-charcoal outline-none focus:border-charcoal/30 transition-colors" />
          </div>

          {selected.length > 0 && (
            <div className="flex gap-1.5 flex-wrap mb-3">
              {selected.map(s => (
                <div key={s.id} className="flex items-center gap-1.5 px-2.5 py-1" style={{ backgroundColor: (CAT_COLOR[s.cat] || CAT_COLOR.default) + "18", border: `1px solid ${CAT_COLOR[s.cat] || CAT_COLOR.default}40` }}>
                  <select value={levelMap[s.id] || "Intermediate"} onChange={e => setLevelMap(m => ({ ...m, [s.id]: e.target.value }))}
                    className="border-none bg-transparent text-[8px] tracking-wider font-sans cursor-pointer p-0" style={{ color: CAT_COLOR[s.cat] || CAT_COLOR.default }}>
                    {LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <span className="text-[9px] text-charcoal/60 font-sans">&middot;</span>
                  <span className="text-[9px] text-charcoal/70 font-sans">{s.name}</span>
                  <button onClick={() => toggleSkill(s)} className="text-charcoal/35 text-[10px] pl-0.5">&times;</button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="overflow-y-auto flex-1 px-5 lg:px-7">
          {cats.map(cat => (
            <div key={cat}>
              <p className="text-[7.5px] lg:text-[8.5px] tracking-[3px] uppercase text-charcoal/25 font-sans my-4 sticky top-0 bg-cream py-1">{cat}</p>
              {filtered.filter(s => s.cat === cat).map(skill => {
                const isSel = selected.find(s => s.id === skill.id);
                return (
                  <button key={skill.id} onClick={() => toggleSkill(skill)}
                    className="w-full flex items-center justify-between px-3.5 py-3 text-left transition-all hover:bg-charcoal/[0.02]"
                    style={{ border: `1px solid ${isSel ? (CAT_COLOR[skill.cat] || CAT_COLOR.default) + "40" : "transparent"}`, backgroundColor: isSel ? (CAT_COLOR[skill.cat] || CAT_COLOR.default) + "0D" : "transparent" }}>
                    <span className="font-display text-sm" style={{ color: isSel ? CAT_COLOR[skill.cat] || CAT_COLOR.default : "#1A1A1A" }}>{skill.name}</span>
                    <div className="w-[18px] h-[18px] rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-all"
                      style={{ borderColor: isSel ? CAT_COLOR[skill.cat] || CAT_COLOR.default : "rgba(26,26,26,0.2)", backgroundColor: isSel ? CAT_COLOR[skill.cat] || CAT_COLOR.default : "transparent" }}>
                      {isSel && <span className="text-white text-[10px] leading-none">&check;</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {selected.length > 0 && (
          <div className="px-5 lg:px-7 py-4 shrink-0 border-t border-charcoal/[0.07]">
            <button onClick={() => { onAdd(selected.map(s => ({ ...s, level: levelMap[s.id] || "Intermediate", prof: 0.5 }))); onClose(); }}
              className="w-full py-4 bg-charcoal text-cream text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:bg-charcoal/90 transition-colors">
              Add {selected.length} skill{selected.length > 1 ? "s" : ""}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── MATCH CARD ──────────────────────────────────────────────

function MatchCard({ user, rank, onViewProfile }: {
  user: SuggestedUser; rank: number; onViewProfile: (u: SuggestedUser) => void;
}) {
  const topSkill = user.teach[0];
  const bg = CAT_BG[topSkill?.cat] || CAT_BG.default;
  const accent = CAT_COLOR[topSkill?.cat] || CAT_COLOR.default;
  const isFeatured = rank === 0;
  const constellation = useMemo(() => toConstellation(user), [user]);

  return (
    <div onClick={() => onViewProfile(user)}
      className={`relative cursor-pointer overflow-hidden shrink-0 transition-transform hover:scale-[1.01] ${isFeatured ? "md:col-span-2" : ""}`}
      style={{ height: isFeatured ? "220px" : "140px", minHeight: isFeatured ? undefined : "140px" }}>
      <div className="absolute inset-0" style={{ background: bg }}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)" }} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 60%)" }} />
      </div>

      <div className="absolute top-3.5 right-3.5">
        <p className="text-white/20 text-[7px] lg:text-[8px] tracking-[2px] font-sans text-right mb-0.5">MATCH</p>
        <p className="font-display text-[22px] lg:text-[24px] text-white/85 text-right leading-none">{user.match}%</p>
      </div>

      {isFeatured && (
        <div className="absolute top-2.5 right-14 opacity-70 pointer-events-none">
          <SkillConstellation user={constellation} size={80} animate={false} />
        </div>
      )}

      <div className="absolute bottom-0 inset-x-0" style={{ padding: isFeatured ? "18px 20px" : "14px 16px" }}>
        {isFeatured && (
          <div className="flex items-start gap-2 mb-3">
            <div className="w-[18px] h-[18px] rounded-full border border-terracotta/50 flex items-center justify-center shrink-0 mt-0.5">
              <span className="text-terracotta text-[8px]">H</span>
            </div>
            <p className="font-display text-[11.5px] lg:text-[12.5px] text-white/50 leading-relaxed italic">
              &ldquo;{user.hadiNote}&rdquo;
            </p>
          </div>
        )}

        <div className="flex items-center gap-2 mb-1.5">
          <div className="h-[1px] w-4" style={{ backgroundColor: accent }} />
          <span className="text-[7.5px] lg:text-[8.5px] tracking-[2.5px] uppercase font-sans" style={{ color: accent }}>
            {user.teach.map(s => s.name).join(" \u00B7 ")}
          </span>
        </div>

        <div className="flex items-baseline gap-2.5">
          <h3 className={`font-display text-white/90 font-normal tracking-tight ${isFeatured ? "text-2xl" : "text-lg"}`}>{user.name}</h3>
          <span className="text-[9px] lg:text-[10px] text-white/30 font-sans tracking-wider">{user.location}</span>
        </div>

        <div className="flex items-center gap-3 mt-1.5">
          <Stars rating={user.rating} small />
          <span className="text-[8.5px] lg:text-[9.5px] text-white/30 font-sans">{user.rating} &middot; {user.sessions} sessions</span>
          {!isFeatured && <span className="text-[8px] lg:text-[9px] text-white/20 font-sans ml-auto">Tap to view &rarr;</span>}
        </div>
      </div>
    </div>
  );
}

// ─── PROFILE VIEW ────────────────────────────────────────────

function ProfileView({ user, onBack }: { user: SuggestedUser; onBack: () => void }) {
  const [tab, setTab] = useState("about");
  const constellation = useMemo(() => toConstellation(user), [user]);
  const bg = CAT_BG[user.teach[0]?.cat] || CAT_BG.default;
  const accent = CAT_COLOR[user.teach[0]?.cat] || CAT_COLOR.default;

  return (
    <div className="min-h-screen overflow-y-auto bg-cream" style={{ WebkitOverflowScrolling: "touch" }}>
      <div className="h-[45vh] lg:h-[40vh] relative shrink-0 overflow-hidden" style={{ background: bg }}>
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }} />
        <div className="absolute inset-[35%_0_0_0] bg-gradient-to-b from-transparent to-black/80" />
        <button onClick={onBack} className="absolute top-5 left-5 lg:left-10 z-10 bg-black/25 backdrop-blur-md border border-white/15 text-white/80 text-[11px] px-3.5 py-2 font-sans tracking-wider hover:bg-black/35 transition-colors">&larr; Back</button>
        <div className="absolute top-5 right-5 lg:right-12 z-10 opacity-80 pointer-events-none">
          <SkillConstellation user={constellation} size={90} animate={false} />
        </div>
        <div className="absolute bottom-6 left-6 lg:left-0 right-6 lg:right-0 lg:max-w-3xl lg:mx-auto lg:px-8">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="h-[1px] w-[18px]" style={{ backgroundColor: accent }} />
            <span className="text-[8px] lg:text-[10px] tracking-[3px] uppercase font-sans" style={{ color: accent }}>{user.teach[0]?.name}</span>
          </div>
          <h1 className="font-display text-[28px] lg:text-[36px] text-white/92 tracking-tight mb-1">{user.name}</h1>
          <p className="text-white/38 text-[9px] lg:text-[11px] tracking-[2.5px] uppercase font-sans">{user.location}</p>
        </div>
      </div>

      <div className="sticky top-0 z-20 bg-cream border-b border-charcoal/[0.07]">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 py-3 flex gap-2.5">
          <button className="flex-1 py-3.5 bg-charcoal text-cream text-[9px] lg:text-[10px] tracking-[3px] uppercase font-sans hover:bg-charcoal/90 transition-colors">Book a Session</button>
          <button className="px-5 py-3.5 bg-transparent text-charcoal border-[1.5px] border-charcoal/20 text-[9px] lg:text-[10px] tracking-[2px] uppercase font-sans hover:border-charcoal/40 transition-colors">Message</button>
        </div>
      </div>

      <div className="border-b border-charcoal/[0.08] bg-cream">
        <div className="max-w-3xl mx-auto flex px-5 lg:px-8">
          {["about", "credentials", "reviews"].map(t => (
            <button key={t} onClick={() => setTab(t)} className={`py-3.5 mr-6 lg:mr-8 text-[8.5px] lg:text-[10px] tracking-[3px] uppercase font-sans transition-all border-b-[1.5px] ${tab === t ? "text-charcoal border-terracotta" : "text-charcoal/30 border-transparent hover:text-charcoal/50"}`}>{t}</button>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 lg:px-8 py-6 lg:py-10 pb-16">
        {tab === "about" && (
          <div className="flex flex-col gap-6 lg:gap-8">
            <p className="font-display text-[14.5px] lg:text-[17px] leading-[1.75] text-[#2C2C2C] italic">&ldquo;{user.about || user.hadiNote}&rdquo;</p>
            <div className="grid grid-cols-2 gap-2.5 lg:gap-4">
              <div className="p-4 lg:p-6 border border-charcoal/[0.08]">
                <p className="text-[7.5px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/30 font-sans mb-2.5">Teaches</p>
                {user.teach.map(s => <p key={s.id} className="font-display text-[13px] lg:text-[15px] text-charcoal mb-1.5">{s.name}</p>)}
              </div>
              <div className="p-4 lg:p-6 border border-charcoal/[0.08]">
                <p className="text-[7.5px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/30 font-sans mb-2.5">Learning</p>
                {user.learn.map(s => <p key={s.id} className="font-display text-[13px] lg:text-[15px] text-charcoal mb-1.5">{s.name}</p>)}
              </div>
            </div>
          </div>
        )}
        {tab === "credentials" && (
          <div>
            <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/30 font-sans mb-4">Education</p>
            {(user.credentials || []).map((c, i) => (
              <div key={i} className="py-5 lg:py-6 border-b border-charcoal/[0.07] flex gap-4 lg:gap-6">
                <span className="text-[9px] lg:text-[10px] text-charcoal/30 font-sans tracking-wider min-w-[36px] lg:min-w-[48px] pt-0.5">{c.year}</span>
                <div>
                  <p className="font-display text-sm lg:text-base text-charcoal mb-0.5">{c.title}</p>
                  <p className="text-[9.5px] lg:text-[11px] text-charcoal/45 font-sans">{c.institution}</p>
                </div>
              </div>
            ))}
            {user.linkedin && (
              <div className="py-5 border-b border-charcoal/[0.07]">
                <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/30 font-sans mb-2.5">LinkedIn</p>
                <span className="font-display text-[13px] lg:text-[15px] text-charcoal underline underline-offset-4 decoration-charcoal/20">{user.linkedin}</span>
              </div>
            )}
          </div>
        )}
        {tab === "reviews" && (
          <div>
            <div className="flex items-center gap-5 lg:gap-8 pb-5 border-b border-charcoal/[0.07] mb-5">
              <div>
                <p className="font-display text-[44px] lg:text-[52px] text-charcoal leading-none">{user.rating}</p>
                <Stars rating={user.rating} />
                <p className="text-[8.5px] lg:text-[10px] text-charcoal/40 font-sans mt-1 tracking-wider">{user.sessions} sessions</p>
              </div>
            </div>
            {(user.reviews || []).map((r, i) => (
              <div key={i} className="py-5 border-b border-charcoal/[0.06]">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-charcoal/[0.07] flex items-center justify-center font-display text-xs">{r.author.charAt(0)}</div>
                    <div>
                      <p className="font-display text-[13px] lg:text-[14px] text-charcoal">{r.author}</p>
                      <Stars rating={r.rating} small />
                    </div>
                  </div>
                  <span className="text-[8px] lg:text-[9px] text-charcoal/30 font-sans">{r.date}</span>
                </div>
                <p className="font-display text-[13px] lg:text-[14.5px] leading-[1.7] text-charcoal/65 italic">&ldquo;{r.text}&rdquo;</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── EDIT SKILLS ─────────────────────────────────────────────

function EditSkillsPage({ myTeach, myLearn, onSave, initialTab }: {
  myTeach: MySkill[];
  myLearn: MySkill[];
  onSave: (teach: MySkill[], learn: MySkill[]) => void;
  initialTab: string | null;
}) {
  const [teach, setTeach] = useState(myTeach);
  const [learn, setLearn] = useState(myLearn);
  const [modal, setModal] = useState<"teach" | "learn" | null>(null);
  useEffect(() => { if (initialTab === "teach" || initialTab === "learn") setModal(initialTab); }, [initialTab]);

  return (
    <div className="min-h-screen flex flex-col bg-cream relative">
      <div className="border-b border-charcoal/[0.07]">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 pt-5 shrink-0">
          <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-1">Your skills</p>
          <div className="flex items-center justify-between pb-4">
            <h2 className="font-display text-[22px] lg:text-[26px] text-charcoal font-normal">Edit Skill Profile</h2>
            <button onClick={() => onSave(teach, learn)} className="px-4 lg:px-6 py-2.5 bg-charcoal text-cream text-[8.5px] lg:text-[10px] tracking-[2.5px] uppercase font-sans hover:bg-charcoal/90 transition-colors">Save</button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-5 lg:px-8 py-6 lg:py-10">
          <div className="lg:grid lg:grid-cols-2 lg:gap-10">
            {/* Teach */}
            <div className="mb-8 lg:mb-0">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="h-[1px] w-4 bg-terracotta" />
                    <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-terracotta font-sans">Teaching</p>
                  </div>
                  <p className="font-display text-[15px] lg:text-[17px] text-charcoal italic">What you offer to the world</p>
                </div>
                <button onClick={() => setModal("teach")} className="px-3.5 py-2 border border-charcoal/15 text-[8.5px] lg:text-[9.5px] tracking-[2px] uppercase font-sans text-charcoal/50 hover:border-charcoal/30 transition-colors">+ Add</button>
              </div>
              {teach.length === 0 && (
                <button onClick={() => setModal("teach")} className="w-full py-5 border border-dashed border-charcoal/15 hover:border-charcoal/25 transition-colors">
                  <p className="font-display text-[13px] text-charcoal/35 italic">Add your first teaching skill</p>
                </button>
              )}
              {teach.map(s => (
                <div key={s.id} className="flex items-center justify-between px-4 py-3.5 border border-charcoal/[0.07] bg-white/50 mb-0.5">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: CAT_COLOR[s.cat] || CAT_COLOR.default }} />
                    <div>
                      <p className="font-display text-sm lg:text-base text-charcoal">{s.name}</p>
                      <p className="text-[8.5px] lg:text-[9.5px] tracking-[1.5px] uppercase text-charcoal/35 font-sans">{s.level}</p>
                    </div>
                  </div>
                  <button onClick={() => setTeach(t => t.filter(x => x.id !== s.id))} className="text-charcoal/25 text-base p-1 hover:text-charcoal/50 transition-colors">&times;</button>
                </div>
              ))}
            </div>

            <div className="h-[1px] bg-charcoal/[0.07] mb-8 lg:hidden" />

            {/* Learn */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <div className="h-[1px] w-4 bg-charcoal/20" />
                    <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/40 font-sans">Learning</p>
                  </div>
                  <p className="font-display text-[15px] lg:text-[17px] text-charcoal italic">What you want to receive</p>
                </div>
                <button onClick={() => setModal("learn")} className="px-3.5 py-2 border border-charcoal/15 text-[8.5px] lg:text-[9.5px] tracking-[2px] uppercase font-sans text-charcoal/50 hover:border-charcoal/30 transition-colors">+ Add</button>
              </div>
              {learn.length === 0 && (
                <button onClick={() => setModal("learn")} className="w-full py-5 border border-dashed border-charcoal/15 hover:border-charcoal/25 transition-colors">
                  <p className="font-display text-[13px] text-charcoal/35 italic">Add what you want to learn</p>
                </button>
              )}
              {learn.map(s => (
                <div key={s.id} className="flex items-center justify-between px-4 py-3.5 border border-charcoal/[0.07] bg-white/50 mb-0.5">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full border-[1.5px]" style={{ borderColor: CAT_COLOR[s.cat] || CAT_COLOR.default }} />
                    <p className="font-display text-sm lg:text-base text-charcoal">{s.name}</p>
                  </div>
                  <button onClick={() => setLearn(l => l.filter(x => x.id !== s.id))} className="text-charcoal/25 text-base p-1 hover:text-charcoal/50 transition-colors">&times;</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {modal && (
        <SkillSearchModal mode={modal} existing={modal === "teach" ? teach : learn}
          onAdd={skills => { if (modal === "teach") setTeach(t => [...t, ...skills]); else setLearn(l => [...l, ...skills]); }}
          onClose={() => setModal(null)} />
      )}
    </div>
  );
}

// ─── HĀDĪ DISCOVERY ──────────────────────────────────────────

function HadiDiscovery({ myTeach, myLearn, onEditSkills, onViewProfile }: {
  myTeach: MySkill[];
  myLearn: MySkill[];
  onEditSkills: (tab?: string) => void;
  onViewProfile: (u: SuggestedUser) => void;
}) {
  const [showFilter, setShowFilter] = useState(false);
  const [filter, setFilter] = useState("");

  const filtered = SUGGESTED.filter(u => {
    if (!filter) return true;
    const term = filter.toLowerCase();
    return u.teach.some(s => s.name.toLowerCase().includes(term)) ||
           u.learn.some(s => s.name.toLowerCase().includes(term)) ||
           u.name.toLowerCase().includes(term) ||
           u.location.toLowerCase().includes(term);
  });

  return (
    <div className="min-h-screen flex flex-col bg-cream overflow-hidden">
      {/* Top bar */}
      <div className="shrink-0 border-b border-charcoal/[0.06]">
        <div className="max-w-7xl mx-auto px-5 lg:px-10 py-4 flex items-center justify-between">
          <Link href="/" className="font-display text-xl text-charcoal">at&#257;</Link>
          <div className="flex items-center gap-1.5 lg:gap-3">
            <button onClick={() => setShowFilter(p => !p)}
              className={`flex items-center gap-1.5 px-3 py-2 border transition-all ${showFilter ? "border-terracotta bg-terracotta/[0.07]" : "border-charcoal/[0.12] hover:border-charcoal/25"}`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" strokeWidth="1.5" className={showFilter ? "text-terracotta" : "text-charcoal/40"} stroke="currentColor">
                <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <span className={`text-[8px] lg:text-[9px] tracking-[2px] uppercase font-sans ${showFilter ? "text-terracotta" : "text-charcoal/40"}`}>Filter</span>
            </button>
            <Link href="/browse" className="px-3.5 py-2 bg-charcoal text-cream text-[8px] lg:text-[9px] tracking-[2.5px] uppercase font-sans hover:bg-charcoal/90 transition-colors">
              Swipe &rarr;
            </Link>
            <div className="border-l border-charcoal/10 h-5 mx-2" />
            <Link href="/login" className="text-[8px] lg:text-[9px] tracking-[2px] uppercase font-sans text-charcoal/40 hover:text-charcoal/70 transition-colors hidden lg:block">
              Sign In
            </Link>
            <Link href="/register" className="px-3.5 py-2 bg-charcoal text-cream text-[8px] lg:text-[9px] tracking-[2.5px] uppercase font-sans hover:bg-charcoal/90 transition-colors">
              Get Started
            </Link>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <AnimatePresence>
        {showFilter && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="shrink-0 border-b border-charcoal/[0.06] overflow-hidden bg-cream">
            <div className="max-w-7xl mx-auto px-5 lg:px-10 py-3">
              <div className="relative max-w-xl">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <circle cx="11" cy="11" r="8" className="text-charcoal/30" /><line x1="21" y1="21" x2="16.65" y2="16.65" className="text-charcoal/30" />
                </svg>
                <input autoFocus value={filter} onChange={e => setFilter(e.target.value)} placeholder="Filter by skill, name, or location..."
                  className="w-full py-3 pl-9 pr-3 border border-charcoal/[0.12] bg-transparent font-display text-xs lg:text-sm text-charcoal outline-none focus:border-charcoal/30 transition-colors" />
                {filter && <button onClick={() => setFilter("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal/30 text-sm hover:text-charcoal/50 transition-colors">&times;</button>}
              </div>
              {filter && <p className="text-[8.5px] lg:text-[9.5px] text-charcoal/35 font-sans mt-2 tracking-wide">{filtered.length} match{filtered.length !== 1 ? "es" : ""} found</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto" style={{ WebkitOverflowScrolling: "touch" }}>
        <div className="max-w-7xl mx-auto px-5 lg:px-10">
          {/* Hādī header */}
          <div className="pt-5 lg:pt-10 pb-3.5 lg:pb-6">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="h-[1px] w-5 bg-terracotta" />
              <span className="text-[8.5px] lg:text-[10px] tracking-[3px] uppercase text-terracotta font-sans">H&#257;d&#299; suggests</span>
            </div>
            <h2 className="font-display text-[22px] lg:text-[28px] text-charcoal font-normal tracking-tight mb-1">Your Matches</h2>
            <p className="text-[10.5px] lg:text-xs text-charcoal/40 font-sans tracking-wide">Based on your skill profile &middot; Updated daily</p>
          </div>

          {/* Desktop: two columns (matches + sidebar) */}
          <div className="lg:flex lg:gap-10 pb-8">
            {/* Main: match cards */}
            <div className="flex-1 min-w-0">
              {filtered.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="font-display text-[15px] lg:text-[17px] text-charcoal/35 italic">No matches for &ldquo;{filter}&rdquo;</p>
                  <button onClick={() => setFilter("")} className="mt-2.5 text-terracotta text-[9px] lg:text-[10px] tracking-[2px] uppercase font-sans">Clear filter</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
                  {filtered.map((user, idx) => (
                    <MatchCard key={user.id} user={user} rank={idx} onViewProfile={onViewProfile} />
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar: your profile */}
            <div className="mt-6 lg:mt-0 lg:w-[320px] lg:shrink-0">
              <div className="lg:sticky lg:top-6 p-5 lg:p-6 bg-charcoal/[0.03] border border-charcoal/[0.07]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-[8px] lg:text-[9px] tracking-[3px] uppercase text-charcoal/35 font-sans mb-0.5">Your profile</p>
                    <h3 className="font-display text-base lg:text-lg text-charcoal font-normal">Skill Exchange</h3>
                  </div>
                  <button onClick={() => onEditSkills()} className="text-[8px] lg:text-[9px] tracking-[2px] uppercase text-terracotta font-sans hover:text-terracotta/80 transition-colors">Edit &rarr;</button>
                </div>

                <div className="mb-3.5">
                  <p className="text-[7.5px] lg:text-[8.5px] tracking-[3px] uppercase text-charcoal/25 font-sans mb-2">Teaching</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {myTeach.map(s => (
                      <span key={s.id} className="px-3 py-1.5 text-[9px] lg:text-[10px] tracking-[1.5px] uppercase font-sans"
                        style={{ border: `1px solid ${(CAT_COLOR[s.cat] || CAT_COLOR.default)}40`, backgroundColor: `${CAT_COLOR[s.cat] || CAT_COLOR.default}0D`, color: CAT_COLOR[s.cat] || CAT_COLOR.default }}>
                        {s.name}{s.level && <span className="opacity-60"> &middot; {s.level.slice(0, 3)}</span>}
                      </span>
                    ))}
                    <button onClick={() => onEditSkills("teach")} className="px-3 py-1.5 border border-dashed border-charcoal/15 text-[9px] lg:text-[10px] tracking-[1.5px] font-sans text-charcoal/30 hover:border-charcoal/30 transition-colors">+ Add</button>
                  </div>
                </div>

                <div>
                  <p className="text-[7.5px] lg:text-[8.5px] tracking-[3px] uppercase text-charcoal/25 font-sans mb-2">Learning</p>
                  <div className="flex gap-1.5 flex-wrap">
                    {myLearn.map(s => (
                      <span key={s.id} className="px-3 py-1.5 border border-charcoal/[0.12] text-[9px] lg:text-[10px] tracking-[1.5px] uppercase font-sans text-charcoal/55">
                        {s.name}
                      </span>
                    ))}
                    <button onClick={() => onEditSkills("learn")} className="px-3 py-1.5 border border-dashed border-charcoal/15 text-[9px] lg:text-[10px] tracking-[1.5px] font-sans text-charcoal/30 hover:border-charcoal/30 transition-colors">+ Add</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="h-6" />
      </div>
    </div>
  );
}

// ─── PAGE ────────────────────────────────────────────────────

export default function DiscoverPage() {
  const [screen, setScreen] = useState<"discovery" | "edit" | "profile">("discovery");
  const [editTab, setEditTab] = useState<string | null>(null);
  const [viewUser, setViewUser] = useState<SuggestedUser | null>(null);

  const [myTeach, setMyTeach] = useState<MySkill[]>([
    { id: "photography", name: "Photography", cat: "creative", level: "Expert", prof: 0.92 },
    { id: "visual-design", name: "Visual Design", cat: "creative", level: "Advanced", prof: 0.75 },
  ]);
  const [myLearn, setMyLearn] = useState<MySkill[]>([
    { id: "piano", name: "Piano", cat: "music", level: "Beginner", prof: 0.3 },
  ]);

  return (
    <div className="min-h-screen bg-cream relative">
      {screen === "discovery" && (
        <HadiDiscovery
          myTeach={myTeach} myLearn={myLearn}
          onEditSkills={(tab) => { setEditTab(tab || null); setScreen("edit"); }}
          onViewProfile={(u) => { setViewUser(u); setScreen("profile"); }}
        />
      )}
      {screen === "edit" && (
        <EditSkillsPage myTeach={myTeach} myLearn={myLearn} initialTab={editTab}
          onSave={(teach, learn) => { setMyTeach(teach); setMyLearn(learn); setScreen("discovery"); }} />
      )}
      {screen === "profile" && viewUser && (
        <ProfileView user={viewUser} onBack={() => setScreen("discovery")} />
      )}
    </div>
  );
}
