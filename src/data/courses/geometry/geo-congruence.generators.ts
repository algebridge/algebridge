import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, coef, fillToCount, lin, mcChoices, plusTerm, randInt, seededShuffle, trapsFor } from "@/lib/problem-utils";

/* Geometry, IM Unit 2: Congruence. Every card is text only, so each one names
   its points and states every given in words. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

const sameChoice = (a: string, b: string) => a.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase() === b.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();

type Wrong = { value: string; why: string; step?: number };

/** The first three candidate wrong answers that are distinct and differ from the key. */
function wrongThree(answer: string, candidates: Wrong[]): Wrong[] {
  const out: Wrong[] = [];
  for (const c of candidates) {
    if (sameChoice(c.value, answer)) continue;
    if (out.some((o) => sameChoice(o.value, c.value))) continue;
    out.push(c);
    if (out.length === 3) break;
  }
  return out;
}

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], explanation: string): PracticeProblem {
  const three = wrongThree(answer, wrong);
  return {
    id: "",
    type: "multiple-choice",
    prompt,
    hint,
    answer,
    choices: mcChoices(answer, three.map((w) => w.value)),
    traps: trapsFor(answer, three.map((w) => trap(w.value, w.why, w.step))),
    explanation,
  };
}

function numCard(prompt: string, hint: string, answer: number, traps: (Trap | false | null)[], steps: string[]): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation: steps.join(" → ") };
}

/** Two expressions a·x + b and c·x + d that are equal at x, both worth v. */
function eqPair(x: number, v: number, maxCoef = 6): { a: number; b: number; c: number; d: number } {
  const a = randInt(1, maxCoef);
  let c = randInt(1, maxCoef);
  while (c === a) c = randInt(1, maxCoef);
  return { a, b: v - a * x, c, d: v - c * x };
}

/** a·x + b worked out at x: "3(5) + 2", "5 − 4", "4(6)". */
function sub(a: number, b: number, x: number): string {
  return `${a === 1 ? `${x}` : `${a}(${x})`}${plusTerm(b)}`;
}

/** The step (one line) that solves a·x + b = c·x + d, from the equation already written. */
function solveStep(a: number, b: number, c: number, d: number): string {
  const k = a > c ? a - c : c - a;
  const n = a > c ? d - b : b - d;
  const x = n / k;
  return k === 1 ? `get x alone by collecting the x terms on one side: x = ${x}` : `collect the x terms on one side: ${coef(k)} = ${n}, so x = ${n} ÷ ${k} = ${x}`;
}

/** Slips made solving a·x + b = c·x + d (all at the solving step). */
function solveTraps(a: number, b: number, c: number, d: number, step: number): Trap[] {
  const out: Trap[] = [];
  if (a !== c) {
    out.push(trap((d + b) / (a - c), "A number that moves across the equals sign changes sign. Subtract it from both sides.", step));
    out.push(trap((b - d) / (a - c), "Check the sign: subtract the same thing from both sides and keep track of which side each number ends on.", step));
  }
  if (a + c !== 0) out.push(trap((d - b) / (a + c), "To collect the x terms, subtract one from the other. They are not added.", step));
  return out.filter((t) => Number.isInteger(t.value as number));
}

/* ── Congruence criteria ─────────────────────────────────────────────── */

const TRIANGLES: [string, string][] = [
  ["ABC", "DEF"],
  ["PQR", "STU"],
  ["JKL", "MNP"],
  ["XYZ", "UVW"],
  ["GHK", "RST"],
  ["LMN", "XYZ"],
  ["RST", "JKL"],
  ["DEF", "PQR"],
];

const side = (t: string, i: number, j: number) => (i < j ? t[i] + t[j] : t[j] + t[i]);
const sideFact = (t1: string, t2: string, i: number, j: number) => `${side(t1, i, j)} = ${side(t2, i, j)}`;
const angleFact = (t1: string, t2: string, i: number) => `∠${t1[i]} = ∠${t2[i]}`;
const rightFact = (t1: string, t2: string, i: number) => `∠${t1[i]} and ∠${t2[i]} are right angles`;

