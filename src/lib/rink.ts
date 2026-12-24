/**
 * The backyard rink: where it sits, what stands around it, which problems
 * Veronica skates you into, and what solving them pays.
 *
 * The rink is an ice rink on the lawn behind the house, boards and all,
 * drawn on the same 1200 x 800 plane as the front (see dollhouse.ts). Problems come from the
 * skills the student has already finished, which makes the rink the place
 * finished work comes back to: spaced review that feels like a game.
 */

import { allUnits, units } from "@/data/curriculum";
import { getFreshProblemsForSkill } from "@/data/problem-banks";
import { generateProblemBank } from "@/data/skill-problem-generators";
import { isGraphCard } from "@/lib/graph-answer";
import { stripVariantTag } from "@/lib/personalize";
import { currentUnit } from "@/lib/rink-board";
import type { PracticeProblem, UserProgress } from "@/types";

export * from "@/lib/rink-board";

/**
 * Which skills feed the rink: the unit the student is on, all of it, so the
 * rink is about what they are learning this week. A unit with nothing that
 * works in the head (the money and decimal units) hands over to the unit
 * before it.
 */
export function rinkSkillIds(progress: UserProgress): { ids: string[]; unitId: string; unitNumber: number; borrowed: boolean } {
  const here = currentUnit(progress);
  const hasHeadMath = (u: (typeof units)[number]) =>
    u.skills.some((s) => generateProblemBank(s.id, s.problems, 7).some((p) => isHeadMath(p as PracticeProblem)));
  let unit = here;
  let borrowed = false;
  while (!hasHeadMath(unit) && unit.number > 1) {
    unit = units[unit.number - 2];
    borrowed = true;
  }
  return { ids: unit.skills.map((s) => s.id), unitId: unit.id, unitNumber: unit.number, borrowed };
}

/**
 * Head math only. Veronica is skating, so a rink problem has to be one you
 * can hold in your head: small whole numbers in, a whole number out, and
 * short. Anything with decimals, money, rounding or big numbers stays in the
 * lesson where the calculator is.
 */
export const HEAD_MAX_NUMBER = 50;
export const HEAD_MAX_ANSWER = 100;
/** Anything multiplied or divided by has to be a times-table number. */
export const HEAD_MAX_FACTOR = 12;

export function isHeadMath(p: PracticeProblem): boolean {
  if (isGraphCard(p)) return false;
  if (p.type !== "numeric" && p.type !== "multiple-choice") return false;
  if (p.answer === undefined || p.answer === null) return false;
  const prompt = stripVariantTag(p.prompt);
  if (prompt.length > 110) return false;
  if (/\d\.\d|\$|%|round|nearest|hundredth|tenth|scientific|\^\(|\d{3,}/i.test(prompt)) return false;
  const numbers = prompt.match(/\d+/g) ?? [];
  if (numbers.some((n) => Number(n) > HEAD_MAX_NUMBER)) return false;
  // Coefficients ("7x"), divisors ("x/4", "÷ 6") and products ("6 × 7"): times tables only.
  const factors = [
    ...[...prompt.matchAll(/(\d+)\s*[a-z]\b/gi)].map((m) => m[1]),
    ...[...prompt.matchAll(/[\/÷]\s*(\d+)/g)].map((m) => m[1]),
    ...[...prompt.matchAll(/(\d+)\s*[×*]\s*(\d+)/g)].flatMap((m) => [m[1], m[2]]),
  ];
  if (factors.some((n) => Number(n) > HEAD_MAX_FACTOR)) return false;
  if (p.type === "numeric") {
    const a = Number(p.answer);
    return Number.isInteger(a) && Math.abs(a) <= HEAD_MAX_ANSWER;
  }
  return (p.choices ?? []).every((c) => c.length <= 24);
}

export interface RinkProblem {
  skillId: string;
  skillTitle: string;
  unitId: string;
  unitNumber: number;
  problem: PracticeProblem;
}

/** A head-math problem from the unit the student is on, a different one each time. */
export function pickRinkProblem(progress: UserProgress, avoid = new Set<string>()): RinkProblem | null {
  const { ids } = rinkSkillIds(progress);
  const order = [...ids].sort(() => Math.random() - 0.5);
  for (const skillId of order) {
    const unit = allUnits().find((u) => u.skills.some((s) => s.id === skillId));
    const skill = unit?.skills.find((s) => s.id === skillId);
    if (!unit || !skill) continue;
    const pool = getFreshProblemsForSkill(skillId, skill.problems).filter((p) => isHeadMath(p) && !avoid.has(p.prompt));
    if (!pool.length) continue;
    return { skillId, skillTitle: skill.title, unitId: unit.id, unitNumber: unit.number, problem: pool[Math.floor(Math.random() * pool.length)] };
  }
  return null;
}
