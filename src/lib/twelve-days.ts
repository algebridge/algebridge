/**
 * The Twelve Days of Christmas: one hard, step-by-step problem a day from
 * December 25 to January 5 (the real twelve days, and most of winter break).
 *
 * Each day is a line of the song, and like the song it adds one: day n takes
 * exactly n tools (the quadratic formula, slope-intercept form, ...), named
 * up front on a "Tools you'll need" card and tagged on the step that uses
 * each. Archie sings the verse and the problem is worked one checked step at
 * a time. Solving a day pays
 * Bridgeys once; solving all twelve gives the Twelfth Day Drummer title,
 * which is never sold (data/titles-catalog.ts).
 *
 * A day opens on its date by the student's clock and stays open until the
 * season ends (January 6), so a day missed for family can still be made up.
 * `?twelvedays=preview` opens every day on this browser to look at it out of
 * season; preview answers are checked but nothing is saved or paid.
 *
 * Every answer here was worked by hand; the tests in __tests__ check each
 * step's answer against its own check.
 */

import { getTwelveDaysGift } from "@/data/house-catalog";
import { awardBridgeys } from "@/lib/bridgeys";
import { getProgress, saveProgress } from "@/lib/progress";
import { seasonYear } from "@/lib/season";
import type { UserProgress } from "@/types";

export type StepAnswer =
  | { kind: "number"; value: number; tol?: number }
  | { kind: "set"; values: number[]; tol?: number }
  | { kind: "point"; x: number; y: number };

export interface Trap {
  /** What the student typed, read the same way as the answer. */
  match: StepAnswer;
  /** Why it is not the answer, without giving the answer away. */
  message: string;
}

export interface Step {
  prompt: string;
  answer: StepAnswer;
  hint: string;
  /** Shown once the step is right: why it works. */
  why: string;
  /** The tools this step uses. A day's tools are every step's, in order of first use. */
  tools: Tool[];
  placeholder?: string;
  traps?: Trap[];
}

export interface Tool {
  name: string;
  /** The tool itself, written out, so it can be used without leaving the page. */
  formula: string;
  /** An Algebra 1 lesson that teaches it, where there is one. */
  href?: string;
}

export interface TwelveDay {
  day: number;
  /** The gift as the song says it, for this day's verse. */
  gift: string;
  title: string;
  story: string;
  /** Like the song, one more each day: day n takes exactly n tools (checked by the tests). */
  tools: Tool[];
  steps: Step[];
  /** The whole answer in one line, shown when the day is solved. */
  solved: string;
  /**
   * The day as one board, Wordle style: the answer line with each number in
   * braces, like "Peak {18} feet up". Digits inside braces are tiles to fill;
   * a "." or "-" inside braces is shown already in place. Six tries, then the
   * steps open as the way through.
   */
  quick: string;
}

/** The answer line for each day's board (see TwelveDay.quick). The tests check each number against the steps. */
const QUICK: Record<number, string> = {
  1: "The pear lands after {1.5} seconds",
  2: "The dove lands at ({3}, {4})",
  3: "The flock passes 100 hens in month {9}, with {115} hens (round down)",
  4: "After {8} minutes both birds call at {80} decibels",
  5: "Monthly interest doubles it in {139} months. Nonstop growth takes {11.55} years",
  6: "Goose A alone takes {6} hours, Goose B takes {12} hours",
  7: "The real x is {9}. The decoy is {2}",
  8: "The tank is empty at x = {1}, {3} and {4}, smallest first",
  9: "Center ({3}, {-4}), radius {5}",
  10: "He peaks {18} feet up and lands {10} feet out",
  11: "$300 buys {10} hours, $260 buys {8}, and the bands cost the same at {6} hours",
  12: "{364} gifts in all",
};

