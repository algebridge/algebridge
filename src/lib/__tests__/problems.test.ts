// Every generated problem, solved independently from its own prompt.
//
//   npm run test:problems
//
// The generators build a problem and its answer together, from the same
// numbers, so a slip in one template can key a wrong answer on thousands of
// cards and nothing notices (the car depreciation keys were a dollar off on
// every exact half-dollar for months). This file reads each prompt as a
// student would, works the math out on its own, and checks:
//   - the answer key is right;
//   - on a multiple-choice card, exactly one choice is right, and it is the key;
//   - no card goes unchecked: a prompt this file cannot read is itself a failure.

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const { COURSES } = await import("../../data/curriculum.ts");
const { sourceId } = await import("../../data/skill-source.ts");
const { algebra2Checks } = await import("./algebra2-checks.ts");
const { courseChecks } = await import("./course-checks.ts");
// COURSE=algebra-2 npm run test:problems reads one course; the default reads every course.
const only = process.env.COURSE;
// SKILLS=id1,id2 reads only those skills (fast, for work on a few skills).
const onlySkills = process.env.SKILLS ? new Set(process.env.SKILLS.split(",").map((s) => s.trim())) : null;
const units = COURSES.filter((c) => !only || c.id === only)
  .flatMap((c) => c.units)
  .map((u) => (onlySkills ? { ...u, skills: u.skills.filter((s) => onlySkills.has(s.id)) } : u))
  .filter((u) => u.skills.length);
const { generateProblemBank } = await import("../../data/skill-problem-generators.ts");
const { answerIsRight } = await import("../grading.ts");

const SEEDS = Number(process.argv[2] ?? 12);

// Shared helpers and the Algebra 1 checkers, one file per unit (algebra1-checks/).
const {evaluate, close, num, val, quadCoeffs, samePoly, lineOf, sameLine, solveLinear, setOf, sameSet, onlyRight, expectAnswer, point, UNITS_ABBR, wordEquation, wordOrLinear, linearOrError, systemCheck, expandCheck, factorCheck, rootCheck} = await import("./algebra1-checks/harness.ts");
type Check = (p: any) => string | null | "unread";
const { checks: c0 } = await import("./algebra1-checks/working-with-units.ts");
const { checks: c1 } = await import("./algebra1-checks/solving-equations.ts");
const { checks: c2 } = await import("./algebra1-checks/linear-equations-graphs.ts");
const { checks: c3 } = await import("./algebra1-checks/forms-linear-equations.ts");
const { checks: c4 } = await import("./algebra1-checks/systems-equations.ts");
const { checks: c5 } = await import("./algebra1-checks/inequalities-systems.ts");
const { checks: c6 } = await import("./algebra1-checks/functions.ts");
const { checks: c7 } = await import("./algebra1-checks/sequences.ts");
const { checks: c8 } = await import("./algebra1-checks/exponents-radicals.ts");
const { checks: c9 } = await import("./algebra1-checks/exponential-growth-decay.ts");
const { checks: c10 } = await import("./algebra1-checks/quadratics-factoring.ts");
const { checks: c11 } = await import("./algebra1-checks/quadratic-functions.ts");
const { checks: c12 } = await import("./algebra1-checks/absolute-value-piecewise.ts");
const { checks: c13 } = await import("./algebra1-checks/data-statistics.ts");
const { checks: c14 } = await import("./algebra1-checks/modeling-functions.ts");
const { graphCheck, drawnCount } = await import("./algebra1-checks/graph-cards.ts");
const { isGraphCard, isGraphForm, describeGraph } = await import("../graph-answer.ts");
const wordChecks: Record<string, Check> = {
  ...algebra2Checks({ expectAnswer, onlyRight, close, evaluate, answerIsRight }),
  ...courseChecks({ expectAnswer, onlyRight, close, evaluate, answerIsRight }),
  ...c0,
  ...c1,
  ...c2,
  ...c3,
  ...c4,
  ...c5,
  ...c6,
  ...c7,
  ...c8,
  ...c9,
  ...c10,
  ...c11,
  ...c12,
  ...c13,
  ...c14,
};
// A card with a graph is solved from its graph, whichever skill deals it.
const checks: Record<string, Check> = Object.fromEntries(Object.entries(wordChecks).map(([id, check]) => [id, (p: any) => (isGraphCard(p) ? graphCheck(p) : check(p))]));

/* ── The checker checks itself: planted mistakes must be caught ─────────── */

