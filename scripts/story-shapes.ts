/**
 * Every problem shape the practice generators can produce, for writing the
 * story library offline.
 *
 *   npm run stories:shapes            (40 seeds per skill)
 *   npm run stories:shapes -- 80      (more seeds, for rare shapes)
 *
 * Walks every skill of every course (the same skills PracticePanel and
 * SkillCheck serve), generates many banks per skill, and groups the problems
 * that can be personalized by signature (see src/lib/story-signature.ts:
 * whole math spans as {M1}, prose numbers as {1}, names as {N1}). Templates are stored per signature, so a shape shared by two
 * skills (Algebra 2's copies of Algebra 1 skills) is listed once.
 *
 * Writes .cache/shapes.json and prints how many problems cannot be
 * personalized, and why, so the gaps are known.
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const { COURSES, visibleCourses } = await import("@/data/curriculum");
const visible = new Set(visibleCourses().map((c) => c.id));
const { generateProblemBank } = await import("@/data/skill-problem-generators");
const { canPersonalize, isStepProblem, stripVariantTag } = await import("@/lib/personalize");
type PersonalizableProblem = import("@/lib/personalize").PersonalizableProblem;
const { shapeOf, shapeSpans } = await import("@/lib/story-pipeline");

const SEEDS = Number(process.argv[2] ?? 40);
const OUT = path.join(process.cwd(), ".cache", "shapes.json");

/** Why a problem is left plain, in words. Mirrors canPersonalize. */
function whyPlain(p: PersonalizableProblem): string {
  const prompt = stripVariantTag(p.prompt ?? "");
  if (!prompt) return "empty prompt";
  if (prompt.length > 220) return "prompt over 220 characters";
  if (isStepProblem(p)) return "step problem with fewer than 2 steps";
  if (p.answer === undefined || p.answer === null || p.answer === "") return "no answer key";
  if (p.type === "multiple-choice") return "multiple choice with fewer than 2 choices";
  return `type "${p.type}" is not personalized`;
}

interface Example {
  prompt: string;
  answer?: string | number;
  choices?: string[];
  steps?: string[];
}
interface ShapeOut {
  signature: string;
  skillId: string;
  /** Every skill that produces this shape. */
  skillIds: string[];
  unit: string;
  course: string;
  type: string;
  /** Equations and points every template must copy word for word. */
  copyExactly: string[];
  /** Students can open this course today (Algebra 2 is hidden behind a flag). */
  visible: boolean;
  /** Problems of this shape seen across the seeds: how common it is. */
  count: number;
  /** Share of all personalizable problems covered by this shape and every more common one. */
  cumulative: number;
  examples: Example[];
}

const shapes = new Map<string, ShapeOut & { valueSets: Set<string> }>();
const plain = new Map<string, { count: number; skills: Set<string>; example: string }>();
let total = 0;
let skillCount = 0;

for (const course of COURSES) {
  for (const unit of course.units) {
    for (const skill of unit.skills) {
      skillCount += 1;
      for (let s = 1; s <= SEEDS; s += 1) {
        for (const raw of generateProblemBank(skill.id, skill.problems, (s * 104729) >>> 0)) {
          const p = raw as PersonalizableProblem;
          total += 1;
          if (!canPersonalize(p)) {
            const why = whyPlain(p);
            const entry = plain.get(why) ?? { count: 0, skills: new Set(), example: stripVariantTag(p.prompt ?? "").slice(0, 160) };
            entry.count += 1;
            entry.skills.add(skill.id);
            plain.set(why, entry);
            continue;
          }
          const { signature, values } = shapeOf(p);
          let shape = shapes.get(signature);
          if (!shape) {
            shape = {
              signature,
              skillId: skill.id,
              skillIds: [],
              unit: unit.id,
              course: course.id,
              type: p.type,
              visible: visible.has(course.id),
              copyExactly: shapeSpans(signature),
              count: 0,
              cumulative: 0,
              examples: [],
              valueSets: new Set(),
            };
            shapes.set(signature, shape);
          }
          shape.count += 1;
          if (!shape.skillIds.includes(skill.id)) shape.skillIds.push(skill.id);
          const vk = values.join("|");
          if (shape.examples.length < 3 && !shape.valueSets.has(vk)) {
            shape.valueSets.add(vk);
            shape.examples.push({
              prompt: stripVariantTag(p.prompt),
              answer: p.answer,
              ...(p.type === "multiple-choice" ? { choices: p.choices } : {}),
              ...(isStepProblem(p) ? { steps: p.steps } : {}),
            });
          }
        }
      }
    }
  }
}

