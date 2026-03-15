"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SKILL_CATEGORIES, searchSkillsLocal } from "@/lib/skills-database";
import type { Skill } from "@/lib/types";

interface SkillSelectorProps {
  mode: "teach" | "learn";
  onSelect: (skill: Skill) => void;
}

export function SkillSelector({ mode, onSelect }: SkillSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const results = query.length >= 2 ? searchSkillsLocal(query) : [];
  const category = SKILL_CATEGORIES.find((c) => c.id === selectedCategory);

  function handleSelect(skill: Skill) {
    onSelect(skill);
    setIsOpen(false);
    setQuery("");
    setSelectedCategory(null);
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="mt-3 w-full card-border p-3 text-center text-gray-400 hover:text-gray-600 hover:border-black/20 transition-colors text-sm"
      >
        + Add {mode === "teach" ? "a skill to teach" : "a skill to learn"}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-end"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-cream w-full max-h-[80vh] rounded-t-3xl overflow-hidden"
            >
              {/* Search bar */}
              <div className="p-4 border-b border-black/5">
                <div className="relative">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Search skills — what's your missing piece?`}
                    className="w-full px-4 py-3 bg-black/[0.03] rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                    autoFocus
                  />
                </div>
              </div>

              <div className="overflow-y-auto max-h-[65vh] p-4">
                {/* Search results */}
                {query.length >= 2 ? (
                  <div className="space-y-1">
                    {results.length > 0 ? (
                      results.map((skill) => (
                        <button
                          key={skill.id}
                          onClick={() => handleSelect(skill)}
                          className="w-full text-left p-3 rounded-xl hover:bg-gray-50 flex items-center gap-3"
                        >
                          <span className="text-xl">{skill.emoji}</span>
                          <div>
                            <p className="font-medium text-sm">{skill.name}</p>
                            <p className="text-xs text-gray-400">
                              {skill.description}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-gray-400 text-sm">
                          No skills found for &ldquo;{query}&rdquo;
                        </p>
                        <button className="btn-secondary text-sm mt-3 !px-4 !py-2">
                          + Suggest this skill
                        </button>
                      </div>
                    )}
                  </div>
                ) : selectedCategory && category ? (
                  /* Subcategory view */
                  <div>
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className="text-sm text-terracotta mb-4"
                    >
                      &larr; All categories
                    </button>
                    {category.subcategories.map((sub) => (
                      <div key={sub.id} className="mb-6">
                        <h4 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
                          {sub.name}
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {sub.skills.map((skill) => (
                            <button
                              key={skill.id}
                              onClick={() => handleSelect(skill)}
                              className="text-left p-3 rounded-xl border border-black/5 hover:border-terracotta/30 transition-all duration-500"
                            >
                              <span className="text-lg">{skill.emoji}</span>
                              <p className="text-sm font-medium mt-1">
                                {skill.name}
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  /* Category grid */
                  <div className="grid grid-cols-3 gap-3">
                    {SKILL_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className="card-border p-4 text-center hover:shadow-md transition-shadow"
                      >
                        <span className="text-3xl">{cat.emoji}</span>
                        <p className="text-xs font-medium mt-2">{cat.name}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
