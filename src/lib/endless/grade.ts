import { close, constValue, equivalentExpr, normalizeMath, parseAnswerSet, parseComplexValues, closeComplex, sameAnswer, tryParseExpr, variablesOf, evalSafe, roundTo, type AnswerSet, type Node } from "@/lib/mathexpr";
import { gcd } from "./make";
import { toEval } from "./notation";
import type { Answer } from "./types";

/**
 * Grading a typed answer.
 *
 * "form" is the verdict that makes this fair: the answer is worth the same as
 * the right one but is not finished (6/8, 2(x + 1)(x + 2) left as (2x + 2)(x + 2),
 * 1.41 for √2). It gets a note and another go, and never counts as a miss.
 */
export type Verdict = "right" | "wrong" | "form" | "unreadable";
export interface Grade {
  verdict: Verdict;
  note?: string;
}

const RIGHT: Grade = { verdict: "right" };
const WRONG: Grade = { verdict: "wrong" };
const form = (note: string): Grade => ({ verdict: "form", note });

const terms = (n: Node): Node[] => (n.t === "bin" && (n.op === "+" || n.op === "-") ? [...terms(n.a), ...terms(n.b)] : n.t === "neg" ? terms(n.a) : [n]);

/** Every factor of a product, those under a division bar set apart. */
function factors(n: Node, under = false): { n: Node; under: boolean }[] {
  if (n.t === "neg") return factors(n.a, under);
  if (n.t === "bin" && n.op === "*") return [...factors(n.a, under), ...factors(n.b, under)];
  if (n.t === "bin" && n.op === "/") return [...factors(n.a, under), ...factors(n.b, !under)];
  return [{ n, under }];
}

function walk(n: Node, see: (n: Node) => void): void {
  see(n);
  if (n.t === "bin") {
    walk(n.a, see);
    walk(n.b, see);
  } else if (n.t === "neg" || n.t === "fn") walk(n.a, see);
  else if (n.t === "root") {
    walk(n.n, see);
    walk(n.a, see);
  } else if (n.t === "logb") {
    walk(n.base, see);
    walk(n.a, see);
  }
}

/** A plain number. π parses as one too, but 36π is finished. */
const isNumber = (n: Node): boolean => (n.t === "num" && n.v !== Math.PI && n.v !== Math.E) || (n.t === "neg" && isNumber(n.a));

/** What is left to do in a constant that is worth the right amount, or null when it is finished. */
function unfinished(n: Node): string | null {
  let note: string | null = null;
  const say = (s: string) => (note ??= s);
  walk(n, (m) => {
    if (m.t === "fn" && m.name === "sqrt") {
      const v = evalSafe(m.a);
      if (Number.isInteger(v) && v > 0) {
        for (let k = 2; k * k <= v; k += 1) if (v % (k * k) === 0) say("Same value. A square number is still hiding under the root, so take it out.");
      }
    }
    if (m.t === "bin" && m.op === "^") say("Same value. Work the power out to a single number.");
    if (m.t === "bin" && m.op === "/") {
      const a = evalSafe(m.a);
      const b = evalSafe(m.b);
      let rootBelow = false;
      walk(m.b, (k) => {
        if (k.t === "fn") rootBelow = true;
      });
      if (rootBelow) say("Same value. Move the root out of the bottom of the fraction.");
      else if (Number.isInteger(a) && Number.isInteger(b) && (gcd(a, b) > 1 || Math.abs(b) === 1)) say("Same value. That fraction still reduces.");
      else if (factors(m.a).filter((f) => isNumber(f.n)).length === 1 && Number.isInteger(b)) {
        const c = evalSafe(factors(m.a).find((f) => isNumber(f.n))!.n);
        if (Number.isInteger(c) && gcd(c, b) > 1 && terms(m.a).length === 1) say("Same value. That fraction still reduces.");
      }
      // (4 + 2√3)/2: every part of the top shares a number with the bottom.
      if (terms(m.a).length > 1 && Number.isInteger(b)) {
        const parts = terms(m.a).map((t) => {
          const whole = factors(t).filter((f) => isNumber(f.n)).map((f) => evalSafe(f.n));
          return whole.reduce((x, y) => x * y, 1);
        });
        if (parts.every(Number.isInteger) && parts.reduce((x, y) => gcd(x, y), b) > 1) say("Same value. Every part of that fraction can still be divided by the same number.");
      }
    }
    if (m.t === "bin" && (m.op === "+" || m.op === "-" || m.op === "*") && isNumber(m.a) && isNumber(m.b)) say("Same value. Finish the arithmetic to one number.");
  });
  // 2√3 + 5√3 is still two like terms.
  const roots = terms(n).flatMap((t) => factors(t).filter((f) => f.n.t === "fn" && f.n.name === "sqrt").map((f) => evalSafe((f.n as { a: Node }).a)));
  if (new Set(roots).size < roots.length) say("Same value. Those roots are like terms, so combine them.");
  return note;
}

