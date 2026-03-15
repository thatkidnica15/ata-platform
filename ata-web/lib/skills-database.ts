/**
 * Skills Database
 * ================
 * Local skill taxonomy with categories, search, and lookup.
 * Used for skill selection UI and matching logic.
 * 
 * @author Veronica Pilagov
 */

import type { Skill, SkillCategory } from "./types";

export const SKILL_CATEGORIES: {
  id: SkillCategory;
  label: string;
  icon: string;
  color: string;
}[] = [
  { id: "coding", label: "Coding", icon: "💻", color: "#3B82F6" },
  { id: "music", label: "Music", icon: "🎵", color: "#8B5CF6" },
  { id: "sports", label: "Sports", icon: "⚽", color: "#10B981" },
  { id: "languages", label: "Languages", icon: "🌍", color: "#F59E0B" },
  { id: "arts", label: "Arts", icon: "🎨", color: "#EC4899" },
  { id: "science", label: "Science", icon: "🔬", color: "#06B6D4" },
  { id: "business", label: "Business", icon: "📊", color: "#6366F1" },
  { id: "cooking", label: "Cooking", icon: "🍳", color: "#EF4444" },
  { id: "wellness", label: "Wellness", icon: "🧘", color: "#14B8A6" },
  { id: "other", label: "Other", icon: "✨", color: "#6B7280" },
];

const SKILLS_DB: Skill[] = [
  // Coding
  { id: "python", name: "Python", category: "coding", subcategory: "Languages" },
  { id: "javascript", name: "JavaScript", category: "coding", subcategory: "Languages" },
  { id: "typescript", name: "TypeScript", category: "coding", subcategory: "Languages" },
  { id: "react", name: "React", category: "coding", subcategory: "Frameworks" },
  { id: "nextjs", name: "Next.js", category: "coding", subcategory: "Frameworks" },
  { id: "ml", name: "Machine Learning", category: "coding", subcategory: "AI/ML" },
  { id: "pytorch", name: "PyTorch", category: "coding", subcategory: "AI/ML" },
  { id: "cpp", name: "C++", category: "coding", subcategory: "Languages" },
  { id: "sql", name: "SQL", category: "coding", subcategory: "Data" },
  { id: "webdev", name: "Web Development", category: "coding", subcategory: "General" },

  // Music
  { id: "piano", name: "Piano", category: "music" },
  { id: "guitar", name: "Guitar", category: "music" },
  { id: "singing", name: "Singing", category: "music" },
  { id: "music-production", name: "Music Production", category: "music" },
  { id: "violin", name: "Violin", category: "music" },

  // Sports
  { id: "football", name: "Football", category: "sports" },
  { id: "tennis", name: "Tennis", category: "sports" },
  { id: "swimming", name: "Swimming", category: "sports" },
  { id: "yoga", name: "Yoga", category: "sports" },
  { id: "boxing", name: "Boxing", category: "sports" },

  // Languages
  { id: "spanish", name: "Spanish", category: "languages" },
  { id: "french", name: "French", category: "languages" },
  { id: "mandarin", name: "Mandarin", category: "languages" },
  { id: "arabic", name: "Arabic", category: "languages" },
  { id: "japanese", name: "Japanese", category: "languages" },

  // Arts
  { id: "drawing", name: "Drawing", category: "arts" },
  { id: "photography", name: "Photography", category: "arts" },
  { id: "graphic-design", name: "Graphic Design", category: "arts" },
  { id: "painting", name: "Painting", category: "arts" },
  { id: "film", name: "Filmmaking", category: "arts" },

  // Science
  { id: "biology", name: "Biology", category: "science" },
  { id: "chemistry", name: "Chemistry", category: "science" },
  { id: "physics", name: "Physics", category: "science" },
  { id: "neuroscience", name: "Neuroscience", category: "science" },
  { id: "biotech", name: "Biotechnology", category: "science" },

  // Business
  { id: "marketing", name: "Marketing", category: "business" },
  { id: "finance", name: "Finance", category: "business" },
  { id: "product-mgmt", name: "Product Management", category: "business" },
  { id: "startups", name: "Startup Strategy", category: "business" },
  { id: "public-speaking", name: "Public Speaking", category: "business" },

  // Cooking
  { id: "baking", name: "Baking", category: "cooking" },
  { id: "italian-cooking", name: "Italian Cooking", category: "cooking" },
  { id: "sushi", name: "Sushi Making", category: "cooking" },
  { id: "pastry", name: "Pastry", category: "cooking" },

  // Wellness
  { id: "meditation", name: "Meditation", category: "wellness" },
  { id: "nutrition", name: "Nutrition", category: "wellness" },
  { id: "fitness", name: "Fitness Training", category: "wellness" },
];

/**
 * Search skills by name (case-insensitive substring match).
 */
export function searchSkillsLocal(query: string): Skill[] {
  const q = query.toLowerCase().trim();
  if (!q) return SKILLS_DB;
  return SKILLS_DB.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      (s.subcategory && s.subcategory.toLowerCase().includes(q))
  );
}

/**
 * Get a skill by its ID.
 */
export function getSkillById(id: string): Skill | undefined {
  return SKILLS_DB.find((s) => s.id === id);
}

/**
 * Get all skills in a category.
 */
export function getSkillsByCategory(category: SkillCategory): Skill[] {
  return SKILLS_DB.filter((s) => s.category === category);
}
