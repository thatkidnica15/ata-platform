"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { AnimatePresence } from "framer-motion";
import { ProgressBar } from "@/components/onboarding/ProgressBar";
import { StepAccountBasics } from "@/components/onboarding/StepAccountBasics";
import { StepBackground } from "@/components/onboarding/StepBackground";
import { StepVerification } from "@/components/onboarding/StepVerification";
import { StepAnalysis } from "@/components/onboarding/StepAnalysis";
import { StepSkills } from "@/components/onboarding/StepSkills";
import { StepSuggestions } from "@/components/onboarding/StepSuggestions";
import { updateProfile, uploadOnboardingCV, analyzeProfile } from "@/lib/api";
import type { Skill, ProfileAnalysisResult } from "@/lib/types";

interface OnboardingData {
  name: string;
  email: string;
  school: string;
  referralCode: string;
  linkedinUrl: string;
  linkedinText: string;
  cvFile: File | null;
  skillsTeach: Skill[];
  skillsLearn: Skill[];
  suggestedSkills: Skill[];
  analysisResults: ProfileAnalysisResult | null;
}

const TOTAL_STEPS = 6;

function RegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialStep = Number(searchParams.get("step")) || 1;
  const [step, setStep] = useState(initialStep);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    email: "",
    school: "",
    referralCode: "",
    linkedinUrl: "",
    linkedinText: "",
    cvFile: null,
    skillsTeach: [],
    skillsLearn: [],
    suggestedSkills: [],
    analysisResults: null,
  });

  // Populate user data from OAuth session (social login skips Step 1)
  useEffect(() => {
    if (initialStep >= 2) {
      supabase.auth.getUser().then(({ data: { user } }) => {
        if (user) {
          setData((prev) => ({
            ...prev,
            name: user.user_metadata?.name || user.user_metadata?.full_name || "",
            email: user.email || "",
          }));
        }
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleStep1(result: { name: string; email: string }) {
    setData((prev) => ({ ...prev, ...result }));
    setStep(2);
  }

  function handleStep2(result: { school: string; referralCode: string }) {
    setData((prev) => ({ ...prev, ...result }));
    setStep(3);
  }

  function handleStep3(result: { linkedinUrl: string; linkedinText: string; cvFile: File | null }) {
    setData((prev) => ({ ...prev, ...result }));
    setStep(4);
  }

  async function saveBackgroundData() {
    try {
      // Upload CV if provided (fire-and-forget)
      if (data.cvFile) {
        uploadOnboardingCV(data.cvFile).catch(() => {});
      }

      // Save profile fields
      const profileData: Record<string, string> = {};
      if (data.school) profileData.school = data.school;
      if (data.referralCode) profileData.referral_code = data.referralCode;
      if (data.linkedinUrl) profileData.linkedin_url = data.linkedinUrl;

      if (Object.keys(profileData).length > 0) {
        await updateProfile(profileData).catch(() => {});
      }
    } catch {
      // Non-blocking: background save
    }
  }

  function handleStep4(results: ProfileAnalysisResult | null) {
    setData((prev) => ({ ...prev, analysisResults: results }));
    setStep(5);
  }

  function handleStep5(result: { skillsTeach: Skill[]; skillsLearn: Skill[] }) {
    setData((prev) => ({ ...prev, ...result }));
    setStep(6);
  }

  async function handleComplete(acceptedSkills: Skill[]) {
    const allLearnSkills = [
      ...data.skillsLearn,
      ...acceptedSkills.filter(
        (s) => !data.skillsLearn.find((l) => l.id === s.id)
      ),
    ];

    try {
      await updateProfile({
        skills_teach: data.skillsTeach.map((s) => ({
          skill_id: s.id,
          skill_name: s.name,
          category: s.category_id,
          level: "intermediate" as const,
        })),
        skills_learn: allLearnSkills.map((s) => ({
          skill_id: s.id,
          skill_name: s.name,
          category: s.category_id,
          level: "beginner" as const,
        })),
        onboarding_completed: true,
      });
    } catch {
      // Still redirect — profile can be updated later
    }

    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-4 pt-6 pb-4">
        <div className="max-w-md mx-auto">
          <Link href="/" className="font-display text-xl font-semibold">
            at<span className="text-terracotta">a</span>
          </Link>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 mb-8">
        <div className="max-w-md mx-auto">
          <ProgressBar currentStep={step} totalSteps={TOTAL_STEPS} />
        </div>
      </div>

      {/* Step content */}
      <div className="flex-1 flex items-start justify-center px-4 pb-12">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <StepAccountBasics key="step1" onNext={handleStep1} />
            )}
            {step === 2 && (
              <StepBackground
                key="step2"
                onNext={handleStep2}
                onBack={() => setStep(1)}
                initialData={{ school: data.school, referralCode: data.referralCode }}
              />
            )}
            {step === 3 && (
              <StepVerification
                key="step3"
                onNext={handleStep3}
                onBack={() => setStep(2)}
                initialData={{ linkedinUrl: data.linkedinUrl, linkedinText: data.linkedinText, cvFile: data.cvFile }}
              />
            )}
            {step === 4 && (
              <StepAnalysis
                key="step4"
                onNext={handleStep4}
                onSaveBackground={saveBackgroundData}
                cvFile={data.cvFile}
                linkedinText={data.linkedinText}
                linkedinUrl={data.linkedinUrl}
                school={data.school}
                name={data.name}
              />
            )}
            {step === 5 && (
              <StepSkills
                key="step5"
                onNext={handleStep5}
                onBack={() => setStep(3)}
                analysisResults={data.analysisResults}
                initialData={{ skillsTeach: data.skillsTeach, skillsLearn: data.skillsLearn }}
              />
            )}
            {step === 6 && (
              <StepSuggestions
                key="step6"
                teachSkillIds={data.skillsTeach.map((s) => s.id)}
                learnSkillIds={data.skillsLearn.map((s) => s.id)}
                analysisResults={data.analysisResults}
                onComplete={handleComplete}
                onBack={() => setStep(5)}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer */}
      {step === 1 && (
        <div className="px-4 pb-8">
          <p className="text-center text-sm text-warm-grey">
            Already have an account?{" "}
            <Link href="/login" className="text-terracotta hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      )}
    </main>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterContent />
    </Suspense>
  );
}
