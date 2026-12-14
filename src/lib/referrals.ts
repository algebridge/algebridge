import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Invite links, from the app's side. The rules live in the database
 * (supabase/schema-2026-12-14-referrals.sql): a referral counts once the new
 * friend finishes a skill; it pays the inviter REFERRAL_BRIDGEYS (at most
 * REFERRAL_WEEKLY_CAP friends in any 7 days) and the friend REFERRAL_WELCOME.
 * Bridgeys live in the student's own progress, so the app adds what
 * claim_referral_rewards returns. Every call fails quietly: before the
 * migration runs, or offline, invites just wait.
 */

export const REFERRAL_BRIDGEYS = 100;
export const REFERRAL_WELCOME = 50;
export const REFERRAL_WEEKLY_CAP = 5;

export interface ReferralStatus {
  code: string | null;
  /** Accounts made with this person's link. */
  joined: number;
  /** Of those, friends who finished a skill. */
  counted: number;
  /** Of those, friends already paid for. */
  paid: number;
  /** This account came from someone's invite. */
  invited: boolean;
  welcomePaid: boolean;
}

export interface ReferralClaim {
  bridgeys: number;
  friends: number;
  welcome: boolean;
}

function num(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;
}

export async function myReferralCode(supabase: SupabaseClient): Promise<string | null> {
  const { data, error } = await supabase.rpc("my_referral_code");
  return !error && typeof data === "string" ? data : null;
}

export async function referralStatus(supabase: SupabaseClient): Promise<ReferralStatus | null> {
  const { data, error } = await supabase.rpc("referral_status");
  if (error || !data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  return {
    code: typeof d.code === "string" ? d.code : null,
    joined: num(d.joined),
    counted: num(d.counted),
    paid: num(d.paid),
    invited: d.invited === true,
    welcomePaid: d.welcome_paid === true,
  };
}

export async function recordReferral(supabase: SupabaseClient, code: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("record_referral", { p_code: code });
  return !error && data === true;
}

export async function claimReferralRewards(supabase: SupabaseClient): Promise<ReferralClaim | null> {
  const { data, error } = await supabase.rpc("claim_referral_rewards");
  if (error || !data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  // A ceiling on what one claim can add, whatever the server sends.
  const bridgeys = Math.min(num(d.bridgeys), REFERRAL_BRIDGEYS * REFERRAL_WEEKLY_CAP + REFERRAL_WELCOME);
  return { bridgeys, friends: num(d.friends), welcome: d.welcome === true };
}
