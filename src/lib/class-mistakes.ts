/**
 * Where a whole class is stuck.
 *
 * Each student's account keeps their latest practice tries (problemLog), and
 * diagnose.ts can already say what a wrong answer shows: the sign, a fraction
 * upside down, a number moved the wrong way. This reads every student's
 * recent tries together and answers the question a teacher has on Monday
 * morning: which skill is the class missing, and what are they doing wrong?
 *
 * Nothing new is stored. The numbers come from tries the accounts already
 * keep, so the view is only as deep as those logs (the newest 200 per
 * student).
 */

import type { PracticeProblem, ProblemLogEntry } from "@/types";
import { diagnoseMistake, type MistakeKind } from "@/lib/diagnose";

/** One student's tries, as the roster has them. */
export interface StudentLog {
  id: string;
  name: string;
  log: ProblemLogEntry[];
}

/** One way of getting a skill wrong, and how many of the class did it. */
export interface MistakePattern {
  /** Stable key: the kind, or the kind plus its note for a named trap. */
  key: string;
  kind: MistakeKind;
  /** What it is, in a teacher's words. */
  label: string;
  /** Students who made this slip at least once. */
  students: string[];
  /** Wrong answers that showed it. */
  tries: number;
  /** One real wrong answer that shows it. */
  example: { prompt: string; given: string; answer?: string };
}

export interface StuckSkill {
  skillId: string;
  /** Students who tried the skill in the window. */
  tried: number;
  /** Of those, students who missed at least one first try. */
  missed: number;
  /** Names of the students who missed, most wrong answers first. */
  missedNames: string[];
  /** First tries in the window, and how many were right. */
  firstTries: number;
  firstRight: number;
  /** Wrong answers that fit a pattern, most students first. */
  patterns: MistakePattern[];
  /** Wrong answers that fit no pattern. */
  unexplained: number;
}

export interface ClassMistakes {
  /** Days looked back. */
  days: number;
  /** Students with at least one try in the window. */
  active: number;
  /** Skills worth a teacher's time, worst first. */
  skills: StuckSkill[];
}

const LABELS: Record<MistakeKind, string> = {
  trap: "A common wrong turn on this kind of problem",
  sign: "Right number, wrong sign",
  reciprocal: "Fraction upside down",
  tens: "Decimal point in the wrong place",
  offby: "Added where it should be subtracted, or the reverse",
  factor: "Multiplied where it should be divided, or the reverse",
  square: "Square and square root mixed up",
  close: "Rounding, or a small arithmetic slip",
  combo: "Stopped at a middle step",
  flip: "Inequality pointing the wrong way",
  boundary: "Inequality boundary: its sign, or whether it counts",
  half: "Kept one part of a two-part inequality",
  step: "Picked the wrong line in find-the-error",
  order: "Steps in the wrong order",
  unread: "Answer typed in a form that could not be read",
  none: "",
};

/** A named trap's note is written to the student; trimmed, it is the label. */
const TRAP_LABELS: [RegExp, string][] = [
  [/right two numbers in the wrong order/i, "Right two numbers, written as (y, x)"],
  [/^x is right/i, "x is right, y is off"],
  [/^y is right/i, "y is right, x is off"],
];

function trapLabel(note: string): string {
  const known = TRAP_LABELS.find(([re]) => re.test(note));
  if (known) return known[1];
  const first = note.split(/(?<=[.!?])\s/)[0]?.trim() ?? "";
  return first.length > 0 && first.length <= 90 ? first.replace(/\.$/, "") : LABELS.trap;
}

/** The log keeps what the student saw, which is enough to read a typed answer. */
function problemOf(entry: ProblemLogEntry): PracticeProblem | null {
  if (entry.type !== "numeric" || entry.answer === undefined || entry.answer === "") return null;
  return {
    id: `${entry.skillId}-log`,
    type: "numeric",
    prompt: entry.prompt,
    hint: "",
    answer: entry.answer,
    explanation: "",
  } as PracticeProblem;
}

export interface ClassMistakesOptions {
  /** Days to look back. Default 14. */
  days?: number;
  now?: Date;
  /** Most skills to return. Default 3. */
  limit?: number;
}

