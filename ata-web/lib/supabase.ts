/**
 * Supabase Client Configuration
 * ==============================
 * Initialises the Supabase client for authentication and database access.
 * 
 * Environment variables are required:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY
 * 
 * @author Veronica Pilagov
 */

import { createClient } from "@supabase/supabase-js";
import type { User } from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Get the currently authenticated user with their full profile.
 */
export async function getCurrentUser(): Promise<User | null> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (!profile) return null;

  return {
    id: profile.id,
    email: session.user.email || "",
    name: profile.name || "",
    avatarUrl: profile.avatar_url,
    bio: profile.bio,
    teachSkills: profile.teach_skills || [],
    learnSkills: profile.learn_skills || [],
    verificationTier: profile.verification_tier || "unverified",
    badges: profile.badges || [],
    rating: profile.rating || 0,
    sessionsCompleted: profile.sessions_completed || 0,
    joinedAt: profile.created_at,
    timezone: profile.timezone,
  };
}
