// npm run test:review-sheet: every skill in every course makes a sheet whose key is sound.
import assert from "node:assert/strict";
import { allUnits } from "@/data/curriculum";
import { buildSheet, cleanRequest, MAX_SHEET_PROBLEMS, printable, sheetHref } from "@/lib/review-sheet";
import { canonicalPrompt } from "@/lib/problem-utils";

let checks = 0;
const ok = (cond: unknown, msg: string) => { assert.ok(cond, msg); checks++; };

const skills = allUnits().flatMap((u) => u.skills.map((s) => s.id));
const thin: string[] = [];
for (const id of skills) {
  for (const seed of [1, 77, 90210]) {
    const sheet = buildSheet([id], 6, seed);
    if (sheet.problems.length < 6) thin.push(`${id}@${seed}:${sheet.problems.length}`);
    for (const p of sheet.problems) {
      ok(p.key.trim().length > 0, `${id} #${p.n} has a key`);
      ok(!/undefined|NaN|null/.test(p.key), `${id} #${p.n} key is clean: ${p.key}`);
      ok(!/undefined|NaN/.test(p.prompt), `${id} #${p.n} prompt is clean`);
      if (p.type === "multiple-choice") {
        const [, letterPart, text] = p.key.match(/^([A-F])\. ([\s\S]+)$/) ?? [];
        ok(letterPart && p.choices?.[letterPart.charCodeAt(0) - 65] === text, `${id} #${p.n} choice key points at the answer`);
        ok(new Set(p.choices).size === p.choices!.length, `${id} #${p.n} choices are unique`);
      }
    }
    ok(new Set(sheet.problems.map((p) => canonicalPrompt(p.prompt))).size === sheet.problems.length, `${id} no repeats`);
  }
}

// Same inputs, same sheet; a new seed changes it.
const a = buildSheet(["two-step-equations", "slope"], 4, 5);
const b = buildSheet(["two-step-equations", "slope"], 4, 5);
const c = buildSheet(["two-step-equations", "slope"], 4, 6);
ok(JSON.stringify(a) === JSON.stringify(b), "same seed reprints the same sheet");
ok(JSON.stringify(a.problems) !== JSON.stringify(c.problems), "new seed gives new problems");
ok(a.problems.length === 8 && a.problems.slice(0, 4).every((p) => p.skill.id === "two-step-equations"), "runs skill by skill in the order given");

// Inputs are cleaned.
const r = cleanRequest(["slope", "slope", "nope", " two-step-equations "], 99);
ok(r.skills.map((s) => s.id).join() === "slope,two-step-equations", "unknown and repeated skills dropped");
ok(r.perSkill === 8, "per-skill count capped");
const many = cleanRequest(skills.slice(0, 10), 8);
ok(many.skills.length * many.perSkill <= MAX_SHEET_PROBLEMS, "sheet stays under the problem cap");
ok(sheetHref(["a", "b"], 4, 9, "Unit 3 test").includes("skills=a%2Cb"), "link carries the skills");
ok(!printable({ id: "x", type: "step-order", prompt: "", hint: "", explanation: "" }), "step order is not printable");

if (thin.length) console.log(`Skills with fewer than 6 printable problems (${thin.length}):`, thin.slice(0, 20).join(" "));
console.log(`review-sheet: ${checks} checks passed over ${skills.length} skills`);
