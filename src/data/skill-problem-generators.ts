import type { PracticeProblem, Trap } from "@/types";
import {
  coef,
  fillToCount,
  fmtNum,
  frac,
  hashString,
  lin,
  mcChoices,
  plusTerm,
  PROBLEM_NAMES,
  PROBLEMS_PER_SKILL,
  quad,
  randInt,
  seededShuffle,
  trapsFor,
  twoVar,
  withSeededGeneration,
  withUniqueChoices,
} from "@/lib/problem-utils";
import { ALGEBRA2_GENERATORS } from "@/data/algebra2-generators";
import { COURSE_GENERATORS } from "@/data/courses/generators";
import { sourceId } from "@/data/skill-source";
import { ALGEBRA1_GENERATORS } from "@/data/algebra1";
import { pick, type SkillGenerator } from "@/data/algebra1/gen-helpers";

const generators: Record<string, SkillGenerator> = {
  ...ALGEBRA1_GENERATORS,
  ...ALGEBRA2_GENERATORS,
  ...COURSE_GENERATORS,
};

function genericNumericGenerator(skillId: string, seeds: PracticeProblem[]): PracticeProblem[] {
  return fillToCount(skillId, seeds, PROBLEMS_PER_SKILL, () => {
    const a = randInt(2, 9);
    const b = randInt(2, 9);
    const x = randInt(2, 12);
    return {
      id: "",
      type: "numeric",
      prompt: `Solve for x: ${a}x + ${b} = ${a * x + b}`,
      hint: `Subtract ${b}, then divide by ${a}.`,
      answer: x,
      explanation: `${a}x = ${a * x} → x = ${x}`,
    };
  });
}

export function generateProblemBank(
  skillId: string,
  seedProblems: PracticeProblem[] = [],
  /** Vary this to get a different set of problems for the same skill. */
  seed = 0
): PracticeProblem[] {
  return withSeededGeneration((hashString(skillId) ^ seed) >>> 0, () => {
    const generator = generators[sourceId(skillId)];
    const bank = generator ? generator(seedProblems) : genericNumericGenerator(sourceId(skillId), seedProblems);
    // Hand-written problems keep the order their choices were typed in, which
    // put the answer first on most of them. Shuffled here, from the same seed,
    // so the server rebuilding this bank sees the same order.
    return bank.map((p) =>
      withUniqueChoices(p.type === "multiple-choice" && p.choices ? { ...p, choices: seededShuffle(p.choices) } : p)
    );
  });
}

export function getAllGeneratorSkillIds(): string[] {
  return Object.keys(generators);
}
