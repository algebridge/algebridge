/**
 * A lesson link that works before there is an account.
 *
 * A teacher puts a lesson link on the board. A student who opens it signed
 * out solves five real problems on that skill first, then makes an account,
 * and the five are saved to it. This file holds that round between the last
 * problem and the first sign-in, and credits it once.
 *
 * Shared computers are the hard part. The round lives in this tab's
 * sessionStorage, so another tab or the next browser session never sees it,
 * it expires after two hours, and signing out clears it (every
 * "algebridge" key in sessionStorage goes with the account, auth.tsx). A
 * sign-up that has to confirm its email moves it into the confirmation
 * record instead, tied to the address that signed up.
 *
 * Nothing is sent anywhere until the student has an account.
 */

import type { ProblemLogEntry } from "@/types";

export const GUEST_ROUND_KEY = "algebridge-guest-round";
export const GUEST_ROUND_EVENT = "algebridge:guest-round";
/** Five first-try right answers finish a skill, so a perfect round is a finished skill. */
export const GUEST_ROUND_SIZE = 5;
const LIFETIME_MS = 2 * 60 * 60 * 1000;
/** Every try is kept, not just the first, so a very stubborn round is capped. */
const MAX_TRIES = 40;

/** One checked answer, in the shape the practice log keeps. */
export type GuestTry = Omit<ProblemLogEntry, "at">;

export interface GuestRound {
  skillId: string;
  tries: GuestTry[];
  /** The class to join once there is an account: set only when the student chose to. */
  joinCode: string | null;
  /** Past the last problem: the finish card shows, also after Back from the sign-up page. */
  done: boolean;
  /** When the round was last touched, in ms. */
  at: number;
}

/**
 * A class code as typed, pasted or read off a link: six characters, 0 to 9
 * and A to F. An O read off the board is a 0, and an I or L a 1.
 */
export function cleanClassCode(raw: string | null | undefined): string | null {
  const code = (raw ?? "").trim().toUpperCase().replace(/O/g, "0").replace(/[IL]/g, "1");
  return /^[0-9A-F]{6}$/.test(code) ? code : null;
}

/** The link a teacher shares: it opens the lesson, signed in or not, and names the class. */
export function classLessonPath(unitId: string, skillId: string, joinCode: string): string {
  return `/learn/${unitId}/${skillId}?class=${encodeURIComponent(joinCode)}`;
}

/** Reads a stored round, or null when it is missing, damaged or too old. Pure, for the tests. */
export function parseGuestRound(raw: string | null | undefined, now: number): GuestRound | null {
  if (!raw) return null;
  try {
    const r = JSON.parse(raw) as Partial<GuestRound> | null;
    if (!r || typeof r.skillId !== "string" || !Array.isArray(r.tries) || typeof r.at !== "number") return null;
    if (now - r.at > LIFETIME_MS || r.at > now + 60_000) return null;
    const tries = r.tries.filter(
      (t): t is GuestTry =>
        !!t && t.skillId === r.skillId && typeof t.prompt === "string" && typeof t.correct === "boolean" && typeof t.attempt === "number"
    );
    return { skillId: r.skillId, tries: tries.slice(0, MAX_TRIES), joinCode: cleanClassCode(r.joinCode), done: r.done === true, at: r.at };
  } catch {
    return null;
  }
}

function read(): GuestRound | null {
  try {
    return parseGuestRound(window.sessionStorage.getItem(GUEST_ROUND_KEY), Date.now());
  } catch {
    return null;
  }
}

function write(round: GuestRound): void {
  try {
    window.sessionStorage.setItem(GUEST_ROUND_KEY, JSON.stringify(round));
  } catch {
    /* no session storage: the round still plays, it just cannot be saved after */
  }
}

/** A new round on a skill. Whatever an earlier one held is gone. */
export function startGuestRound(skillId: string): void {
  write({ skillId, tries: [], joinCode: null, done: false, at: Date.now() });
}

/** Adds one checked answer to the round on this skill. */
export function addGuestTry(entry: GuestTry): void {
  const round = read();
  const tries = round?.skillId === entry.skillId ? round.tries : [];
  if (tries.length >= MAX_TRIES) return;
  write({ skillId: entry.skillId, tries: [...tries, entry], joinCode: round?.joinCode ?? null, done: false, at: Date.now() });
}

/** The student is past the last problem. */
export function finishGuestRound(skillId: string): void {
  const round = read();
  if (round?.skillId === skillId) write({ ...round, done: true, at: Date.now() });
}

/** The student chose to join this class with the account they are about to make. */
export function chooseGuestClass(skillId: string, joinCode: string | null): void {
  const round = read();
  write({ skillId, tries: round?.skillId === skillId ? round.tries : [], joinCode: cleanClassCode(joinCode), done: true, at: Date.now() });
}

export function peekGuestRound(): GuestRound | null {
  return typeof window === "undefined" ? null : read();
}

/** The round, and clears it, so it can only ever be credited once. */
export function takeGuestRound(): GuestRound | null {
  const round = peekGuestRound();
  forgetGuestRound();
  return round;
}

export function forgetGuestRound(): void {
  try {
    window.sessionStorage.removeItem(GUEST_ROUND_KEY);
  } catch {
    /* nothing was kept */
  }
}

/** Back from a confirmation email, maybe the next day: the round starts its two hours again. */
export function restoreGuestRound(round: unknown): void {
  const r = parseGuestRound(JSON.stringify({ ...(round as object), at: Date.now() }), Date.now());
  if (!r) return;
  write(r);
  // The account may already be loaded, so the keeper has looked and found nothing.
  window.dispatchEvent(new Event(GUEST_ROUND_EVENT));
}

export interface GuestCredit {
  correct: boolean;
  opts: { firstTry: boolean; run: number; log: Omit<ProblemLogEntry, "skillId" | "correct" | "at"> };
}

/**
 * The round as calls to recordProblemAttempt, in order, with the same rules
 * as the practice card: only a right answer on the first try counts toward
 * finishing the skill, and a miss ends the run.
 */
export function guestCredits(round: GuestRound): GuestCredit[] {
  let run = 0;
  return round.tries.map(({ skillId: _skill, correct, ...log }) => {
    const firstTry = log.attempt === 1;
    if (correct && firstTry) run += 1;
    else if (!correct) run = 0;
    return { correct, opts: { firstTry, run: Math.max(run, 1), log } };
  });
}

/** Problems solved and first-try right answers, for the finish card. */
export function guestScore(tries: readonly { correct: boolean; attempt: number }[]): { solved: number; firstTry: number } {
  return {
    solved: tries.filter((t) => t.correct).length,
    firstTry: tries.filter((t) => t.correct && t.attempt === 1).length,
  };
}
