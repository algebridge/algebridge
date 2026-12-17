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
  kind: RewardKind;
  /** The teacher's own (the starting ideas can only be turned off). */
  custom: boolean;
  /** A class goal: Bridgeys in so far this round, and the caller's share. */
  raised: number;
  mine: number;
  /** A filled class goal waits for the teacher. */
  waiting: boolean;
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
  /** A filled class goal. */
  forClass?: boolean;
}

export type RewardArtId =
  | "music" | "helper" | "seat" | "game" | "homework" | "swap" | "board" | "chair"
  | "note" | "cap" | "break" | "snack" | "desk" | "teach" | "pair" | "calendar" | "gift"
  | "star" | "trophy" | "phone" | "dj" | "door" | "retry" | "half" | "bonus" | "sticker"
  | "pencil" | "mug" | "movie" | "pizza" | "outside";

export type RewardGroup = "Class goals" | "Shout-outs" | "Class perks" | "Seats" | "Class jobs" | "Homework and tests" | "Treats and things";

export interface RewardIdea {
  title: string;
  cost: number;
  art: RewardArtId;
  group: RewardGroup;
  /** "class": a goal the whole class chips in for. */
  kind?: RewardKind;
}

export type RewardKind = "student" | "class";

/** Gallery order of the groups. */
export const REWARD_GROUPS: RewardGroup[] = [
  "Class goals",
  "Class perks",
  "Seats",
  "Homework and tests",
  "Class jobs",
  "Shout-outs",
  "Treats and things",
];

/**
 * Every class starts with all of these on (the database seeds them the first
 * time the class's rewards are read, from the copy in the class rewards
 * migration, which must match this list); a teacher turns off what they do
 * not want in Controls. Gathered Dec 14 2026 from what middle and high school
 * teachers say works on Reddit (r/Teachers, r/MiddleSchoolTeacher,
 * r/ScienceTeachers, r/highschool). Prices against pay of 10 to 34 Bridgeys a
 * skill: 90 is a few skills, 350 is a couple of weeks; a class goal is a few
 * weeks of a whole class chipping in. The ones that touch grades are each
 * teacher's call to keep.
 */
