import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");

  if (code) {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      // Check if user has completed onboarding
      const { data: profile } = await supabase
        .from("users")
        .select("onboarding_completed")
        .eq("id", data.user.id)
        .single();

      if (profile?.onboarding_completed) {
        return NextResponse.redirect(new URL("/dashboard", requestUrl.origin));
      }

      // New user or incomplete onboarding → go to register flow (skip Step 1)
      return NextResponse.redirect(new URL("/register?step=2", requestUrl.origin));
    }
  }

  // Something went wrong → back to login
  return NextResponse.redirect(new URL("/login", requestUrl.origin));
}
