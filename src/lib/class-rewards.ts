/**
 * Class rewards: perks a teacher lists for their class (a homework pass,
 * picking a seat). A student spends Bridgeys on one; the teacher hands it
 * over in class and marks it given, or declines it and the Bridgeys come back.
 *
 * Rules live in supabase/schema-2026-12-14-class-rewards.sql (tested by
 * scripts/test-class-rewards-2026-12-14.mjs). Bridgeys live in the student's
 * own progress, so the cost comes off here before the request is sent, and
 * refunds are claimed from the database (claimClassRewardRefunds).
 */

import { createClient } from "@/lib/supabase/client";
import { giveBackBridgeys, payForClassReward } from "@/lib/bridgeys";

export interface ClassReward {
  id: string;
  title: string;
  cost: number;
  active: boolean;
}

export type RewardStatus = "pending" | "given" | "declined" | "cancelled";

export interface RewardRequest {
  id: string;
  title: string;
  cost: number;
  status: RewardStatus;
  createdAt: string;
  decidedAt: string | null;
  studentId?: string;
  studentName?: string;
}

export type RewardArtId =
  | "music" | "helper" | "seat" | "game" | "homework" | "swap" | "board" | "chair"
  | "note" | "cap" | "break" | "snack" | "desk" | "teach" | "pair" | "calendar" | "gift";

export interface RewardIdea {
  title: string;
  cost: number;
  art: RewardArtId;
}

/**
 * Rewards a teacher adds with one tap, cheapest first, picked for middle and
 * high school. Prices against pay of 10 to 34 Bridgeys a skill: 80 is a few
 * skills, 300 is a couple of weeks. Nothing here trades on grades, hints or
 * answers.
 */
export const REWARD_IDEAS: RewardIdea[] = [
  { title: "Write the warm-up on the board", cost: 80, art: "board" },
  { title: "A good-news note home", cost: 80, art: "note" },
  { title: "Music while you work", cost: 100, art: "music" },
  { title: "Pick the brain break", cost: 100, art: "break" },
  { title: "Teacher's helper for a day", cost: 120, art: "helper" },
  { title: "Wear a hat in class", cost: 120, art: "cap" },
  { title: "Snack during class", cost: 120, art: "snack" },
  { title: "Pick your seat for a day", cost: 150, art: "seat" },
  { title: "Sit in the comfy chair", cost: 150, art: "chair" },
  { title: "Swap one homework problem", cost: 150, art: "swap" },
  { title: "Choose your group partner", cost: 150, art: "pair" },
  { title: "Choose the class game", cost: 200, art: "game" },
  { title: "One-day late pass", cost: 200, art: "calendar" },
  { title: "Sit at the teacher's desk", cost: 250, art: "desk" },
  { title: "Homework pass", cost: 300, art: "homework" },
  { title: "Teach the class for 5 minutes", cost: 300, art: "teach" },
];

/** Prices a teacher picks from, so nobody types a number. */
export const PRICE_STEPS = [25, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300, 400, 500, 750, 1000];

/** Prices a reward's current price may need that the steps lack (an older custom price). */
export function priceChoices(current: number): number[] {
  return PRICE_STEPS.includes(current) ? PRICE_STEPS : [...PRICE_STEPS, current].sort((a, b) => a - b);
}

const ART_WORDS: [RegExp, RewardArtId][] = [
  [/music|song|headphone|playlist|dj/, "music"],
  [/late|extension|deadline|extra day/, "calendar"],
  [/homework|pass\b/, "homework"],
  [/swap|skip|trade/, "swap"],
  [/desk/, "desk"],
  [/chair|couch|bean ?bag|sofa|pillow/, "chair"],
  [/partner|group|friend|team/, "pair"],
  [/seat|sit\b|spot/, "seat"],
  [/game|dice|puzzle|kahoot|bingo/, "game"],
  [/board|marker|chalk|warm.?up/, "board"],
  [/note|letter|call home|postcard|phone/, "note"],
  [/hat|cap|hood|sunglasses/, "cap"],
  [/break|stretch|minute|walk/, "break"],
  [/snack|treat|candy|food|eat|drink|gum/, "snack"],
  [/teach|explain|present/, "teach"],
  [/help|assistant|monitor|job/, "helper"],
];

/** The picture for a reward: an idea's own, or one guessed from a teacher's own name for it. */
export function rewardArt(title: string): RewardArtId {
  const t = title.trim().toLowerCase();
  const idea = REWARD_IDEAS.find((i) => i.title.toLowerCase() === t);
  if (idea) return idea.art;
  for (const [re, art] of ART_WORDS) if (re.test(t)) return art;
  return "gift";
}

