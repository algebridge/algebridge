import type { SupabaseClient, User } from "@supabase/supabase-js";

/**
 * Who a person said they are when they made their account. Self-reported, so
 * it never grants anything: a "teacher" here is a student account until an
 * admin approves it (the waiting list at the top of /admin). It answers one question, who is
 * actually signing up, and it tells the welcome page which next step to show.
 *
 * Kept in the auth user's metadata (signed_up_as, plus school_name for a
 * teacher), so it needs no table of its own; admin_user_rows reads it back.
 */
export type SignupAs = "student" | "teacher" | "parent" | "tutor";

export const SIGNUP_AS_VALUES: readonly SignupAs[] = ["student", "teacher", "parent", "tutor"];

/**
 * The type picked before a Google sign-up, held across the redirect or popup.
 * Only read when the Google account turns out to be brand new.
 */
export const SIGNUP_AS_PENDING_KEY = "algebridge-signup-as";

export function isSignupAs(v: unknown): v is SignupAs {
  return typeof v === "string" && (SIGNUP_AS_VALUES as readonly string[]).includes(v);
}

export function signupAsOf(user: User | null | undefined): SignupAs | null {
  const v = (user?.user_metadata as { signed_up_as?: unknown } | undefined)?.signed_up_as;
  return isSignupAs(v) ? v : null;
}

export function schoolNameOf(user: User | null | undefined): string {
  const v = (user?.user_metadata as { school_name?: unknown } | undefined)?.school_name;
  return typeof v === "string" ? v : "";
}

/** An account made in the last ten minutes, so a returning Google user is never relabeled. */
export function isNewAccount(user: User | null | undefined): boolean {
  const made = user?.created_at ? Date.parse(user.created_at) : NaN;
  return Number.isFinite(made) && Date.now() - made < 10 * 60 * 1000;
}

/** Writes the answer once. An account that already has one keeps it. */
export async function recordSignupAs(
  supabase: SupabaseClient,
  user: User,
  kind: SignupAs
): Promise<void> {
  if (signupAsOf(user)) return;
  await supabase.auth.updateUser({ data: { signed_up_as: kind } });
}

/**
 * An account that is already in asks to be a teacher. It joins the same
 * waiting list a teacher's sign-up does, and an admin decides.
 */
export async function askForTeacher(supabase: SupabaseClient): Promise<string | null> {
  const { error } = await supabase.auth.updateUser({ data: { signed_up_as: "teacher" satisfies SignupAs } });
  return error ? "That could not be sent. Check your connection and try again." : null;
}

/** Where to go right after sign-up, or null to stay on the login page as before. */
export function welcomePathFor(kind: SignupAs): string | null {
  return kind === "teacher" || kind === "parent" ? `/welcome` : null;
}