export const REWARD_IDEAS: RewardIdea[] = [
  // Class goals: the whole class chips in
  { title: "Music for the whole period", cost: 1150, art: "music", group: "Class goals", kind: "class" },
  { title: "Five minutes of free time for everyone", cost: 1400, art: "break", group: "Class goals", kind: "class" },
  { title: "Hat day for the whole class", cost: 1400, art: "cap", group: "Class goals", kind: "class" },
  { title: "Class picks the brain break all week", cost: 1700, art: "break", group: "Class goals", kind: "class" },
  { title: "Review game day", cost: 2300, art: "game", group: "Class goals", kind: "class" },
  { title: "Everyone picks their seat for a day", cost: 2300, art: "seat", group: "Class goals", kind: "class" },
  { title: "Class outside for a period", cost: 2900, art: "outside", group: "Class goals", kind: "class" },
  { title: "No homework for one night", cost: 3500, art: "homework", group: "Class goals", kind: "class" },
  { title: "Movie or video day", cost: 4600, art: "movie", group: "Class goals", kind: "class" },
  { title: "Snack party", cost: 4600, art: "snack", group: "Class goals", kind: "class" },
  { title: "Pizza party", cost: 6900, art: "pizza", group: "Class goals", kind: "class" },
  // Class perks
  { title: "Music while you work", cost: 115, art: "music", group: "Class perks" },
  { title: "Pick the brain break", cost: 115, art: "break", group: "Class perks" },
  { title: "Wear a hat in class", cost: 140, art: "cap", group: "Class perks" },
  { title: "Earbuds in during work time", cost: 175, art: "music", group: "Class perks" },
  { title: "Five minutes of free time", cost: 175, art: "break", group: "Class perks" },
  { title: "Be the class DJ for the day", cost: 230, art: "dj", group: "Class perks" },
  { title: "Choose the class game", cost: 230, art: "game", group: "Class perks" },
  { title: "Pick a dance the teacher has to try", cost: 290, art: "dj", group: "Class perks" },
  // Seats
  { title: "Pick your seat for a day", cost: 175, art: "seat", group: "Seats" },
  { title: "Sit in the comfy chair", cost: 175, art: "chair", group: "Seats" },
  { title: "Choose your group partner", cost: 175, art: "pair", group: "Seats" },
  { title: "Use the teacher's chair for a day", cost: 230, art: "chair", group: "Seats" },
  { title: "Sit at the teacher's desk", cost: 290, art: "desk", group: "Seats" },
  { title: "Sit with a friend for a week", cost: 460, art: "pair", group: "Seats" },
  // Homework and tests
  { title: "Extra hall pass", cost: 115, art: "door", group: "Homework and tests" },
  { title: "Swap one homework problem", cost: 115, art: "swap", group: "Homework and tests" },
  { title: "Skip one homework problem", cost: 175, art: "swap", group: "Homework and tests" },
  { title: "One-day late pass", cost: 230, art: "calendar", group: "Homework and tests" },
  { title: "Retry one quiz question", cost: 230, art: "retry", group: "Homework and tests" },
  { title: "50/50 on one test question", cost: 290, art: "half", group: "Homework and tests" },
  { title: "5 extra credit points", cost: 290, art: "bonus", group: "Homework and tests" },
  { title: "Homework pass", cost: 350, art: "homework", group: "Homework and tests" },
  { title: "Drop your lowest homework score", cost: 575, art: "bonus", group: "Homework and tests" },
  // Class jobs
  { title: "Write the warm-up on the board", cost: 90, art: "board", group: "Class jobs" },
  { title: "Teacher's helper for a day", cost: 140, art: "helper", group: "Class jobs" },
  { title: "Host the review game", cost: 230, art: "game", group: "Class jobs" },
  { title: "Teach the class for 5 minutes", cost: 350, art: "teach", group: "Class jobs" },
  // Shout-outs
  { title: "Sign the class wall of fame", cost: 70, art: "star", group: "Shout-outs" },
  { title: "A good-news note home", cost: 90, art: "note", group: "Shout-outs" },
  { title: "A good-news call home", cost: 140, art: "phone", group: "Shout-outs" },
  { title: "Keep the class trophy for a week", cost: 230, art: "trophy", group: "Shout-outs" },
  // Treats and things
  { title: "Pick a sticker", cost: 60, art: "sticker", group: "Treats and things" },
  { title: "A fun pencil or gel pen", cost: 70, art: "pencil", group: "Treats and things" },
  { title: "Chew gum in class", cost: 90, art: "snack", group: "Treats and things" },
  { title: "Pick from the snack box", cost: 115, art: "snack", group: "Treats and things" },
  { title: "Snack during class", cost: 140, art: "snack", group: "Treats and things" },
  { title: "Hot chocolate", cost: 175, art: "mug", group: "Treats and things" },
  { title: "Pick from the prize box", cost: 175, art: "gift", group: "Treats and things" },
];

/** Prices a teacher picks from, so nobody types a number. */
export const PRICE_STEPS = [
  25, 50, 60, 70, 75, 90, 100, 115, 140, 150, 175, 200, 230, 250, 290, 300, 350, 400, 460, 500, 575, 750, 1000,
];

/** Prices for a class goal. */
export const GOAL_PRICE_STEPS = [500, 750, 1000, 1150, 1400, 1700, 2000, 2300, 2900, 3500, 4000, 4600, 5000, 6900, 8000, 10000, 15000];

/** Prices a reward's current price may need that the steps lack (an older custom price). */
export function priceChoices(current: number, kind: RewardKind = "student"): number[] {
  const steps = kind === "class" ? GOAL_PRICE_STEPS : PRICE_STEPS;
  return steps.includes(current) ? steps : [...steps, current].sort((a, b) => a - b);
}