export const MAX_REWARDS = 12;
export const MAX_WAITING = 3;

const MIGRATION_HINT = "Class rewards are being set up. Try again soon.";

function missing(error: { code?: string; message?: string }): boolean {
  return error.code === "PGRST202" || error.code === "42883" || /does not exist|could not find the function/i.test(error.message ?? "");
}

function messageOf(error: { code?: string; message?: string }): string {
  return missing(error) ? MIGRATION_HINT : error.message ?? "Something went wrong. Try again.";
}

function toRequest(r: Record<string, unknown>): RewardRequest {
  return {
    id: String(r.id),
    title: String(r.title ?? ""),
    cost: Number(r.cost ?? 0),
    status: (r.status as RewardStatus) ?? "pending",
    createdAt: String(r.created_at ?? ""),
    decidedAt: typeof r.decided_at === "string" ? r.decided_at : null,
    ...(r.student_id ? { studentId: String(r.student_id), studentName: String(r.student_name ?? "A student") } : {}),
  };
}

export async function getClassRewards(classId: string): Promise<{ rewards: ClassReward[]; error: string | null }> {
  const supabase = createClient();
  if (!supabase) return { rewards: [], error: null };
  const { data, error } = await supabase.rpc("class_rewards_for", { p_class: classId });
  if (error) return { rewards: [], error: messageOf(error) };
  return {
    rewards: ((data ?? []) as Record<string, unknown>[]).map((r) => ({
      id: String(r.id),
      title: String(r.title),
      cost: Number(r.cost),
      active: r.active !== false,
    })),
    error: null,
  };
}

/** Add (id null), change, switch off, or remove (removed) one of a class's rewards. */
export async function saveClassReward(
  classId: string,
  reward: { id: string | null; title: string; cost: number; active: boolean; removed?: boolean },
): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return "Cloud login is not configured yet.";
  const { error } = await supabase.rpc("save_class_reward", {
    p_class: classId,
    p_id: reward.id,
    p_title: reward.title,
    p_cost: Math.round(reward.cost),
    p_active: reward.active,
    p_removed: reward.removed ?? false,
  });
  return error ? messageOf(error) : null;
}

/** The teacher's list: everything waiting, then the last two weeks. */
export async function getClassRewardRequests(classId: string): Promise<RewardRequest[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("class_reward_requests_for", { p_class: classId });
  if (error) return [];
  return ((data ?? []) as Record<string, unknown>[]).map(toRequest);
}

export async function decideClassReward(requestId: string, status: "given" | "declined"): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return "Cloud login is not configured yet.";
  const { error } = await supabase.rpc("decide_class_reward", { p_request: requestId, p_status: status });
  return error ? messageOf(error) : null;
}

/** The student's own requests in one class. */
export async function getMyRewardRequests(classId: string): Promise<RewardRequest[]> {
  const supabase = createClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("my_class_reward_requests", { p_class: classId });
  if (error) return [];
  return ((data ?? []) as Record<string, unknown>[]).map(toRequest);
}

/**
 * Spend the Bridgeys, then send the request. If the request does not go
 * through, the Bridgeys go straight back.
 */
export async function askForReward(reward: ClassReward): Promise<{ ok: boolean; message: string }> {
  const supabase = createClient();
  if (!supabase) return { ok: false, message: "Cloud login is not configured yet." };
  const paid = payForClassReward(reward.cost, reward.title);
  if (!paid.ok) return paid;
  const { error } = await supabase.rpc("request_class_reward", { p_reward: reward.id, p_charged: paid.charged });
  if (error) {
    if (paid.charged) giveBackBridgeys(reward.cost);
    return { ok: false, message: messageOf(error) };
  }
  return { ok: true, message: `Sent to your teacher. ${reward.cost} Bridgeys spent.` };
}

export async function cancelRewardRequest(requestId: string): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return "Cloud login is not configured yet.";
  const { error } = await supabase.rpc("cancel_class_reward", { p_request: requestId });
  return error ? messageOf(error) : null;
}

/** Bridgeys owed back for declined or cancelled requests, added to the save. Returns the amount. */
export async function claimClassRewardRefunds(): Promise<number> {
  const supabase = createClient();
  if (!supabase) return 0;
  const { data, error } = await supabase.rpc("claim_class_reward_refunds");
  if (error) return 0;
  const n = Math.max(0, Math.min(100000, Number(data) || 0));
  if (n > 0) giveBackBridgeys(n);
  return n;
}