/** The constants inside a typed answer: each solution, each coordinate, each end of an inequality. */
function pieces(typed: string): string[] {
  return normalizeMath(typed)
    .toLowerCase()
    .replace(/^[[{(](.*,.*)[\]})]$/, "$1")
    .split(/,|;|\bor\b|\band\b|[<>≤≥≠=∪]/)
    .map((s) => s.trim())
    .filter((s) => s && !/^[a-z]$/.test(s));
}

function gradeSet(answer: Extract<Answer, { kind: "set" }>, typed: string): Grade {
  const got = parseAnswerSet(typed);
  if (!got) return { verdict: "unreadable", note: "I can't read that. Check for a missing parenthesis or an extra symbol." };
  const keys = [answer.text, ...(answer.alts ?? [])].map((t) => parseAnswerSet(toEval(t))).filter((k): k is AnswerSet => !!k);
  const hit = keys.find((k) => sameAnswer(got, k));
  if (!hit) {
    const key = keys[0];
    if (got.kind === "values" && key?.kind === "values" && got.values.length < key.values.length && got.values.every((v) => key.values.some((w) => close(v, w, 1e-6))))
      return form(`That one is right. There ${key.values.length - got.values.length === 1 ? "is one more answer" : "are more answers"}, so add ${key.values.length - got.values.length === 1 ? "it" : "them"} after a comma.`);
    // A boundary number with no inequality sign around it.
    if (key?.kind === "intervals" && got.kind === "values") return form("Write it as an inequality, like $x > 3$.");
    return WRONG;
  }
  const key = toEval(answer.text);
  const s = normalizeMath(typed);
  if (answer.form === "decimal" && /\//.test(s)) return form("Same value. Write it as a decimal.");
  if (answer.form === "fraction" && /\d\.\d/.test(s)) return form("Same value. Write it as a fraction.");
  if (answer.form === "scientific") {
    const m = /^(-?\d+(?:\.\d+)?)\s*[*x]\s*10\s*\^\s*\(?\s*-?\d+\s*\)?$/.exec(s);
    if (!m) return form("Same value. Write it as a number times a power of 10, like $4.5 × 10^3$.");
    const front = Math.abs(Number(m[1]));
    return front >= 1 && front < 10 ? RIGHT : form("Same value. The number in front has to be at least 1 and less than 10.");
  }
  if (/sqrt|π/.test(key) && !/sqrt|√|π|pi/i.test(s)) return form(key.includes("π") ? "Close enough in value. Leave $π$ in the answer instead of multiplying it out." : "Close enough in value. Leave the root in instead of a decimal.");
  for (const piece of pieces(typed)) {
    if (/^-?\d+ \d+\/\d+$/.test(piece)) {
      const [, n, d] = piece.match(/(\d+)\/(\d+)$/)!.map(Number);
      if (gcd(n, d) > 1) return form("Same value. The fraction part still reduces.");
      continue;
    }
    const variants = piece.includes("±") ? [piece.replace("±", "+")] : [piece];
    for (const v of variants) {
      const node = tryParseExpr(v);
      const note = node && variablesOf(node).length === 0 ? unfinished(node) : null;
      if (note) return form(note);
    }
  }
  return RIGHT;
}

/** Coefficients of a one-letter polynomial, constant first. Null when it is not one. */
export function coefficients(n: Node, v: string): number[] | null {
  const add = (a: number[], b: number[], s = 1) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + s * (b[i] ?? 0));
  const times = (a: number[], b: number[]) => {
    const out = Array(a.length + b.length - 1).fill(0);
    a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
    return out;
  };
  switch (n.t) {
    case "num":
      return [n.v];
    case "var":
      return n.name === v ? [0, 1] : null;
    case "neg": {
      const a = coefficients(n.a, v);
      return a && a.map((x) => -x);
    }
    case "bin": {
      const a = coefficients(n.a, v);
      const b = coefficients(n.b, v);
      if (!a || !b) return null;
      if (n.op === "+") return add(a, b);
      if (n.op === "-") return add(a, b, -1);
      if (n.op === "*") return times(a, b);
      if (n.op === "/") return b.length === 1 ? a.map((x) => x / b[0]) : null;
      if (b.length !== 1 || !Number.isInteger(b[0]) || b[0] < 0 || b[0] > 8) return null;
      let out = [1];
      for (let k = 0; k < b[0]; k += 1) out = times(out, a);
      return out;
    }
    default:
      return null;
  }
}

function count(n: Node, what: (n: Node) => boolean): number {
  let c = 0;
  walk(n, (m) => {
    if (what(m)) c += 1;
  });
  return c;
}