// Most common first: writing down this list covers the most problems soonest.
const list: ShapeOut[] = [...shapes.values()]
  .map(({ valueSets: _v, ...rest }) => rest)
  .sort((a, b) => b.count - a.count || a.skillId.localeCompare(b.skillId) || a.signature.localeCompare(b.signature));
const personalizable = list.reduce((n, s) => n + s.count, 0);
let running = 0;
for (const s of list) {
  running += s.count;
  s.cumulative = Math.round((10000 * running) / personalizable) / 10000;
}
await fs.mkdir(path.dirname(OUT), { recursive: true });
await fs.writeFile(OUT, JSON.stringify(list, null, 1));

const byCourse = new Map<string, number>();
for (const s of list) byCourse.set(s.course, (byCourse.get(s.course) ?? 0) + 1);
const oneExample = list.filter((s) => s.examples.length < 2).length;
const plainTotal = [...plain.values()].reduce((n, v) => n + v.count, 0);

console.log(`${skillCount} skills, ${SEEDS} seeds each: ${total} problems generated.`);
console.log(`${list.length} shapes that can be personalized (${[...byCourse].map(([c, n]) => `${c} ${n}`).join(", ")}).`);
console.log(`${oneExample} shapes were seen with only one set of numbers (fixed prompts, or rare shapes); the import tests those on that one set plus every number at 1.`);
const coverage = (shapesOf: ShapeOut[]) => {
  const n = shapesOf.reduce((a, x) => a + x.count, 0);
  let run = 0;
  const need: number[] = [];
  const shares = [0.5, 0.8, 0.9, 0.95, 1];
  let k = 0;
  for (const [i, x] of shapesOf.entries()) {
    run += x.count;
    while (k < shares.length && run >= shares[k] * n - 1e-9) need[k++] = i + 1;
  }
  return need;
};
console.log("Shapes needed to cover a share of problems:");
console.log("  course          50%   80%   90%   95%  100%");
for (const c of [...byCourse.keys()]) {
  const need = coverage(list.filter((x) => x.course === c));
  console.log(`  ${c.padEnd(14)}${need.map((n) => String(n).padStart(6)).join("")}`);
}
console.log(`  ${"all".padEnd(14)}${coverage(list).map((n) => String(n).padStart(6)).join("")}`);
const bySkill = new Map<string, number>();
for (const x of list) bySkill.set(x.skillId, (bySkill.get(x.skillId) ?? 0) + 1);
console.log(`Most shapes per skill: ${[...bySkill].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, n]) => `${k} ${n}`).join(", ")}`);
console.log(`Templates for full coverage: ${list.length} shapes x 45 interests = ${list.length * 45}.`);
console.log(`${plainTotal} problems (${((100 * plainTotal) / total).toFixed(1)}%) cannot be personalized:`);
for (const [why, v] of [...plain].sort((a, b) => b[1].count - a[1].count)) {
  console.log(`  ${v.count}  ${why}  (${v.skills.size} skills, e.g. ${[...v.skills].slice(0, 4).join(", ")})`);
  console.log(`       "${v.example}"`);
}
console.log(`Wrote ${path.relative(process.cwd(), OUT)}`);
