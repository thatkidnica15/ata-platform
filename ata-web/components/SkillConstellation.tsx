// ============================================================
// ATĀ — GENERATIVE SKILL CONSTELLATION
// Co-Star-style SVG generated purely from user skill data.
// No AI images. No API calls. Pure math. Infinitely unique.
// ============================================================

"use client";

import { useEffect, useState } from "react";

// ─── TYPES ───────────────────────────────────────────────────

export interface ConstellationSkill {
  id: string;
  name: string;
  category: string;
  proficiency: number; // 0–1
}

export interface ConstellationUser {
  id: string;
  name: string;
  teachSkills: ConstellationSkill[];
  learnSkills: ConstellationSkill[];
}

interface Node extends ConstellationSkill {
  type: "teach" | "learn";
  x: number;
  y: number;
  angle: number;
}

interface Edge {
  x1: number; y1: number;
  x2: number; y2: number;
  strength: number;
  crossType: boolean; // teach ↔ learn edge
}

// ─── CATEGORY COLOUR MAP ─────────────────────────────────────
// Desaturated, editorial palette matching atā's visual identity.
// Terracotta (#C77866) as warm accent, charcoal (#1A1A1A) as base.

const CATEGORY_COLORS: Record<string, string> = {
  technology:      "#4A90D9",
  "creative-arts": "#C77866", // terracotta — atā brand accent
  music:           "#C97BC2",
  languages:       "#7BC28A",
  business:        "#A89070",
  culinary:        "#D4A96A",
  fitness:         "#E07060",
  "personal-dev":  "#80B0C0",
  crafts:          "#B8956A",
  gaming:          "#7B70E8",
  academics:       "#70A878",
  professional:    "#909090",
  spirituality:    "#A078C8",
  parenting:       "#C8A090",
  relationships:   "#D48090",
  entertainment:   "#D4B040",
  pets:            "#90B870",
  fashion:         "#C4A090",
  beauty:          "#D0A0B0",
  finance:         "#6A9870",
  niche:           "#888060",
  science:         "#50A0B0",
  cultural:        "#C09850",
  default:         "#787878",
};

export function getCategoryColor(categoryId: string): string {
  return CATEGORY_COLORS[categoryId] || CATEGORY_COLORS.default;
}

// ─── SKILL RELATIONSHIP GRAPH ─────────────────────────────────

const SKILL_RELATIONSHIPS: Record<string, string[]> = {
  python:           ["machine-learning", "data-science", "web-dev", "django", "fastapi"],
  javascript:       ["react", "nodejs", "typescript", "web-dev"],
  react:            ["javascript", "typescript", "web-dev", "nextjs"],
  photography:      ["photo-editing", "video-editing", "design", "food-photography"],
  piano:            ["music-theory", "composing", "classical-piano", "jazz-piano"],
  guitar:           ["piano", "music-theory", "songwriting", "ukulele"],
  yoga:             ["meditation", "fitness", "breathwork", "pilates"],
  cooking:          ["nutrition", "food-photography", "baking", "culinary-arts"],
  "italian-cooking": ["cooking", "nutrition", "bread-making", "wine-pairing"],
  drawing:          ["painting", "design", "illustration", "graphic-design"],
  meditation:       ["yoga", "breathwork", "mindfulness", "spirituality"],
  design:           ["photography", "drawing", "branding", "ui-ux"],
  writing:          ["copywriting", "storytelling", "blogging", "content-creation"],
  "machine-learning": ["python", "data-science", "statistics"],
  fitness:          ["yoga", "nutrition", "running", "strength-training"],
  typescript:       ["javascript", "react", "nodejs", "web-dev"],
  spanish:          ["portuguese", "french", "italian"],
  "digital-art":    ["illustration", "figma", "design", "photography"],
  "video-editing":  ["premiere-pro", "photography", "film"],
  boxing:           ["fitness", "personal-training", "strength-training"],
  "game-dev":       ["unity", "programming", "design"],
  "bread-making":   ["cooking", "italian-cooking", "baking"],
  "wine-pairing":   ["italian-cooking", "cooking"],
  "music-theory":   ["piano", "guitar", "composing"],
  composing:        ["piano", "music-theory", "songwriting"],
  lightroom:        ["photography", "photo-editing"],
  figma:            ["design", "digital-art", "ui-ux"],
  illustration:     ["digital-art", "drawing", "design"],
  "personal-training": ["fitness", "boxing", "yoga"],
  unity:            ["game-dev", "programming"],
  "premiere-pro":   ["video-editing", "film"],
  "data-science":   ["python", "machine-learning", "statistics"],
};

