import { close, constValue } from "@/lib/mathexpr";
import { getTopic } from "./index";
import { toTex } from "./notation";
import type { Dealt } from "./types";

/**
 * The chat beside a worked problem.
 *
 * The steps on the page are already right: a generator made them and the
 * tests hold them to it. So the chat's job is words, and everything here
 * keeps it to that: the model is handed the exact problem and steps, its
 * arithmetic is checked before a student sees it (falseMath), and with no
 * model at all localReply answers from the same steps.
 *
 * Replies are plain text with TeX inside $...$, whoever wrote them.
 */

/** Page prose ($...$ in our own notation) as chat text ($...$ in TeX). */
export const proseToTex = (text: string): string => text.replace(/\$([^$]+)\$/g, (_m, m: string) => `$${plainTex(m)}$`);

/** TeX with no ink classes, which only the sheet knows how to draw. */
export const plainTex = (math: string): string => toTex(math.replace(/\[\[|\]\]/g, ""));

/** The problem and its working, the way the model reads it. */
export function sheetText(p: Dealt): string {
  const topic = getTopic(p.topic)!;
  return [
    `Topic: ${topic.title}. The idea: ${topic.idea}`,
    `Problem: ${proseToTex(p.ask)} ${p.math.map((m) => `$${plainTex(m)}$`).join(" and ")}${p.fig ? ` Picture: ${p.fig.alt}.` : ""}`,
    `Answer: $${plainTex(p.answer.text)}$`,
    ...p.steps.map((s, i) => `Step ${i + 1}: ${proseToTex(s.do)}. ${s.lines.map((l) => `$${plainTex(l)}$`).join(" then ")}. Why: ${proseToTex(s.why)}`),
  ].join("\n");
}

// --- Checking what a model says ---------------------------------------------

/** Simple TeX as something lib/mathexpr can work out, or null when it is more than numbers. */
function numeric(tex: string): string | null {
  let s = tex.replace(/\\(?:left|right|,|;|!|quad)/g, "").replace(/\\[td]?frac\{([^{}]*)\}\{([^{}]*)\}/g, "(($1)/($2))");
  s = s.replace(/\\sqrt\{([^{}]*)\}/g, "sqrt($1)").replace(/\\(?:times|cdot)/g, "*").replace(/\\div/g, "/").replace(/\^\{([^{}]*)\}/g, "^($1)");
  s = s.replace(/[{}]/g, "").trim();
  return s && /^[\d\s+\-*/^().]+$/.test(s.replace(/sqrt/g, "")) ? s : null;
}

/**
 * The first arithmetic in a reply that is false, like $6 \times 7 = 48$, or
 * null. Only plain numbers are judged: 3x = 12 is a statement about x.
 */
export function falseMath(reply: string): string | null {
  for (const [, tex] of reply.matchAll(/\$([^$]+)\$/g)) {
    const sides = tex.split("=");
    if (sides.length < 2) continue;
    const values = sides.map((s) => {
      const n = numeric(s);
      return n === null ? null : constValue(n);
    });
    for (let i = 1; i < values.length; i += 1) {
      const [a, b] = [values[i - 1], values[i]];
      if (a !== null && b !== null && !close(a, b, 1e-6)) return tex;
    }
  }
  return null;
}

