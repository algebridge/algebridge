/**
 * Arcade questions from the unit a student is on.
 *
 * The games (public/arcade) are static pages and know nothing about the
 * course, so the site hands them a pool: real problems from the student's
 * unit, from its first lesson up to the one they are on, turned into four
 * choice questions. The pool has two kinds:
 *
 *   card  any question that reads on the kit's question card (a sentence, a
 *         small table). The required question every game asks comes from here.
 *   sign  the few that are pure math and short enough to paint on a sign, a
 *         lane arch or a ball ("x + 5 = −14", "(x³)²"). Games that put math in
 *         the world use these; a unit without enough of them keeps the game's
 *         own quick math on its signs.
 *
 * Everything here is pure: the route (app/api/arcade/questions) passes the
 * problems in, and the tests pass their own.
 */

import type { PracticeProblem } from "@/types";

/** Where the site keeps the pool for the games. Not under "arcade:", so the save sync never uploads it. */
export const UNIT_POOL_KEY = "algebridge:arcade-unit";
export const POOL_VERSION = 1;
export const CARD_COUNT = 40;
export const SIGN_COUNT = 40;
/** The longest sign question and choice kept; each game asks for what fits its own signs. */
export const SIGN_TEXT_MAX = 32;
export const SIGN_CHOICE_MAX = 10;
const CARD_TEXT_MAX = 240;
const CARD_CHOICE_MAX = 40;
const WHY_MAX = 260;

export interface CardQuestion {
  /** The prompt. May hold a [[table]] marker and caret powers; the kit draws both. */
  q: string;
  c: string[];
  /** Index of the right choice. */
  a: number;
  /** The worked answer, shown after a wrong pick. */
  why?: string;
}

export interface SignQuestion {
  q: string;
  c: string[];
  a: number;
}

export interface UnitPool {
  v: typeof POOL_VERSION;
  course: string;
  courseName: string;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
  /** The lesson the student is on: questions come from the unit's lessons up to this one. */
  upto: string;
  skillTitle: string;
  card: CardQuestion[];
  sign: SignQuestion[];
  /** When it was made (ms). */
  at: number;
}

export type Rng = () => number;

interface SkillLike {
  id: string;
  title: string;
}

/** The unit's lessons from the first up to `upto`; all of them when `upto` is not in the unit. */
export function skillsUpTo<S extends SkillLike>(skills: readonly S[], upto: string | null | undefined): S[] {
  const at = upto ? skills.findIndex((s) => s.id === upto) : -1;
  return at < 0 ? [...skills] : skills.slice(0, at + 1);
}

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const stripTag = (prompt: string) => prompt.replace(/\s*\((?:Review|Variant|Set)\s+\d+\)\s*$/i, "").trim();
const TABLE = /\[\[([^\[\]]+)\]\]/g;
/** A prompt that leans on a picture the card cannot draw. */
const NEEDS_PICTURE = /\b(figure|diagram|shown|pictured|picture|below|above|image|graphed here)\b/i;

function tableOk(body: string): boolean {
  const rows = body.split(" | ").map((r) => {
    const at = r.indexOf(":");
    return at > 0 ? r.slice(at + 1).split(",").map((c) => c.trim()) : null;
  });
  if (rows.some((r) => !r || r.some((c) => !c))) return false;
  const w = rows[0]!.length;
  return w <= 8 && rows.length <= 4 && rows.every((r) => r!.length === w);
}

const MINUS = "−";
const num = (s: string) => Number(String(s).trim().replace(/−/g, "-").replace(/,/g, ""));

/**
 * Four choices (or the problem's own two or three) with one right answer.
 * Multiple choice problems bring theirs. A number gets the problem's own
 * traps (the slips students make) first, then near misses written the way the
 * answer is written: same decimal places, the same minus sign.
 */