function areRelated(id1: string, id2: string): boolean {
  const r1 = SKILL_RELATIONSHIPS[id1] || [];
  const r2 = SKILL_RELATIONSHIPS[id2] || [];
  return r1.includes(id2) || r2.includes(id1);
}

// ─── DETERMINISTIC PSEUDO-RANDOM ─────────────────────────────
// Same user always generates identical constellation.

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash) + str.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed + 1) * 10000;
  return x - Math.floor(x);
}

// ─── CONSTELLATION COMPUTATION ───────────────────────────────

function computeConstellation(
  user: ConstellationUser,
  size: number
): { teachNodes: Node[]; learnNodes: Node[]; allNodes: Node[]; edges: Edge[] } {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.38;
  const innerR = size * 0.22;

  const teachNodes: Node[] = user.teachSkills.map((skill, i) => {
    const total = user.teachSkills.length;
    const spread = Math.PI * 0.85;
    const startAngle = -Math.PI / 2 - spread / 2;
    const angle = total === 1
      ? -Math.PI / 2
      : startAngle + (i / (total - 1)) * spread;

    const rVariance = 1 + (seededRandom(hashCode(skill.id + "r")) - 0.5) * 0.15;

    return {
      ...skill,
      type: "teach",
      x: cx + Math.cos(angle) * outerR * rVariance,
      y: cy + Math.sin(angle) * outerR * rVariance,
      angle,
    };
  });

  const learnNodes: Node[] = user.learnSkills.map((skill, i) => {
    const total = user.learnSkills.length;
    const spread = Math.PI * 0.85;
    const startAngle = Math.PI / 2 - spread / 2;
    const angle = total === 1
      ? Math.PI / 2
      : startAngle + (i / (total - 1)) * spread;

    const rVariance = 1 + (seededRandom(hashCode(skill.id + "r")) - 0.5) * 0.15;

    return {
      ...skill,
      type: "learn",
      x: cx + Math.cos(angle) * innerR * rVariance,
      y: cy + Math.sin(angle) * innerR * rVariance,
      angle,
    };
  });

  const allNodes = [...teachNodes, ...learnNodes];

  const edges: Edge[] = [];
  for (let i = 0; i < allNodes.length; i++) {
    for (let j = i + 1; j < allNodes.length; j++) {
      const a = allNodes[i];
      const b = allNodes[j];
      if (areRelated(a.id, b.id) || a.category === b.category) {
        edges.push({
          x1: a.x, y1: a.y,
          x2: b.x, y2: b.y,
          strength: areRelated(a.id, b.id) ? 1 : 0.4,
          crossType: a.type !== b.type,
        });
      }
    }
  }

  return { teachNodes, learnNodes, allNodes, edges };
}

// ─── BACKGROUND STARS ────────────────────────────────────────

function generateStars(userId: string, size: number, count = 45) {
  return Array.from({ length: count }, (_, i) => ({
    x: seededRandom(hashCode(userId + i + "x")) * size,
    y: seededRandom(hashCode(userId + i + "y")) * size,
    r: seededRandom(hashCode(userId + i + "r")) * 0.8 + 0.15,
    opacity: seededRandom(hashCode(userId + i + "o")) * 0.1 + 0.03,
  }));
}

// ─── SVG CONSTELLATION COMPONENT ─────────────────────────────

interface ConstellationProps {
  user: ConstellationUser;
  size?: number;
  animate?: boolean;
  onNodeHover?: (node: Node | null) => void;
  className?: string;
}