/** One way to write math in a reply, whichever of TeX's four a model picked. */
export function oneMathStyle(text: string): string {
  return text
    .replace(/\\\[([\s\S]*?)\\\]/g, (_m, t: string) => `$${t.trim()}$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_m, t: string) => `$${t.trim()}$`)
    .replace(/\$\$([\s\S]*?)\$\$/g, (_m, t: string) => `$${t.trim()}$`);
}

// --- With no model ------------------------------------------------------------

const TERMS: [RegExp, string][] = [
  [/\bcoefficient/, "A coefficient is the number multiplying a letter. In $7x$ the coefficient is $7$. A letter with no number in front has a coefficient of $1$."],
  [/\bconstant/, "A constant is a plain number with no letter attached, like the $5$ in $3x + 5$. It never changes, whatever $x$ is."],
  [/\bvariable/, "A variable is a letter standing in for a number you do not know yet."],
  [/\blike terms?/, "Like terms have exactly the same letters with the same exponents, so they can be counted together: $3x + 5x = 8x$. $3x$ and $5x^2$ are not like terms."],
  [/\bdistribut/, "Distributing means multiplying the number outside by every term inside: $3(x + 4) = 3x + 12$."],
  [/\breciprocal|\bflip/, "The reciprocal of a fraction is that fraction flipped over. The reciprocal of $\\frac{2}{3}$ is $\\frac{3}{2}$, and multiplied together they make $1$."],
  [/\bcommon denominator/, "A common denominator is a bottom number both fractions can share. For $\\frac{1}{4}$ and $\\frac{1}{6}$ it is $12$, because both $4$ and $6$ go into it."],
  [/\bdenominator/, "The denominator is the bottom of a fraction. It says what size the pieces are."],
  [/\bnumerator/, "The numerator is the top of a fraction. It counts how many pieces there are."],
  [/\bgcf|\bgreatest common/, "The greatest common factor is the biggest number that divides evenly into both. For $12$ and $18$ it is $6$."],
  [/\bfactor/, "Factoring is multiplying backwards. You start with the answer, like $x^2 + 5x + 6$, and find what was multiplied to make it: $(x + 2)(x + 3)$."],
  [/\bexponent|\bpower/, "An exponent counts how many copies of the base get multiplied. $x^3$ is $x \\cdot x \\cdot x$."],
  [/\bslope/, "Slope is how much $y$ changes each time $x$ goes up by $1$. It is rise over run."],
  [/\bintercept/, "An intercept is where a graph crosses an axis. On the $y$-axis $x$ is $0$, and on the $x$-axis $y$ is $0$."],
  [/\bvertex/, "The vertex is the turning point of a parabola, its very top or very bottom."],
  [/\bdiscriminant/, "The discriminant is $b^2 - 4ac$, the part under the root in the quadratic formula. Positive means two real answers, zero means one, negative means none."],
  [/\bperfect square/, "A perfect square is what you get by multiplying a whole number by itself: $1, 4, 9, 16, 25$ and so on."],
  [/\bhypotenuse/, "The hypotenuse is the longest side of a right triangle, the one across from the right angle."],
  [/\bradian/, "A radian is another unit for angles. $\\pi$ radians is the same turn as $180^{\\circ}$."],
  [/\blog(?:arithm)?s?\b/, "A log asks for an exponent. $\\log_2(8)$ asks what power of $2$ makes $8$, and that is $3$."],
];

const stepIn = (q: string, count: number): number | null => {
  const n = Number(/\bstep\s*#?\s*(\d+)/.exec(q)?.[1] ?? NaN);
  return n >= 1 && n <= count ? n - 1 : null;
};

/** An answer from the sheet itself. `step` is the one the student tapped, from 0. */
export function localReply(p: Dealt, step: number | null, question: string): string {
  const q = question.toLowerCase();
  const topic = getTopic(p.topic)!;
  const n = stepIn(q, p.steps.length) ?? step;
  if (/\b(?:what(?:'?s| is| are| does)|define|meaning|mean)\b/.test(q)) {
    const term = TERMS.find(([re]) => re.test(q));
    if (term) return term[1];
  }
  if (/\b(?:check|sure|correct|prove)\b/.test(q) && p.answer.kind === "set") {
    return `Put the answer, $${plainTex(p.answer.text)}$, back into the problem you started with. If both sides come out true, it is right.`;
  }
  if (/\b(?:start|first|begin|know where)\b/.test(q)) {
    return `${proseToTex(topic.idea)} So the first move here is: ${lower(proseToTex(p.steps[0].do))}. ${proseToTex(p.steps[0].why)}`;
  }
  if (n !== null) {
    const s = p.steps[n];
    const before = n > 0 ? p.steps[n - 1].lines.at(-1)! : p.math.at(-1);
    return `${before ? `Going into step ${n + 1} you have $${plainTex(before)}$. ` : ""}${proseToTex(s.do)}, and it becomes $${plainTex(s.lines.at(-1)!)}$. ${proseToTex(s.why)}`;
  }
  return `The idea behind this type: ${proseToTex(topic.idea)} Tap any step on the sheet and I can go through that one.`;
}

const lower = (s: string): string => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