const T = {
  quadFormula: { name: "Quadratic formula", formula: "x = (-b ± √(b² - 4ac)) / 2a", href: "/learn/quadratic-functions/quadratic-formula" },
  substitution: { name: "Substitution", formula: "Replace y in one equation with what the other says y is", href: "/learn/systems-equations/substitution" },
  perfectSquare: { name: "Perfect square trinomials", formula: "x² - 2kx + k² = (x - k)²", href: "/learn/quadratics-factoring/factoring-special" },
  expGrowth: { name: "Exponential growth", formula: "y = a(1 + r)^t", href: "/learn/exponential-growth-decay/exponential-growth" },
  inequality: { name: "Solving inequalities", formula: "Same move on both sides; flip the sign only for a negative × or ÷", href: "/learn/solving-equations/linear-inequalities" },
  logs: { name: "Logarithms", formula: "If b^t = N, then t = log N ÷ log b" },
  slope: { name: "Slope formula", formula: "m = (y₂ - y₁) / (x₂ - x₁)", href: "/learn/linear-equations-graphs/slope" },
  pointSlope: { name: "Point-slope form", formula: "y - y₁ = m(x - x₁)", href: "/learn/forms-linear-equations/point-slope" },
  slopeIntercept: { name: "Slope-intercept form", formula: "y = mx + b: m is the rate, b is the start", href: "/learn/forms-linear-equations/slope-intercept" },
  systems: { name: "Solving a system", formula: "Set the two equal, solve for x, then find y", href: "/learn/systems-equations/graphing-systems" },
  compound: { name: "Compound interest", formula: "A = P(1 + r/n)^(nt)" },
  exponentRules: { name: "Power of a power", formula: "a^(mn) = (a^m)^n", href: "/learn/exponents-radicals/exponent-rules" },
  naturalLog: { name: "Natural log", formula: "If b^t = N, then t = ln N ÷ ln b" },
  unitConvert: { name: "Unit conversion", formula: "years × 12 months/year = months", href: "/learn/working-with-units/unit-basics" },
  continuous: { name: "Continuous growth", formula: "A = Pe^(rt), so doubling takes t = ln 2 ÷ r" },
  rates: { name: "Work rates", formula: "1/A + 1/B = 1/together" },
  rationalEq: { name: "Rational equations", formula: "Multiply every term by the common denominator" },
  distributive: { name: "Distributive property", formula: "a(b + c) = ab + ac", href: "/learn/solving-equations/multi-step-equations" },
  factoring: { name: "Factoring trinomials", formula: "x² + bx + c = (x + p)(x + q), pq = c, p + q = b", href: "/learn/quadratics-factoring/factoring-trinomials" },
  zeroProduct: { name: "Zero product property", formula: "If A · B = 0, then A = 0 or B = 0", href: "/learn/quadratic-functions/solving-by-factoring" },
  context: { name: "Answers in context", formula: "Throw out answers the story can't have: negative time, a fraction of a booking" },
  inverseOps: { name: "Inverse operations", formula: "Undo each step: subtract, then divide", href: "/learn/solving-equations/two-step-equations" },
  radicalEq: { name: "Radical equations", formula: "Square both sides: (√A)² = A" },
  specialProducts: { name: "Squaring a binomial", formula: "(x - k)² = x² - 2kx + k²", href: "/learn/quadratics-factoring/special-products" },
  discriminant: { name: "Discriminant", formula: "b² - 4ac: positive = 2 roots, 0 = 1 root, negative = none" },
  extraneous: { name: "Extraneous solutions", formula: "Plug each answer into the ORIGINAL equation" },
  rationalRoot: { name: "Rational Root Theorem", formula: "Possible roots = ± (factors of the constant) / (factors of the lead)" },
  evaluate: { name: "Function notation", formula: "f(3) means: put 3 in for x", href: "/learn/functions/function-notation" },
  synthetic: { name: "Synthetic division", formula: "Bring down, multiply, add, repeat" },
  factorTheorem: { name: "Factor theorem", formula: "If V(r) = 0, then (x - r) is a factor" },
  testPoints: { name: "Test points", formula: "Pick an x between two roots: the sign of V(x) holds on that whole stretch" },
  completeSquare: { name: "Completing the square", formula: "x² + bx + (b/2)² = (x + b/2)²", href: "/learn/quadratic-functions/completing-square" },
  circle: { name: "Circle equation", formula: "(x - h)² + (y - k)² = r², center (h, k)" },
  squareRoots: { name: "Square roots", formula: "r² = 25 means r = √25", href: "/learn/exponents-radicals/simplifying-radicals" },
  distance: { name: "Distance formula", formula: "d = √((x₂ - x₁)² + (y₂ - y₁)²)" },
  midpoint: { name: "Midpoint formula", formula: "((x₁ + x₂)/2, (y₁ + y₂)/2)" },
  perpendicular: { name: "Perpendicular slopes", formula: "Negative reciprocals: m and -1/m", href: "/learn/forms-linear-equations/parallel-perpendicular" },
  vertex: { name: "Vertex formula", formula: "x = -b / 2a", href: "/learn/quadratic-functions/graphing-parabolas" },
  vertexForm: { name: "Vertex form", formula: "y = a(x - h)² + k, vertex (h, k)" },
  intercepts: { name: "Intercepts", formula: "y-intercept: put x = 0", href: "/learn/linear-equations-graphs/intercepts" },
  equivEq: { name: "Equivalent equations", formula: "Multiply every term by the same number: same roots" },
  avgRate: { name: "Average rate of change", formula: "(f(b) - f(a)) / (b - a)", href: "/learn/functions/function-graphs" },
  symmetry: { name: "Axis of symmetry", formula: "Points mirror across x = h: x and 2h - x are at the same height" },
  percent: { name: "Percents", formula: "part ÷ whole × 100; a 25% fee is × 1.25" },
  composition: { name: "Function composition", formula: "g(f(x)): do f first, then g" },
  compositionOrder: { name: "Order of composition", formula: "f(g(x)) and g(f(x)) are usually different" },
  inverseFn: { name: "Inverse functions", formula: "Swap input and output, then solve" },
  triangular: { name: "Triangular numbers", formula: "1 + 2 + ... + n = n(n + 1) / 2" },
  arithSeq: { name: "Arithmetic sequences", formula: "aₙ = a₁ + (n - 1)d", href: "/learn/sequences/arithmetic-sequences" },
  quadModel: { name: "Quadratic patterns", formula: "Constant second differences mean an² + bn + c" },
  arithSeries: { name: "Arithmetic series", formula: "Sum = n(a₁ + aₙ) / 2" },
  sumSquares: { name: "Sum of squares", formula: "1² + 2² + ... + n² = n(n + 1)(2n + 1) / 6" },
  sigma: { name: "Sigma notation", formula: "Σ(a + b) = Σa + Σb, and Σ(cx) = cΣx" },
  tetrahedral: { name: "Tetrahedral numbers", formula: "1 + 3 + 6 + ... = n(n + 1)(n + 2) / 6" },
  counting: { name: "Counting principle", formula: "k each time × how many times" },
} satisfies Record<string, Tool>;

const num = (value: number, tol?: number): StepAnswer => ({ kind: "number", value, tol });
const set = (values: number[], tol?: number): StepAnswer => ({ kind: "set", values, tol });
const point = (x: number, y: number): StepAnswer => ({ kind: "point", x, y });
const TWO = "two numbers, like 2, -5";

/** A day, with its tools read off its steps. */
function day(d: Omit<TwelveDay, "tools" | "quick">): TwelveDay {
  const tools: Tool[] = [];
  for (const s of d.steps) for (const t of s.tools) if (!tools.includes(t)) tools.push(t);
  return { ...d, tools, quick: QUICK[d.day] };
}

