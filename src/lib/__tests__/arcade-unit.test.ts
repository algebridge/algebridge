/** Arcade questions from the student's unit (lib/arcade/unit-questions.ts): run with `npm run test:arcade-unit`. */
import assert from "node:assert/strict";
import { buildUnitPool, cardQuestion, gameChoices, raisePowers, readPool, roundRobin, signQuestion, skillsUpTo } from "../arcade/unit-questions.ts";
import type { PracticeProblem } from "../../types/index.ts";

let seed = 7;
const rng = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const P = (o: Partial<PracticeProblem>): PracticeProblem => ({ id: "p", type: "numeric", prompt: "", hint: "", explanation: "", ...o });
const rightOf = (c: { c: string[]; a: number }) => c.c[c.a];

// Lessons: up to the one the student is on.
{
  const skills = [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }];
  assert.deepEqual(skillsUpTo(skills, "b").map((s) => s.id), ["a", "b"]);
  assert.deepEqual(skillsUpTo(skills, "a").map((s) => s.id), ["a"]);
  assert.deepEqual(skillsUpTo(skills, "zzz").map((s) => s.id), ["a", "b", "c"], "a lesson from elsewhere means the whole unit");
  assert.deepEqual(skillsUpTo(skills, null).map((s) => s.id), ["a", "b", "c"]);
}

// Choices for a number: the problem's traps first, one right answer, four in all.
{
  const p = P({ prompt: "Solve: 3x + 4 = 19", answer: 5, traps: [{ value: 23 / 3, why: "" }, { value: 15, why: "" }] });
  for (let i = 0; i < 30; i += 1) {
    const c = gameChoices(p, rng)!;
    assert.equal(c.c.length, 4);
    assert.equal(new Set(c.c).size, 4);
    assert.equal(rightOf(c), "5");
    assert.ok(c.c.includes("15"), "a trap is a choice");
  }
}
// Decimals keep their places; the U+2212 minus stays the minus the answer uses.
{
  const c = gameChoices(P({ answer: "3.2" }), rng)!;
  assert.ok(c.c.every((x) => /^-?\d+\.\d$/.test(x)), `one decimal place: ${c.c}`);
  const r = gameChoices(P({ answer: 3.14159, decimalPlaces: 2 }), rng)!;
  assert.equal(rightOf(r), "3.14");
  const m = gameChoices(P({ answer: "−7" }), rng)!;
  assert.equal(rightOf(m), "−7");
  assert.ok(!m.c.some((x) => x.startsWith("-")), "no hyphen minus next to a U+2212 answer");
  assert.equal(new Set(m.c.map((x) => Number(x.replace("−", "-")))).size, 4, "no two choices with the same value");
}
// A computed trap is rounded the way a student writes it.
{
  const c = gameChoices(P({ answer: 6, traps: [{ value: 38 / 3, why: "" }] }), rng)!;
  assert.ok(c.c.includes("12.67"), `rounded trap: ${c.c}`);
}
// Fractions get fraction near misses; an answer with no near misses and no traps is left out.
{
  const f = gameChoices(P({ answer: "2/5" }), rng)!;
  assert.equal(rightOf(f), "2/5");
  assert.ok(f.c.every((x) => /^−?\d+\/\d+$/.test(x)));
  assert.equal(gameChoices(P({ answer: "(2, 3)" }), rng), null);
}
// Multiple choice keeps its own choices: at most four, the answer always among them.
{
  const mc = P({ type: "multiple-choice", answer: "Exponential", choices: ["Linear", "Exponential", "Neither"] });
  const c = gameChoices(mc, rng)!;
  assert.equal(c.c.length, 3);
  assert.equal(rightOf(c), "Exponential");
  const six = P({ type: "multiple-choice", answer: "C", choices: ["A", "B", "C", "D", "E", "F"] });
  for (let i = 0; i < 20; i += 1) {
    const s = gameChoices(six, rng)!;
    assert.equal(s.c.length, 4);
    assert.equal(rightOf(s), "C");
  }
  assert.equal(gameChoices(P({ type: "multiple-choice", answer: "Z", choices: ["A", "B"] }), rng), null, "an answer missing from its choices");
}