/**
 * The skills a class is missing, each with what the wrong answers show.
 *
 * A skill is listed when at least two students missed a first try on it (one
 * is enough in a class of one or two), so a single bad afternoon by one
 * student does not send the teacher off to reteach.
 */
export function classMistakes(students: StudentLog[], opts: ClassMistakesOptions = {}): ClassMistakes {
  const days = opts.days ?? 14;
  const limit = opts.limit ?? 3;
  const since = (opts.now ?? new Date()).getTime() - days * 86400000;

  interface Acc {
    tried: Set<string>;
    misses: Map<string, number>;
    wrong: Map<string, number>;
    firstTries: number;
    firstRight: number;
    patterns: Map<string, MistakePattern & { who: Set<string> }>;
    unexplained: number;
  }
  const bySkill = new Map<string, Acc>();
  const names = new Map<string, string>();
  const active = new Set<string>();

  for (const s of students) {
    names.set(s.id, s.name);
    for (const e of s.log ?? []) {
      const at = new Date(e.at).getTime();
      if (!Number.isFinite(at) || at < since) continue;
      active.add(s.id);
      let acc = bySkill.get(e.skillId);
      if (!acc) {
        acc = { tried: new Set(), misses: new Map(), wrong: new Map(), firstTries: 0, firstRight: 0, patterns: new Map(), unexplained: 0 };
        bySkill.set(e.skillId, acc);
      }
      acc.tried.add(s.id);
      if (e.attempt === 1) {
        acc.firstTries += 1;
        if (e.correct) acc.firstRight += 1;
        else acc.misses.set(s.id, (acc.misses.get(s.id) ?? 0) + 1);
      }
      if (e.correct) continue;
      acc.wrong.set(s.id, (acc.wrong.get(s.id) ?? 0) + 1);
      const problem = problemOf(e);
      const d = problem ? diagnoseMistake(problem, { given: e.given }) : null;
      if (!d || d.kind === "none") {
        acc.unexplained += 1;
        continue;
      }
      const key = d.kind === "trap" ? `trap:${d.note}` : d.kind;
      let p = acc.patterns.get(key);
      if (!p) {
        p = {
          key,
          kind: d.kind,
          label: d.kind === "trap" ? trapLabel(d.note) : LABELS[d.kind],
          students: [],
          tries: 0,
          example: { prompt: e.prompt, given: e.given, answer: e.answer },
          who: new Set(),
        };
        acc.patterns.set(key, p);
      }
      p.tries += 1;
      p.who.add(s.id);
    }
  }

  const floor = active.size <= 2 ? 1 : 2;
  const skills: StuckSkill[] = [];
  for (const [skillId, acc] of bySkill) {
    if (acc.misses.size < floor) continue;
    const wrongOf = (id: string) => acc.wrong.get(id) ?? 0;
    const missedIds = [...acc.misses.keys()].sort((a, b) => wrongOf(b) - wrongOf(a));
    const patterns = [...acc.patterns.values()]
      .map(({ who, ...p }) => ({ ...p, students: [...who].map((id) => names.get(id) ?? "A student") }))
      .sort((a, b) => b.students.length - a.students.length || b.tries - a.tries);
    skills.push({
      skillId,
      tried: acc.tried.size,
      missed: acc.misses.size,
      missedNames: missedIds.map((id) => names.get(id) ?? "A student"),
      firstTries: acc.firstTries,
      firstRight: acc.firstRight,
      patterns,
      unexplained: acc.unexplained,
    });
  }

  const rate = (s: StuckSkill) => (s.firstTries ? s.firstRight / s.firstTries : 1);
  skills.sort((a, b) => b.missed - a.missed || rate(a) - rate(b) || a.skillId.localeCompare(b.skillId));
  return { days, active: active.size, skills: skills.slice(0, limit) };
}

/** What one wrong try shows, in a teacher's words. Empty when it fits no pattern. */
export function slipOf(entry: ProblemLogEntry): string {
  if (entry.correct) return "";
  const problem = problemOf(entry);
  const d = problem ? diagnoseMistake(problem, { given: entry.given }) : null;
  if (!d || d.kind === "none") return "";
  return d.kind === "trap" ? trapLabel(d.note) : LABELS[d.kind];
}