export const TWELVE_DAYS: TwelveDay[] = [
  day({
    day: 1,
    gift: "a partridge in a pear tree",
    title: "The falling pear",
    story: "The partridge knocks a pear loose. Its height in feet after t seconds is h(t) = -16t² + 8t + 24. When does the pear hit the ground?",
    steps: [
      {
        prompt: "The ground is h = 0, so a = -16, b = 8, c = 24. Start the quadratic formula with the part under the root: b² - 4ac. What is it?",
        answer: num(1600),
        hint: "8² - 4(-16)(24) = 64 + ...",
        why: "64 + 1536 = 1600, and √1600 = 40.",
        tools: [T.quadFormula],
      },
      {
        prompt: "Now t = (-8 ± 40) / (2 · -16). Enter both values of t.",
        answer: set([-1, 1.5]),
        hint: "The bottom is -32. Work out (-8 + 40) / -32 and (-8 - 40) / -32.",
        why: "32 / -32 = -1 and -48 / -32 = 1.5.",
        placeholder: TWO,
        tools: [T.quadFormula],
      },
      {
        prompt: "Time can't be negative here. After how many seconds does the pear land?",
        answer: num(1.5),
        hint: "Keep the root that comes after the pear starts falling.",
        why: "t = -1 would be a second before it fell, so the pear lands at 1.5 seconds.",
        tools: [T.quadFormula],
        traps: [{ match: num(-1), message: "That's a time before the pear fell. Time here starts at 0." }],
      },
    ],
    solved: "The pear lands after 1.5 seconds.",
  }),
  day({
    day: 2,
    gift: "two turtle doves",
    title: "The dove on the wire",
    story: "A turtle dove glides along y = x² - 4x + 7 and lands on a light wire, y = 2x - 2. Where does it land?",
    steps: [
      {
        prompt: "Substitute the wire into the path: x² - 4x + 7 = 2x - 2. Move everything to the left so it reads x² + bx + c = 0. What is b?",
        answer: num(-6),
        hint: "Subtract 2x from both sides: -4x - 2x.",
        why: "-4x - 2x = -6x.",
        tools: [T.substitution],
      },
      {
        prompt: "And c?",
        answer: num(9),
        hint: "Add 2 to both sides: 7 + 2.",
        why: "7 + 2 = 9, so the equation is x² - 6x + 9 = 0.",
        tools: [T.substitution],
      },
      {
        prompt: "x² - 6x + 9 is a perfect square. What is x?",
        answer: num(3),
        hint: "It's (x - k)² with 2k = 6 and k² = 9.",
        why: "(x - 3)² = 0 only at x = 3: one root, so the path touches the wire at exactly one point.",
        tools: [T.perfectSquare],
      },
      {
        prompt: "Substitute x back into the wire, y = 2x - 2. Where does the dove land? Enter the point (x, y).",
        answer: point(3, 4),
        hint: "y = 2(3) - 2.",
        why: "y = 4. Check it on the path too: 9 - 12 + 7 = 4.",
        placeholder: "(x, y)",
        tools: [T.substitution],
        traps: [{ match: point(4, 3), message: "The order is (x, y): x first." }],
      },
    ],
    solved: "The dove lands at (3, 4), the one point where the path touches the wire.",
  }),
  day({
    day: 3,
    gift: "three French hens",
    title: "The growing flock",
    story: "A farm starts with 3 French hens, and the flock grows 50% every month. In which month does it first pass 100 hens?",
    steps: [
      {
        prompt: "After t months the flock is 3(1.5)^t, and we want 3(1.5)^t > 100. Divide both sides by 3: 1.5^t > ?",
        answer: num(100 / 3, 0.01),
        hint: "100 ÷ 3. A fraction or a decimal both work. Dividing by a positive keeps the > sign.",
        why: "1.5^t > 100/3, about 33.33.",
        tools: [T.expGrowth, T.inequality],
      },
      {
        prompt: "Take the log of both sides: t > log(100/3) ÷ log(1.5). What is that number, to two decimal places?",
        answer: num(8.65, 0.006),
        hint: "log(33.33) is about 1.5229 and log(1.5) is about 0.1761.",
        why: "1.5229 ÷ 0.1761 ≈ 8.65.",
        tools: [T.logs],
      },
      {
        prompt: "So t > 8.65, and the flock is counted once a month. In which month does it first pass 100?",
        answer: num(9),
        hint: "The smallest whole number bigger than 8.65.",
        why: "After 8 months: 3(1.5)^8 ≈ 76.9. After 9: 3(1.5)^9 ≈ 115.3. So month 9.",
        tools: [T.inequality],
        traps: [{ match: num(8), message: "8 isn't bigger than 8.65. After 8 months there are about 76.9 hens." }],
      },
    ],
    solved: "The flock passes 100 hens in month 9.",
  }),
  day({
    day: 4,
    gift: "four calling birds",
    title: "Who's louder?",
    story: "Bird A calls at 50 decibels after 2 minutes and 70 decibels after 6 minutes, getting louder at a steady rate. Bird B starts at 64 decibels and gets 2 decibels louder every minute. When are they equally loud?",
    steps: [
      {
        prompt: "Bird A goes from (2, 50) to (6, 70). What is its slope, in decibels per minute?",
        answer: num(5),
        hint: "(70 - 50) ÷ (6 - 2).",
        why: "20 ÷ 4 = 5 decibels a minute.",
        tools: [T.slope],
      },
      {
        prompt: "Point-slope through (2, 50): y - 50 = 5(x - 2). Rewrite it as y = 5x + b. What is b?",
        answer: num(40),
        hint: "Distribute: y - 50 = 5x - 10. Then add 50.",
        why: "y = 5x + 40. Bird A started at 40 decibels.",
        tools: [T.pointSlope, T.slopeIntercept],
      },
      {
        prompt: "Bird B is y = 2x + 64. Set the two equal. After how many minutes are they equally loud?",
        answer: num(8),
        hint: "5x + 40 = 2x + 64. Get the x terms on one side.",
        why: "3x = 24, so x = 8 minutes.",
        tools: [T.systems],
      },
      {
        prompt: "How loud are they then, in decibels?",
        answer: num(80),
        hint: "Plug x = 8 into either line.",
        why: "5(8) + 40 = 80, and 2(8) + 64 = 80. Both lines agree.",
        tools: [T.systems],
      },
    ],
    solved: "After 8 minutes both birds call at 80 decibels.",
  }),
  day({
    day: 5,
    gift: "five golden rings",
    title: "Golden rings, golden interest",
    story: "Five golden rings are worth $1,000. Their value grows 6% a year, compounded monthly. How long until it doubles? And how much faster would nonstop (continuous) growth be?",
    steps: [
      {
        prompt: "In A = P(1 + r/n)^(nt), r = 0.06 and n = 12. What is r/n as a decimal?",
        answer: num(0.005, 0.00001),
        hint: "0.06 ÷ 12.",
        why: "0.005, so each month the value is multiplied by 1.005. Doubling means (1.005)^(12t) = 2.",
        tools: [T.compound],
      },
      {
        prompt: "(1.005)^(12t) = ((1.005)^12)^t. What is (1.005)^12, to four decimal places? That's one year of growth.",
        answer: num(1.0617, 0.0001),
        hint: "Use a calculator: 1.005 to the 12th power.",
        why: "About 1.0617: monthly compounding at 6% is really about 6.17% a year.",
        tools: [T.exponentRules],
      },
      {
        prompt: "Now 1.0617^t = 2, so t = ln 2 ÷ ln 1.0617. How many years, to two decimal places?",
        answer: num(11.58, 0.006),
        hint: "ln 2 ≈ 0.6931 and ln 1.0617 ≈ 0.0599.",
        why: "0.6931 ÷ 0.0599 ≈ 11.58 years.",
        tools: [T.naturalLog],
      },
      {
        prompt: "Interest is paid once a month. In how many months has it doubled? Round to the nearest month.",
        answer: num(139),
        hint: "11.58 years × 12.",
        why: "11.58 × 12 ≈ 138.98, so month 139.",
        tools: [T.unitConvert],
      },
      {
        prompt: "With continuous growth, A = Pe^(0.06t), doubling takes ln 2 ÷ 0.06 years. How many, to two decimal places?",
        answer: num(11.55, 0.006),
        hint: "0.6931 ÷ 0.06.",
        why: "About 11.55 years: nonstop growth wins, but only by about 2 weeks.",
        tools: [T.continuous],
      },
    ],
    solved: "Monthly: about 11.58 years (139 months). Continuous: about 11.55 years.",
  }),
  day({
    day: 6,
    gift: "six geese a-laying",
    title: "Two geese, one basket",
    story: "Goose B takes 6 hours longer than Goose A to fill a basket with eggs. Working together, they fill it in 4 hours. How long does each goose take alone?",
    steps: [
      {
        prompt: "Together they fill one basket in 4 hours. What part of the basket do they fill together each hour?",
        answer: num(0.25, 0.002),
        hint: "One basket, four hours.",
        why: "1/4 of a basket an hour. If A takes a hours: 1/a + 1/(a + 6) = 1/4. Rates add, times don't.",
        tools: [T.rates],
      },
      {
        prompt: "Multiply every term by the common denominator 4a(a + 6). The left side becomes 4(a + 6) + 4a = 8a + c. What is c?",
        answer: num(24),
        hint: "4 times 6.",
        why: "8a + 24 on the left, and a(a + 6) on the right.",
        tools: [T.rationalEq],
      },
      {
        prompt: "Distribute the right side: a(a + 6) = a² + 6a. Move everything to one side: a² + ba - 24 = 0. What is b?",
        answer: num(-2),
        hint: "8a + 24 = a² + 6a. Subtract 8a and 24 from both sides.",
        why: "6a - 8a = -2a, so a² - 2a - 24 = 0.",
        tools: [T.distributive],
      },
      {
        prompt: "Factor a² - 2a - 24. Enter both roots.",
        answer: set([6, -4]),
        hint: "Two numbers that multiply to -24 and add to -2.",
        why: "(a - 6)(a + 4) = 0, so a = 6 or a = -4.",
        placeholder: TWO,
        tools: [T.factoring, T.zeroProduct],
      },
      {
        prompt: "How many hours does Goose A take alone?",
        answer: num(6),
        hint: "One of the roots can't be a time.",
        why: "-4 hours isn't a time, so a = 6.",
        tools: [T.context],
        traps: [{ match: num(-4), message: "A goose can't take negative hours. That root doesn't fit the story." }],
      },
      {
        prompt: "And Goose B?",
        answer: num(12),
        hint: "B takes 6 hours longer than A.",
        why: "12 hours. Check: 1/6 + 1/12 = 2/12 + 1/12 = 3/12 = 1/4. That's 4 hours together.",
        tools: [T.rates],
      },
    ],
    solved: "Goose A takes 6 hours, Goose B takes 12.",
  }),
  day({
    day: 7,
    gift: "seven swans a-swimming",
    title: "The swan pond puzzle",
    story: "The swans circle a number x on the frozen pond so that √(x + 7) + 5 = x. Find x, and watch out: one answer is a decoy.",
    steps: [
      {
        prompt: "Get the root alone: √(x + 7) = x - k. What is k?",
        answer: num(5),
        hint: "Undo the + 5 on the left.",
        why: "Subtract 5 from both sides: √(x + 7) = x - 5.",
        tools: [T.inverseOps],
      },
      {
        prompt: "Square both sides: x + 7 = (x - 5)² = x² - 10x + c. What is c?",
        answer: num(25),
        hint: "(x - 5)² = x² - 2(5)x + 5².",
        why: "5² = 25. Squaring both sides is safe, but it can add a fake answer, so check at the end.",
        tools: [T.radicalEq, T.specialProducts],
      },
      {
        prompt: "Move everything to one side: x² - 11x + 18 = 0. What is its discriminant, b² - 4ac?",
        answer: num(49),
        hint: "(-11)² - 4(1)(18).",
        why: "121 - 72 = 49. Positive and a perfect square: two whole-number roots, so it factors.",
        tools: [T.discriminant],
      },
      {
        prompt: "Factor x² - 11x + 18. Enter both roots.",
        answer: set([9, 2]),
        hint: "Two numbers that multiply to 18 and add to -11.",
        why: "(x - 9)(x - 2) = 0, so x = 9 or x = 2.",
        placeholder: TWO,
        tools: [T.factoring, T.zeroProduct],
      },
      {
        prompt: "Check each root in the ORIGINAL equation, √(x + 7) + 5 = x. Which one really works?",
        answer: num(9),
        hint: "Try each one in the first equation, not the squared one.",
        why: "√16 + 5 = 9. It works. For x = 2: √9 + 5 = 8, not 2, so 2 is extraneous.",
        tools: [T.extraneous],
        traps: [
          { match: num(2), message: "Try it: √(2 + 7) + 5 = 8, not 2." },
          { match: set([9, 2]), message: "Only one of them survives the check. Test each in the original equation." },
        ],
      },
    ],
    solved: "x = 9. The other root, x = 2, was the decoy.",
  }),
  day({
    day: 8,
    gift: "eight maids a-milking",
    title: "When is the milk tank empty?",
    story: "The milk in a tank is modeled by V(x) = x³ - 8x² + 19x - 12. Find every x where the tank is empty, and find where the model stops making sense.",
    steps: [
      {
        prompt: "Every rational root divides 12. How many positive whole numbers are candidates?",
        answer: num(6),
        hint: "List the factors of 12.",
        why: "1, 2, 3, 4, 6 and 12 (and their negatives).",
        tools: [T.rationalRoot],
      },
      {
        prompt: "Try the smallest one. What is V(1)?",
        answer: num(0),
        hint: "1 - 8 + 19 - 12.",
        why: "V(1) = 0, so x = 1 is a root.",
        tools: [T.evaluate],
      },
      {
        prompt: "So (x - 1) is a factor. Synthetic division of 1 | 1 -8 19 -12 leaves x² + bx + 12. What is b?",
        answer: num(-7),
        hint: "Bring down the 1. Multiply by 1, add to -8.",
        why: "1 · 1 + (-8) = -7. -7 · 1 + 19 = 12. 12 · 1 - 12 = 0, no remainder.",
        tools: [T.synthetic, T.factorTheorem],
      },
      {
        prompt: "What is the discriminant of x² - 7x + 12?",
        answer: num(1),
        hint: "(-7)² - 4(1)(12).",
        why: "49 - 48 = 1. Positive: two real roots, and √1 = 1.",
        tools: [T.discriminant],
      },
      {
        prompt: "Use the quadratic formula on x² - 7x + 12. Enter both roots.",
        answer: set([3, 4]),
        hint: "x = (7 ± 1) / 2.",
        why: "8 / 2 = 4 and 6 / 2 = 3.",
        placeholder: TWO,
        tools: [T.quadFormula],
      },
      {
        prompt: "V(x) = (x - 1)(x - 3)(x - 4). List every x where the tank is empty.",
        answer: set([1, 3, 4]),
        hint: "A product is zero when any factor is zero.",
        why: "x = 1, 3 and 4.",
        placeholder: "every root, like 1, 2, 3",
        tools: [T.zeroProduct],
      },
      {
        prompt: "Test a point between 3 and 4. What is V(3.5)?",
        answer: num(-0.625, 0.001),
        hint: "42.875 - 98 + 66.5 - 12.",
        why: "-0.625: negative milk is impossible, so the model only makes sense outside the stretch from 3 to 4.",
        tools: [T.testPoints],
      },
    ],
    solved: "Empty at x = 1, 3 and 4. Between 3 and 4 the model goes negative, which can't happen.",
  }),
  day({
    day: 9,
    gift: "nine ladies dancing",
    title: "The dancers' circle",
    story: "Nine dancers move along the curve x² + y² - 6x + 8y = 0. Find the circle's center and radius, then the straight line a dancer takes when she spins off it.",
    steps: [
      {
        prompt: "Complete the square for x: x² - 6x + ___. What number goes in the blank?",
        answer: num(9),
        hint: "Half of -6, squared.",
        why: "(-6 ÷ 2)² = 9, and x² - 6x + 9 = (x - 3)².",
        tools: [T.completeSquare],
      },
      {
        prompt: "Now for y: y² + 8y + ___.",
        answer: num(16),
        hint: "Half of 8, squared.",
        why: "(8 ÷ 2)² = 16, and y² + 8y + 16 = (y + 4)².",
        tools: [T.completeSquare],
      },
      {
        prompt: "Add 9 and 16 to the right side too: (x - 3)² + (y + 4)² = r². What is r²?",
        answer: num(25),
        hint: "0 + 9 + 16.",
        why: "r² = 25.",
        tools: [T.circle],
      },
      {
        prompt: "Where is the center? Enter the point.",
        answer: point(3, -4),
        hint: "(x - h)² + (y - k)²: the center is (h, k). Mind the signs.",
        why: "(x - 3) means h = 3, and (y + 4) = (y - (-4)) means k = -4.",
        placeholder: "(x, y)",
        tools: [T.circle],
        traps: [{ match: point(-3, 4), message: "The signs flip: (x - 3) puts the center at x = +3." }],
      },
      {
        prompt: "What is the radius?",
        answer: num(5),
        hint: "r² = 25.",
        why: "√25 = 5.",
        tools: [T.squareRoots],
        traps: [{ match: num(25), message: "25 is r². Take the square root." }],
      },
      {
        prompt: "One dancer stands at (0, 0). How far is she from the center (3, -4)?",
        answer: num(5),
        hint: "√((3 - 0)² + (-4 - 0)²).",
        why: "√(9 + 16) = 5, the radius, so (0, 0) is on the circle.",
        tools: [T.distance],
      },
      {
        prompt: "The dancer straight across from her is at (6, -8). What is the midpoint of (0, 0) and (6, -8)?",
        answer: point(3, -4),
        hint: "Average the x's, then the y's.",
        why: "(3, -4), the center. Two dancers straight across always have the center halfway between them.",
        placeholder: "(x, y)",
        tools: [T.midpoint],
      },
      {
        prompt: "What is the slope of the radius from the center (3, -4) to (6, -8)?",
        answer: num(-4 / 3, 0.01),
        hint: "(-8 - (-4)) ÷ (6 - 3).",
        why: "-4 ÷ 3 = -4/3.",
        tools: [T.slope],
      },
      {
        prompt: "The dancer at (6, -8) spins off along the tangent line, which is perpendicular to the radius. What is its slope?",
        answer: num(0.75, 0.01),
        hint: "Flip -4/3 and change its sign.",
        why: "The negative reciprocal of -4/3 is 3/4.",
        tools: [T.perpendicular],
      },
      {
        prompt: "Her line is y + 8 = (3/4)(x - 6). Write it as y = mx + b. What is b?",
        answer: num(-12.5, 0.01),
        hint: "Distribute: (3/4)(-6) = -4.5. Then subtract 8.",
        why: "y = 0.75x - 12.5.",
        tools: [T.pointSlope, T.slopeIntercept],
      },
    ],
    solved: "Center (3, -4), radius 5. The dancer at (6, -8) leaves along y = 0.75x - 12.5.",
  }),
  day({
    day: 10,
    gift: "ten lords a-leaping",
    title: "The highest leap",
    story: "A lord leaps off a 10-foot wall. His path is h(x) = -0.5x² + 4x + 10, where x is feet forward and h is feet up. How high does he get, and where does he land?",
    steps: [
      {
        prompt: "Here a = -0.5 and b = 4. The peak is at x = -b / 2a. What is x?",
        answer: num(4),
        hint: "-4 ÷ (2 · -0.5).",
        why: "-4 ÷ -1 = 4 feet forward.",
        tools: [T.vertex],
      },
      {
        prompt: "How high is the peak? Find h(4).",
        answer: num(18),
        hint: "-0.5(16) + 4(4) + 10.",
        why: "-8 + 16 + 10 = 18 feet up.",
        tools: [T.evaluate],
      },
      {
        prompt: "In vertex form, h(x) = -0.5(x - 4)² + k. What is k?",
        answer: num(18),
        hint: "The vertex is (4, peak height).",
        why: "h(x) = -0.5(x - 4)² + 18: the vertex (4, 18) sits right in the equation.",
        tools: [T.vertexForm],
      },
      {
        prompt: "Where does he start? Find the y-intercept, h(0).",
        answer: num(10),
        hint: "Put x = 0.",
        why: "10 feet: the top of the wall.",
        tools: [T.intercepts],
      },
      {
        prompt: "To find the landing, set h(x) = 0 and multiply every term by -2: x² - 8x + c = 0. What is c?",
        answer: num(-20),
        hint: "10 × -2.",
        why: "x² - 8x - 20 = 0: same roots, no decimals.",
        tools: [T.equivEq],
      },
      {
        prompt: "What is the discriminant of x² - 8x - 20?",
        answer: num(144),
        hint: "(-8)² - 4(1)(-20).",
        why: "64 + 80 = 144, and √144 = 12.",
        tools: [T.discriminant],
      },
      {
        prompt: "Use the quadratic formula. Enter both roots.",
        answer: set([10, -2]),
        hint: "x = (8 ± 12) / 2.",
        why: "20 / 2 = 10 and -4 / 2 = -2.",
        placeholder: TWO,
        tools: [T.quadFormula],
      },
      {
        prompt: "Where does he land?",
        answer: num(10),
        hint: "He leaps forward, so x is positive.",
        why: "x = -2 is behind the wall, before he jumped. He lands 10 feet out.",
        tools: [T.context],
        traps: [{ match: num(-2), message: "That's behind the wall, before he jumped." }],
      },
      {
        prompt: "From takeoff (x = 0) to the peak (x = 4), how many feet does he rise per foot forward, on average?",
        answer: num(2),
        hint: "(h(4) - h(0)) ÷ (4 - 0).",
        why: "(18 - 10) ÷ 4 = 2 feet up for every foot forward.",
        tools: [T.avgRate],
      },
      {
        prompt: "At x = 1 he's 13.5 feet up. At what other x is he exactly that high?",
        answer: num(7),
        hint: "The path mirrors across x = 4.",
        why: "1 is 3 left of 4, so the mirror point is 3 right: x = 7. Check: h(7) = -24.5 + 28 + 10 = 13.5.",
        tools: [T.symmetry],
      },
    ],
    solved: "Peak 18 feet up at x = 4, and he lands 10 feet out.",
  }),
  day({
    day: 11,
    gift: "eleven pipers piping",
    title: "Booking the pipers",
    story: "The pipers charge f(h) = 20h + 40 dollars for h hours of music. The booking site adds a 25% fee on top. A rival band charges 30h + 20 with no fee. Plan the party.",
    steps: [
      {
        prompt: "Without the fee, what do 3 hours cost? Find f(3).",
        answer: num(100),
        hint: "20(3) + 40.",
        why: "60 + 40 = 100 dollars.",
        tools: [T.evaluate],
      },
      {
        prompt: "A 25% fee on top means the bill is x + 0.25x = kx. What is k?",
        answer: num(1.25),
        hint: "1 + 0.25.",
        why: "k = 1.25, so the fee is g(x) = 1.25x.",
        tools: [T.percent],
      },
      {
        prompt: "With the fee, what is g(f(3))?",
        answer: num(125),
        hint: "1.25 × f(3).",
        why: "Do f first, then g: 1.25 × 100 = 125 dollars.",
        tools: [T.composition],
        traps: [{ match: num(100), message: "That's f(3). Now put it into g." }],
      },
      {
        prompt: "Write the whole bill as one function: g(f(h)) = 1.25(20h + 40) = 25h + c. What is c?",
        answer: num(50),
        hint: "1.25 × 40.",
        why: "1.25 × 20h = 25h and 1.25 × 40 = 50.",
        tools: [T.distributive],
      },
      {
        prompt: "In y = 25h + 50, how many dollars does each extra hour add?",
        answer: num(25),
        hint: "The rate is the slope.",
        why: "$25 an hour, after a $50 start.",
        tools: [T.slopeIntercept],
      },
      {
        prompt: "Solve 25h + 50 = 300. How many hours does $300 buy?",
        answer: num(10),
        hint: "Subtract 50, then divide by 25.",
        why: "25h = 250, so h = 10 hours.",
        tools: [T.inverseOps],
      },
      {
        prompt: "The inverse gives hours for any budget B: h = (B - 50) / 25. How many hours does $400 buy?",
        answer: num(14),
        hint: "(400 - 50) ÷ 25.",
        why: "350 ÷ 25 = 14 hours.",
        tools: [T.inverseFn],
      },
      {
        prompt: "With at most $260: 25h + 50 ≤ 260. What is the largest h that works?",
        answer: num(8.4),
        hint: "Subtract 50, then divide by 25.",
        why: "25h ≤ 210, so h ≤ 8.4.",
        tools: [T.inequality],
      },
      {
        prompt: "The pipers only book whole hours. How many hours can you book for $260?",
        answer: num(8),
        hint: "Round down: 9 hours would go over budget.",
        why: "8 hours costs $250. 9 would cost $275.",
        tools: [T.context],
        traps: [{ match: num(9), message: "9 hours would cost 25(9) + 50 = $275. That's over." }],
      },
      {
        prompt: "If the fee were charged on the hours instead, the bill would be f(g(h)) = 20(1.25h) + 40. What is f(g(10))?",
        answer: num(290),
        hint: "g(10) = 12.5, then f(12.5).",
        why: "20(12.5) + 40 = 290, not 300. The order of composition changes the answer.",
        tools: [T.compositionOrder],
      },
      {
        prompt: "The rival band charges 30h + 20. At how many hours do the two bills match?",
        answer: num(6),
        hint: "25h + 50 = 30h + 20.",
        why: "30 = 5h, so h = 6: both bills are $200. Shorter parties are cheaper with the rival band, longer ones with the pipers.",
        tools: [T.systems],
      },
    ],
    solved: "$300 buys 10 hours, $260 buys 8, and the two bands cost the same at 6 hours.",
  }),
  day({
    day: 12,
    gift: "twelve drummers drumming",
    title: "How many gifts in the whole song?",
    story: "On day 1 there's 1 gift. On day 2 there are 2 doves plus another partridge: 3 gifts. Every day repeats all the earlier gifts. How many gifts arrive in all twelve days, and which gift is given most?",
    steps: [
      {
        prompt: "On day n the gifts are 1 + 2 + ... + n = n(n + 1)/2. How many gifts arrive on day 12 alone?",
        answer: num(78),
        hint: "12 · 13 ÷ 2.",
        why: "156 ÷ 2 = 78 gifts on the last day.",
        tools: [T.triangular],
      },
      {
        prompt: "Gifts per day go 1, 3, 6, 10, ... The jumps 2, 3, 4, ... form an arithmetic sequence. What is its common difference?",
        answer: num(1),
        hint: "3 - 2, 4 - 3.",
        why: "d = 1.",
        tools: [T.arithSeq],
      },
      {
        prompt: "Jumps that grow by the same amount mean a quadratic: n(n + 1)/2 = an² + bn. What is a?",
        answer: num(0.5),
        hint: "n(n + 1)/2 = (n² + n)/2.",
        why: "a = 1/2 and b = 1/2.",
        tools: [T.quadModel],
      },
      {
        prompt: "So the total is Σ(n²/2 + n/2). First, 1 + 2 + ... + 12. Use n(a₁ + aₙ)/2.",
        answer: num(78),
        hint: "12(1 + 12) ÷ 2.",
        why: "78. The same number as the gifts on day 12, for the same reason.",
        tools: [T.arithSeries],
      },
      {
        prompt: "Next, 1² + 2² + ... + 12². Use n(n + 1)(2n + 1)/6.",
        answer: num(650),
        hint: "12 · 13 · 25 ÷ 6.",
        why: "3900 ÷ 6 = 650.",
        tools: [T.sumSquares],
      },
      {
        prompt: "Total = (Σn² + Σn) / 2. How many gifts in all twelve days?",
        answer: num(364),
        hint: "(650 + 78) ÷ 2.",
        why: "728 ÷ 2 = 364. One gift for every day of the year, minus one.",
        tools: [T.sigma],
        traps: [{ match: num(78), message: "78 is day 12 alone. The question is all twelve days together." }],
      },
      {
        prompt: "Check it another way: n(n + 1)(n + 2)/6 with n = 12.",
        answer: num(364),
        hint: "12 · 13 · 14 ÷ 6.",
        why: "2184 ÷ 6 = 364. Same answer, so it holds.",
        tools: [T.tetrahedral],
      },
      {
        prompt: "Gift k arrives on days k through 12, k at a time: k(13 - k) in all. How many partridges is that (k = 1)?",
        answer: num(12),
        hint: "1 × (13 - 1).",
        why: "One partridge a day for 12 days.",
        tools: [T.counting],
      },
      {
        prompt: "k(13 - k) = -k² + 13k is a parabola. At what k is its vertex?",
        answer: num(6.5),
        hint: "-13 ÷ (2 · -1).",
        why: "k = 6.5: halfway between gifts 6 and 7, so they tie for most.",
        tools: [T.vertex],
      },
      {
        prompt: "How many geese a-laying (k = 6) arrive in all?",
        answer: num(42),
        hint: "6 × (13 - 6).",
        why: "6 × 7 = 42. The swans (k = 7) are 7 × 6 = 42 too.",
        tools: [T.evaluate],
      },
      {
        prompt: "What percent of all 364 gifts are geese? One decimal place.",
        answer: num(11.5, 0.051),
        hint: "42 ÷ 364 × 100.",
        why: "About 11.5%.",
        tools: [T.percent],
      },
      {
        prompt: "The running total goes 1, 4, 10, 20, 35, ... On which day does it first pass 100?",
        answer: num(8),
        hint: "Keep adding each day's gifts: 35 + 21, then + 28, then + 36.",
        why: "Day 7 brings it to 84, day 8 to 120.",
        tools: [T.inequality],
        traps: [{ match: num(7), message: "After day 7 the total is 84. Not past 100 yet." }],
      },
    ],
    solved: "364 gifts in all. Geese and swans tie for most, 42 each.",
  }),
];