export function gameChoices(p: PracticeProblem, rng: Rng = Math.random): { c: string[]; a: number } | null {
  const right0 = String(p.answer ?? "").trim();
  if (!right0) return null;
  if (p.type === "multiple-choice") {
    const all = [...new Set((p.choices ?? []).map((c) => String(c).trim()).filter(Boolean))];
    if (!all.includes(right0) || all.length < 2) return null;
    const others = shuffle(all.filter((c) => c !== right0), rng).slice(0, 3);
    const c = shuffle([right0, ...others], rng);
    return { c, a: c.indexOf(right0) };
  }
  if (p.type !== "numeric") return null;
  const usesU2212 = right0.includes(MINUS);
  const fmtNeg = (s: string) => (usesU2212 ? s.replace(/^-/, MINUS) : s);
  const n = num(right0);
  let right = right0;
  let near: string[] = [];
  let dp = 0;
  if (Number.isFinite(n)) {
    const dpRaw = (right0.split(".")[1] ?? "").length;
    dp = p.decimalPlaces ?? dpRaw;
    if (p.decimalPlaces != null) right = fmtNeg(n.toFixed(p.decimalPlaces));
    const step = dp > 0 ? 10 ** -dp : 1;
    const fmt = (v: number) => fmtNeg(dp > 0 ? v.toFixed(dp) : String(Math.round(v)));
    const cands = [n + step, n - step, -n, n + 2 * step, n - 2 * step, n * 2, n + 10 * step, n - 10 * step, dp > 0 ? n * 10 : n + 3, dp > 0 ? n / 10 : n - 3];
    near = cands.filter((v) => Number.isFinite(v) && Math.abs(v - n) > 1e-9).map(fmt);
  } else {
    const f = right0.match(/^([-−])?(\d+)\/(\d+)$/);
    if (f) {
      const sign = f[1] ? MINUS : "";
      const a = Number(f[2]);
      const b = Number(f[3]);
      near = [`${sign}${b}/${a}`, `${sign}${a + 1}/${b}`, `${sign}${a}/${b + 1}`, `${sign ? "" : MINUS}${a}/${b}`, `${sign}${a * 2}/${b}`].filter((s) => s !== right0);
    }
  }
  const sameValue = (s: string) => Number.isFinite(n) && Number.isFinite(num(s)) && Math.abs(num(s) - n) < 1e-9;
  // A trap worked out by a computer can carry a long tail ("12.666666666666666"): written like a student would write it.
  const tidy = (v: unknown) => {
    const s = String(v).trim();
    const x = num(s);
    return Number.isFinite(x) && /\.\d{4,}/.test(s) ? fmtNeg(x.toFixed(Math.max(dp, 2))) : s;
  };
  const traps = (p.traps ?? []).map((t) => tidy(t.value)).filter(Boolean);
  const pool: string[] = [];
  for (const s of [...shuffle(traps, rng), ...shuffle(near, rng)]) {
    if (pool.length === 3) break;
    if (s === right || sameValue(s) || pool.includes(s) || s.length > CARD_CHOICE_MAX) continue;
    pool.push(s);
  }
  if (pool.length < 3) return null;
  const c = shuffle([right, ...pool], rng);
  return { c, a: c.indexOf(right) };
}

/** A problem as a question for the card, or null when it needs more than a card can show. */
export function cardQuestion(p: PracticeProblem, rng: Rng = Math.random): CardQuestion | null {
  if (p.type !== "numeric" && p.type !== "multiple-choice") return null;
  if (p.answerForm) return null;
  const q = stripTag(String(p.prompt ?? ""));
  if (!q || NEEDS_PICTURE.test(q)) return null;
  const tables = [...q.matchAll(TABLE)].map((m) => m[1]);
  if (tables.length > 1 || tables.some((t) => !tableOk(t))) return null;
  if (q.replace(TABLE, "").length > CARD_TEXT_MAX) return null;
  const ch = gameChoices(p, rng);
  if (!ch || ch.c.some((c) => c.length > CARD_CHOICE_MAX)) return null;
  const why = String(p.explanation ?? "").trim();
  return { q, c: ch.c, a: ch.a, ...(why && why.length <= WHY_MAX ? { why } : {}) };
}

const SUPER: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "−": "⁻", n: "ⁿ", x: "ˣ" };
/** Caret powers as raised digits ("x^10" is "x¹⁰"). Null when a power has no raised form, like "x^(1/3)". */
export function raisePowers(s: string): string | null {
  const out = s.replace(/\^([-−]?\d+|[nx])/g, (_, e: string) => [...e].map((ch) => SUPER[ch] ?? ch).join(""));
  return out.includes("^") ? null : out;
}

/** The words a sign may keep: function names, nothing that reads as a sentence. */
const SIGN_WORDS = /\b(log|ln|sin|cos|tan)\b/gi;