/** "a, b, and c" or "a and b". */
function listOf(items: string[]): string {
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

type Crit = "SSS" | "SAS" | "ASA" | "AAS" | "HL" | "Not enough information";
const NONE: Crit = "Not enough information";

/** Two triangles, the second one's letters in a shuffled order: "ABC", "EFD". */
function shuffledPair(): [string, string] {
  const [t1, t2] = pick(TRIANGLES);
  let s = seededShuffle([...t2]).join("");
  if (s === t2 && randInt(0, 1) === 0) s = t2[1] + t2[2] + t2[0];
  return [t1, s];
}

function matchList(t1: string, t2: string): string {
  return [0, 1, 2].map((i) => `${t1[i]} ↔ ${t2[i]}`).join(", ");
}

function criteriaCard(i: number): PracticeProblem {
  const kind = i % 6;
  const [t1, t2] = pick(TRIANGLES);
  const [p, q, r] = seededShuffle([0, 1, 2]);

  if (kind === 0) {
    // Which criterion, from three stated matching parts.
    const scen = pick(["SSS", "SAS", "ASA", "AAS", "HL", "SSA", "AAA"] as const);
    let facts: string[];
    let first: string | null = null;
    let answer: Crit;
    let read: string;
    let wrong: Wrong[];
    if (scen === "SSS") {
      facts = [sideFact(t1, t2, p, q), sideFact(t1, t2, q, r), sideFact(t1, t2, p, r)];
      answer = "SSS";
      read = "all three pairs of sides match, and no angles are given";
      wrong = [
        { value: "SAS", why: "SAS needs a pair of matching angles, and no angle is given here.", step: 1 },
        { value: NONE, why: "Three pairs of matching sides are enough: three side lengths fix a triangle's shape.", step: 2 },
        { value: "HL", why: "HL needs right angles, and none are given here.", step: 1 },
        { value: "ASA", why: "ASA needs two pairs of matching angles, and no angle is given here.", step: 1 },
      ];
    } else if (scen === "SAS") {
      facts = [sideFact(t1, t2, p, q), angleFact(t1, t2, p), sideFact(t1, t2, p, r)];
      answer = "SAS";
      read = `∠${t1[p]} is made by the sides ${side(t1, p, q)} and ${side(t1, p, r)}, so the angle sits between the two given sides`;
      wrong = [
        { value: NONE, why: `Look at where ∠${t1[p]} sits. An angle between the two given sides is enough.`, step: 1 },
        { value: "SSS", why: "Only two pairs of sides are given. The third part is an angle.", step: 0 },
        { value: "ASA", why: "Only one pair of angles is given, and ASA needs two.", step: 0 },
        { value: "AAS", why: "Only one pair of angles is given, and AAS needs two.", step: 0 },
      ];
    } else if (scen === "ASA") {
      facts = [angleFact(t1, t2, p), sideFact(t1, t2, p, q), angleFact(t1, t2, q)];
      answer = "ASA";
      read = `the side ${side(t1, p, q)} joins the vertices of ∠${t1[p]} and ∠${t1[q]}, so it sits between the two angles`;
      wrong = [
        { value: "AAS", why: `AAS is for a side that is not between the two angles. ${side(t1, p, q)} joins both angle vertices.`, step: 1 },
        { value: "SAS", why: "Only one pair of sides is given, and SAS needs two.", step: 0 },
        { value: NONE, why: "Two angles and the side between them are enough to fix a triangle.", step: 2 },
        { value: "SSS", why: "Only one pair of sides is given, and SSS needs three.", step: 0 },
      ];
    } else if (scen === "AAS") {
      facts = [angleFact(t1, t2, p), angleFact(t1, t2, q), sideFact(t1, t2, q, r)];
      answer = "AAS";
      read = `the side ${side(t1, q, r)} does not join the vertices of ∠${t1[p]} and ∠${t1[q]}, so it is not between the two angles`;
      wrong = [
        { value: "ASA", why: `ASA needs the side between the two angles, which is ${side(t1, p, q)}. Check which side is given.`, step: 1 },
        { value: NONE, why: "Two angles and any matching side are enough. The third angles match too, since every triangle adds to 180°.", step: 2 },
        { value: "SAS", why: "Only one pair of sides is given, and SAS needs two.", step: 0 },
        { value: "SSS", why: "Only one pair of sides is given, and SSS needs three.", step: 0 },
      ];
    } else if (scen === "HL") {
      first = rightFact(t1, t2, r);
      facts = [sideFact(t1, t2, p, q), sideFact(t1, t2, r, p)];
      answer = "HL";
      read = `${side(t1, p, q)} is across from the right angle, so it is the hypotenuse, and ${side(t1, r, p)} is a leg`;
      wrong = [
        { value: "SAS", why: `SAS needs the angle between the two sides. The right angle ∠${t1[r]} is not between ${side(t1, p, q)} and ${side(t1, r, p)}.`, step: 1 },
        { value: NONE, why: "For right triangles, a matching hypotenuse and leg are enough.", step: 2 },
        { value: "SSS", why: "Only two pairs of sides are given, and SSS needs three.", step: 0 },
        { value: "ASA", why: "Only one pair of angles is given, and ASA needs two.", step: 0 },
      ];
    } else if (scen === "SSA") {
      facts = [angleFact(t1, t2, p), sideFact(t1, t2, p, q), sideFact(t1, t2, q, r)];
      answer = NONE;
      read = `∠${t1[p]} is not between ${side(t1, p, q)} and ${side(t1, q, r)}. Two sides and an angle outside them (SSA) can make two different triangles`;
      wrong = [
        { value: "SAS", why: `SAS needs the angle between the two sides. The angle between ${side(t1, p, q)} and ${side(t1, q, r)} is ∠${t1[q]}.`, step: 1 },
        { value: "ASA", why: "Only one pair of angles is given, and ASA needs two.", step: 0 },
        { value: "SSS", why: "Only two pairs of sides are given, and SSS needs three.", step: 0 },
        { value: "HL", why: "HL needs right angles, and none are given here.", step: 1 },
      ];
    } else {
      facts = [angleFact(t1, t2, p), angleFact(t1, t2, q), angleFact(t1, t2, r)];
      answer = NONE;
      read = "only angles match, and a small triangle and a big one can have the same three angles";
      wrong = [
        { value: "ASA", why: "ASA needs a matching side too. Angles alone fix the shape, not the size.", step: 1 },
        { value: "AAS", why: "AAS needs a matching side too. Angles alone fix the shape, not the size.", step: 1 },
        { value: "SSS", why: "No sides are given here, only angles.", step: 0 },
        { value: "SAS", why: "No sides are given here, only angles.", step: 0 },
      ];
    }
    const shown = first ? [first, ...seededShuffle(facts)] : seededShuffle(facts);
    const steps = [
      `the matching parts: ${listOf(shown)}`,
      read,
      answer === NONE ? "these parts do not prove the triangles congruent: not enough information" : `so the criterion is ${answer}`,
    ];
    return mcCard(
      `In △${t1} and △${t2}, ${listOf(shown)}. Which criterion, if any, proves the triangles congruent?`,
      "Count the matching sides and angles, then check where each angle sits: between the two given sides, or at the ends of the given side?",
      answer,
      seededShuffle(wrong),
      steps.join(" → ")
    );
  }

  if (kind === 1) {
    // Corresponding parts from a congruence statement.
    const [s1, s2] = shuffledPair();
    const flip = randInt(0, 1) === 1;
    const [from, to] = flip ? [s2, s1] : [s1, s2];
    const line = `line up the statement letter by letter: ${matchList(s1, s2)}`;
    if (randInt(0, 2) > 0) {
      const [a, b] = seededShuffle([0, 1, 2]).slice(0, 2).sort();
      const answer = to[a] + to[b];
      const others = [
        [0, 1],
        [1, 2],
        [0, 2],
      ].filter(([x, y]) => !(x === a && y === b));
      return mcCard(
        `△${s1} ≅ △${s2}. Which side of △${to} corresponds to ${from[a]}${from[b]}?`,
        "The order of the letters is the match: the first letters pair up, then the second, then the third.",
        answer,
        others.map(([x, y]) => ({ value: to[x] + to[y], why: `${to[x]}${to[y]} sits in the same places as ${from[x]}${from[y]}. Match each letter by its position in the statement.`, step: 1 })),
        [line, `${from[a]} ↔ ${to[a]} and ${from[b]} ↔ ${to[b]}`, `so ${from[a]}${from[b]} corresponds to ${answer}`].join(" → ")
      );
    }
    const k = randInt(0, 2);
    const answer = `∠${to[k]}`;
    return mcCard(
      `△${s1} ≅ △${s2}. Which angle of △${to} corresponds to ∠${from[k]}?`,
      "The order of the letters is the match: the first letters pair up, then the second, then the third.",
      answer,
      [0, 1, 2]
        .filter((x) => x !== k)
        .map((x) => ({ value: `∠${to[x]}`, why: `∠${to[x]} is in the same place as ∠${from[x]}. Match each letter by its position in the statement.`, step: 1 })),
      [line, `${from[k]} is letter ${k + 1} of △${from}, and letter ${k + 1} of △${to} is ${to[k]}`, `so ∠${from[k]} corresponds to ${answer}`].join(" → ")
    );
  }

  if (kind === 2) {
    // Matching parts are equal: solve for x, or find the part.
    const [s1, s2] = shuffledPair();
    const angle = randInt(0, 1) === 0;
    const x = randInt(3, 14);
    const v = angle ? randInt(25, 120) : randInt(8, 60);
    const { a, b, c, d } = eqPair(x, v, angle ? 7 : 5);
    let n1: string, n2: string;
    if (angle) {
      const k = randInt(0, 2);
      n1 = `∠${s1[k]}`;
      n2 = `∠${s2[k]}`;
    } else {
      const [m, n] = seededShuffle([0, 1, 2]).slice(0, 2).sort();
      n1 = side(s1, m, n);
      n2 = side(s2, m, n);
    }
    // Either triangle's part may come first.
    if (randInt(0, 1) === 1) [n1, n2] = [n2, n1];
    const e1 = angle ? `(${lin(a, b)})°` : lin(a, b);
    const e2 = angle ? `(${lin(c, d)})°` : lin(c, d);
    const askPart = randInt(0, 2) === 0;
    const steps = [`${matchList(s1, s2)}, so ${n1} and ${n2} are matching parts and are equal: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)];
    const traps: Trap[] = solveTraps(a, b, c, d, 1);
    if (askPart) {
      steps.push(`${n1} = ${sub(a, b, x)} = ${v}${angle ? "°" : ""}`);
      traps.push(trap(x, `That is x. Put it back into the expression for ${n1} to get the ${angle ? "angle" : "length"}.`, 2));
    }
    return numCard(
      `△${s1} ≅ △${s2}. ${n1} = ${e1} and ${n2} = ${e2}. ${askPart ? (angle ? `What is the measure of ${n1}, in degrees?` : `What is the length of ${n1}?`) : "Find x."}`,
      `Matching parts of congruent triangles are equal. Check that ${n1} and ${n2} sit in the same places in the statement, then set the expressions equal.`,
      askPart ? v : x,
      traps,
      steps
    );
  }

  if (kind === 3) {
    // Look up a part: a side, or an angle after the 180° sum.
    const [s1, s2] = shuffledPair();
    if (randInt(0, 1) === 0) {
      const lens = seededShuffle([randInt(5, 9), randInt(10, 14), randInt(15, 19)]);
      const [m, n] = seededShuffle([0, 1, 2]).slice(0, 2).sort();
      const target = side(s2, m, n);
      const source = side(s1, m, n);
      const pairs: [number, number][] = [
        [0, 1],
        [1, 2],
        [0, 2],
      ];
      const valueOf = (x: number, y: number) => lens[pairs.findIndex(([u, w]) => u === x && w === y)];
      const answer = valueOf(m, n);
      const givens = seededShuffle(pairs).map(([x, y]) => `${side(s1, x, y)} = ${valueOf(x, y)}`);
      return numCard(
        `△${s1} ≅ △${s2}. In △${s1}, ${listOf(givens)}. What is the length of ${target}?`,
        `Find the side of △${s1} that sits in the same places as ${target} in the congruence statement.`,
        answer,
        pairs.filter(([x, y]) => !(x === m && y === n)).map(([x, y]) => trap(valueOf(x, y), `That length belongs to ${side(s1, x, y)}, which matches ${side(s2, x, y)}. Match letters by their position in the statement.`, 1)),
        [matchList(s1, s2), `${target} matches ${source}`, `${source} = ${answer}, so ${target} = ${answer}`]
      );
    }
    const k = randInt(0, 2);
    const [gi, gj] = [0, 1, 2].filter((x) => x !== k);
    const A1 = randInt(30, 85);
    const A2 = randInt(30, 140 - A1);
    const answer = 180 - A1 - A2;
    // Each given angle is named in either triangle.
    const nameI = randInt(0, 1) === 0 ? s1[gi] : s2[gi];
    const nameJ = randInt(0, 1) === 0 ? s1[gj] : s2[gj];
    const target = randInt(0, 1) === 0 ? s2[k] : s1[k];
    return numCard(
      `△${s1} ≅ △${s2}. ∠${nameI} = ${A1}° and ∠${nameJ} = ${A2}°. What is the measure of ∠${target}, in degrees?`,
      "Use the statement to see which angles match. Matching angles are equal, and the three angles of a triangle add to 180°.",
      answer,
      [
        trap(A1, `∠${nameI} matches a different angle than ∠${target}. Line up the letters by position.`, 1),
        trap(A2, `∠${nameJ} matches a different angle than ∠${target}. Line up the letters by position.`, 1),
        trap(180 - A1, "All three angles of the triangle add to 180°, so subtract both known angles.", 2),
        trap(180 - A2, "All three angles of the triangle add to 180°, so subtract both known angles.", 2),
      ],
      [
        matchList(s1, s2),
        `∠${nameI} and ∠${nameJ} match the other two angles of the triangle that has ∠${target}`,
        `the angles of a triangle add to 180°: ∠${target} = 180° − ${A1}° − ${A2}° = ${answer}°`,
      ]
    );
  }

  if (kind === 4) {
    // Which one more fact gives this criterion?
    const scen = pick(["SAS", "ASA", "AAS", "SSS", "HL"] as const);
    let given: string[];
    let answer: string;
    let wrong: Wrong[];
    let reason: string;
    const mismatch = (x: number, y: number, u: number, w: number) => `${side(t1, x, y)} = ${side(t2, u, w)}`;
    const noMatch = "Those two sides are not a matching pair: their letters sit in different places in the triangles' names.";
    if (scen === "SAS") {
      given = [sideFact(t1, t2, p, q), angleFact(t1, t2, p)];
      answer = sideFact(t1, t2, p, r);
      reason = `SAS needs a second side that makes ∠${t1[p]} together with ${side(t1, p, q)}: that is ${side(t1, p, r)}`;
      wrong = [
        { value: sideFact(t1, t2, q, r), why: `${side(t1, q, r)} is across from ∠${t1[p]}, so the angle would not sit between the two sides.`, step: 1 },
        { value: angleFact(t1, t2, q), why: "A second angle would give ASA, and the question asks for SAS.", step: 0 },
        { value: angleFact(t1, t2, r), why: "A second angle would give AAS, and the question asks for SAS.", step: 0 },
      ];
    } else if (scen === "ASA") {
      given = [angleFact(t1, t2, p), sideFact(t1, t2, p, q)];
      answer = angleFact(t1, t2, q);
      reason = `ASA needs a second angle at the other end of ${side(t1, p, q)}: that is ∠${t1[q]}`;
      wrong = [
        { value: angleFact(t1, t2, r), why: `∠${t1[r]} is not at an end of ${side(t1, p, q)}, so that gives AAS, not ASA.`, step: 1 },
        { value: sideFact(t1, t2, p, r), why: "A second side would give SAS, and the question asks for ASA.", step: 0 },
        { value: sideFact(t1, t2, q, r), why: "A second side would give two sides and an angle outside them, which proves nothing.", step: 0 },
      ];
    } else if (scen === "AAS") {
      given = [angleFact(t1, t2, p), angleFact(t1, t2, q)];
      answer = sideFact(t1, t2, q, r);
      reason = `AAS needs a side that is not between the two angles. ${side(t1, p, q)} is between them, and ${side(t1, q, r)} is not`;
      wrong = [
        { value: sideFact(t1, t2, p, q), why: `${side(t1, p, q)} joins the two angle vertices, so that gives ASA, not AAS.`, step: 1 },
        { value: angleFact(t1, t2, r), why: "A third angle adds no size information: three angles alone prove nothing.", step: 0 },
        { value: mismatch(q, r, p, r), why: noMatch, step: 1 },
      ];
    } else if (scen === "SSS") {
      given = [sideFact(t1, t2, p, q), sideFact(t1, t2, q, r)];
      answer = sideFact(t1, t2, p, r);
      reason = `SSS needs the third pair of sides: ${side(t1, p, r)} and ${side(t2, p, r)}`;
      wrong = [
        { value: angleFact(t1, t2, q), why: "An angle between the two sides gives SAS, and the question asks for SSS.", step: 0 },
        { value: angleFact(t1, t2, p), why: "SSS uses sides only. An angle is the wrong kind of part here.", step: 0 },
        { value: mismatch(p, r, p, q), why: noMatch, step: 1 },
      ];
    } else {
      given = [rightFact(t1, t2, r), sideFact(t1, t2, p, q)];
      answer = sideFact(t1, t2, r, p);
      reason = `${side(t1, p, q)} is the hypotenuse, so HL needs a matching pair of legs, like ${side(t1, r, p)} and ${side(t2, r, p)}`;
      wrong = [
        { value: angleFact(t1, t2, p), why: "A second pair of angles gives AAS, and the question asks for HL.", step: 0 },
        { value: mismatch(r, p, r, q), why: noMatch, step: 1 },
        { value: angleFact(t1, t2, q), why: "A second pair of angles gives AAS, and the question asks for HL.", step: 0 },
      ];
    }
    return mcCard(
      `In △${t1} and △${t2}, ${listOf(given)}. Which additional fact would prove the triangles congruent by ${scen}?`,
      `Write out the parts ${scen} needs, then see which one is missing. Watch where each angle sits.`,
      answer,
      wrong,
      [`given: ${listOf(given)}`, reason, `the fact to add is ${answer}`].join(" → ")
    );
  }

  // A figure described in words: which criterion?
  const POOL = ["A", "B", "C", "D", "E", "F", "G", "H", "J", "K", "L", "N", "P", "Q", "R", "S", "T", "W"];
  const [A, B, C, D, M] = seededShuffle(POOL).slice(0, 5);
  const scen = randInt(0, 6);
  let prompt: string;
  let answer: Crit;
  let parts: string;
  let wrong: Wrong[];
  const none: Wrong = { value: NONE, why: "Write down all three pairs of matching parts, including ones the figure gives for free, like a shared side or vertical angles.", step: 0 };
  if (scen === 0) {
    prompt = `Segments ${A}${C} and ${B}${D} cross at ${M}, and ${M} is the midpoint of both segments. Which criterion, if any, proves △${A}${M}${B} ≅ △${C}${M}${D}?`;
    answer = "SAS";
    parts = `${A}${M} = ${C}${M} and ${B}${M} = ${D}${M} (midpoints), and ∠${A}${M}${B} = ∠${C}${M}${D} (vertical angles), which sit between those sides`;
    wrong = [none, { value: "SSS", why: `Only two pairs of sides are known. ${A}${B} and ${C}${D} are not given.`, step: 0 }, { value: "ASA", why: "Only one pair of angles is known: the vertical angles.", step: 0 }];
  } else if (scen === 1) {
    prompt = `Segments ${A}${C} and ${B}${D} cross at ${M}. ${M} is the midpoint of ${A}${C}, and ${A}${B} is parallel to ${C}${D}. Which criterion, if any, proves △${A}${M}${B} ≅ △${C}${M}${D}?`;
    answer = "ASA";
    parts = `∠${M}${A}${B} = ∠${M}${C}${D} (alternate interior angles), ${A}${M} = ${C}${M} (midpoint), and ∠${A}${M}${B} = ∠${C}${M}${D} (vertical angles), with ${A}${M} between the two angles`;
    wrong = [none, { value: "SAS", why: `Only one pair of sides is known: ${A}${M} and ${C}${M}.`, step: 0 }, { value: "SSS", why: `Only one pair of sides is known: ${A}${M} and ${C}${M}.`, step: 0 }];
  } else if (scen === 2) {
    prompt = `In quadrilateral ${A}${B}${C}${D}, ${A}${B} = ${A}${D} and ${C}${B} = ${C}${D}. Which criterion, if any, proves △${A}${B}${C} ≅ △${A}${D}${C}?`;
    answer = "SSS";
    parts = `${A}${B} = ${A}${D}, ${C}${B} = ${C}${D}, and ${A}${C} = ${A}${C} (a shared side)`;
    wrong = [none, { value: "SAS", why: "No angles are known to match, only sides.", step: 0 }, { value: "HL", why: "Nothing says there is a right angle.", step: 0 }];
  } else if (scen === 3) {
    prompt = `Segment ${A}${C} bisects ∠${B}${A}${D}, and ${A}${B} = ${A}${D}. Which criterion, if any, proves △${A}${B}${C} ≅ △${A}${D}${C}?`;
    answer = "SAS";
    parts = `${A}${B} = ${A}${D}, ∠${B}${A}${C} = ∠${D}${A}${C} (the bisector cuts the angle in half), and ${A}${C} = ${A}${C} (shared), with the angle at ${A} between the sides`;
    wrong = [none, { value: "SSS", why: `${C}${B} and ${C}${D} are not given, so only two pairs of sides are known.`, step: 0 }, { value: "ASA", why: "Only one pair of angles is known.", step: 0 }];
  } else if (scen === 4) {
    prompt = `Point ${D} is on segment ${A}${C}, segment ${B}${D} is perpendicular to ${A}${C}, and ${A}${B} = ${C}${B}. Which criterion, if any, proves △${A}${B}${D} ≅ △${C}${B}${D}?`;
    answer = "HL";
    parts = `∠${A}${D}${B} and ∠${C}${D}${B} are right angles, the hypotenuses ${A}${B} = ${C}${B}, and the leg ${B}${D} = ${B}${D} (shared)`;
    wrong = [none, { value: "SAS", why: "The right angle is not between the two matching sides, so SAS does not fit.", step: 1 }, { value: "SSS", why: `${A}${D} and ${C}${D} are not given, so only two pairs of sides are known.`, step: 0 }];
  } else if (scen === 5) {
    prompt = `In quadrilateral ${A}${B}${C}${D}, diagonal ${A}${C} bisects both ∠${B}${A}${D} and ∠${B}${C}${D}. Which criterion, if any, proves △${A}${B}${C} ≅ △${A}${D}${C}?`;
    answer = "ASA";
    parts = `∠${B}${A}${C} = ∠${D}${A}${C}, ${A}${C} = ${A}${C} (shared), and ∠${B}${C}${A} = ∠${D}${C}${A}, with the shared side between the two angles`;
    wrong = [none, { value: "SAS", why: `Only one pair of sides is known: the shared side ${A}${C}.`, step: 0 }, { value: "SSS", why: `Only one pair of sides is known: the shared side ${A}${C}.`, step: 0 }];
  } else {
    prompt = `Segments ${A}${C} and ${B}${D} cross at ${M}, and ${A}${B} = ${C}${D}. Which criterion, if any, proves △${A}${M}${B} ≅ △${C}${M}${D}?`;
    answer = NONE;
    parts = `${A}${B} = ${C}${D} and ∠${A}${M}${B} = ∠${C}${M}${D} (vertical angles), and nothing else is known`;
    wrong = [
      { value: "SAS", why: "SAS needs two pairs of sides. Only one pair of sides is known.", step: 1 },
      { value: "ASA", why: "ASA needs two pairs of angles. Only the vertical angles are known.", step: 1 },
      { value: "SSS", why: "SSS needs three pairs of sides. Only one pair is known.", step: 1 },
    ];
  }
  return mcCard(
    prompt,
    "List three pairs of matching parts. Look for parts the figure gives for free: a shared side, vertical angles, or angles from parallel lines.",
    answer,
    wrong,
    [`matching parts: ${parts}`, answer === NONE ? "two pairs of parts are not enough to fix a triangle" : `that is the pattern ${answer}`, answer === NONE ? "not enough information" : `so the criterion is ${answer}`].join(" → ")
  );
}

/* ── Triangle properties ─────────────────────────────────────────────── */

const TRI_NAMES = ["ABC", "PQR", "JKL", "XYZ", "DEF", "RST", "GHK", "MNP"];
const EXTRA = ["D", "W", "S", "E", "V", "F"];

function triangleCard(i: number): PracticeProblem {
  const kind = i % 6;
  const t = pick(TRI_NAMES);

  if (kind === 0) {
    // Isosceles: vertex angle to base angle, or back.
    const [v, b1, b2] = seededShuffle([0, 1, 2]);
    const eq = `${side(t, v, b1)} = ${side(t, v, b2)}`;
    if (randInt(0, 1) === 0) {
      const vert = 2 * randInt(10, 75);
      const answer = (180 - vert) / 2;
      return numCard(
        `In △${t}, ${eq} and ∠${t[v]} = ${vert}°. What is the measure of ∠${t[b1]}, in degrees?`,
        `The angles across from the two equal sides are equal. They share what is left of 180° after ∠${t[v]}.`,
        answer,
        [
          trap(180 - vert, "Those degrees are shared by two equal base angles. Split them in half.", 2),
          trap(vert, `∠${t[b1]} matches the other base angle, ∠${t[b2]}, and ∠${t[v]} is the odd one out.`, 0),
          vert < 90 && trap(180 - 2 * vert, `∠${t[v]} is the angle between the equal sides, so it is the one that is different.`, 0),
        ],
        [`${eq}, so the angles across from these sides, ∠${t[b2]} and ∠${t[b1]}, are equal`, `∠${t[b1]} + ∠${t[b2]} = 180° − ${vert}° = ${180 - vert}°`, `∠${t[b1]} = ${180 - vert}° ÷ 2 = ${answer}°`]
      );
    }
    const base = randInt(25, 85);
    const answer = 180 - 2 * base;
    return numCard(
      `In △${t}, ${eq} and ∠${t[b1]} = ${base}°. What is the measure of ∠${t[v]}, in degrees?`,
      `The angles across from the two equal sides are equal, so ∠${t[b2]} is also ${base}°. The three angles add to 180°.`,
      answer,
      [
        trap(180 - base, `∠${t[b2]} is also ${base}°, so subtract both base angles from 180°.`, 1),
        trap(base, `∠${t[v]} is the angle between the equal sides. The two equal angles are ∠${t[b1]} and ∠${t[b2]}.`, 0),
        trap((180 - base) / 2, `∠${t[v]} is the top angle, and the base angles are the equal pair. Subtract both from 180°.`, 1),
      ],
      [`${eq}, so ∠${t[b2]} = ∠${t[b1]} = ${base}°`, `∠${t[v]} = 180° − ${base}° − ${base}°`, `∠${t[v]} = ${answer}°`]
    );
  }

  if (kind === 1) {
    // Isosceles with expressions: equal sides give equal angles, and back.
    const [v, b1, b2] = seededShuffle([0, 1, 2]);
    const x = randInt(4, 15);
    if (randInt(0, 1) === 0) {
      const base = randInt(30, 80);
      const { a, b, c, d } = eqPair(x, base, 6);
      const eq = `${side(t, v, b1)} = ${side(t, v, b2)}`;
      const askTop = randInt(0, 2) === 0;
      const steps = [`${eq}, so the angles across from them, ∠${t[b2]} and ∠${t[b1]}, are equal: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)];
      const traps: Trap[] = solveTraps(a, b, c, d, 1);
      if (askTop) {
        steps.push(`each base angle is ${sub(a, b, x)} = ${base}°, so ∠${t[v]} = 180° − 2(${base}°) = ${180 - 2 * base}°`);
        traps.push(trap(base, `That is a base angle. ∠${t[v]} is the top angle: subtract both base angles from 180°.`, 2));
        traps.push(trap(x, "That is x. Use it to find a base angle, then the top angle.", 2));
      }
      return numCard(
        `In △${t}, ${eq}, ∠${t[b2]} = (${lin(a, b)})°, and ∠${t[b1]} = (${lin(c, d)})°. ${askTop ? `What is the measure of ∠${t[v]}, in degrees?` : "Find x."}`,
        "In an isosceles triangle the angles across from the equal sides are equal. Set the two angle expressions equal.",
        askTop ? 180 - 2 * base : x,
        traps,
        steps
      );
    }
    const len = randInt(9, 40);
    const { a, b, c, d } = eqPair(x, len, 5);
    // ∠b1 = ∠b2, so the sides across from them (v-b2 across from b1, v-b1 across from b2) are equal.
    return numCard(
      `In △${t}, ∠${t[b1]} = ∠${t[b2]}, ${side(t, v, b2)} = ${lin(a, b)}, and ${side(t, v, b1)} = ${lin(c, d)}. Find x.`,
      "Equal angles sit across from equal sides. Find the side across from each equal angle, then set them equal.",
      x,
      solveTraps(a, b, c, d, 1),
      [`∠${t[b1]} = ∠${t[b2]}, so the sides across from them, ${side(t, v, b2)} and ${side(t, v, b1)}, are equal: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)]
    );
  }

  if (kind === 2) {
    // Triangle inequality: which third side could work (or could not)?
    let s1 = randInt(3, 12);
    let s2 = randInt(3, 15);
    if (s1 === s2) s2 += randInt(1, 4);
    if (s1 > s2) [s1, s2] = [s2, s1];
    const lo = s2 - s1;
    const hi = s2 + s1;
    const bad = [lo, hi, hi + randInt(1, 4), lo - randInt(1, Math.max(1, lo - 1))].filter((n) => n >= 1);
    const steps = [`the third side must be longer than ${s2} − ${s1} = ${lo}`, `and shorter than ${s2} + ${s1} = ${hi}`, `so it must be between ${lo} and ${hi}, and equal to neither`];
    const head = `Two sides of a triangle are ${s1} and ${s2} units long.`;
    const hint = "The third side must be longer than the difference of the two sides and shorter than their sum.";
    if (randInt(0, 2) > 0) {
      const ok = randInt(lo + 1, hi - 1);
      return mcCard(
        `${head} Which could be the length of the third side?`,
        hint,
        String(ok),
        seededShuffle(bad).map((n) => ({
          value: String(n),
          why:
            n === hi
              ? `With ${n}, the two given sides only just reach across, so the triangle would lie flat.`
              : n === lo
                ? `With ${n}, the shorter sides only just reach along the longest one, so the triangle would lie flat.`
                : n > hi
                  ? `${n} is longer than the other two sides put together, so they cannot reach across it.`
                  : `${n} is too short to close the gap between the other two sides.`,
          step: n >= hi ? 1 : 0,
        })),
        steps.join(" → ")
      );
    }
    const oks = seededShuffle(Array.from({ length: hi - lo - 1 }, (_, k) => lo + 1 + k)).slice(0, 3);
    const badOne = pick(bad);
    return mcCard(
      `${head} Which could NOT be the length of the third side?`,
      hint,
      String(badOne),
      oks.map((n) => ({ value: String(n), why: `${n} is between ${lo} and ${hi}, so a triangle with that side can be built.`, step: 2 })),
      steps.join(" → ")
    );
  }

  if (kind === 3) {
    // Whole-number range for the third side.
    let s1 = randInt(3, 14);
    let s2 = randInt(4, 18);
    if (s1 === s2) s2 += randInt(1, 5);
    if (s1 > s2) [s1, s2] = [s2, s1];
    const lo = s2 - s1;
    const hi = s2 + s1;
    const unit = pick(["centimeters", "inches", "feet", "meters"]);
    const ask = randInt(0, 2);
    const head = `Two sides of a triangle measure ${s1} ${unit} and ${s2} ${unit}. The third side is a whole number of ${unit}.`;
    const range = [`the third side must be longer than ${s2} − ${s1} = ${lo}`, `and shorter than ${s2} + ${s1} = ${hi}`];
    if (ask === 0) {
      return numCard(
        `${head} What is the largest possible length of the third side?`,
        "The third side must be shorter than the sum of the other two. Equal to the sum is too long: the triangle would lie flat.",
        hi - 1,
        [trap(hi, `A side of exactly ${hi} makes the triangle lie flat. It must be shorter than the sum.`, 2), trap(hi + 1, "The third side must be shorter than the sum of the other two.", 1), trap(s2, "The third side can be longer than both given sides, as long as it is shorter than their sum.", 1)],
        [...range, `the largest whole number less than ${hi} is ${hi - 1}`]
      );
    }
    if (ask === 1) {
      return numCard(
        `${head} What is the smallest possible length of the third side?`,
        "The third side must be longer than the difference of the other two. Equal to the difference is too short: the triangle would lie flat.",
        lo + 1,
        [trap(lo, `A side of exactly ${lo} makes the triangle lie flat. It must be longer than the difference.`, 2), trap(1, "The two given sides must close up. Subtract them to find the least the third side can be.", 0), trap(s1, "The third side can be shorter than both given sides, as long as it is longer than their difference.", 0)],
        [...range, `the smallest whole number greater than ${lo} is ${lo + 1}`]
      );
    }
    const count = hi - lo - 1;
    return numCard(
      `${head} How many different lengths are possible for the third side?`,
      "List the whole numbers that are more than the difference of the two sides and less than their sum, then count them.",
      count,
      [trap(count + 2, `${lo} and ${hi} themselves make the triangle lie flat, so leave both out.`, 2), trap(count + 1, `Leave out both ends: ${lo} and ${hi} are too short and too long.`, 2), trap(hi - lo, `Count the whole numbers from ${lo + 1} to ${hi - 1}: subtracting the ends counts one too many.`, 2)],
      [...range, `the whole numbers ${lo + 1} to ${hi - 1} work: ${hi - 1} − ${lo + 1} + 1 = ${count} lengths`]
    );
  }

  if (kind === 4) {
    // Exterior angle theorem.
    const [p, q, r] = seededShuffle([0, 1, 2]);
    const ext = pick(EXTRA.filter((L) => !t.includes(L)));
    const head = `In △${t}, side ${t[q]}${t[r]} is extended past ${t[r]} to point ${ext}.`;
    const extName = `∠${t[p]}${t[r]}${ext}`;
    const form = randInt(0, 2);
    if (form === 0) {
      const A = randInt(25, 80);
      const B = randInt(25, 150 - A);
      const answer = A + B;
      return numCard(
        `${head} ∠${t[p]} = ${A}° and ∠${t[q]} = ${B}°. What is the measure of ${extName}, in degrees?`,
        `${extName} is outside the triangle at ${t[r]}. An exterior angle equals the sum of the two inside angles that are not next to it.`,
        answer,
        [trap(180 - A - B, `That is the inside angle at ${t[r]}. ${extName} is the angle next to it, outside the triangle.`, 1), trap(180 - A, "Use both far angles: the exterior angle equals their sum.", 1), trap(180 - B, "Use both far angles: the exterior angle equals their sum.", 1)],
        [`${extName} sits outside at ${t[r]}, and the two inside angles not next to it are ∠${t[p]} and ∠${t[q]}`, `${extName} = ∠${t[p]} + ∠${t[q]} = ${A}° + ${B}° = ${answer}°`]
      );
    }
    if (form === 1) {
      const A = randInt(25, 80);
      const B = randInt(25, 150 - A);
      const E = A + B;
      return numCard(
        `${head} ${extName} = ${E}° and ∠${t[p]} = ${A}°. What is the measure of ∠${t[q]}, in degrees?`,
        `The exterior angle ${extName} equals ∠${t[p]} + ∠${t[q]}. Subtract the angle you know.`,
        B,
        [trap(180 - E, `That is the inside angle at ${t[r]}, next to ${extName}. The question asks for ∠${t[q]}.`, 1), trap(E + A, "The exterior angle is the sum of the two far angles, so subtract to find the missing one.", 2), trap(180 - A, "Use the exterior angle: it equals the sum of the two far angles.", 0)],
        [`${extName} = ∠${t[p]} + ∠${t[q]}`, `${E}° = ${A}° + ∠${t[q]}`, `∠${t[q]} = ${E}° − ${A}° = ${B}°`]
      );
    }
    const x = randInt(5, 20);
    const A = randInt(25, 70);
    const B = randInt(25, 140 - A);
    const a1 = randInt(1, 4);
    const a2 = randInt(1, 3);
    let a3 = randInt(2, 7);
    if (a3 === a1 + a2) a3 += 1;
    const b1 = A - a1 * x;
    const b2 = B - a2 * x;
    const b3 = A + B - a3 * x;
    const wrong180 = (180 - b1 - b2 - b3) / (a1 + a2 + a3);
    return numCard(
      `${head} ∠${t[p]} = (${lin(a1, b1)})°, ∠${t[q]} = (${lin(a2, b2)})°, and ${extName} = (${lin(a3, b3)})°. Find x.`,
      `An exterior angle equals the sum of the two inside angles that are not next to it. Set ${extName} equal to ∠${t[p]} + ∠${t[q]}.`,
      x,
      [...solveTraps(a1 + a2, b1 + b2, a3, b3, 2), Number.isInteger(wrong180) && trap(wrong180, `${extName} sits outside the triangle, so the three expressions do not add to 180°. Use the exterior angle rule.`, 0)],
      [`exterior angle = sum of the two far angles: ${lin(a3, b3)} = (${lin(a1, b1)}) + (${lin(a2, b2)})`, `combine like terms: ${lin(a3, b3)} = ${lin(a1 + a2, b1 + b2)}`, solveStep(a1 + a2, b1 + b2, a3, b3)]
    );
  }

  // Isosceles and exterior angle together.
  const [v, b1, b2] = seededShuffle([0, 1, 2]);
  const ext = pick(EXTRA.filter((L) => !t.includes(L)));
  const E = randInt(95, 170);
  const inner = 180 - E;
  const answer = 180 - 2 * inner;
  const extName = `∠${t[v]}${t[b2]}${ext}`;
  return numCard(
    `In △${t}, ${side(t, v, b1)} = ${side(t, v, b2)}. Side ${t[b1]}${t[b2]} is extended past ${t[b2]} to point ${ext}, and ${extName} = ${E}°. What is the measure of ∠${t[v]}, in degrees?`,
    `${extName} and ∠${t[v]}${t[b2]}${t[b1]} make a straight line. Then use the equal base angles.`,
    answer,
    [
      trap(inner, `That is the base angle at ${t[b2]}. Keep going to the top angle ∠${t[v]}.`, 2),
      trap(2 * inner, "That is the two base angles together. Subtract them from 180°.", 2),
      trap(180 - inner, "Both base angles come out of the 180°. Subtract each of them.", 2),
    ],
    [
      `∠${t[v]}${t[b2]}${t[b1]} = 180° − ${E}° = ${inner}° (a straight line)`,
      `${side(t, v, b1)} = ${side(t, v, b2)}, so ∠${t[b1]} = ∠${t[b2]} = ${inner}°`,
      `∠${t[v]} = 180° − ${inner}° − ${inner}° = ${answer}°`,
    ]
  );
}

/* ── Quadrilaterals ──────────────────────────────────────────────────── */

const QUADS: [string, string][] = [
  ["ABCD", "E"],
  ["PQRS", "T"],
  ["WXYZ", "V"],
  ["JKLM", "N"],
  ["EFGH", "K"],
];

/** Side from vertex i to the next one, in the shape's order: AB, BC, CD, DA. */
const qside = (q: string, i: number) => q[i % 4] + q[(i + 1) % 4];

type Shape = "parallelogram" | "rectangle" | "rhombus" | "square";

const PROPS: { text: string; on: Shape[] }[] = [
  { text: "Both pairs of opposite sides are equal in length.", on: ["parallelogram", "rectangle", "rhombus", "square"] },
  { text: "Both pairs of opposite angles are equal.", on: ["parallelogram", "rectangle", "rhombus", "square"] },
  { text: "Any two consecutive angles add to 180°.", on: ["parallelogram", "rectangle", "rhombus", "square"] },
  { text: "The diagonals bisect each other.", on: ["parallelogram", "rectangle", "rhombus", "square"] },
  { text: "The diagonals are equal in length.", on: ["rectangle", "square"] },
  { text: "All four angles are right angles.", on: ["rectangle", "square"] },
  { text: "The diagonals are perpendicular.", on: ["rhombus", "square"] },
  { text: "All four sides are equal in length.", on: ["rhombus", "square"] },
  { text: "Each diagonal bisects two of the angles.", on: ["rhombus", "square"] },
  { text: "Exactly one pair of sides is parallel.", on: [] },
];

const SHAPE_NAMES = ["Parallelogram", "Rectangle", "Rhombus", "Square"];

function quadCard(i: number): PracticeProblem {
  const kind = i % 7;
  const [q, E] = pick(QUADS);

  if (kind === 0) {
    // Angles of a parallelogram: opposite equal, consecutive add to 180°.
    const k = randInt(0, 3);
    const opposite = randInt(0, 1) === 0;
    const j = opposite ? (k + 2) % 4 : (k + 1) % 4;
    let v1 = randInt(40, 140);
    if (v1 === 90) v1 = 95;
    const v2 = opposite ? v1 : 180 - v1;
    const rule = opposite ? `∠${q[k]} and ∠${q[j]} are opposite angles, so they are equal` : `∠${q[k]} and ∠${q[j]} are consecutive angles, so they add to 180°`;
    if (randInt(0, 3) === 0) {
      return numCard(
        `In parallelogram ${q}, ∠${q[k]} = ${v1}°. What is the measure of ∠${q[j]}, in degrees?`,
        "In a parallelogram, opposite angles are equal and consecutive angles add to 180°. Check which kind of pair this is.",
        v2,
        [
          opposite ? trap(180 - v1, `∠${q[k]} and ∠${q[j]} are across from each other, so they are equal.`, 0) : trap(v1, `∠${q[k]} and ∠${q[j]} are next to each other, so they add to 180°.`, 0),
          trap(360 - v1, "Opposite angles are equal and neighbors add to 180°. 360° is the sum of all four angles.", 1),
        ],
        [rule, opposite ? `∠${q[j]} = ∠${q[k]} = ${v2}°` : `∠${q[j]} = 180° − ${v1}° = ${v2}°`]
      );
    }
    const x = randInt(5, 25);
    const a = randInt(1, 5);
    let c = randInt(1, 5);
    if (opposite && a === c) c = a + 1;
    const b = v1 - a * x;
    const d = v2 - c * x;
    const askAngle = randInt(0, 2) === 0;
    const steps: string[] = [];
    const traps: Trap[] = [];
    if (opposite) {
      steps.push(`${rule}: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d));
      traps.push(...solveTraps(a, b, c, d, 1));
      const wrongX = (180 - b - d) / (a + c);
      if (Number.isInteger(wrongX)) traps.push(trap(askAngle ? c * wrongX + d : wrongX, `∠${q[k]} and ∠${q[j]} are across from each other, so they are equal.`, 0));
    } else {
      steps.push(`${rule}: (${lin(a, b)}) + (${lin(c, d)}) = 180`, `combine like terms: ${lin(a + c, b + d)} = 180`, solveStep(a + c, b + d, 0, 180));
      traps.push(...solveTraps(a + c, b + d, 0, 180, 2));
      if (a !== c) {
        const wrongX = (d - b) / (a - c);
        if (Number.isInteger(wrongX) && wrongX > 0) traps.push(trap(askAngle ? c * wrongX + d : wrongX, `∠${q[k]} and ∠${q[j]} are next to each other, so they add to 180°.`, 0));
      }
    }
    if (askAngle) {
      steps.push(`∠${q[j]} = ${sub(c, d, x)} = ${v2}°`);
      traps.push(trap(x, `That is x. Put it into the expression for ∠${q[j]}.`, steps.length - 1));
    }
    return numCard(
      `In parallelogram ${q}, ∠${q[k]} = (${lin(a, b)})° and ∠${q[j]} = (${lin(c, d)})°. ${askAngle ? `What is the measure of ∠${q[j]}, in degrees?` : "Find x."}`,
      "Opposite angles of a parallelogram are equal, and consecutive angles add to 180°. Decide which pair you have first.",
      askAngle ? v2 : x,
      traps,
      steps
    );
  }

  if (kind === 1) {
    // Diagonals: bisect each other in a parallelogram, equal in a rectangle.
    const x = randInt(3, 15);
    const form = randInt(0, 3);
    if (form <= 1) {
      const k = randInt(0, 3);
      const half = randInt(5, 30);
      const { a, b, c, d } = eqPair(x, half, 5);
      const seg1 = `${q[k]}${E}`;
      const seg2 = `${q[(k + 2) % 4]}${E}`;
      const whole = k % 2 === 0 ? `${q[0]}${q[2]}` : `${q[1]}${q[3]}`;
      const askWhole = form === 1;
      const steps = [`the diagonals of a parallelogram bisect each other, so ${seg1} = ${seg2}: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)];
      const traps = solveTraps(a, b, c, d, 1);
      if (askWhole) {
        steps.push(`${seg1} = ${sub(a, b, x)} = ${half}, and ${whole} = ${seg1} + ${seg2} = 2(${half}) = ${2 * half}`);
        traps.push(trap(half, `That is only half of ${whole}. ${whole} is made of ${seg1} and ${seg2}.`, 2), trap(x, `That is x. Use it to find ${seg1}, then double it.`, 2));
      }
      return numCard(
        `The diagonals of parallelogram ${q} meet at ${E}. ${seg1} = ${lin(a, b)} and ${seg2} = ${lin(c, d)}. ${askWhole ? `What is the length of ${whole}?` : "Find x."}`,
        `In a parallelogram the diagonals cut each other in half, so ${seg1} and ${seg2} are equal.`,
        askWhole ? 2 * half : x,
        traps,
        steps
      );
    }
    if (form === 2) {
      const len = randInt(10, 50);
      const { a, b, c, d } = eqPair(x, len, 6);
      return numCard(
        `In rectangle ${q}, diagonal ${q[0]}${q[2]} = ${lin(a, b)} and diagonal ${q[1]}${q[3]} = ${lin(c, d)}. Find x.`,
        "The diagonals of a rectangle are equal in length.",
        x,
        solveTraps(a, b, c, d, 1),
        [`the diagonals of a rectangle are equal: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)]
      );
    }
    // Rectangle: half of one diagonal against the whole other one.
    const half = randInt(6, 25);
    const a = randInt(1, 3);
    const b = half - a * x;
    let c = randInt(1, 6);
    if (c === 2 * a) c += 1;
    const d = 2 * half - c * x;
    const k = randInt(0, 3);
    const seg = `${q[k]}${E}`;
    const other = k % 2 === 0 ? `${q[1]}${q[3]}` : `${q[0]}${q[2]}`;
    const wrongX = (d - b) / (a - c);
    return numCard(
      `The diagonals of rectangle ${q} meet at ${E}. ${seg} = ${lin(a, b)} and ${other} = ${lin(c, d)}. Find x.`,
      `The diagonals of a rectangle are equal and cut each other in half, so ${seg} is half of ${other}.`,
      x,
      [Number.isFinite(wrongX) && Number.isInteger(wrongX) && trap(wrongX, `${seg} is only half of a diagonal, so it is half of ${other}.`, 0), ...solveTraps(2 * a, 2 * b, c, d, 2)],
      [`the diagonals are equal and bisect each other, so ${other} = 2 · ${seg}`, `${lin(c, d)} = 2(${lin(a, b)}) = ${lin(2 * a, 2 * b)}`, solveStep(2 * a, 2 * b, c, d)]
    );
  }

  if (kind === 2) {
    // Rhombus: equal sides, perpendicular diagonals, side from the diagonals.
    const form = randInt(0, 2);
    const x = randInt(3, 15);
    if (form === 0) {
      const [s1, s2] = seededShuffle([0, 1, 2, 3]).slice(0, 2);
      const len = randInt(8, 40);
      const { a, b, c, d } = eqPair(x, len, 5);
      return numCard(
        `In rhombus ${q}, ${qside(q, s1)} = ${lin(a, b)} and ${qside(q, s2)} = ${lin(c, d)}. Find x.`,
        "All four sides of a rhombus are equal.",
        x,
        solveTraps(a, b, c, d, 1),
        [`all four sides of a rhombus are equal, so ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d)]
      );
    }
    if (form === 1) {
      const a = randInt(2, 7);
      let xx = randInt(Math.ceil(50 / a), Math.floor(130 / a));
      if (a * xx === 90) xx += 1;
      const b = 90 - a * xx;
      const k = randInt(0, 3);
      const ang = `∠${q[k]}${E}${q[(k + 1) % 4]}`;
      return numCard(
        `The diagonals of rhombus ${q} meet at ${E}. ${ang} = (${lin(a, b)})°. Find x.`,
        "The diagonals of a rhombus are perpendicular, so they meet at a 90° angle.",
        xx,
        [trap((180 - b) / a, "The diagonals meet at a right angle, which is 90°, not 180°.", 0), trap((90 + b) / a, "Move the number across the equals sign by doing the opposite operation.", 1), trap((45 - b) / a, "The whole angle between the diagonals is 90°. Nothing is split in half here.", 0)].filter((t) => Number.isInteger(t.value as number)),
        [`the diagonals of a rhombus are perpendicular, so ${ang} = 90°: ${lin(a, b)} = 90`, `${coef(a)} = 90${plusTerm(-b)} = ${a * xx}`, `x = ${a * xx} ÷ ${a} = ${xx}`]
      );
    }
    const [l1, l2, h] = pick([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
      [12, 16, 20],
      [7, 24, 25],
      [15, 20, 25],
    ]);
    const [p1, p2] = randInt(0, 1) === 0 ? [l1, l2] : [l2, l1];
    return numCard(
      `The diagonals of rhombus ${q} are ${2 * p1} and ${2 * p2} units long. What is the length of one side?`,
      "The diagonals of a rhombus cut each other in half at a right angle. Each side is the hypotenuse of a right triangle made of two half diagonals.",
      h,
      [trap(2 * h, "Use half of each diagonal. The diagonals cross at their midpoints.", 0), trap(p1 + p2, "The legs are not added. Use a² + b² = c².", 1), trap(h * h, "That is the side squared. Take the square root to get the side.", 2)],
      [`the diagonals bisect each other at right angles, so the half diagonals are ${p1} and ${p2}`, `side² = ${p1}² + ${p2}² = ${p1 * p1} + ${p2 * p2} = ${h * h}`, `side = √${h * h} = ${h}`]
    );
  }

  if (kind === 3) {
    // Which statement is (or is not) always true for a shape?
    const shape = pick(["parallelogram", "rectangle", "rhombus"] as const);
    const negate = randInt(0, 2) === 0;
    const trueOnes = PROPS.filter((p) => p.on.includes(shape));
    const falseOnes = PROPS.filter((p) => !p.on.includes(shape));
    const right = negate ? pick(falseOnes) : pick(trueOnes);
    const others = negate ? seededShuffle(trueOnes).slice(0, 3) : seededShuffle(falseOnes).slice(0, 3);
    const whyFalse = (p: { text: string; on: Shape[] }) => (p.on.length ? `That is always true only for a ${p.on.join(" and a ")}. A ${shape} can be drawn where it fails.` : `A ${shape} has two pairs of parallel sides.`);
    const facts =
      shape === "parallelogram"
        ? "has opposite sides equal and parallel, opposite angles equal, consecutive angles adding to 180°, and diagonals that bisect each other"
        : shape === "rectangle"
          ? "is a parallelogram with four right angles, so it also has equal diagonals"
          : "is a parallelogram with four equal sides, so it also has perpendicular diagonals that bisect its angles";
    return mcCard(
      negate ? `Which statement is NOT always true for every ${shape}?` : `Which statement is always true for every ${shape}?`,
      shape === "parallelogram"
        ? "A parallelogram has four basic properties. Equal or perpendicular diagonals belong only to special ones."
        : shape === "rectangle"
          ? "A rectangle is a parallelogram with four right angles, so it has every parallelogram property plus equal diagonals."
          : "A rhombus is a parallelogram with four equal sides, so it has every parallelogram property plus perpendicular diagonals that bisect its angles.",
      right.text,
      others.map((p) => ({ value: p.text, why: negate ? `Every ${shape} has this property.` : whyFalse(p), step: 1 })),
      [`a ${shape} ${facts}`, "check each statement against that list", negate ? `the one that can fail: ${right.text}` : `the one that always holds: ${right.text}`].join(" → ")
    );
  }

  if (kind === 4) {
    // Name the parallelogram from what is known about it.
    const form = randInt(0, 7);
    let desc: string;
    let answer: string;
    let read: string;
    const s1 = randInt(4, 9);
    const s2 = s1 + randInt(2, 6);
    const tilt = pick([40, 45, 50, 55, 60, 65, 70, 75, 80, 100, 105, 110, 115, 120, 125, 130, 135]);
    if (form === 0) {
      desc = "diagonals that are equal in length and perpendicular to each other";
      answer = "Square";
      read = "equal diagonals give four right angles and perpendicular diagonals give four equal sides, so it has both";
    } else if (form === 1) {
      desc = `diagonals that are equal in length, and two consecutive sides of ${s1} cm and ${s2} cm`;
      answer = "Rectangle";
      read = "equal diagonals give four right angles, and the sides are not all equal";
    } else if (form === 2) {
      desc = `four sides of ${s1} cm and an angle of ${tilt}°`;
      answer = "Rhombus";
      read = `four equal sides, and the ${tilt}° angle means the corners are not right angles`;
    } else if (form === 3) {
      desc = `four sides of ${s1} cm and an angle of 90°`;
      answer = "Square";
      read = "four equal sides and a right angle, and in a parallelogram one right angle makes all four right";
    } else if (form === 4) {
      desc = `two consecutive sides of ${s1} cm and ${s2} cm and an angle of 90°`;
      answer = "Rectangle";
      read = "one right angle makes all four right, and the sides are not all equal";
    } else if (form === 5) {
      desc = `two consecutive sides of ${s1} cm and ${s2} cm and an angle of ${tilt}°`;
      answer = "Parallelogram";
      read = "the sides are not all equal and the angles are not right angles";
    } else if (form === 6) {
      desc = `perpendicular diagonals and an angle of ${tilt}°`;
      answer = "Rhombus";
      read = `perpendicular diagonals give four equal sides, and the ${tilt}° angle means the corners are not right angles`;
    } else {
      desc = `perpendicular diagonals and an angle of 90°`;
      answer = "Square";
      read = "perpendicular diagonals give four equal sides, and one right angle makes all four right";
    }
    return mcCard(
      `A parallelogram has ${desc}. What is the most specific name it must have?`,
      "Equal diagonals or a right angle make it a rectangle. Perpendicular diagonals or four equal sides make it a rhombus. Both together make a square.",
      answer,
      SHAPE_NAMES.filter((n) => n !== answer).map((n) => ({
        value: n,
        why:
          n === "Square"
            ? "A square needs both four right angles and four equal sides. Check that both are given."
            : n === "Parallelogram"
              ? "It is a parallelogram, and the facts given make it a more specific shape too."
              : n === "Rectangle"
                ? "A rectangle needs four right angles, from equal diagonals or a 90° angle. Check whether that is given."
                : "A rhombus needs four equal sides, from equal sides or perpendicular diagonals. Check whether that is given.",
        step: 1,
      })),
      [`known: ${desc}`, read, `so the most specific name is ${answer.toLowerCase()}`].join(" → ")
    );
  }

  if (kind === 5) {
    // Angles made by the diagonals of a rectangle or a rhombus.
    const form = randInt(0, 2);
    if (form <= 1) {
      let th = randInt(20, 70);
      if (th === 45) th = 44;
      const answer = 180 - 2 * th;
      if (form === 0) {
        return numCard(
          `In rectangle ${q}, the diagonals meet at ${E}, and ∠${q[0]}${q[1]}${q[3]} = ${th}°. What is the measure of ∠${q[0]}${E}${q[1]}, in degrees?`,
          `The diagonals of a rectangle are equal and bisect each other, so ${q[0]}${E} = ${q[1]}${E}. That makes △${q[0]}${E}${q[1]} isosceles.`,
          answer,
          [trap(90, "The diagonals of a rectangle are perpendicular only when it is a square.", 1), trap(180 - th, `△${q[0]}${E}${q[1]} has two equal base angles of ${th}°. Subtract both.`, 2), trap(2 * th, "The angle at the center is what is left of 180° after both base angles.", 2)],
          [`the diagonals are equal and bisect each other, so ${q[0]}${E} = ${q[1]}${E}`, `△${q[0]}${E}${q[1]} is isosceles, so ∠${q[1]}${q[0]}${E} = ∠${q[0]}${q[1]}${E} = ${th}°`, `∠${q[0]}${E}${q[1]} = 180° − ${th}° − ${th}° = ${answer}°`]
        );
      }
      return numCard(
        `In rhombus ${q}, ∠${q[0]}${q[1]}${q[3]} = ${th}°. What is the measure of ∠${q[1]}${q[0]}${q[3]}, in degrees?`,
        `In a rhombus ${q[0]}${q[1]} = ${q[0]}${q[3]}, so △${q[0]}${q[1]}${q[3]} is isosceles.`,
        answer,
        [trap(2 * th, `That is ∠${q[0]}${q[1]}${q[2]}, the whole angle at ${q[1]}. The question asks for the angle at ${q[0]}.`, 1), trap(180 - th, `△${q[0]}${q[1]}${q[3]} has two equal angles of ${th}°. Subtract both from 180°.`, 2), trap(th, `∠${q[0]}${q[1]}${q[3]} and ∠${q[0]}${q[3]}${q[1]} are the equal pair. The angle at ${q[0]} is the one left over.`, 1)],
        [`all sides of a rhombus are equal, so ${q[0]}${q[1]} = ${q[0]}${q[3]} and △${q[0]}${q[1]}${q[3]} is isosceles`, `∠${q[0]}${q[3]}${q[1]} = ∠${q[0]}${q[1]}${q[3]} = ${th}°`, `∠${q[1]}${q[0]}${q[3]} = 180° − ${th}° − ${th}° = ${answer}°`]
      );
    }
    let top = 2 * randInt(20, 70);
    if (top === 90) top = 92;
    const answer = (180 - top) / 2;
    return numCard(
      `In rhombus ${q}, ∠${q[1]}${q[0]}${q[3]} = ${top}°. What is the measure of ∠${q[0]}${q[1]}${q[3]}, in degrees?`,
      `${q[0]}${q[1]} = ${q[0]}${q[3]} in a rhombus, so △${q[0]}${q[1]}${q[3]} is isosceles with equal angles at ${q[1]} and ${q[3]}.`,
      answer,
      [trap(180 - top, `That is the whole angle ∠${q[0]}${q[1]}${q[2]}. Diagonal ${q[1]}${q[3]} cuts it in half.`, 1), trap(top / 2, `Diagonal ${q[1]}${q[3]} bisects the angles at ${q[1]} and ${q[3]}. The angle at ${q[0]} stays whole.`, 1), top < 90 && trap(180 - 2 * top, "The angles of the triangle add to 180°. Split what is left between the two equal angles.", 2)],
      [`${q[0]}${q[1]} = ${q[0]}${q[3]}, so △${q[0]}${q[1]}${q[3]} is isosceles`, `the two equal angles share 180° − ${top}° = ${180 - top}°`, `∠${q[0]}${q[1]}${q[3]} = ${180 - top}° ÷ 2 = ${answer}°`]
    );
  }

  // Opposite sides of a parallelogram.
  const k = randInt(0, 3);
  if (randInt(0, 2) === 0) {
    const s1 = randInt(4, 20);
    let s2 = randInt(4, 25);
    if (s2 === s1) s2 += 3;
    const per = 2 * (s1 + s2);
    return numCard(
      `In parallelogram ${q}, ${qside(q, k)} = ${s1} and ${qside(q, k + 1)} = ${s2}. What is the perimeter of ${q}?`,
      "Opposite sides of a parallelogram are equal, so the four sides are two copies of each given side.",
      per,
      [trap(s1 + s2, "That is only two of the four sides. The other two match them.", 1), trap(s1 * s2, "Perimeter adds the side lengths. Multiplying gives something else.", 1), trap(4 * s1, "The two given sides are consecutive, so they can be different lengths.", 0)],
      [`${qside(q, k)} and ${qside(q, k + 1)} are consecutive sides, and the opposite sides match them`, `perimeter = 2(${s1} + ${s2}) = ${per}`]
    );
  }
  const x = randInt(3, 15);
  const len = randInt(10, 45);
  const { a, b, c, d } = eqPair(x, len, 5);
  const s1 = qside(q, k);
  const s2 = qside(q, k + 2);
  return numCard(
    `In parallelogram ${q}, ${s1} = ${lin(a, b)} and ${s2} = ${lin(c, d)}. What is the length of ${s1}?`,
    "Opposite sides of a parallelogram are equal. Solve for x, then put it back in.",
    len,
    [...solveTraps(a, b, c, d, 1), trap(x, `That is x. Put it into the expression for ${s1}.`, 2)],
    [`${s1} and ${s2} are opposite sides, so they are equal: ${lin(a, b)} = ${lin(c, d)}`, solveStep(a, b, c, d), `${s1} = ${sub(a, b, x)} = ${len}`]
  );
}

/** A real thing for the triangle, and what an exterior angle is. */
const TRI_THINGS = ["A roof gable", "A sail", "A garden bed", "A road sign"];
function glossTriangle(prompt: string): string {
  const m = prompt.match(/^In △([A-Z]{3}), (.*)$/);
  if (!m) return prompt;
  const thing = pick(TRI_THINGS);
  const rest = m[2].charAt(0).toUpperCase() + m[2].slice(1);
  const iso = /^(?:[A-Z]{2} = [A-Z]{2}|∠[A-Z] = ∠[A-Z])\b/.test(rest) && !/^[A-Z]{2} = [0-9(]/.test(rest);
  const head = `${thing} is shaped like ${iso ? "isosceles " : ""}△${m[1]}${iso ? " (two equal sides)" : ""}. `;
  const t = head + rest;
  return t.replace(/(extended past [A-Z] to point [A-Z])/, "$1 (this makes an exterior angle)");
}

/** A real thing for each four-sided shape, with its defining fact and the word "diagonal". */
const QUAD_THINGS: Record<string, string[]> = {
  parallelogram: ["A folding gate panel", "A slanted shelf frame"],
  rectangle: ["A phone screen", "A door"],
  rhombus: ["A diamond floor tile", "A diamond-shaped sign"],
};
const QUAD_DEF: Record<string, string> = { parallelogram: "opposite sides parallel", rectangle: "four right angles", rhombus: "four equal sides" };
function glossQuad(prompt: string): string {
  let m = prompt.match(/^The diagonals of (parallelogram|rectangle|rhombus) ([A-Z]{4}) (meet at|are) (.*)$/);
  if (m) return `${pick(QUAD_THINGS[m[1]])} is shaped like ${m[1]} ${m[2]} (${QUAD_DEF[m[1]]}). Its diagonals (lines joining opposite corners) ${m[3]} ${m[4]}`;
  m = prompt.match(/^In (parallelogram|rectangle|rhombus) ([A-Z]{4}), (.*)$/);
  if (!m) return prompt;
  const rest = m[3].charAt(0).toUpperCase() + m[3].slice(1);
  return `${pick(QUAD_THINGS[m[1]])} is shaped like ${m[1]} ${m[2]} (${QUAD_DEF[m[1]]}). ${rest.replace(/^Diagonal /, "Diagonal ").replace(/^The diagonals meet/, "Its diagonals (lines joining opposite corners) meet")}`;
}

/** Plain words for "congruent", "corresponds" and each criterion, and a real thing for the triangles. */
const CRIT_WORDS: Record<string, string> = {
  SSS: "all three sides match",
  SAS: "two sides and the angle between them match",
  ASA: "two angles and the side between them match",
  AAS: "two angles and a side not between them match",
  HL: "the hypotenuse and a leg of right triangles match",
};
function glossCriteria(prompt: string): string {
  return prompt
    .replace(/^In △([A-Z]{3}) and △([A-Z]{3}), (.+)\. Which criterion, if any, proves the triangles congruent\?$/, "Two roof braces are △$1 and △$2. Measured parts: $3. Which criterion, if any, proves the braces congruent (same size and shape)?")
    .replace(/^In △([A-Z]{3}) and △([A-Z]{3}), (.+)\. Which additional fact would prove the triangles congruent by (SSS|SAS|ASA|AAS|HL)\?$/, (_m, t1, t2, g, c) => `Two roof braces are △${t1} and △${t2}. Measured parts: ${g}. Which additional fact would prove the braces congruent by ${c} (${CRIT_WORDS[c]})?`)
    .replace(/^(△[A-Z]{3} ≅ △[A-Z]{3})\. /, "$1 means the triangles are congruent, and the letters match up in order. ")
    .replace(/(proves △[A-Z]{3} ≅ △[A-Z]{3})\?$/, "$1 (congruent: same size and shape)?");
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "geo-congruence-criteria": (seeds) =>
    fillToCount("geo-congruence-criteria", seeds, PROBLEMS_PER_SKILL, (i) => {
      const pr = criteriaCard(i);
      return { ...pr, prompt: glossCriteria(pr.prompt) };
    }),
  "geo-triangle-properties": (seeds) =>
    fillToCount("geo-triangle-properties", seeds, PROBLEMS_PER_SKILL, (i) => {
      const pr = triangleCard(i);
      return { ...pr, prompt: glossTriangle(pr.prompt) };
    }),
  "geo-quadrilaterals": (seeds) =>
    fillToCount("geo-quadrilaterals", seeds, PROBLEMS_PER_SKILL, (i) => {
      const pr = quadCard(i);
      return { ...pr, prompt: glossQuad(pr.prompt) };
    }),
};