// ---- Reading an answer ----------------------------------------------------

/** Every number in what the student typed: integers, decimals, fractions, negatives. */
export function readNumbers(input: string): number[] {
  const clean = input.replace(/[−–]/g, "-").replace(/,(?=\d{3}\b)/g, "");
  const out: number[] = [];
  for (const m of clean.matchAll(/-?\d*\.?\d+(?:\s*\/\s*-?\d*\.?\d+)?/g)) {
    const [top, bottom] = m[0].split("/").map((s) => Number(s.trim()));
    const v = bottom === undefined ? top : top / bottom;
    if (Number.isFinite(v)) out.push(v);
  }
  return out;
}

const near = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol + 1e-9;

/** Does what was typed say this answer? Sets ignore order and need every value, nothing more. */
export function matches(answer: StepAnswer, input: string): boolean {
  const got = readNumbers(input);
  if (answer.kind === "number") return got.length === 1 && near(got[0], answer.value, answer.tol);
  if (answer.kind === "point") return got.length === 2 && near(got[0], answer.x) && near(got[1], answer.y);
  if (got.length !== answer.values.length) return false;
  const left = [...answer.values];
  for (const g of got) {
    const i = left.findIndex((v) => near(v, g, answer.tol));
    if (i < 0) return false;
    left.splice(i, 1);
  }
  return true;
}

