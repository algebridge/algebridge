import type { PracticeProblem, Trap } from "@/types";
import { PROBLEMS_PER_SKILL, PROBLEM_NAMES, fillToCount, mcChoices, randInt, trapsFor } from "@/lib/problem-utils";

/* Pre-Algebra, Exponents & Scientific Notation (IM Grade 8 Unit 7).
   Every number in scientific notation is built from whole-number digits and a
   power of 10 as text, so no card ever shows float garbage like 2.2000000003. */

function trap(value: number | string, why: string, step?: number): Trap {
  return step === undefined ? { value, why } : { value, why, step };
}

function pick<T>(items: readonly T[]): T {
  return items[randInt(0, items.length - 1)];
}

/** A nonzero integer in [-max, max]. */
function nz(max: number): number {
  const v = randInt(1, max);
  return randInt(0, 1) === 0 ? v : -v;
}

/** A number written after an operator: 4 → "4", -4 → "(-4)". */
const par = (n: number) => (n < 0 ? `(${n})` : `${n}`);

/** A power as a card writes it: (5, -7) → "5^-7". */
const pw = (b: number | string, e: number) => `${b}^${e}`;

/** Commas in a whole number written as digits: "4700000" → "4,700,000". */
function commas(digits: string): string {
  return digits.length <= 3 ? digits : digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** The whole number n divided by 10^places, written exactly: (222, 1) → "22.2", (5, 3) → "0.005", (40, 1) → "4". */
function decStr(n: number, places: number): string {
  if (places <= 0) return commas(String(n) + "0".repeat(-places));
  const s = String(n).padStart(places + 1, "0");
  const int = s.slice(0, s.length - places);
  const frac = s.slice(s.length - places).replace(/0+$/, "");
  return frac ? `${commas(int)}.${frac}` : commas(int);
}

/** n × 10^e (n a positive whole number) as an ordinary number: (47, 4) → "470,000", (32, -5) → "0.00032". */
const plain = (n: number, e: number) => decStr(n, -e);

/** n × 10^e (n a positive whole number) in scientific notation: (222, 4) → { c: "2.22", p: 6, text: "2.22 × 10^6" }. */
function sci(n: number, e: number): { c: string; p: number; text: string } {
  let s = String(n);
  let ex = e;
  while (s.length > 1 && s.endsWith("0")) {
    s = s.slice(0, -1);
    ex++;
  }
  const p = ex + s.length - 1;
  const c = s.length === 1 ? s : `${s[0]}.${s.slice(1)}`;
  return { c, p, text: `${c} × 10^${p}` };
}

/** "c × 10^p" as a key that is the same for equal values: "22.2 × 10^4" and "2.22 × 10^5" match. */
function sciKey(text: string): string {
  const m = text.match(/^([\d.]+) × 10\^(-?\d+)$/);
  if (!m) return text;
  const [whole, frac = ""] = m[1].split(".");
  const n = Number(whole + frac);
  if (n === 0) return "0";
  return sci(n, Number(m[2]) - frac.length).text;
}

/** Decimals a card can show cleanly (the house limit is six places). */
const tidy = (s: string) => !/\.\d{7,}/.test(s);

type Wrong = { value: string; why: string; step?: number };

function mcCard(prompt: string, hint: string, answer: string, wrong: Wrong[], explanation: string, same: (a: string, b: string) => boolean): PracticeProblem {
  const three: Wrong[] = [];
  for (const w of wrong) {
    if (same(w.value, answer)) continue;
    if (three.some((o) => o.value === w.value || same(o.value, w.value))) continue;
    three.push(w);
    if (three.length === 3) break;
  }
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

const sameSci = (a: string, b: string) => sciKey(a) === sciKey(b);

/** "b^e" choices compared by value: 2^6 and 4^3 are the same number. */
function samePow(a: string, b: string): boolean {
  const x = a.match(/^(\d+)\^(-?\d+)$/);
  const y = b.match(/^(\d+)\^(-?\d+)$/);
  if (!x || !y) return a === b;
  return (+x[2] * Math.log(+x[1])).toFixed(9) === (+y[2] * Math.log(+y[1])).toFixed(9);
}

function numeric(prompt: string, hint: string, answer: number, traps: (Trap | null)[], steps: string[]): PracticeProblem {
  return { id: "", type: "numeric", prompt, hint, answer, traps: trapsFor(answer, traps), explanation: steps.join(" → ") };
}

/* ── Skill 1: exponent rules with numeric bases ─────────────────────────── */

function exponentRules(i: number): PracticeProblem {
  const kind = i % 9;
  if (kind === 0) {
    // Product of powers: find the exponent.
    const b = randInt(2, 9);
    const m = nz(9);
    const n = nz(9);
    const k = m + n;
    return numeric(
      `${pw(b, m)} × ${pw(b, n)} = ${b}^k. What is k?`,
      "When you multiply powers of the same base, keep the base and add the exponents.",
      k,
      [
        trap(m * n, "Multiplying powers with the same base adds the exponents. The exponents are not multiplied.", 0),
        trap(m - n, "This is a product, so the exponents are added, not subtracted.", 0),
        trap(Math.abs(m) + Math.abs(n), "Keep the sign of a negative exponent when you add.", 1),
        trap(-k, "Check the sign of your sum.", 1),
      ],
      [`same base ${b}, so add the exponents: k = ${m} + ${par(n)}`, `${m} + ${par(n)} = ${k}`, `${pw(b, m)} × ${pw(b, n)} = ${pw(b, k)}`]
    );
  }
  if (kind === 1) {
    // Quotient of powers: find the exponent.
    const b = randInt(2, 9);
    const m = nz(9);
    let n = nz(9);
    if (n === m) n = m > 0 ? m - 1 || -2 : m + 1 || 2;
    const k = m - n;
    return numeric(
      `${pw(b, m)} ÷ ${pw(b, n)} = ${b}^k. What is k?`,
      "When you divide powers of the same base, keep the base and subtract the bottom exponent from the top one.",
      k,
      [
        trap(m + n, "Dividing powers subtracts the exponents. Adding them is the rule for multiplying.", 0),
        trap(n - m, "Subtract in order: the exponent of the number being divided, minus the exponent you divide by.", 0),
        Number.isInteger(m / n) ? trap(m / n, "Dividing powers subtracts the exponents. The exponents are not divided.", 0) : null,
        trap(Math.abs(m) - Math.abs(n), "Subtracting a negative exponent is the same as adding its opposite. Keep the signs.", 1),
      ],
      [`same base ${b}, so subtract the exponents: k = ${m} − ${par(n)}`, `${m} − ${par(n)} = ${k}`, `${pw(b, m)} ÷ ${pw(b, n)} = ${pw(b, k)}`]
    );
  }
  if (kind === 2) {
    // Power of a power, multiple choice.
    const b = randInt(2, 9);
    let m = nz(6);
    if (Math.abs(m) === 1) m = m * 3;
    const n = pick([2, 3, 4, 2, 3, -2, -3]);
    if (m === 2 && n === 2) m = 3;
    const answer = pw(b, m * n);
    return mcCard(
      `Which is equal to (${pw(b, m)})^${n}?`,
      "A power of a power means the inside power is used as a factor again and again. Multiply the exponents.",
      answer,
      [
        { value: pw(b, m + n), why: "Adding exponents is for multiplying two powers. Raising a power to a power multiplies the exponents.", step: 1 },
        { value: pw(b, -(m * n)), why: "Check the sign when you multiply the two exponents.", step: 1 },
        { value: pw(b * Math.abs(n), m), why: "The outside exponent tells how many copies of the power to multiply. It does not multiply the base.", step: 0 },
        { value: pw(b, m - n), why: "Raising a power to a power multiplies the exponents.", step: 1 },
      ],
      [
        `(${pw(b, m)})^${n} means ${Math.abs(n)} factors of ${pw(b, m)}${n < 0 ? ", then 1 over that" : ""}`,
        `multiply the exponents: ${m} × ${par(n)} = ${m * n}`,
        `(${pw(b, m)})^${n} = ${answer}`,
      ].join(" → "),
      samePow
    );
  }
  if (kind === 3) {
    // A negative exponent, evaluated as a fraction.
    let b = randInt(2, 10);
    let n = randInt(1, 3);
    while (b ** n > 1000) n--;
    if (n === 1 && b < 4) b += 4;
    const big = b ** n;
    return numeric(
      `Evaluate ${pw(b, -n)}. Write the answer as a fraction.`,
      `A negative exponent means "one over" the same power with a positive exponent.`,
      1 / big,
      [
        trap(-big, "A negative exponent does not make the number negative. It means one over the power.", 0),
        trap(-b * n, "The exponent is not multiplied by the base. A negative exponent means one over the power.", 0),
        n > 1 ? trap(1 / (b * n), `${pw(b, n)} means ${n} factors of ${b} multiplied together, not ${b} times ${n}.`, 1) : null,
        trap(big, "The negative exponent puts the power in the bottom of a fraction.", 2),
      ],
      [`a negative exponent means one over the positive power: ${pw(b, -n)} = 1/${pw(b, n)}`, `${pw(b, n)} = ${big}`, `${pw(b, -n)} = 1/${big}`]
    );
  }
  if (kind === 4) {
    // Combine three powers, then evaluate.
    const b = randInt(2, 5);
    const maxUp = b === 2 ? 5 : b === 3 ? 3 : 2;
    const r = randInt(-2, maxUp);
    const m = nz(6);
    let n = nz(6);
    let p = m + n - r;
    if (p === 0) {
      n = n > 0 ? n + 1 : n - 1;
      p = m + n - r;
    }
    const value = b ** r;
    return numeric(
      `Evaluate ${pw(b, m)} × ${pw(b, n)} ÷ ${pw(b, p)}. Write the answer as a whole number or a fraction.`,
      "Work with the exponents first: add for the multiplication, subtract for the division. Then evaluate the one power that is left.",
      value,
      [
        trap(b ** (m + n + p), "Dividing by a power subtracts its exponent. Only the multiplication adds.", 1),
        r !== 0 ? trap(b ** -r, "Check the sign of the final exponent.", 1) : null,
        r > 1 ? trap(b * r, `${pw(b, r)} means ${r} factors of ${b} multiplied, not ${b} times ${r}.`, 2) : null,
        r < 0 ? trap(-(b ** -r), "A negative exponent means one over the power. The value stays positive.", 2) : null,
        r === 0 ? trap(0, "Any nonzero number to the power 0 is 1.", 2) : null,
      ],
      [
        `multiply: add the exponents, ${m} + ${par(n)} = ${m + n}`,
        `divide: subtract the exponent, ${m + n} − ${par(p)} = ${r}`,
        r > 0 ? `${pw(b, r)} = ${value}` : r === 0 ? `${pw(b, 0)} = 1` : `${pw(b, r)} = 1/${pw(b, -r)} = 1/${b ** -r}`,
      ]
    );
  }
  if (kind === 5) {
    // Power of a power times a power, as a single power.
    const b = randInt(2, 9);
    const m = pick([2, 3, 4, 5, -2, -3]);
    const n = pick([2, 3, -2]);
    let p = nz(9);
    if (m * n + p === 0) p += 1;
    const answer = pw(b, m * n + p);
    return mcCard(
      `Write (${pw(b, m)})^${n} × ${pw(b, p)} as a single power of ${b}.`,
      "Do the power of a power first by multiplying exponents. Then multiply by the last power by adding exponents.",
      answer,
      [
        { value: pw(b, m + n + p), why: "A power of a power multiplies the exponents. Only the final product adds.", step: 0 },
        { value: pw(b, m * n * p), why: "Multiplying two powers of the same base adds the exponents.", step: 1 },
        { value: pw(b, m * n - p), why: "Multiplying powers adds the exponents. Keep the sign of each exponent.", step: 1 },
        { value: pw(b, -(m * n) + p), why: "Check the sign when you multiply the exponents inside and outside the brackets.", step: 0 },
      ],
      [`power of a power: (${pw(b, m)})^${n} = ${pw(b, m * n)}`, `same base, so add exponents: ${m * n} + ${par(p)} = ${m * n + p}`, `= ${answer}`].join(" → "),
      samePow
    );
  }
  if (kind === 6) {
    // Different bases, same exponent: a^n × c^n = (ac)^n.
    const [a, c] = pick([
      [2, 5],
      [2, 3],
      [3, 4],
      [2, 7],
      [4, 5],
      [3, 5],
      [2, 9],
      [3, 6],
      [2, 6],
      [5, 4],
    ] as const);
    const n = pick([2, 3, 4, 5, 6, 7, -2, -3]);
    const answer = pw(a * c, n);
    return mcCard(
      `Write ${pw(a, n)} × ${pw(c, n)} as a single power.`,
      "Both powers have the same exponent. Multiply the bases and keep that exponent.",
      answer,
      [
        { value: pw(a + c, n), why: "The bases are multiplied, not added: each factor of one base pairs with a factor of the other.", step: 1 },
        { value: pw(a * c, 2 * n), why: "Each pair of factors makes one factor of the new base, so the exponent stays the same.", step: 1 },
        { value: pw(a + c, 2 * n), why: "Adding exponents only works when the bases match. Here the exponents match, so the bases multiply.", step: 0 },
        { value: pw(a * c, n * n), why: "The exponent stays the same when you multiply the bases.", step: 1 },
      ],
      [
        `${pw(a, n)} × ${pw(c, n)}: the exponents are the same, so pair up the factors`,
        `each pair ${a} × ${c} = ${a * c}, and there are as many pairs as the exponent says`,
        `= ${answer}`,
      ].join(" → "),
      samePow
    );
  }
  // Zero exponent inside a small expression.
  const c = randInt(2, 9);
  let b = randInt(2, 12);
  if (b === c) b++;
  const d = randInt(2, 5);
  const e = d === 2 ? randInt(2, 5) : randInt(2, 3);
  const answer = c + d ** e;
  if (kind === 8) {
    // The rules in a real counting or measuring scene (positive exponents only).
    const b = randInt(2, 5);
    const v = randInt(0, 2);
    if (v === 0) {
      const m = randInt(2, 6);
      const n = randInt(2, 6);
      return numeric(
        `A box holds ${pw(b, m)} bags. Each bag holds ${pw(b, n)} marbles. The box holds ${b}^k marbles in all. What is k?`,
        "Bags times marbles in each bag is a product of powers with the same base: keep the base and add the exponents.",
        m + n,
        [
          trap(m * n, "Multiplying powers with the same base adds the exponents. The exponents are not multiplied.", 1),
          trap(Math.abs(m - n), "Marbles in all is bags times marbles per bag, so the exponents are added, not subtracted.", 0),
        ],
        [`total marbles = bags × marbles in each bag = ${pw(b, m)} × ${pw(b, n)}`, `same base ${b}, so add the exponents: k = ${m} + ${n}`, `k = ${m + n}`]
      );
    }
    if (v === 1) {
      const m = randInt(4, 9);
      const n = randInt(2, m - 1);
      return numeric(
        `A school buys ${pw(b, m)} pencils and splits them equally into ${pw(b, n)} boxes. Each box gets ${b}^k pencils. What is k?`,
        "Pencils in each box is the total divided by the number of boxes: keep the base and subtract the exponents.",
        m - n,
        [
          trap(m + n, "Splitting into equal boxes is division, so the exponents are subtracted, not added.", 0),
          trap(m / n, "Dividing powers subtracts the exponents. The exponents are not divided.", 1),
        ],
        [`pencils in each box = total ÷ boxes = ${pw(b, m)} ÷ ${pw(b, n)}`, `same base ${b}, so subtract the exponents: k = ${m} − ${n}`, `k = ${m - n}`]
      );
    }
    const m = randInt(2, 6);
    return numeric(
      `A square has sides ${pw(b, m)} cm long. Its area, side times side, is ${b}^k square cm. What is k?`,
      "Area is side times side, so it is the same power multiplied by itself: keep the base and add the exponents.",
      2 * m,
      [
        trap(m + 2, "Side times side is the same power twice, so add the exponent to itself. The 2 is not added to the exponent.", 1),
        trap(m * m, "Add the exponents, not multiply them: side times side is two factors of the same power.", 1),
      ],
      [`area = side × side = ${pw(b, m)} × ${pw(b, m)}`, `same base ${b}, so add the exponents: k = ${m} + ${m}`, `k = ${2 * m}`]
    );
  }
  return numeric(
    `Evaluate ${c} × ${pw(b, 0)} + ${pw(d, e)}.`,
    "Any nonzero number to the power 0 is 1. Then follow the order of operations.",
    answer,
    [
      trap(d ** e, `${pw(b, 0)} is 1, not 0. Any nonzero number to the power 0 is 1.`, 0),
      trap(c * b + d ** e, `${pw(b, 0)} is 1, not ${b}. The power 0 means no factors of ${b}, which leaves 1.`, 0),
      trap(c + d * e, `${pw(d, e)} means ${e} factors of ${d} multiplied together.`, 2),
      trap(c * (1 + d ** e), "Multiply before you add: only the 1 from the zero power is multiplied by the number in front.", 3),
    ],
    [`any nonzero number to the power 0 is 1: ${pw(b, 0)} = 1`, `${c} × 1 = ${c}`, `${pw(d, e)} = ${d ** e}`, `${c} + ${d ** e} = ${answer}`]
  );
}

/* ── Skill 2: scientific notation ───────────────────────────────────────── */

/** Digits for a number in front: 2 digits mostly, 3 sometimes, never ending in 0. */
function digits(): number {
  if (randInt(0, 3) === 0) {
    let n = randInt(101, 999);
    if (n % 10 === 0) n++;
    return n;
  }
  let n = randInt(11, 99);
  if (n % 10 === 0) n++;
  return n;
}

/** A number in a one-sentence scene: the sentence holds {N} once and no other digits. */
type Source = { T: number; len: number; p: number; e: number; say: (n: string) => string };

/** Real sizes, rounded: every value is a well-known approximate fact. T × 10^e is the number. */
const BIG_FACTS: { t: string; T: number; e: number }[] = [
  { t: "The Sun is about {N} km from Earth.", T: 15, e: 7 },
  { t: "The Moon is about {N} km from Earth.", T: 384, e: 3 },
  { t: "Light travels about {N} km in one second.", T: 3, e: 5 },
  { t: "The Sun is about {N} km wide.", T: 139, e: 4 },
  { t: "Earth is about {N} years old.", T: 45, e: 8 },
  { t: "About {N} people live on Earth.", T: 8, e: 9 },
  { t: "Earth is about {N} km wide.", T: 127, e: 2 },
  { t: "Mount Everest is about {N} m tall.", T: 885, e: 1 },
];
const SMALL_FACTS: { t: string; T: number; e: number }[] = [
  { t: "A red blood cell is about {N} m wide.", T: 7, e: -6 },
  { t: "A bacterium called E. coli is about {N} m long.", T: 2, e: -6 },
  { t: "A yeast cell is about {N} m wide.", T: 5, e: -6 },
  { t: "A human hair is about {N} m wide.", T: 7, e: -5 },
];

/** A number to write about: a real size half the time, otherwise a plainly everyday or made-up scene. */
function source(big: boolean): Source {
  if (randInt(0, 1) === 0) {
    const f = pick(big ? BIG_FACTS : SMALL_FACTS);
    const len = String(f.T).length;
    return { T: f.T, len, e: f.e, p: f.e + len - 1, say: (n) => f.t.replace("{N}", n) };
  }
  const T = digits();
  const len = String(T).length;
  const p = big ? randInt(3, 9) : -randInt(2, 6 - (len - 1));
  const lines = big
    ? p <= 5
      ? ["A video has {N} views.", "A game was downloaded {N} times.", "A factory made {N} screws last year."]
      : ["A made-up space probe has flown {N} km.", "A made-up app has been opened {N} times."]
    : p >= -3
      ? ["A beetle is {N} m long.", "A pencil is {N} m thick."]
      : ["A speck of dust is {N} m wide.", "A made-up germ is {N} m long."];
  const t = pick(lines);
  return { T, len, e: p - (len - 1), p, say: (n) => t.replace("{N}", n) };
}

const SCI_WORD = "scientific notation (a number from 1 up to 10, times a power of 10)";

function scientificNotation(i: number): PracticeProblem {
  const kind = i % 7;
  if (kind === 0 || kind === 1) {
    // An ordinary number into scientific notation: big (kind 0) or small (kind 1).
    const src = source(kind === 0);
    const { T, len, p } = src;
    const { c, text } = sci(T, p - (len - 1));
    const number = plain(T, p - (len - 1));
    const zeros = kind === 0 ? p - (len - 1) : -p - 1;
    const dir = kind === 0 ? "left" : "right";
    return mcCard(
      `${src.say(number)} Which is that number written in ${SCI_WORD}?`,
      kind === 0
        ? "Put the decimal point right after the first digit, then count how many places it moved. A big number gets a positive power of 10."
        : "Put the decimal point right after the first nonzero digit, then count how many places it moved. A number less than 1 gets a negative power of 10.",
      text,
      [
        { value: `${c} × 10^${-p}`, why: kind === 0 ? "A number bigger than 10 gets a positive power of 10." : "A number less than 1 gets a negative power of 10.", step: 2 },
        { value: `${c} × 10^${p + 1}`, why: `The number in front is right. Count the places the decimal point moves from ${number} to ${c}.`, step: 1 },
        { value: `${c} × 10^${p - 1}`, why: `The number in front is right. Count the places the decimal point moves from ${number} to ${c}.`, step: 1 },
        { value: `${c} × 10^${kind === 0 ? zeros : -zeros}`, why: "Count every place the decimal point moves, not just the zeros.", step: 1 },
      ],
      [
        `the number in front must be at least 1 and less than 10: ${c}`,
        `the decimal point moves ${Math.abs(p)} places to the ${dir} to get from ${number} to ${c}`,
        kind === 0 ? `a big number gets a positive power: ${number} = ${text}` : `a number less than 1 gets a negative power: ${number} = ${text}`,
      ].join(" → "),
      sameSci
    );
  }
  if (kind === 2) {
    // Scientific notation into an ordinary number.
    const big = randInt(0, 1) === 0;
    const src = source(big);
    const { T, len, p } = src;
    const { c, text } = sci(T, p - (len - 1));
    const answer = plain(T, p - (len - 1));
    const options: Wrong[] = [
      { value: plain(T, -p - (len - 1)), why: big ? "A positive power of 10 makes the number bigger, so the decimal point moves right." : "A negative power of 10 makes the number smaller, so the decimal point moves left.", step: 0 },
      { value: plain(T, p), why: `Move the decimal point exactly ${Math.abs(p)} places, starting from where it is in ${c}.`, step: 1 },
      { value: plain(T, p - (len - 1) - 1), why: `Move the decimal point exactly ${Math.abs(p)} places, starting from where it is in ${c}.`, step: 1 },
      { value: plain(T, p - (len - 1) + 1), why: `Move the decimal point exactly ${Math.abs(p)} places, starting from where it is in ${c}.`, step: 1 },
    ].filter((w) => tidy(w.value));
    return mcCard(
      `${src.say(text)} Which is that number written as an ordinary number?`,
      big ? "A positive power of 10 makes the number bigger: move the decimal point that many places to the right." : "A negative power of 10 makes the number smaller: move the decimal point that many places to the left.",
      answer,
      options,
      [
        big ? `the power ${p} is positive, so the number is big` : `the power ${p} is negative, so the number is less than 1`,
        `starting from ${c}, move the decimal point ${Math.abs(p)} places to the ${big ? "right" : "left"}`,
        `${text} = ${answer}`,
      ].join(" → "),
      (a, b) => a.replace(/,/g, "") === b.replace(/,/g, "")
    );
  }
  if (kind === 3) {
    // Compare two numbers in scientific notation.
    const want = randInt(0, 1) === 0 ? "greater" : "less";
    let A = randInt(11, 99);
    let B = randInt(11, 99);
    if (A % 10 === 0) A++;
    if (B % 10 === 0) B++;
    const sameExp = randInt(0, 3) === 0;
    const e1 = randInt(-8, 9);
    const e2 = sameExp ? e1 : e1 + pick([-2, -1, 1, 2, 3]);
    if (A === B) B = B === 99 ? 98 : B + 1;
    // When the powers differ, the bigger power usually gets the smaller number in front: the trap.
    if (!sameExp && randInt(0, 2) > 0) {
      const [lo, hi] = [Math.min(A, B), Math.max(A, B)];
      [A, B] = e1 > e2 ? [lo, hi] : [hi, lo];
    }
    const x = sci(A, e1 - 1);
    const y = sci(B, e2 - 1);
    const xBig = e1 > e2 || (e1 === e2 && A > B);
    const answer = (want === "greater") === xBig ? x.text : y.text;
    const other = answer === x.text ? y.text : x.text;
    const scene =
      e1 >= 0 && e2 >= 0
        ? `Two made-up space probes flew ${x.text} km and ${y.text} km. Which distance is ${want}?`
        : e1 < 0 && e2 < 0
          ? `Two made-up tiny objects are ${x.text} m and ${y.text} m wide. Which width is ${want}?`
          : `Two lab samples weigh ${x.text} g and ${y.text} g. Which mass is ${want}?`;
    return mcCard(
      scene,
      "Compare the powers of 10 first. Only when the powers are the same do you compare the numbers in front.",
      answer,
      [
        {
          value: other,
          why: e1 === e2 ? `The powers of 10 match, so the number in front decides. Check which is ${want}.` : "The power of 10 decides first: each step up in the power is 10 times as much, more than any number in front can make up.",
          step: e1 === e2 ? 1 : 0,
        },
        { value: "They are equal", why: "These two numbers have different values. Compare the powers of 10, then the numbers in front.", step: 0 },
      ],
      [
        `compare the powers of 10: 10^${e1} and 10^${e2}`,
        e1 === e2 ? `the powers match, so compare ${x.c} and ${y.c}` : `10^${Math.max(e1, e2)} is bigger, and a number in front under 10 cannot make up a whole power of 10`,
        `the ${want} number is ${answer}`,
      ].join(" → "),
      (a, b) => a === b
    );
  }
  if (kind === 4) {
    // The missing power: 52,000 = 5.2 × 10^k.
    const big = randInt(0, 1) === 0;
    const src = source(big);
    const { T, len, p } = src;
    const { c } = sci(T, p - (len - 1));
    const number = plain(T, p - (len - 1));
    const zeros = big ? p - (len - 1) : -p - 1;
    return numeric(
      `${src.say(number)} Written as ${c} × 10^k, what is k?`,
      "Count how many places the decimal point moves to turn the number into the number in front. Big numbers get a positive power, numbers less than 1 a negative one.",
      p,
      [
        trap(-p, big ? "A number bigger than 10 needs a positive power of 10." : "A number less than 1 needs a negative power of 10.", 1),
        trap(p + 1, "Count the places the decimal point moves carefully, starting from where it is now.", 0),
        trap(p - 1, "Count the places the decimal point moves carefully, starting from where it is now.", 0),
        trap(big ? zeros : -zeros, "Count every place the decimal point moves, not just the zeros.", 0),
      ],
      [
        `the decimal point moves ${Math.abs(p)} places to the ${big ? "left" : "right"} to turn ${number} into ${c}`,
        big ? `the number is big, so the power is positive: k = ${p}` : `the number is less than 1, so the power is negative: k = ${p}`,
      ]
    );
  }
  if (kind === 5) {
    // A power of 10 written out: 0.0001 = 10^k.
    const k = randInt(0, 1) === 0 ? randInt(2, 9) : -randInt(1, 6);
    const number = plain(1, k);
    const scene = k > 0 ? `A made-up video has ${number} views.` : `A made-up speck of dust is ${number} m wide.`;
    return numeric(
      `${scene} That number is a power of 10, written 10^k. What is k?`,
      k > 0 ? "Count the zeros after the 1: each one is another factor of 10." : "Count how many places the 1 is after the decimal point: each place is another factor of 1/10.",
      k,
      [
        trap(-k, k > 0 ? "A number bigger than 1 is a positive power of 10." : "A number less than 1 is a negative power of 10.", 1),
        k > 0 ? trap(k + 1, "Count only the zeros: 10 is 10^1, with one zero.", 0) : trap(k + 1, "Count the 1 itself as a place: 0.1 is 10^-1.", 0),
        k > 0 ? trap(k - 1, "Count every zero after the 1.", 0) : trap(k - 1, "Count the places from the decimal point to the 1, including the 1 itself.", 0),
      ],
      k > 0
        ? [`${number} is 1 followed by ${k} zeros, which is ${k} factors of 10`, `so ${number} = 10^${k}, and k = ${k}`]
        : [`${number} has the 1 in place ${-k} after the decimal point, which is ${-k} factor${k === -1 ? "" : "s"} of 1/10`, `1/10 = 10^-1, so ${number} = 10^${k}, and k = ${k}`]
    );
  }
  // Which way of writing the number is correct scientific notation?
  const big6 = randInt(0, 1) === 0;
  const src = source(big6);
  const { T, len, p } = src;
  const { c, text } = sci(T, p - (len - 1));
  const number = plain(T, p - (len - 1));
  return mcCard(
    `${src.say(number)} Which shows that number written correctly in ${SCI_WORD}?`,
    "Scientific notation has a number at least 1 and less than 10, times a power of 10. Check both parts.",
    text,
    [
      { value: `${T} × 10^${p - (len - 1)}`, why: "This has the right value, but the number in front must be less than 10.", step: 0 },
      { value: `0.${T} × 10^${p + 1}`, why: "This has the right value, but the number in front must be at least 1.", step: 0 },
      { value: `${c} × 10^${p + 1}`, why: "The number in front is right, but this power of 10 makes a different number. Count the places the decimal point moves.", step: 1 },
      { value: `${c} × 10^${-p}`, why: "The sign of the power is off: big numbers get a positive power, numbers less than 1 a negative one.", step: 1 },
      { value: `${c} × 10^${p - 1}`, why: "The number in front is right, but this power of 10 makes a different number. Count the places the decimal point moves.", step: 1 },
    ],
    [
      `the number in front must be at least 1 and less than 10, so it is ${c}`,
      `the decimal point moves ${Math.abs(p)} places to get from ${number} to ${c}, ${p > 0 ? "and the number is big, so the power is positive" : "and the number is less than 1, so the power is negative"}`,
      `${number} = ${text}`,
    ].join(" → "),
    (a, b) => a === b
  );
}

/* ── Skill 3: computing in scientific notation ─────────────────────────── */

/** A number in front with one decimal place, as tenths: 11..99, sometimes whole (20, 30, ...). */
function tenths(): number {
  if (randInt(0, 4) === 0) return randInt(1, 9) * 10;
  let t = randInt(11, 99);
  if (t % 10 === 0) t++;
  return t;
}

const coef = (t: number) => decStr(t, 1);

/** Quotients in tenths whose dividend, quotient × divisor, is a front number from 1.1 to 9.9. */
function quotients(divisor: number): number[] {
  const out: number[] = [];
  for (let q = 2; q <= 99; q++) {
    const d = q * divisor;
    if (d >= 11 && d <= 99 && d % 10 !== 0 && q % 10 !== 0) out.push(q);
  }
  return out;
}

function sciOperations(i: number): PracticeProblem {
  const kind = i % 6;
  if (kind === 0) {
    // Multiply, answer in scientific notation.
    const A = tenths();
    const B = randInt(2, 9);
    const m = randInt(2, 9);
    let n = nz(8);
    if (Math.abs(m + n) <= 1) n = -n;
    const prod = A * B; // tenths
    const ans = sci(prod, m + n - 1);
    const bump = ans.p !== m + n;
    const prodText = coef(prod);
    const steps = [
      `multiply the numbers in front: ${coef(A)} × ${B} = ${prodText}`,
      `multiply the powers by adding the exponents: ${m} + ${par(n)} = ${m + n}`,
      bump ? `${prodText} × 10^${m + n}, and ${prodText} is 10 or more, so write it as ${ans.c} × 10^1 and add 1 to the power` : `${prodText} × 10^${m + n}, and ${prodText} is already between 1 and 10`,
      `= ${ans.text}`,
    ];
    return mcCard(
      `Multiply and write the answer in scientific notation: (${coef(A)} × 10^${m}) × (${B} × 10^${n})`,
      "Multiply the numbers in front, add the exponents on the 10s, then make sure the number in front is at least 1 and less than 10.",
      ans.text,
      [
        bump
          ? { value: `${ans.c} × 10^${m + n}`, why: "Moving the decimal point to make the front number smaller means the power of 10 goes up to make up for it.", step: 2 }
          : { value: `${ans.c} × 10^${m + n + 1}`, why: "The number in front is already less than 10, so the power stays as it is.", step: 2 },
        { value: `${ans.c} × 10^${m * n + (bump ? 1 : 0)}`, why: "Multiplying powers of 10 adds the exponents. The exponents are not multiplied.", step: 1 },
        { value: `${ans.c} × 10^${-(m + n) + (bump ? 1 : 0)}`, why: "Keep the sign of each exponent when you add them.", step: 1 },
        { value: sci(A + B * 10, m + n - 1).text, why: "The numbers in front are multiplied, not added.", step: 0 },
        { value: `${ans.c} × 10^${m - n + (bump ? 1 : 0)}`, why: "This is a product, so the exponents add.", step: 1 },
      ],
      steps.join(" → "),
      sameSci
    );
  }
  if (kind === 1) {
    // Divide, answer in scientific notation.
    const B = randInt(2, 9);
    const Q = pick(quotients(B));
    const D = Q * B;
    const m = randInt(3, 12);
    let n = nz(8);
    if (Math.abs(m - n) <= 1) n = -n;
    const ans = sci(Q, m - n - 1);
    const small = Q < 10;
    const qText = coef(Q);
    const steps = [
      `divide the numbers in front: ${coef(D)} ÷ ${B} = ${qText}`,
      `divide the powers by subtracting the exponents: ${m} − ${par(n)} = ${m - n}`,
      small ? `${qText} × 10^${m - n}, and ${qText} is less than 1, so write it as ${ans.c} × 10^-1 and take 1 from the power` : `${qText} × 10^${m - n}, and ${qText} is already between 1 and 10`,
      `= ${ans.text}`,
    ];
    return mcCard(
      `Divide and write the answer in scientific notation: (${coef(D)} × 10^${m}) ÷ (${B} × 10^${n})`,
      "Divide the numbers in front, subtract the exponents on the 10s, then make sure the number in front is at least 1 and less than 10.",
      ans.text,
      [
        small
          ? { value: `${ans.c} × 10^${m - n + 1}`, why: "Making the front number bigger means the power of 10 goes down to make up for it.", step: 2 }
          : { value: `${ans.c} × 10^${m - n - 1}`, why: "The number in front is already at least 1, so the power stays as it is.", step: 2 },
        { value: `${ans.c} × 10^${m + n - (small ? 1 : 0)}`, why: "Dividing powers of 10 subtracts the exponents.", step: 1 },
        { value: `${ans.c} × 10^${n - m - (small ? 1 : 0)}`, why: "Subtract in order: the top exponent minus the bottom one.", step: 1 },
        { value: `${ans.c} × 10^${-(m - n) - (small ? 1 : 0)}`, why: "Subtracting a negative exponent adds. Watch the signs.", step: 1 },
      ],
      steps.join(" → "),
      sameSci
    );
  }
  if (kind === 2 || kind === 3) {
    // Add or subtract: line up the powers of 10 first.
    const add = kind === 2;
    const d = pick([0, 1, 1, 2]);
    let A = randInt(11, 99);
    let B = randInt(11, 99);
    if (A % 10 === 0) A++;
    if (B % 10 === 0) B++;
    if (!add && d === 0) {
      if (A === B) B--;
      if (A < B) [A, B] = [B, A];
    }
    const m = randInt(0, 2) === 0 ? -randInt(1, 5) : randInt(3, 9);
    const n = m - d;
    // A × 10^(m−1) ± B × 10^(n−1) = (A·10^d ± B) × 10^(n−1).
    const total = add ? A * 10 ** d + B : A * 10 ** d - B;
    const ans = sci(total, n - 1);
    const aText = coef(A);
    const bText = coef(B);
    const bShift = decStr(B, 1 + d);
    const sumText = decStr(total, 1 + d);
    const op = add ? "+" : "−";
    const steps = [
      d === 0 ? `both numbers already have 10^${m}` : `write both with 10^${m}: ${bText} × 10^${n} = ${bShift} × 10^${m}`,
      `${add ? "add" : "subtract"} the numbers in front: ${aText} ${op} ${bShift} = ${sumText}`,
      ans.p === m ? `${sumText} × 10^${m}, and ${sumText} is already between 1 and 10` : `${sumText} × 10^${m} is not in scientific notation yet: move the decimal point and change the power to ${ans.p}`,
      `= ${ans.text}`,
    ];
    const naive = add ? A + B : Math.abs(A - B);
    const first = `${aText} × 10^${m}`;
    const second = `${bText} × 10^${n}`;
    const scene = randInt(0, 1) === 0;
    const sceneText =
      m >= 3
        ? add
          ? `A made-up website had ${first} visits in May and ${second} visits in June. How many visits is that in all? Write the answer in scientific notation.`
          : `A made-up website had ${first} visits in May and ${second} visits in June. How many more visits did May have? Write the answer in scientific notation.`
        : add
          ? `A made-up worm is ${first} m long and a second one is ${second} m long. End to end, how long are they? Write the answer in scientific notation.`
          : `A made-up worm is ${first} m long and a second one is ${second} m long. How much longer is the first? Write the answer in scientific notation.`;
    return mcCard(
      scene ? sceneText : `${add ? "Add" : "Subtract"} and write the answer in scientific notation: (${first}) ${op} (${second})`,
      d === 0
        ? `The powers of 10 match, so ${add ? "add" : "subtract"} the numbers in front and keep the power. Then check the number in front is less than 10.`
        : `The powers of 10 differ. Rewrite ${bText} × 10^${n} with 10^${m} first, then ${add ? "add" : "subtract"} the numbers in front.`,
      ans.text,
      [
        d > 0 && naive > 0 ? { value: sci(naive, m - 1).text, why: "The numbers in front can only be combined when the powers of 10 match. Rewrite one number first.", step: 0 } : null,
        naive > 0 ? { value: sci(naive, m + n - 1).text, why: `Adding exponents is for multiplying. When you ${add ? "add" : "subtract"}, the power of 10 stays the same.`, step: 1 } : null,
        { value: `${ans.c} × 10^${ans.p + 1}`, why: "Check the power: count how far the decimal point moves when you tidy the number in front.", step: 2 },
        { value: `${ans.c} × 10^${ans.p - 1}`, why: "Check the power: count how far the decimal point moves when you tidy the number in front.", step: 2 },
      ].filter((w) => !!w) as Wrong[],
      steps.join(" → "),
      sameSci
    );
  }
  if (kind === 4) {
    // How many times as large?
    const pairs: [number, number][] = [];
    for (let a = 1; a <= 9; a++) for (const b of [1, 2, 4, 5, 8]) if (a !== b) pairs.push([a, b]);
    const [A, B] = pick(pairs);
    const phone = randInt(0, 2) === 0;
    let m: number;
    let n: number;
    if (phone) {
      m = randInt(10, 11);
      n = 6;
    } else {
      do {
        n = nz(6);
        m = n + randInt(3, 7);
      } while (m === 0);
    }
    const diff = m - n;
    // B divides A × 1000 and diff ≥ 3, so A × 10^diff ÷ B is whole.
    const value = (A * 10 ** diff) / B;
    const ratio = decStr((A * 1000) / B, 3);
    const big = `${A} × 10^${m}`;
    const small = `${B} × 10^${n}`;
    const prompt = phone
      ? `${pick(PROBLEM_NAMES)}'s phone has ${big} bytes of free space. Each photo takes about ${small} bytes. How many photos fit in the free space?`
      : `Two made-up lab samples: A has a mass of ${big} g and B has a mass of ${small} g. How many times as heavy as B is A?`;
    return numeric(
      prompt,
      "Divide the bigger number by the smaller one: divide the numbers in front, and subtract the exponents on the 10s.",
      value,
      [
        trap(10 ** diff, `The numbers in front matter too: divide ${A} by ${B} as well.`, 1),
        trap((B * 10 ** diff) / A, "Divide the bigger number by the smaller one, so the number in front is the first one divided by the second.", 1),
        trap((A * 10 ** (diff + 1)) / B, "Check the exponent: subtract the smaller power from the bigger one.", 2),
        trap((A * 10 ** (diff - 1)) / B, "Check the exponent: subtract the smaller power from the bigger one.", 2),
      ],
      [`divide: (${big}) ÷ (${small})`, `${A} ÷ ${B} = ${ratio}`, `10^${m} ÷ 10^${n} = 10^${diff}`, `${ratio} × 10^${diff} = ${commas(String(value))}`]
    );
  }
  // The number in front of a product or quotient, with the power given.
  if (randInt(0, 1) === 0) {
    const A = tenths();
    const B = randInt(2, 9);
    const m = randInt(2, 9);
    let n = nz(8);
    if (Math.abs(m + n) <= 1) n = -n;
    const ans = sci(A * B, m + n - 1);
    const prodText = coef(A * B);
    const bump = ans.p !== m + n;
    return numeric(
      `(${coef(A)} × 10^${m}) × (${B} × 10^${n}) = c × 10^${ans.p}, where c is at least 1 and less than 10. What is c?`,
      "Multiply the numbers in front and add the exponents. Then move the decimal point so the power matches the one given.",
      Number(ans.c),
      [
        bump ? trap(Number(prodText), `${prodText} is 10 or more. Move the decimal point one place so c is less than 10.`, 2) : null,
        trap(Number(coef(A + 10 * B)), "The numbers in front are multiplied, not added.", 0),
        trap(Number(decStr(A * B, bump ? 3 : 2)), "Check where the decimal point goes in c: it is at least 1 and less than 10.", 2),
      ],
      [
        `multiply the numbers in front: ${coef(A)} × ${B} = ${prodText}`,
        `add the exponents: ${m} + ${par(n)} = ${m + n}`,
        bump ? `${prodText} × 10^${m + n} = ${ans.text}` : `${prodText} is already between 1 and 10, so the product is ${ans.text}`,
        `c = ${ans.c}`,
      ]
    );
  }
  const B = randInt(2, 9);
  const Q = pick(quotients(B));
  const D = Q * B;
  const m = randInt(2, 9);
  let n = nz(6);
  if (Math.abs(m - n) <= 1) n = -n;
  const ans = sci(Q, m - n - 1);
  const qText = coef(Q);
  const small = Q < 10;
  return numeric(
    `(${coef(D)} × 10^${m}) ÷ (${B} × 10^${n}) = c × 10^${ans.p}, where c is at least 1 and less than 10. What is c?`,
    "Divide the numbers in front and subtract the exponents. Then move the decimal point so the power matches the one given.",
    Number(ans.c),
    [
      small ? trap(Number(qText), `${qText} is less than 1. Move the decimal point one place so c is at least 1.`, 2) : null,
      trap(Number(sci(D * B, 0).c), "The numbers in front are divided, not multiplied.", 0),
      trap(Number(decStr(Q, small ? 2 : 3)), "Check where the decimal point goes in c: it is at least 1 and less than 10.", 2),
    ],
    [
      `divide the numbers in front: ${coef(D)} ÷ ${B} = ${qText}`,
      `subtract the exponents: ${m} − ${par(n)} = ${m - n}`,
      small ? `${qText} × 10^${m - n} = ${ans.text}` : `${qText} is already between 1 and 10, so the quotient is ${ans.text}`,
      `c = ${ans.c}`,
    ]
  );
}

export const generators: Record<string, (seeds: PracticeProblem[]) => PracticeProblem[]> = {
  "pa-exponent-rules": (seeds) => fillToCount("pa-exponent-rules", seeds, PROBLEMS_PER_SKILL, exponentRules),
  "pa-scientific-notation": (seeds) => fillToCount("pa-scientific-notation", seeds, PROBLEMS_PER_SKILL, scientificNotation),
  "pa-sci-notation-operations": (seeds) => fillToCount("pa-sci-notation-operations", seeds, PROBLEMS_PER_SKILL, sciOperations),
};