function gradeExpr(answer: Extract<Answer, { kind: "expr" }>, typed: string): Grade {
  const s = normalizeMath(typed).replace(/^[a-z]\s*\(\s*[a-z]\s*\)\s*=\s*/i, "").replace(/^[a-z](?:_\(?[a-z]\)?|\^\(?-1\)?(?:\([a-z]\))?)?\s*=\s*/i, "");
  if (/=/.test(s)) {
    const got = parseAnswerSet(typed);
    const key = parseAnswerSet(`${answer.of ?? "y"} = ${toEval(answer.text)}`);
    if (got && key && answer.of && sameAnswer(got, key)) return form(`That is the same line. Rewrite it with $${answer.of}$ alone on the left.`);
    return got ? WRONG : { verdict: "unreadable", note: "I can't read that. Check for a missing parenthesis or an extra symbol." };
  }
  const got = tryParseExpr(s);
  const key = tryParseExpr(toEval(answer.text))!;
  if (!got) return { verdict: "unreadable", note: "I can't read that. Check for a missing parenthesis or an extra symbol." };
  if (!equivalentExpr(got, key)) return WRONG;

  if (answer.form === "factored") {
    const parts: Node[] = [];
    for (const f of factors(got)) {
      if (variablesOf(f.n).length === 0) continue;
      if (f.n.t === "bin" && f.n.op === "^" && f.n.b.t === "num") for (let k = 0; k < f.n.b.v; k += 1) parts.push(f.n.a);
      else parts.push(f.n);
    }
    if (parts.length < (answer.factors ?? 2)) return form("Same value. It is not fully factored yet.");
    const letter = variablesOf(key)[0];
    for (const p of parts) {
      const cs = coefficients(p, letter);
      if (cs && cs.every((c) => Number.isInteger(c)) && cs.filter(Boolean).reduce((a, b) => gcd(a, b), 0) > 1) return form("Same value. One of those factors still has a number you can pull out.");
    }
    return RIGHT;
  }

  const bracketed = count(got, (n) => n.t === "bin" && n.op === "*" && (terms(n.a).length > 1 || terms(n.b).length > 1)) + count(got, (n) => n.t === "bin" && n.op === "^" && terms(n.a).length > 1);
  if (answer.form === "expanded") {
    if (bracketed) return form("Same value. Multiply out the parentheses.");
    if (terms(got).length > terms(key).length) return form("Same value. There are still like terms to combine.");
  }
  for (const t of terms(got)) {
    const nums = factors(t).filter((f) => isNumber(f.n));
    if (nums.filter((f) => !f.under).length > 1 || nums.filter((f) => f.under).length > 1) return form("Same value. Multiply the numbers together.");
    const [top, bottom] = [nums.find((f) => !f.under), nums.find((f) => f.under)].map((f) => (f ? Math.abs(evalSafe(f.n)) : 1));
    if (bottom > 1 && Number.isInteger(top) && Number.isInteger(bottom) && gcd(top, bottom) > 1) return form("Same value. The numbers still reduce.");
  }
  for (const v of variablesOf(key)) {
    const used = (n: Node) => count(n, (m) => m.t === "var" && m.name === v);
    if (used(got) > used(key)) return form(answer.form === "simplest" ? `Same value. $${v}$ still shows up more often than it has to.` : "Same value. There are still like terms to combine.");
  }
  const negative = (n: Node) => count(n, (m) => m.t === "bin" && m.op === "^" && evalSafe(m.b) < 0);
  if (negative(got) > negative(key)) return form("Same value. Write it with positive exponents only.");
  if (count(got, (n) => n.t === "bin" && n.op === "^" && isNumber(n.a)) > count(key, (n) => n.t === "bin" && n.op === "^" && isNumber(n.a))) return form("Same value. Work the number's power out.");
  return RIGHT;
}

export function grade(answer: Answer, typed: string): Grade {
  const s = typed.trim();
  if (!s) return { verdict: "unreadable", note: "Type an answer first." };
  switch (answer.kind) {
    case "choice":
      return s === answer.text ? RIGHT : WRONG;
    case "expr":
      return gradeExpr(answer, s);
    case "round": {
      const v = constValue(s.replace(/^[a-z]\s*[=≈]\s*/i, "").replace(/\s*(?:°|cm|m|in|ft|units?)\s*$/i, ""));
      if (v === null) return { verdict: "unreadable", note: "Type a number." };
      if (close(v, Number(answer.text), 1e-9)) return RIGHT;
      if (Math.abs(v - answer.exact) < 0.6 * Math.pow(10, -answer.places) || close(roundTo(v, answer.places), Number(answer.text), 1e-9)) return form(`Right idea. Round it to ${answer.places === 0 ? "a whole number" : answer.places === 1 ? "one decimal place" : `${answer.places} decimal places`}.`);
      return WRONG;
    }
    case "complex": {
      const got = parseComplexValues(s);
      const key = parseComplexValues(toEval(answer.text))!;
      if (!got || !got.length) return { verdict: "unreadable", note: "I can't read that. Use $i$ for the imaginary part, like $3 + 2i$." };
      if (!key.every((k) => got.some((g) => closeComplex(g, k))) || !got.every((g) => key.some((k) => closeComplex(g, k)))) {
        if (got.length < key.length && got.every((g) => key.some((k) => closeComplex(g, k)))) return form("That one is right. There is one more answer, so add it after a comma.");
        return WRONG;
      }
      if (/i\s*\^|i\s*\*?\s*i|\)\s*\(/.test(normalizeMath(s))) return form("Same value. Write it as one number plus one number times $i$.");
      return RIGHT;
    }
    default:
      return gradeSet(answer, s.replace(/°/g, ""));
  }
}