{
  let planted = 0;
  let caught = 0;
  const missed: string[] = [];
  for (const unit of units) {
    for (const skill of unit.skills) {
      const staticIds = new Set(skill.problems.map((s: any) => s.id));
      const bank = generateProblemBank(skill.id, skill.problems, 424242).filter((p) => !staticIds.has(p.id));
      for (const p of bank.slice(0, 12)) {
        const variants: any[] = [];
        if (p.type === "numeric") variants.push({ ...p, answer: Number(p.answer) + 1 });
        if (p.type === "multiple-choice" && p.choices && p.choices.length > 1) {
          const other = p.choices.find((c: string) => !answerIsRight(p, c));
          if (other) variants.push({ ...p, answer: other });
          // A second right answer smuggled in among the choices.
          variants.push({ ...p, choices: [...p.choices.filter((c: string) => c !== other), p.answer + " "] });
        }
        if (p.type === "error-analysis") variants.push({ ...p, wrongStepIndex: (p.wrongStepIndex + 1) % p.steps.length });
        for (const v of variants) {
          planted++;
          let r: string | null | "unread";
          try {
            r = checks[sourceId(skill.id)](v);
          } catch {
            r = "threw";
          }
          if (r !== null) caught++;
          else if (missed.length < 6) missed.push(`[${skill.id}] ${p.prompt}`);
        }
      }
    }
  }
  console.log(`self-test: ${caught} of ${planted} planted mistakes caught`);
  if (caught !== planted) {
    for (const m of missed) console.log("  MISSED", m);
    process.exit(1);
  }
}

/* ── How every served problem reads: formatting and structure ──────────── */