const ART_WORDS: [RegExp, RewardArtId][] = [
  [/movie|video|film/, "movie"],
  [/pizza|party/, "pizza"],
  [/outside|outdoor|picnic/, "outside"],
  [/\bdj\b|dance|speaker/, "dj"],
  [/music|song|headphone|earbud|playlist/, "music"],
  [/late|extension|deadline|extra day/, "calendar"],
  [/50.?50|half|eliminate|lifeline/, "half"],
  [/retry|retake|redo|again|second chance/, "retry"],
  [/extra credit|bonus|points|lowest|drop/, "bonus"],
  [/hall pass|bathroom|water|leave/, "door"],
  [/homework|pass\b/, "homework"],
  [/swap|skip|trade/, "swap"],
  [/desk/, "desk"],
  [/chair|couch|bean ?bag|sofa|pillow/, "chair"],
  [/partner|group|friend|team/, "pair"],
  [/seat|sit\b|spot/, "seat"],
  [/game|dice|puzzle|kahoot|bingo|quizlet|gimkit|blooket/, "game"],
  [/board|marker|chalk|warm.?up/, "board"],
  [/call|phone|text/, "phone"],
  [/note|letter|postcard|email/, "note"],
  [/trophy|award|champion|goat|mvp|medal/, "trophy"],
  [/fame|star|shout|sign/, "star"],
  [/hat|cap|hood|sunglasses/, "cap"],
  [/sticker|stamp|tattoo/, "sticker"],
  [/pencil|pen\b|eraser|marker|highlighter|supplies/, "pencil"],
  [/hot chocolate|cocoa|tea\b|coffee|mug/, "mug"],
  [/break|stretch|minute|walk|free time/, "break"],
  [/snack|treat|candy|food|eat|drink|gum|chips|cookie/, "snack"],
  [/teach|explain|present/, "teach"],
  [/help|assistant|monitor|job/, "helper"],
];

/** The group a reward sits in: its idea's, or "Your own". */
export function rewardGroup(r: Pick<ClassReward, "title" | "kind">): RewardGroup | "Your own" {
  if (r.kind === "class") return "Class goals";
  const t = r.title.trim().toLowerCase();
  return REWARD_IDEAS.find((i) => i.title.toLowerCase() === t)?.group ?? "Your own";
}

/** The picture for a reward: an idea's own, or one guessed from a teacher's own name for it. */
export function rewardArt(title: string): RewardArtId {
  const t = title.trim().toLowerCase();
  const idea = REWARD_IDEAS.find((i) => i.title.toLowerCase() === t);
  if (idea) return idea.art;
  for (const [re, art] of ART_WORDS) if (re.test(t)) return art;
  return "gift";
}

/** Rewards of a class's own, on top of the starting ideas. */
export const MAX_OWN = 30;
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
    ...(r.for_class ? { forClass: true } : {}),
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
      kind: r.kind === "class" ? "class" : "student",
      custom: r.custom === true,
      raised: Number(r.raised ?? 0),
      mine: Number(r.mine ?? 0),
      waiting: r.waiting === true,
    })),
    error: null,
  };
}

/** Add (id null), change, switch off, or remove (removed, the teacher's own only) one of a class's rewards. */
export async function saveClassReward(
  classId: string,
  reward: { id: string | null; title: string; cost: number; active: boolean; removed?: boolean; kind?: RewardKind },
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
    p_kind: reward.kind ?? "student",
  });
  return error ? messageOf(error) : null;
}

/** Many on/off and price changes at once (the Controls tab's Save). */
export async function setClassRewards(
  classId: string,
  changes: { id: string; active: boolean; cost: number }[],
): Promise<string | null> {
  if (changes.length === 0) return null;
  const supabase = createClient();
  if (!supabase) return "Cloud login is not configured yet.";
  const { error } = await supabase.rpc("set_class_rewards", { p_class: classId, p_changes: changes });
  return error ? messageOf(error) : null;
}

/**
 * Chip in to a class goal: take the Bridgeys, send them, and give back
 * whatever the goal did not need (or all of it if the gift did not go through).
 */
export async function chipIn(goal: ClassReward, amount: number): Promise<{ ok: boolean; message: string; reached?: boolean }> {
  const supabase = createClient();
  if (!supabase) return { ok: false, message: "Cloud login is not configured yet." };
  const paid = payForClassReward(amount, goal.title);
  if (!paid.ok) return paid;
  const { data, error } = await supabase.rpc("chip_in_class_goal", { p_reward: goal.id, p_amount: amount });
  if (error) {
    if (paid.charged) giveBackBridgeys(amount);
    return { ok: false, message: messageOf(error) };
  }
  const j = (data ?? {}) as { taken?: number; reached?: boolean };
  const taken = Math.max(0, Math.min(amount, Number(j.taken) || 0));
  if (paid.charged && taken < amount) giveBackBridgeys(amount - taken);
  return j.reached
    ? { ok: true, reached: true, message: `${goal.title} is reached. Your teacher has it now.` }
    : { ok: true, message: `You put in ${taken} Bridgeys.` };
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
