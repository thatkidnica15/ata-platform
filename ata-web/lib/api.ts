/**
 * API Layer
 * =========
 * Data fetching functions for matches, sessions, and swipe candidates.
 * Currently uses Supabase directly; designed to be swappable
 * to a REST API backend.
 * 
 * @author Veronica Pilagov
 */

import { supabase } from "./supabase";
import type { Match, Session, SwipeCandidate, User } from "./types";

/**
 * Fetch swipe candidates for the current user.
 * Returns users with complementary skills, ranked by match score.
 */
export async function getSwipeCandidates(
  userId: string
): Promise<SwipeCandidate[]> {
  const { data, error } = await supabase
    .from("swipe_candidates")
    .select("*")
    .eq("for_user_id", userId)
    .order("match_score", { ascending: false })
    .limit(20);

  if (error || !data) return [];

  return data.map((row: any) => ({
    user: row.candidate_profile,
    matchScore: row.match_score,
    complementarySkills: {
      theyTeach: row.they_teach || [],
      theyLearn: row.they_learn || [],
    },
  }));
}

/**
 * Submit a swipe decision (left = skip, right = interested).
 */
export async function submitSwipe(
  userId: string,
  candidateId: string,
  direction: "left" | "right"
): Promise<Match | null> {
  const { data, error } = await supabase.from("swipes").insert({
    user_id: userId,
    candidate_id: candidateId,
    direction,
  }).select().single();

  if (error) return null;

  // Check if mutual match
  if (data?.is_match) {
    return data.match as Match;
  }
  return null;
}

/**
 * Fetch all matches for a user.
 */
export async function getMatches(userId: string): Promise<Match[]> {
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .or(`user_a_id.eq.${userId},user_b_id.eq.${userId}`)
    .order("matched_at", { ascending: false });

  if (error || !data) return [];
  return data as Match[];
}

/**
 * Get a specific match by user pairing.
 */
export async function getMatchByUser(
  userId: string,
  matchUserId: string
): Promise<Match | null> {
  const { data } = await supabase
    .from("matches")
    .select("*")
    .or(
      `and(user_a_id.eq.${userId},user_b_id.eq.${matchUserId}),and(user_a_id.eq.${matchUserId},user_b_id.eq.${userId})`
    )
    .single();

  return (data as Match) || null;
}

/**
 * Fetch all sessions for a user.
 */
export async function getSessions(userId: string): Promise<Session[]> {
  const { data, error } = await supabase
    .from("sessions")
    .select("*")
    .or(`teacher_id.eq.${userId},learner_id.eq.${userId}`)
    .order("scheduled_at", { ascending: true });

  if (error || !data) return [];
  return data as Session[];
}

/**
 * Get session room details (for video call).
 */
export async function getSessionRoom(
  sessionId: string
): Promise<{ meetingUrl: string; token: string } | null> {
  const { data, error } = await supabase
    .from("session_rooms")
    .select("meeting_url, token")
    .eq("session_id", sessionId)
    .single();

  if (error || !data) return null;
  return { meetingUrl: data.meeting_url, token: data.token };
}