export function SkillConstellation({
  user,
  size = 340,
  animate = true,
  onNodeHover,
  className,
}: ConstellationProps) {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.38;
  const innerR = size * 0.22;

  const { teachNodes, learnNodes, allNodes, edges } =
    computeConstellation(user, size);

  const stars = generateStars(user.id, size);

  const [revealed, setRevealed] = useState(!animate);
  const [nodeReveal, setNodeReveal] = useState(animate ? 0 : allNodes.length);

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setRevealed(true), 150);
    return () => clearTimeout(t);
  }, [animate, user.id]);

  useEffect(() => {
    if (!revealed) return;
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setNodeReveal(count);
      if (count >= allNodes.length) clearInterval(interval);
    }, 110);
    return () => clearInterval(interval);
  }, [revealed, allNodes.length, user.id]);

  useEffect(() => {
    if (animate) {
      setRevealed(false);
      setNodeReveal(0);
    }
  }, [user.id, animate]);

  // Build cross-type edge list for gradient IDs
  const crossEdges = edges.filter(e => e.crossType);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      aria-label={`Skill constellation for ${user.name}`}
    >
      <defs>
        <filter id={`glow-teach-${user.id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <filter id={`glow-learn-${user.id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
        <radialGradient id={`bg-${user.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A1A1A" />
          <stop offset="100%" stopColor="#0D0D0D" />
        </radialGradient>
        {crossEdges.map((e, i) => (
          <linearGradient
            key={i}
            id={`eg-${user.id}-${i}`}
            x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#C77866" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#4A90D9" stopOpacity="0.3" />
          </linearGradient>
        ))}
      </defs>

      {/* Background circle */}
      <circle cx={cx} cy={cy} r={size * 0.49} fill={`url(#bg-${user.id})`} />

      {/* Star field */}
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x} cy={s.y} r={s.r}
          fill="#FAF8F3"
          opacity={revealed ? s.opacity : 0}
          style={{ transition: `opacity 2s ease ${i * 0.02}s` }}
        />
      ))}

      {/* Orbit rings */}
      {[{ r: outerR * 1.05, o: 0.04 }, { r: outerR * 0.7, o: 0.025 }, { r: innerR * 1.1, o: 0.04 }].map((ring, i) => (
        <circle key={i} cx={cx} cy={cy} r={ring.r}
          fill="none" stroke="#FAF8F3" strokeWidth="0.5"
          strokeOpacity={revealed ? ring.o : 0}
          style={{ transition: `stroke-opacity 1.5s ease ${0.3 + i * 0.2}s` }}
        />
      ))}

      {/* Dividing axis */}
      <line
        x1={cx - size * 0.42} y1={cy} x2={cx + size * 0.42} y2={cy}
        stroke="#FAF8F3" strokeWidth="0.5" strokeDasharray="2 6"
        strokeOpacity={revealed ? 0.05 : 0}
        style={{ transition: "stroke-opacity 1.5s ease 0.8s" }}
      />

      {/* Section labels */}
      <text x={cx} y={cy - outerR - 14} textAnchor="middle"
        fill="#FAF8F3" fontSize="7" letterSpacing="3"
        fontFamily="'Inter', system-ui, sans-serif"
        opacity={revealed ? 0.2 : 0}
        style={{ transition: "opacity 1.5s ease 1s" }}
      >TEACH</text>
      <text x={cx} y={cy + innerR + 24} textAnchor="middle"
        fill="#FAF8F3" fontSize="7" letterSpacing="3"
        fontFamily="'Inter', system-ui, sans-serif"
        opacity={revealed ? 0.2 : 0}
        style={{ transition: "opacity 1.5s ease 1s" }}
      >LEARN</text>

      {/* Edges */}
      {edges.map((edge, i) => {
        const crossIdx = crossEdges.indexOf(edge);
        return (
          <line key={i}
            x1={edge.x1} y1={edge.y1} x2={edge.x2} y2={edge.y2}
            stroke={edge.crossType ? `url(#eg-${user.id}-${crossIdx})` : "#FAF8F3"}
            strokeWidth={edge.strength * 0.8}
            strokeOpacity={revealed ? (edge.crossType ? 0.35 : edge.strength * 0.12) : 0}
            style={{ transition: `stroke-opacity 1.2s ease ${0.8 + i * 0.04}s` }}
          />
        );
      })}

      {/* TEACH NODES — filled circles */}
      {teachNodes.map((node, i) => {
        const color = getCategoryColor(node.category);
        const r = 4 + node.proficiency * 5;
        const visible = nodeReveal > i;
        return (
          <g key={node.id} style={{ cursor: "pointer" }}
            onMouseEnter={() => onNodeHover?.(node)}
            onMouseLeave={() => onNodeHover?.(null)}
          >
            <circle cx={node.x} cy={node.y} r={r + 5}
              fill="none" stroke={color} strokeWidth="0.5"
              strokeOpacity={visible ? 0.18 : 0}
              style={{ transition: "stroke-opacity 0.6s ease" }}
            />
            <circle cx={node.x} cy={node.y}
              r={visible ? r : 0}
              fill={color} fillOpacity={0.9}
              filter={`url(#glow-teach-${user.id})`}
              style={{ transition: "r 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            />
            <text x={node.x} y={node.y - r - 8}
              textAnchor="middle"
              fill="#FAF8F3" fontSize="7.5" letterSpacing="0.5"
              fontFamily="'Inter', system-ui, sans-serif" fontWeight="300"
              opacity={visible ? 0.65 : 0}
              style={{ transition: "opacity 0.4s ease 0.2s", pointerEvents: "none" }}
            >
              {node.name.length > 14 ? node.name.slice(0, 13) + "\u2026" : node.name}
            </text>
          </g>
        );
      })}

      {/* LEARN NODES — outlined circles */}
      {learnNodes.map((node, i) => {
        const color = getCategoryColor(node.category);
        const r = 2.5 + node.proficiency * 3;
        const visible = nodeReveal > teachNodes.length + i;
        return (
          <g key={node.id} style={{ cursor: "pointer" }}
            onMouseEnter={() => onNodeHover?.(node)}
            onMouseLeave={() => onNodeHover?.(null)}
          >
            <circle cx={node.x} cy={node.y} r={r + 4}
              fill="none" stroke={color} strokeWidth="0.5"
              strokeDasharray="2 2"
              strokeOpacity={visible ? 0.18 : 0}
              style={{ transition: "stroke-opacity 0.6s ease" }}
            />
            <circle cx={node.x} cy={node.y}
              r={visible ? r : 0}
              fill="none" stroke={color} strokeWidth="1.5"
              strokeOpacity={0.85}
              filter={`url(#glow-learn-${user.id})`}
              style={{ transition: "r 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)" }}
            />
            <text x={node.x} y={node.y + r + 10}
              textAnchor="middle"
              fill="#FAF8F3" fontSize="7" letterSpacing="0.5"
              fontFamily="'Inter', system-ui, sans-serif" fontWeight="300"
              opacity={visible ? 0.38 : 0}
              style={{ transition: "opacity 0.4s ease 0.2s", pointerEvents: "none" }}
            >
              {node.name.length > 12 ? node.name.slice(0, 11) + "\u2026" : node.name}
            </text>
          </g>
        );
      })}

      {/* Centre initial — Playfair Display */}
      <text x={cx} y={cy + 6} textAnchor="middle"
        fill="#FAF8F3" fontSize="20"
        fontFamily="'Playfair Display', Georgia, serif"
        fontWeight="600"
        opacity={revealed ? 0.1 : 0}
        style={{ transition: "opacity 2s ease 1.5s", pointerEvents: "none" }}
      >
        {user.name.charAt(0).toUpperCase()}
      </text>

      {/* Outer border */}
      <circle cx={cx} cy={cy} r={size * 0.48}
        fill="none" stroke="#FAF8F3" strokeWidth="0.5"
        strokeOpacity={revealed ? 0.05 : 0}
        style={{ transition: "stroke-opacity 2s ease" }}
      />
    </svg>
  );
}

