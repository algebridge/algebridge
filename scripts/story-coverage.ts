/**
 * How every practice problem reaches a student: as a full interest story,
 * as a scene, or generic. Generic must be zero.
 *
 *   npm run stories:coverage            (6 seeds per skill)
 *   npm run stories:coverage -- 20      (more seeds)
 *
 * Walks every skill of every course students can open, generates many banks
 * per skill, and asks for each problem and each interest on the picker:
 *   - full story: the shipped library (src/data/story-library.ts) has a
 *     template for this shape and interest that passes today's checks.
 *     Stories a model writes live come on top of this and are not counted,
 *     because they depend on quota.
 *   - world story: no library template, but the problem is rewritten into
 *     the kind of interest it is (src/data/world-stories.ts).
 *   - scene: neither, so the problem opens with one sentence in the
 *     interest (src/lib/interest-scenes.ts) and then reads as written.
 *   - generic: neither. The tests fail if this is ever above zero.
 *
 * Prints the shares per course and writes the shapes with no full story,
 * most common first, to .cache/story-gaps.json: that is the list to write
 * library templates from.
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

const { visibleCourses } = await import("@/data/curriculum");
const { generateProblemBank } = await import("@/data/skill-problem-generators");
const { canPersonalize, stripVariantTag } = await import("@/lib/personalize");
type PersonalizableProblem = import("@/lib/personalize").PersonalizableProblem;
type InterestTopic = import("@/lib/interests").InterestTopic;
const { STORY_LIBRARY } = await import("@/data/story-library");
const { INTEREST_OPTIONS, topicsFromPicks } = await import("@/lib/interests");
const { libraryStory, shapeOf } = await import("@/lib/story-lookup");
const { worldStory } = await import("@/lib/world-stories");
const { sceneStory, withoutScene, DEFAULT_INTERESTS } = await import("@/lib/interest-scenes");

const SEEDS = Number(process.argv[2] ?? 6);
const library = STORY_LIBRARY as Record<string, { template: string; topic: string }[]>;

/** The shipped library has a story for this problem in this interest. */
function fullStory(p: PersonalizableProblem, topic: InterestTopic): boolean {
  if (!canPersonalize(p)) return false;
  return !!libraryStory(p, [topic], (key) => library[key], new Set(), 0);
}

const interests = INTEREST_OPTIONS.map((o) => ({ id: o.id, topic: topicsFromPicks([o.id])[0] }));
const pct = (n: number, of: number) => `${((100 * n) / Math.max(1, of)).toFixed(1)}%`;
const gaps = new Map<string, { signature: string; skill: string; course: string; count: number; example: string }>();
let anyGeneric = 0;

console.log(`${SEEDS} seeds per skill, ${interests.length} interests, library of ${Object.values(library).reduce((n, v) => n + v.length, 0)} templates\n`);
console.log("course        problems  x interests   full story   world story   scene     generic   (no interests picked: scene / generic)");
for (const course of visibleCourses()) {
  let problems = 0;
  let pairs = 0;
  let full = 0;
  let scene = 0;
  let world = 0;
  let generic = 0;
  let defScene = 0;
  let defGeneric = 0;
  for (const unit of course.units) for (const skill of unit.skills) for (let seed = 1; seed <= SEEDS; seed++) {
    generateProblemBank(skill.id, skill.problems, seed * 7919).forEach((raw, i) => {
      const p = raw as PersonalizableProblem;
      const asked = stripVariantTag(p.prompt);
      problems++;
      let stories = 0;
      for (const { topic } of interests) {
        pairs++;
        if (fullStory(p, topic)) {
          full++;
          stories++;
          continue;
        }
        if (canPersonalize(p) && worldStory(p, [topic], new Set(), 0)) {
          world++;
          stories++;
          continue;
        }
        const s = sceneStory(asked, [topic], i);
        if (s.topic === topic.label && s.lead && withoutScene(s) === asked) scene++;
        else generic++;
      }
      // A student who picked nothing: the default mix.
      const d = sceneStory(asked, [], i);
      if (d.lead && withoutScene(d) === asked) defScene++;
      else defGeneric++;
      if (stories < interests.length) {
        const { signature } = shapeOf(p);
        const g = gaps.get(signature) ?? { signature, skill: skill.id, course: course.id, count: 0, example: asked };
        g.count++;
        gaps.set(signature, g);
      }
    });
  }
  anyGeneric += generic + defGeneric;
  console.log(
    `${course.id.padEnd(13)} ${String(problems).padStart(8)}  ${String(pairs).padStart(11)}   ${pct(full, pairs).padStart(10)}   ${pct(world, pairs).padStart(11)}   ${pct(scene, pairs).padStart(6)}   ${pct(generic, pairs).padStart(7)}   ${pct(defScene, problems)} / ${pct(defGeneric, problems)}`
  );
}

const list = [...gaps.values()].sort((a, b) => b.count - a.count);
const out = path.join(process.cwd(), ".cache", "story-gaps.json");
await fs.mkdir(path.dirname(out), { recursive: true });
await fs.writeFile(out, JSON.stringify(list, null, 1));
console.log(`\ndefault interests when none are picked: ${DEFAULT_INTERESTS.join(", ")}`);
console.log(`${list.length} shapes have no full story for at least one interest (they are shown as scenes). Most common:`);
for (const g of list.slice(0, 12)) console.log(`  ${String(g.count).padStart(5)}  [${g.course}/${g.skill}] ${g.signature.slice(0, 110)}`);
console.log(`\nfull list: ${path.relative(process.cwd(), out)}`);
if (anyGeneric) {
  console.log(`\nFAIL: ${anyGeneric} problems would be shown generic`);
  process.exit(1);
}
