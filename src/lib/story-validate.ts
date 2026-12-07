/**
 * The code checks a story template must pass to ship in the library
 * (src/data/story-library.ts). Shared by scripts/story-import.ts and the
 * test that re-checks every shipped template, so both apply the same rules,
 * and they are the same rules a live template meets (story-lookup.ts and
 * story-templates.ts) minus the AI judge.
 */

import type { PersonalizableProblem } from "@/lib/personalize";
import { fillProblem, shapeOf, shapeSpans } from "@/lib/story-lookup";
import { checkTemplate, fillTemplate, readsWrongAtOne } from "@/lib/story-templates";

/** Stories kept per shape and interest, for variety. Matches the live store. */
export const MAX_VARIANTS = 3;
/** The writer brief's limit; checkRewrite separately caps a filled story at 340 characters. */
export const MAX_WORDS = 55;

export interface ShapeExample {
  prompt: string;
  answer?: string | number;
  choices?: string[];
  steps?: string[];
}

export function validateLibraryTemplate(
  signature: string,
  template: string,
  /** Real problems of this shape, each with different numbers where the shape has them. */
  problems: PersonalizableProblem[]
): { ok: true; template: string } | { ok: false; reason: string } {
  if (/[—–]/.test(template)) return { ok: false, reason: "style: no em or en dashes; use a period or a comma" };
  if (/\p{Extended_Pictographic}/u.test(template)) return { ok: false, reason: "style: no emoji" };
  const structural = checkTemplate(signature, template, shapeSpans(signature));
  if (!structural.ok) return { ok: false, reason: `${structural.reason}: ${structural.detail}` };
  const clean = structural.template;
  const words = clean.split(/\s+/).filter(Boolean).length;
  if (words > MAX_WORDS) return { ok: false, reason: `too-long: ${words} words; keep it to ${MAX_WORDS}` };
  if (!problems.length) return { ok: false, reason: "no real problem of this shape to test it on" };
  for (const p of problems) {
    const filled = fillProblem(p, clean);
    if ("reason" in filled) {
      return { ok: false, reason: `${filled.reason}${filled.detail ? `: ${filled.detail}` : ""} (with the numbers of "${p.prompt.slice(0, 90)}")` };
    }
  }
  // Every number at 1: "1 hours", "1 stacks". The real fills may never hit 1.
  // Math, names and scenery come from the first real problem.
  const first = shapeOf(problems[0]);
  const ones: Record<string, string> = { ...first.slots };
  for (const k of Object.keys(ones)) if (/^\d+$/.test(k)) ones[k] = "1";
  const atOne = readsWrongAtOne(fillTemplate(clean, ones), fillTemplate(first.pattern, ones));
  if (atOne) return { ok: false, reason: `template: it reads "${atOne}" when a number is 1; write it so it works for any number, like "a {2}-hour drive"` };
  return { ok: true, template: clean };
}

/** Example problems from .cache/shapes.json as problems the checks can read. */
export function examplesAsProblems(type: string, examples: ShapeExample[]): PersonalizableProblem[] {
  return examples.map((e, i) => ({ id: `example-${i + 1}`, type, ...e }));
}
