import type { PracticeProblem } from "@/types";
import { allUnits, courseOfSkill } from "@/data/curriculum";
import { generateProblemBank } from "@/data/skill-problem-generators";
import { isGraphCard } from "@/lib/graph-answer";
import { canonicalPrompt, createSeededRng, displayAnswer, hashString, shuffleArray } from "@/lib/problem-utils";

/**
 * A printable review sheet: problems on chosen skills, plus an answer key.
 *
 * Every problem comes from the course's own generators, the same ones the
 * practice panel uses and `npm run test:problems` solves one by one, so the
 * key is the generator's answer, never an AI's guess. Only kinds that work on
 * paper are used: short answer and multiple choice (ordering steps and
 * spotting the wrong step need the screen).
 *
 * The same skills, count and seed always give the same sheet, so a link
 * reprints exactly what a teacher handed out; a new seed gives new numbers.
 */

export const MAX_SHEET_SKILLS = 10;
export const MAX_PER_SKILL = 8;
export const DEFAULT_PER_SKILL = 4;
export const MAX_SHEET_PROBLEMS = 40;

export interface SheetSkill {
  id: string;
  unitId: string;
  title: string;
}

export interface SheetProblem {
  /** 1-based number on the sheet. */
  n: number;
  skill: SheetSkill;
  type: "numeric" | "multiple-choice";
  prompt: string;
  choices?: string[];
  /** The key's answer, as a student would write it ("B. (x + 3)(x + 4)" for a choice). */
  key: string;
  /** One line of how, from the generator. */
  explanation: string;
}

export interface Sheet {
  seed: number;
  skills: SheetSkill[];
  problems: SheetProblem[];
}

const SKILL_INDEX = new Map(allUnits().flatMap((u) => u.skills.map((s) => [s.id, { skill: s, unitId: u.id }] as const)));

/** A skill by id, from any course, or null when there is none. */
export function sheetSkill(id: string): SheetSkill | null {
  const hit = SKILL_INDEX.get(id);
  return hit ? { id, unitId: hit.unitId, title: hit.skill.title } : null;
}

/** The letter of a choice: 0 is A. */
export const letter = (i: number) => String.fromCharCode(65 + i);

/** Whether a generated problem can go on paper, with an answer the key can state. */
export function printable(p: PracticeProblem): p is PracticeProblem & { type: "numeric" | "multiple-choice" } {
  // A graph to read or draw stays on the practice card: the sheet prints words.
  if (isGraphCard(p)) return false;
  if (p.type === "numeric") {
    if (p.answerForm) return true;
    const n = Number(p.answer);
    return p.answer !== undefined && p.answer !== "" && (Number.isFinite(n) || typeof p.answer === "string");
  }
  if (p.type === "multiple-choice") {
    const choices = p.choices ?? [];
    return choices.length >= 2 && choices.length <= 6 && choices.includes(String(p.answer ?? ""));
  }
  return false;
}

/** The key line for a problem. */
export function keyFor(p: PracticeProblem): string {
  if (p.type === "multiple-choice") {
    const i = (p.choices ?? []).indexOf(String(p.answer));
    return `${letter(i)}. ${p.answer}`;
  }
  return displayAnswer(p);
}

/** Keeps the inputs in range: known skills only, no repeats, sane counts. */
export function cleanRequest(ids: string[], perSkill: number): { skills: SheetSkill[]; perSkill: number } {
  const seen = new Set<string>();
  const skills: SheetSkill[] = [];
  for (const id of ids) {
    const s = sheetSkill(id.trim());
    if (s && !seen.has(s.id) && skills.length < MAX_SHEET_SKILLS) {
      seen.add(s.id);
      skills.push(s);
    }
  }
  const n = Number.isFinite(perSkill) ? Math.round(perSkill) : DEFAULT_PER_SKILL;
  const cap = skills.length ? Math.floor(MAX_SHEET_PROBLEMS / skills.length) : MAX_PER_SKILL;
  return { skills, perSkill: Math.max(1, Math.min(MAX_PER_SKILL, cap, n)) };
}