export type StepVerdict = { right: true } | { right: false; message: string };

export function checkStep(step: Step, input: string): StepVerdict {
  if (readNumbers(input).length === 0) return { right: false, message: "Type a number to check." };
  if (matches(step.answer, input)) return { right: true };
  const trap = step.traps?.find((t) => matches(t.match, input));
  if (trap) return { right: false, message: trap.message };
  if (step.answer.kind === "set" && readNumbers(input).length !== step.answer.values.length) {
    return { right: false, message: `This one has ${step.answer.values.length} answers. Enter all of them, separated by commas.` };
  }
  if (step.answer.kind === "point" && readNumbers(input).length !== 2) return { right: false, message: "Enter a point: two numbers, x then y." };
  return { right: false, message: "Not yet. Check that step again, or open the hint." };
}

// ---- The board (Wordle style) ----------------------------------------------

export const BOARD_TRIES = 6;

/** One piece of the answer line: fixed text, a fixed mark inside a number (".", "-"), or a digit tile. */
export type BoardPart = { kind: "text"; text: string } | { kind: "mark"; text: string } | { kind: "tile"; index: number };

/** The answer line split into parts, and the digits the tiles hold, in order. */
export function parseBoard(quick: string): { parts: BoardPart[][]; digits: string } {
  const parts: BoardPart[][] = [];
  let digits = "";
  for (const piece of quick.split(/(\{[^}]*\})/)) {
    if (!piece) continue;
    if (piece.startsWith("{")) {
      const group: BoardPart[] = [];
      for (const ch of piece.slice(1, -1)) {
        if (/\d/.test(ch)) {
          group.push({ kind: "tile", index: digits.length });
          digits += ch;
        } else group.push({ kind: "mark", text: ch });
      }
      parts.push(group);
    } else parts.push([{ kind: "text", text: piece }]);
  }
  return { parts, digits };
}