/**
 * The problem as pure math short enough for a sign, or null. "Solve: x + 5 =
 * −14." becomes "x + 5 = −14", the way every arcade sign already reads.
 */
export function signQuestion(p: PracticeProblem, rng: Rng = Math.random): SignQuestion | null {
  if (p.type !== "numeric" && p.type !== "multiple-choice") return null;
  if (p.answerForm) return null;
  let t = stripTag(String(p.prompt ?? ""));
  if (t.includes("[[")) return null;
  t = t
    .replace(/^(solve(\s+for\s+[a-z])?|simplify|evaluate|compute|calculate|find|what is)\s*[:,]?\s*/i, "")
    .replace(/[.?!:]\s*$/, "")
    .trim();
  const raised = raisePowers(t);
  if (!raised || raised.length > SIGN_TEXT_MAX || raised.length < 3) return null;
  if (/[a-z]{3,}/i.test(raised.replace(SIGN_WORDS, ""))) return null;
  if (!/\d/.test(t)) return null;
  const ch = gameChoices(p, rng);
  if (!ch || ch.c.length !== 4) return null;
  const c = ch.c.map(raisePowers);
  if (c.some((x) => !x || x.length > SIGN_CHOICE_MAX)) return null;
  if (new Set(c).size !== 4) return null;
  return { q: raised, c: c as string[], a: ch.a };
}

export interface PoolUnit {
  course: string;
  courseName: string;
  unitId: string;
  unitNumber: number;
  unitTitle: string;
}

/**
 * The pool for one unit: questions from each lesson in turn, so every lesson
 * up to the current one shows up, and the current lesson twice as often.
 * Problems a student can do in their head go first when the unit has enough
 * of them, since a game is no place for a calculator.
 */
export function buildUnitPool<S extends SkillLike>(
  unit: PoolUnit,
  skills: readonly S[],
  problemsFor: (skill: S) => PracticeProblem[],
  opts: { rng?: Rng; headMath?: (p: PracticeProblem) => boolean; now?: number } = {}
): UnitPool {
  const rng = opts.rng ?? Math.random;
  const last = skills[skills.length - 1];
  const cards: CardQuestion[][] = [];
  const easy: CardQuestion[][] = [];
  const signs: SignQuestion[][] = [];
  const seenCard = new Set<string>();
  const seenSign = new Set<string>();
  for (const s of skills) {
    const c: CardQuestion[] = [];
    const e: CardQuestion[] = [];
    const g: SignQuestion[] = [];
    for (const p of problemsFor(s)) {
      const cq = cardQuestion(p, rng);
      if (cq && !seenCard.has(cq.q)) {
        seenCard.add(cq.q);
        c.push(cq);
        if (opts.headMath?.(p)) e.push(cq);
      }
      const sq = signQuestion(p, rng);
      if (sq && !seenSign.has(sq.q)) {
        seenSign.add(sq.q);
        g.push(sq);
      }
    }
    cards.push(c);
    easy.push(e);
    signs.push(g);
  }
  const easyCount = easy.reduce((n, l) => n + l.length, 0);
  const cardLists = easyCount >= 12 ? easy : cards;
  return {
    v: POOL_VERSION,
    ...unit,
    upto: last?.id ?? "",
    skillTitle: last?.title ?? "",
    card: roundRobin(cardLists, CARD_COUNT),
    sign: roundRobin(signs, SIGN_COUNT),
    at: opts.now ?? Date.now(),
  };
}

/** Takes from each list in turn (the last one twice a turn) until `max` or all are empty. */
export function roundRobin<T>(lists: readonly T[][], max: number): T[] {
  const rest = lists.map((l) => [...l]);
  const out: T[] = [];
  const order = rest.length ? [...rest.keys(), rest.length - 1] : [];
  while (out.length < max && rest.some((l) => l.length)) {
    for (const i of order) {
      const x = rest[i].shift();
      if (x !== undefined) out.push(x);
      if (out.length >= max) break;
    }
  }
  return out;
}

/** A pool read back from storage or a message, or null when it is not one. */
export function readPool(raw: unknown): UnitPool | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as Partial<UnitPool>;
  if (p.v !== POOL_VERSION || typeof p.unitId !== "string" || !Array.isArray(p.card) || !Array.isArray(p.sign)) return null;
  return p as UnitPool;
}