/**
 * Builds the sheet. Problems run skill by skill, in the order given (a review
 * sheet follows the unit), each skill's problems picked from across its bank
 * so they are not all the same kind, and no two alike on the sheet.
 */
export function buildSheet(ids: string[], perSkill = DEFAULT_PER_SKILL, seed = 1): Sheet {
  const req = cleanRequest(ids, perSkill);
  const problems: SheetProblem[] = [];
  const used = new Set<string>();
  for (const skill of req.skills) {
    const source = SKILL_INDEX.get(skill.id)!.skill;
    const bank = generateProblemBank(skill.id, source.problems, seed).filter(printable);
    const rng = createSeededRng((Math.imul(seed, 2654435761) ^ hashString(skill.id)) >>> 0);
    // Short answer first, a few choices mixed in: on paper, showing work is the point.
    const open = shuffleArray(bank.filter((p) => p.type === "numeric"), rng);
    const choice = shuffleArray(bank.filter((p) => p.type === "multiple-choice"), rng);
    const wantChoice = open.length === 0 ? req.perSkill : Math.min(choice.length, Math.floor(req.perSkill / 3));
    const picked: PracticeProblem[] = [];
    const shapes = new Set<string>();
    // First pass: one problem per shape (the same story with other numbers is the same shape),
    // so four problems are four kinds of question. Second pass fills up if a skill has few shapes.
    const take = (list: PracticeProblem[], n: number, newShapeOnly: boolean) => {
      for (const p of list) {
        if (picked.length >= req.perSkill || n <= 0) break;
        const k = canonicalPrompt(p.prompt);
        const shape = shapeOf(p.prompt);
        if (used.has(k) || (newShapeOnly && shapes.has(shape))) continue;
        used.add(k);
        shapes.add(shape);
        picked.push(p);
        n--;
      }
    };
    const rest = () => req.perSkill - picked.length;
    take(choice, wantChoice, true);
    take(open, rest(), true);
    // A new kind of question in choice form beats the same story twice.
    take(choice, rest(), true);
    take(open, rest(), false);
    take(choice, rest(), false);
    // Choices go in among the short answers, not all at the end.
    const ordered = shuffleArray(picked, rng);
    for (const p of ordered) {
      problems.push({
        n: problems.length + 1,
        skill,
        type: p.type as SheetProblem["type"],
        prompt: p.prompt,
        choices: p.type === "multiple-choice" ? p.choices : undefined,
        key: keyFor(p),
        explanation: p.explanation,
      });
    }
  }
  return { seed, skills: req.skills, problems };
}

/**
 * What a problem asks, without its numbers: "Solve for x: 3x + 5 = 20" and
 * "Solve for x: -2x + 2 = -6" are one shape, and a story keeps its shape
 * whoever is in it.
 */
export function shapeOf(prompt: string): string {
  return canonicalPrompt(prompt)
    .replace(/\$?-?\d+(?:\.\d+)?/g, "#")
    .replace(/[+-]\s*#/g, "±#")
    .replace(/\s+/g, " ");
}

/** The sheet's link: skills, count and seed, so it reprints the same. */
export function sheetHref(ids: string[], perSkill: number, seed: number, title?: string): string {
  const q = new URLSearchParams({ skills: ids.join(","), n: String(perSkill), seed: String(seed) });
  if (title?.trim()) q.set("title", title.trim().slice(0, 80));
  return `/review-sheet?${q.toString()}`;
}

/** A fresh seed for "New problems". */
export const newSeed = () => 1 + Math.floor(Math.random() * 2_000_000_000);

/** The course name for a skill, for the sheet's heading. */
export function courseName(skillId: string): string | null {
  return courseOfSkill(skillId)?.name ?? null;
}
