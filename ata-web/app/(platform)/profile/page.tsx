"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCurrentUser } from "@/lib/supabase";
import { updateProfile } from "@/lib/api";
import { SkillSelector } from "@/components/SkillSelector";
import { VerificationUpload } from "@/components/VerificationUpload";
import type { User, VerificationTier } from "@/lib/types";

const VERIFICATION_LABELS: Record<VerificationTier, { label: string; color: string }> = {
  unverified: { label: "Unverified", color: "text-gray-400" },
  evidence: { label: "Evidence Submitted", color: "text-blue-500" },
  hadi_tested: { label: "Hadi Tested", color: "text-purple-500" },
  ata_certified: { label: "At\u0101 Certified", color: "text-[#5B7B5E]" },
};

export default function ProfilePage() {
  const queryClient = useQueryClient();
  const [editingBio, setEditingBio] = useState(false);
  const [bio, setBio] = useState("");

  const { data: user, isLoading } = useQuery({
    queryKey: ["current-user"],
    queryFn: getCurrentUser,
  });

  const updateMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      setEditingBio(false);
    },
  });

  if (isLoading || !user) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-24 w-24 rounded-full bg-gray-200 mx-auto" />
        <div className="h-6 bg-gray-200 rounded w-1/2 mx-auto" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="w-24 h-24 rounded-full bg-charcoal mx-auto flex items-center justify-center text-cream text-3xl font-bold">
          {user.name[0]}
        </div>
        <h1 className="text-2xl font-bold mt-4">{user.name}</h1>

        {/* Badges */}
        {user.badges?.length > 0 && (
          <div className="flex justify-center gap-2 mt-2">
            {user.badges.map((badge: string) => (
              <span
                key={badge}
                className="text-xs px-3 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200"
              >
                {badge === "ata_adept" ? "At\u0101 Adept" : "Hadi Honored"}
              </span>
            ))}
          </div>
        )}

        {/* Bio */}
        {editingBio ? (
          <div className="mt-4">
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full p-3 border border-black/10 rounded-xl text-sm resize-none"
              rows={3}
              maxLength={200}
            />
            <div className="flex gap-2 mt-2 justify-center">
              <button
                onClick={() => updateMutation.mutate({ bio } as Partial<User>)}
                className="btn-primary text-sm !px-4 !py-2"
              >
                Save
              </button>
              <button
                onClick={() => setEditingBio(false)}
                className="btn-secondary text-sm !px-4 !py-2"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p
            className="text-gray-400 mt-2 cursor-pointer hover:text-gray-600"
            onClick={() => {
              setBio(user.bio || "");
              setEditingBio(true);
            }}
          >
            {user.bio || "Tap to add bio..."}
          </p>
        )}
      </div>

      {/* Skills I Teach */}
      <section>
        <h2 className="font-bold mb-3">Skills I Teach</h2>
        <div className="space-y-2">
          {user.skills_teach?.map((skill: { skill_id: string; skill_name: string }) => {
            const tier = user.verifications?.[skill.skill_id] || "unverified";
            const tierInfo = VERIFICATION_LABELS[tier as VerificationTier];
            return (
              <div
                key={skill.skill_id}
                className="card-border p-3 flex items-center justify-between"
              >
                <span className="font-medium">{skill.skill_name}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-xs ${tierInfo.color}`}>
                    {tierInfo.label}
                  </span>
                  {tier === "unverified" && (
                    <VerificationUpload skillId={skill.skill_id} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <SkillSelector
          mode="teach"
          onSelect={(skill) =>
            updateMutation.mutate({
              skills_teach: [
                ...(user.skills_teach || []),
                {
                  skill_id: skill.id,
                  skill_name: skill.name,
                  category: skill.category_id,
                  level: "intermediate",
                },
              ],
            } as Partial<User>)
          }
        />
      </section>

      {/* Skills I Want to Learn */}
      <section>
        <h2 className="font-bold mb-3">Skills I Want to Learn</h2>
        <div className="space-y-2">
          {user.skills_learn?.map((skill: { skill_id: string; skill_name: string }) => (
            <div key={skill.skill_id} className="card-border p-3">
              <span className="font-medium">{skill.skill_name}</span>
            </div>
          ))}
        </div>
        <SkillSelector
          mode="learn"
          onSelect={(skill) =>
            updateMutation.mutate({
              skills_learn: [
                ...(user.skills_learn || []),
                {
                  skill_id: skill.id,
                  skill_name: skill.name,
                  category: skill.category_id,
                  level: "beginner",
                },
              ],
            } as Partial<User>)
          }
        />
      </section>

      {/* Credibility Scores */}
      {user.credibility_scores &&
        Object.keys(user.credibility_scores).length > 0 && (
          <section>
            <h2 className="font-bold mb-3">Credibility Scores</h2>
            <div className="space-y-2">
              {Object.entries(user.credibility_scores).map(
                ([skill, score]) => (
                  <div
                    key={skill}
                    className="card-border p-3 flex items-center gap-3"
                  >
                    <span className="flex-1 font-medium">{skill}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-black/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            background: "linear-gradient(90deg, #1A1A1A, #C77866)",
                            width: `${(score as number) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm text-gray-400">
                        {Math.round((score as number) * 100)}%
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </section>
        )}
    </div>
  );
}