{
  const { cardKey } = await import("../problem-utils.ts");
  const RULES: [string, RegExp][] = [
    ["a coefficient of 1 written out (1x)", /(?<![\d.,/^a-zA-Z])-?1(x|y)(?![a-z0-9^²])/],
    ["adding a negative (+ -3)", /\+\s*[−-]\s*\d/],
    ["subtracting a negative written bare (− -3)", /[−-]\s[−-]\d/],
    ["a zero term (+ 0, 0x)", /[+−-]\s0(?![\d.,)])(?!\s*[<>≤≥])|(?<![\d.^])\b0(x|y)\b/],
    // Float garbage runs past six places (0.3333333333333333, 0.27999999999999997); the
    // smallest real decimal on a card, 0.000018, has six.
    ["a raw float (0.3333333)", /\d\.\d{7,}/],
    ["a leftover copy tag", /\((Set|Review|Variant) \d+\)/],
    ["junk", /NaN|Infinity|\[object|\bnull\b|(?<!is |an )undefined(?! slope)/],
  ];
  let served = 0;
  let withTraps = 0;
  let trapAnswerMentions = 0;
  const problems: string[] = [];
  const report = (skill: string, what: string, text: string) => {
    if (problems.length < 12) problems.push(`[${skill}] ${what}: ${text.slice(0, 120)}`);
  };
  for (const unit of units) {
    for (const skill of unit.skills) {
      for (let seed = 1; seed <= 6; seed++) {
        const bank = generateProblemBank(skill.id, skill.problems, seed * 104729);
        const keys = new Set<string>();
        for (const p of bank as any[]) {
          served++;
          const key = cardKey(p);
          if (keys.has(key)) report(skill.id, "the same card twice in one bank", p.prompt);
          keys.add(key);
          // What a student reads. A numeric key is a stored number (shown as a fraction when it is one).
          const texts = [p.prompt, p.hint, p.explanation, ...(p.choices ?? []), ...(p.steps ?? [])];
          for (const t of texts) for (const [what, re] of RULES) if (re.test(t)) report(skill.id, what, t);
          if (!p.hint?.trim() || !p.explanation?.trim()) report(skill.id, "no hint or explanation", p.prompt);
          // A system's card may be keyed with both values, as a point "(x, y)".
          const pointKey = !!p.answerForm && /^\(-?\d+, -?\d+\)$/.test(String(p.answer));
          // A line, curve or region is keyed with its equation; graphCheck reads those.
          const drawnKey = isGraphForm(p.answerForm) && p.answerForm !== "graph-point";
          if (p.answerForm && !pointKey && !drawnKey) report(skill.id, "a point answer that is not written (x, y)", `${p.prompt} -> ${p.answer}`);
          if (p.type === "numeric" && !pointKey && !drawnKey && !Number.isFinite(Number(p.answer))) report(skill.id, "a numeric answer that is not a number", `${p.prompt} -> ${p.answer}`);
          if (p.type === "multiple-choice") {
            const norm = (c: string) => c.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();
            if ((p.choices?.length ?? 0) < 3) report(skill.id, "fewer than 3 choices", JSON.stringify(p.choices));
            if (new Set(p.choices.map(norm)).size !== p.choices.length) report(skill.id, "a repeated choice", JSON.stringify(p.choices));
            if (p.choices.filter((c: string) => answerIsRight(p, c)).length !== 1) report(skill.id, "the key is not exactly one choice", `${p.prompt} ${JSON.stringify(p.choices)}`);
          }
          // A trap is a wrong answer with a reason. One that grades right is not a slip, and its reason must not hand over the key.
          for (const t of p.traps ?? []) {
            if (answerIsRight(p, String(t.value))) report(skill.id, "a trap that is the right answer", `${p.prompt} -> ${t.value}`);
            if (!t.why?.trim() || /→|\[object|NaN|(?<!is |an )undefined(?! slope)/.test(t.why)) report(skill.id, "a trap without a reason", `${p.prompt} -> ${t.value}: ${t.why}`);
            if (p.type === "numeric" && Number.isInteger(Number(p.answer)) && Math.abs(Number(p.answer)) >= 10 && new RegExp(`(^|[^\\d.\\-−/^])${Number(p.answer)}(?![\\d.])`).test(t.why)) trapAnswerMentions++;
            if (typeof t.value === "number" && !Number.isFinite(t.value)) report(skill.id, "a trap that is not a number", p.prompt);
          }
          if (p.traps?.length) withTraps++;
          if (p.type === "error-analysis" && !(p.wrongStepIndex >= 0 && p.wrongStepIndex < p.steps.length)) report(skill.id, "the wrong step is off the list", p.prompt);
          if (p.type === "step-order" && JSON.stringify([...p.correctOrder].sort()) !== JSON.stringify(p.steps.map((_: string, i: number) => i))) report(skill.id, "the step order is not a permutation", p.prompt);
        }
        if (bank.length < 40) report(skill.id, `only ${bank.length} distinct problems in a bank`, skill.id);
      }
    }
  }
  const trapShare = Math.round((100 * withTraps) / served);
  console.log(`hygiene: ${served} served problems read, ${problems.length ? "problems found" : "all clean"}; ${trapShare}% carry named traps (${trapAnswerMentions} trap reasons mention the key's number)`);
  if (trapShare < 75) report("course", `only ${trapShare}% of served problems carry named traps`, "add traps to the generators that lost them");
  if (problems.length) {
    for (const line of problems) console.log("  FAIL", line);
    process.exit(1);
  }
}

/* ── Run ───────────────────────────────────────────────────────────────── */

let checked = 0;
let failures = 0;
let unread = 0;
const shown = new Map<string, number>();
// Students never see these prompts bare: each is shown set in one of their
// interests (src/lib/interest-scenes.ts). What is solved here has to be what
// is left when the scene's sentence is taken away again, for every interest.
const { sceneStory, withoutScene } = await import("../interest-scenes.ts");
const { INTEREST_OPTIONS, topicsFromPicks } = await import("../interests.ts");
const { stripVariantTag } = await import("../personalize.ts");
const worlds = [...INTEREST_OPTIONS.map((o: { id: string }) => topicsFromPicks([o.id])), []];
let inScene = 0;
let sceneBroke = 0;
for (const unit of units) {
  for (const skill of unit.skills) {
    const check = checks[sourceId(skill.id)];
    if (!check) {
      console.log("  FAIL: no checker for", skill.id);
      failures++;
      continue;
    }
    const staticIds = new Set(skill.problems.map((s: any) => s.id));
    for (let seed = 1; seed <= SEEDS; seed++) {
      for (const p of generateProblemBank(skill.id, skill.problems, seed * 7919)) {
        if (staticIds.has(p.id)) continue; // hand-written: reviewed by people, see curriculum.ts
        checked++;
        {
          const asked = stripVariantTag(p.prompt);
          const scene = sceneStory(asked, worlds[checked % worlds.length], checked);
          if (scene.lead && scene.prompt !== asked && withoutScene(scene) === asked) inScene++;
          else {
            sceneBroke++;
            if (sceneBroke <= 3) console.log(`  FAIL [${skill.id}] shown generic, or its scene changed the problem: ${p.prompt}`);
          }
        }
        let result: string | null | "unread";
        try {
          result = check(p);
        } catch (e) {
          result = `could not be worked out: ${(e as Error).message}`;
        }
        if (result === null) continue;
        const key = `${skill.id}:${result === "unread" ? "unread" : result.slice(0, 40)}`;
        shown.set(key, (shown.get(key) ?? 0) + 1);
        if (result === "unread") unread++;
        else failures++;
        if ((shown.get(key) ?? 0) <= 2) console.log(`  ${result === "unread" ? "UNREAD" : "FAIL"} [${skill.id}] ${p.prompt}${result === "unread" ? "" : ` -- ${result}`}`);
      }
    }
  }
}
if (drawnCount()) console.log(`\n${drawnCount()} drawings graded, each verdict matched by hand-checking its points`);
console.log(`\n${checked} generated problems worked out independently: ${failures} wrong, ${unread} unread`);
console.log(`${inScene} of ${checked} are shown set in an interest with the solved prompt word for word: ${sceneBroke} generic or changed`);
if (sceneBroke) process.exitCode = 1;

/* ── Wrong-answer steps: every trap names the step its slip breaks ───── */
{
  const { explanationSteps } = await import("../diagnose.ts");
  let bad = 0;
  const weak: string[] = [];
  for (const unit of units) {
    for (const skill of unit.skills) {
      let multi = 0, oneStep = 0, traps = 0, stepped = 0;
      for (const seed of [1, 2, 3]) {
        for (const p of generateProblemBank(skill.id, skill.problems, seed * 7919) as any[]) {
          if (p.type === "error-analysis" || p.type === "step-order") continue;
          const n = explanationSteps(p.explanation).length;
          if (n >= 2) multi++; else oneStep++;
          for (const t of p.traps ?? []) {
            traps++;
            if (typeof t.step === "number") {
              stepped++;
              if (!(Number.isInteger(t.step) && t.step >= 0 && t.step < n)) {
                bad++;
                if (bad <= 6) console.log(`  FAIL [${skill.id}] trap step ${t.step} is off the ${n} steps: ${p.prompt.slice(0, 70)}`);
              }
            }
          }
        }
      }
      const fullShare = multi / Math.max(1, multi + oneStep);
      const stepShare = stepped / Math.max(1, traps);
      if (fullShare < 0.9 || stepShare < 0.9) weak.push(`${skill.id} (${Math.round(100 * fullShare)}% explained in steps, ${Math.round(100 * stepShare)}% of traps name a step)`);
    }
  }
  console.log(`steps: ${bad} trap steps off their explanation; ${weak.length} skills under 90% (steps or trap steps)`);
  for (const w of weak.slice(0, 80)) console.log("  WEAK", w);
  if (bad) process.exit(1);
  if (process.env.STRICT_STEPS && weak.length) process.exit(1);
}

/* ── Worked examples: each one's answer checked by the same solver ───── */
{
  const { WORKED_EXAMPLES } = await import("../../data/worked-examples/index.ts");
  let read = 0, wrong = 0;
  const missing: string[] = [];
  for (const unit of units) {
    for (const skill of unit.skills) {
      const list = WORKED_EXAMPLES[sourceId(skill.id)] ?? [];
      if (list.length < 2) missing.push(skill.id);
      for (const ex of list) {
        read++;
        const card = { id: "worked", hint: "-", explanation: ex.steps.map((s) => s.work).join(" → "), ...ex.card };
        let result: string | null | "unread";
        try {
          result = checks[sourceId(skill.id)] ? checks[sourceId(skill.id)](card) : "no checker";
        } catch (e) {
          result = `could not be worked out: ${(e as Error).message}`;
        }
        if (result !== null) {
          wrong++;
          console.log(`  FAIL [${skill.id}] worked example "${ex.kind}": ${result === "unread" ? "the solver cannot read its prompt" : result}`);
        }
        // A drawn example shows its finished graph, and that graph has to be a right answer.
        if (isGraphForm(ex.card.answerForm)) {
          const last = ex.solved?.lines?.at(-1);
          const spot = ex.solved?.points?.[0];
          const drawn = ex.card.answerForm === "graph-point" ? spot && `(${spot.x}, ${spot.y})` : last?.marks && describeGraph({ lines: [last] }).slice(2);
          if (!drawn || !answerIsRight(card, drawn)) {
            wrong++;
            console.log(`  FAIL [${skill.id}] worked example "${ex.kind}": its finished graph (${drawn ?? "missing"}) is not a right answer`);
          }
        }
        if (ex.steps.length < 2 || ex.steps.some((s) => !s.work.trim() || !s.why.trim())) {
          wrong++;
          console.log(`  FAIL [${skill.id}] worked example "${ex.kind}" needs 2+ steps, each with work and a why`);
        }
      }
    }
  }
  console.log(`worked examples: ${read} checked, ${wrong} wrong; ${missing.length} skills with fewer than 2`);
  if (missing.length) console.log("  MISSING", missing.join(", "));
  if (wrong || (process.env.STRICT_STEPS && missing.length)) process.exit(1);
}
if (failures || unread) process.exitCode = 1;