export type TileMark = "right" | "near" | "out";

/**
 * Colors a guess the Wordle way: right digit in the right tile is "right",
 * a digit the answer has elsewhere (not already used up) is "near", else "out".
 */
export function scoreGuess(guess: string, answer: string): TileMark[] {
  const marks: TileMark[] = Array(guess.length).fill("out");
  const left: Record<string, number> = {};
  for (let i = 0; i < answer.length; i++) {
    if (guess[i] === answer[i]) marks[i] = "right";
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < guess.length; i++) {
    if (marks[i] === "right") continue;
    if ((left[guess[i]] ?? 0) > 0) {
      marks[i] = "near";
      left[guess[i]]--;
    }
  }
  return marks;
}

// ---- The calendar ---------------------------------------------------------

export const PREVIEW_KEY = "algebridge:twelve-days";

/** The day of the song a date is (1 to 12), 0 before December 25, 13 after January 5. */
export function songDay(now: Date = new Date()): number {
  const year = seasonYear(now);
  const start = new Date(year, 11, 25);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today.getTime() - start.getTime()) / 86_400_000);
  if (days < 0) return 0;
  return Math.min(13, days + 1);
}

/** The date a day opens, for "opens" copy. */
export function opensOn(day: number, now: Date = new Date()): Date {
  return new Date(seasonYear(now), 11, 24 + day);
}