// The card: sentences and small tables read; pictures, steps and point answers do not.
{
  const word = cardQuestion(P({ prompt: "A bag has 3 red and 5 blue marbles. How many marbles in all? (Variant 2)", answer: 8, explanation: "3 + 5 = 8" }), rng)!;
  assert.equal(word.q, "A bag has 3 red and 5 blue marbles. How many marbles in all?", "the variant tag is gone");
  assert.equal(word.why, "3 + 5 = 8");
  assert.ok(cardQuestion(P({ prompt: "Which grows faster? [[Month: 0, 1, 2 | Followers: 3, 6, 12]]", type: "multiple-choice", answer: "Exponential", choices: ["Linear", "Exponential"] }), rng));
  assert.equal(cardQuestion(P({ prompt: "Find the area of the figure shown.", answer: 12 }), rng), null);
  assert.equal(cardQuestion(P({ type: "step-order", prompt: "Put the steps in order", answer: "1" }), rng), null);
  assert.equal(cardQuestion(P({ prompt: "Solve the system.", answer: "(1, 2)", answerForm: "point" }), rng), null);
  assert.equal(cardQuestion(P({ prompt: "x".repeat(300), answer: 3 }), rng), null, "too long to read in a game");
}

// Signs: pure math, short, powers raised.
{
  assert.equal(raisePowers("x^2 · x^10"), "x² · x¹⁰");
  assert.equal(raisePowers("x^(1/3)"), null);
  const s = signQuestion(P({ prompt: "Solve: x + 5 = −14.", answer: "−19", traps: [{ value: "−9", why: "" }] }), rng)!;
  assert.equal(s.q, "x + 5 = −14");
  assert.equal(s.c.length, 4);
  assert.equal(s.c[s.a], "−19");
  const pow = signQuestion(P({ type: "multiple-choice", prompt: "Simplify (x^3)^2", answer: "x^6", choices: ["x^5", "x^6", "x^9", "2x^3"] }), rng)!;
  assert.equal(pow.q, "(x³)²");
  assert.equal(pow.c[pow.a], "x⁶");
  assert.equal(signQuestion(P({ prompt: "How many marbles are in the bag if 3 + 5?", answer: 8 }), rng), null, "words stay off signs");
  assert.equal(signQuestion(P({ prompt: "Evaluate log₂(16).", answer: 4 }), rng)?.q, "log₂(16)", "function names may stay");
  assert.equal(signQuestion(P({ prompt: "Simplify x^(1/3) · x^(2/3)", type: "multiple-choice", answer: "x", choices: ["x", "x^2", "1", "2x"] }), rng), null);
  assert.equal(signQuestion(P({ type: "multiple-choice", prompt: "2 + 2", answer: "4", choices: ["4", "5"] }), rng), null, "a sign needs four choices");
}

// The pool: every lesson in turn, the current one twice as often.
{
  assert.deepEqual(roundRobin([["a1", "a2", "a3"], ["b1", "b2", "b3", "b4"]], 6), ["a1", "b1", "b2", "a2", "b3", "b4"]);
  assert.deepEqual(roundRobin([[], ["b1"]], 5), ["b1"]);
  assert.deepEqual(roundRobin([], 5), []);
  const skills = [{ id: "s1", title: "One" }, { id: "s2", title: "Two" }];
  const make = (s: { id: string }) =>
    Array.from({ length: 30 }, (_, i) => P({ id: `${s.id}-${i}`, prompt: `Solve: x + ${i} = ${i + (s.id === "s1" ? 3 : 9)}`, answer: s.id === "s1" ? 3 : 9 }));
  const pool = buildUnitPool({ course: "algebra-1", courseName: "Algebra 1", unitId: "u", unitNumber: 2, unitTitle: "Equations" }, skills, make, { rng, now: 5 });
  assert.equal(pool.upto, "s2");
  assert.equal(pool.skillTitle, "Two");
  assert.equal(pool.card.length, 40);
  assert.equal(pool.sign.length, 40);
  assert.ok(pool.card.every((q) => q.c[q.a] !== undefined));
  const fromS2 = pool.card.filter((q) => q.c[q.a] === "9").length;
  assert.ok(fromS2 > pool.card.length / 2, "the current lesson comes up more");
  assert.equal(pool.at, 5);
  assert.deepEqual(readPool(JSON.parse(JSON.stringify(pool))), pool);
  assert.equal(readPool({ v: 0 }), null);
  assert.equal(readPool(null), null);
}

console.log("arcade unit questions: all passed");
