/**
 * Skill Image Utilities
 * ======================
 * Generates visual representations for skills without external APIs.
 * Uses deterministic gradient generation from skill metadata.
 * 
 * @author Veronica Pilagov
 */

import type { SkillCategory } from "./types";

const CATEGORY_GRADIENTS: Record<SkillCategory, [string, string]> = {
  coding: ["#3B82F6", "#1D4ED8"],
  music: ["#8B5CF6", "#6D28D9"],
  sports: ["#10B981", "#059669"],
  languages: ["#F59E0B", "#D97706"],
  arts: ["#EC4899", "#DB2777"],
  science: ["#06B6D4", "#0891B2"],
  business: ["#6366F1", "#4F46E5"],
  cooking: ["#EF4444", "#DC2626"],
  wellness: ["#14B8A6", "#0D9488"],
  other: ["#6B7280", "#4B5563"],
};

/**
 * Get a CSS gradient string for a skill category.
 */
export function getSkillGradient(category: SkillCategory): string {
  const [from, to] = CATEGORY_GRADIENTS[category] || CATEGORY_GRADIENTS.other;
  return `linear-gradient(135deg, ${from}, ${to})`;
}

/**
 * Generate a placeholder image URL for a skill.
 * Uses a deterministic hash of the skill name for consistent visuals.
 */
export function getSkillImageUrl(skillName: string, size: number = 200): string {
  // Simple hash for deterministic color
  let hash = 0;
  for (let i = 0; i < skillName.length; i++) {
    hash = skillName.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  
  // Return a data URI with an SVG placeholder
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="g" cx="30%" cy="30%">
          <stop offset="0%" stop-color="hsl(${hue}, 70%, 65%)" />
          <stop offset="100%" stop-color="hsl(${(hue + 40) % 360}, 60%, 40%)" />
        </radialGradient>
      </defs>
      <rect width="${size}" height="${size}" fill="url(#g)" rx="12" />
      <text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" 
            font-family="system-ui" font-size="${size * 0.12}px" fill="white" opacity="0.9">
        ${skillName.slice(0, 2).toUpperCase()}
      </text>
    </svg>
  `.trim();

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