/** Whole days until December 25, for the countdown. */
export function daysUntilStart(now: Date = new Date()): number {
  const start = new Date(seasonYear(now), 11, 25);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((start.getTime() - today.getTime()) / 86_400_000));
}

/** Still in the season's window (December through January 6)? Solving pays only then. */
export function windowOpen(now: Date = new Date()): boolean {
  const m = now.getMonth();
  return m === 11 || (m === 0 && now.getDate() <= 6);
}

export function isPreview(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const q = new URLSearchParams(window.location.search).get("twelvedays");
    if (q === "preview") window.localStorage.setItem(PREVIEW_KEY, "preview");
    if (q === "off") window.localStorage.removeItem(PREVIEW_KEY);
    return window.localStorage.getItem(PREVIEW_KEY) === "preview";
  } catch {
    return false;
  }
}

/** Is this day open to solve? */
export function dayOpen(day: number, now: Date = new Date(), preview = false): boolean {
  if (preview) return true;
  return windowOpen(now) && songDay(now) >= day;
}

// ---- Saving ---------------------------------------------------------------

/** Bridgeys for solving a day: 100 every day, 1,200 in all. */
export function bridgeysForDay(_day: number): number {
  return 100;
}

export const TWELVE_DAYS_TITLE = "twelfth-day-drummer";