// ─── SHAREABLE STATIC VERSION ─────────────────────────────────

export function generateConstellationSVGString(
  user: ConstellationUser,
  size = 400
): string {
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.38;
  const innerR = size * 0.22;

  const { teachNodes, learnNodes, edges } = computeConstellation(user, size);
  const stars = generateStars(user.id, size);

  const starsSVG = stars.map(s =>
    `<circle cx="${s.x.toFixed(1)}" cy="${s.y.toFixed(1)}" r="${s.r.toFixed(2)}" fill="#FAF8F3" opacity="${s.opacity.toFixed(3)}"/>`
  ).join("");

  const ringsSVG = [
    { r: outerR * 1.05, o: 0.04 },
    { r: outerR * 0.7,  o: 0.025 },
    { r: innerR * 1.1,  o: 0.04 },
  ].map(ring =>
    `<circle cx="${cx}" cy="${cy}" r="${ring.r.toFixed(1)}" fill="none" stroke="#FAF8F3" stroke-width="0.5" stroke-opacity="${ring.o}"/>`
  ).join("");

  const edgesSVG = edges.map((e) =>
    `<line x1="${e.x1.toFixed(1)}" y1="${e.y1.toFixed(1)}" x2="${e.x2.toFixed(1)}" y2="${e.y2.toFixed(1)}" stroke="${e.crossType ? "rgba(199,120,102,0.3)" : "#FAF8F3"}" stroke-width="${(e.strength * 0.8).toFixed(2)}" stroke-opacity="${e.crossType ? "0.3" : (e.strength * 0.12).toFixed(2)}"/>`
  ).join("");

  const teachSVG = teachNodes.map(node => {
    const color = getCategoryColor(node.category);
    const r = 4 + node.proficiency * 5;
    return `
      <circle cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" fill-opacity="0.9"/>
      <text x="${node.x.toFixed(1)}" y="${(node.y - r - 7).toFixed(1)}" text-anchor="middle" fill="#FAF8F3" font-size="7.5" font-family="'Inter', sans-serif" opacity="0.65">${node.name.slice(0, 14)}</text>
    `;
  }).join("");

  const learnSVG = learnNodes.map(node => {
    const color = getCategoryColor(node.category);
    const r = 2.5 + node.proficiency * 3;
    return `
      <circle cx="${node.x.toFixed(1)}" cy="${node.y.toFixed(1)}" r="${r.toFixed(1)}" fill="none" stroke="${color}" stroke-width="1.5" stroke-opacity="0.85"/>
      <text x="${node.x.toFixed(1)}" y="${(node.y + r + 10).toFixed(1)}" text-anchor="middle" fill="#FAF8F3" font-size="7" font-family="'Inter', sans-serif" opacity="0.38">${node.name.slice(0, 12)}</text>
    `;
  }).join("");

  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1A1A1A"/>
      <stop offset="100%" stop-color="#0D0D0D"/>
    </radialGradient>
  </defs>
  <circle cx="${cx}" cy="${cy}" r="${size * 0.49}" fill="url(#bg)"/>
  ${starsSVG}
  ${ringsSVG}
  <line x1="${cx - size * 0.42}" y1="${cy}" x2="${cx + size * 0.42}" y2="${cy}" stroke="#FAF8F3" stroke-width="0.5" stroke-dasharray="2 6" stroke-opacity="0.05"/>
  <text x="${cx}" y="${cy - outerR - 14}" text-anchor="middle" fill="#FAF8F3" font-size="7" letter-spacing="3" font-family="'Inter', sans-serif" opacity="0.2">TEACH</text>
  <text x="${cx}" y="${cy + innerR + 24}" text-anchor="middle" fill="#FAF8F3" font-size="7" letter-spacing="3" font-family="'Inter', sans-serif" opacity="0.2">LEARN</text>
  ${edgesSVG}
  ${teachSVG}
  ${learnSVG}
  <text x="${cx}" y="${cy + 6}" text-anchor="middle" fill="#FAF8F3" font-size="20" font-family="'Playfair Display', Georgia, serif" opacity="0.1">${user.name.charAt(0).toUpperCase()}</text>
  <circle cx="${cx}" cy="${cy}" r="${size * 0.48}" fill="none" stroke="#FAF8F3" stroke-width="0.5" stroke-opacity="0.05"/>
</svg>`;
}