export function seasonRecord(progress: UserProgress, now: Date = new Date()): { solved: number[]; paid: number[] } {
  return progress.twelveDays?.[String(seasonYear(now))] ?? { solved: [], paid: [] };
}

export interface SolveResult {
  bridgeys: number;
  /** True the moment the twelfth day of the twelve is solved and the title goes to the student. */
  title: boolean;
  /** The house piece for this day (data/house-catalog.ts), when this solve gave it; null if already owned. */
  gift: string | null;
}

/**
 * Marks a day solved for this season: pays its Bridgeys once, and gives the
 * title when all twelve are solved. Only inside the season's window.
 */
export function recordDaySolved(day: number, now: Date = new Date()): SolveResult {
  const none = { bridgeys: 0, title: false, gift: null };
  if (!windowOpen(now) || songDay(now) < day) return none;
  const progress = getProgress();
  const key = String(seasonYear(now));
  const rec = { ...seasonRecord(progress, now) };
  rec.solved = rec.solved.includes(day) ? rec.solved : [...rec.solved, day].sort((a, b) => a - b);
  let bridgeys = 0;
  if (!rec.paid.includes(day)) {
    rec.paid = [...rec.paid, day].sort((a, b) => a - b);
    bridgeys = awardBridgeys(progress, bridgeysForDay(day));
  }
  progress.twelveDays = { ...(progress.twelveDays ?? {}), [key]: rec };
  // The day's gift goes into the house, once: a piece kept for good.
  let gift: string | null = null;
  const piece = getTwelveDaysGift(day);
  if (piece && !progress.ownedFurniture.includes(piece.id)) {
    progress.ownedFurniture = [...progress.ownedFurniture, piece.id];
    gift = piece.id;
  }
  let title = false;
  if (rec.solved.length === 12) {
    if (!progress.ownedTitles.includes(TWELVE_DAYS_TITLE)) {
      progress.ownedTitles = [...progress.ownedTitles, TWELVE_DAYS_TITLE];
      title = true;
    }
  }
  saveProgress(progress);
  return { bridgeys, title, gift };
}

// ---- The song -------------------------------------------------------------

const ORDINALS = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];

export function ordinal(day: number): string {
  return ORDINALS[day - 1] ?? `${day}th`;
}

/** The day's verse, Archie singing it: every gift from this day back to the partridge. */
export function verse(day: number): { opening: string; gifts: string[] } {
  const gifts: string[] = [];
  for (let d = day; d >= 1; d--) {
    const g = TWELVE_DAYS[d - 1].gift;
    gifts.push(d === 1 && day > 1 ? `and ${g}` : g);
  }
  return { opening: `On the ${ordinal(day)} day of Christmas, Archie gave to me`, gifts };
}
