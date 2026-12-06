// Helpers every Algebra 1 checker uses: the evaluator, comparisons and shared solvers.
const { answerIsRight } = await import("../../grading.ts");


/* ── A small evaluator: numbers, x and y, + − × ÷ /, brackets, powers, |abs|, roots ── */

export type Env = Record<string, number>;

export function evaluate(source: string, env: Env = {}): number {
  const s = source
    .replace(/[−–]/g, "-")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/³√/g, "@3")
    .replace(/⁴√/g, "@4")
    .replace(/⁵√/g, "@5")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4");
  let i = 0;
  let absDepth = 0;
  const peek = () => {
    while (s[i] === " ") i++;
    return s[i];
  };
  const fail = (why: string): never => {
    throw new Error(`${why} at ${i} in "${source}"`);
  };
  const expr = (): number => {
    let v = term();
    for (;;) {
      const c = peek();
      if (c === "+") {
        i++;
        v += term();
      } else if (c === "-") {
        i++;
        v -= term();
      } else return v;
    }
  };
  const term = (): number => {
    let v = unary();
    for (;;) {
      const c = peek();
      if (c === "*") {
        i++;
        v *= unary();
      } else if (c === "/") {
        i++;
        v /= unary();
      } else if (c !== undefined && (/[0-9.a-z(√@]/.test(c) || (c === "|" && absDepth === 0))) {
        v *= power();
      } else return v;
    }
  };
  const unary = (): number => {
    const c = peek();
    if (c === "-") {
      i++;
      return -unary();
    }
    if (c === "+") {
      i++;
      return unary();
    }
    return power();
  };
  const power = (): number => {
    const base = primary();
    if (peek() === "^") {
      i++;
      return Math.pow(base, unary());
    }
    return base;
  };
  const primary = (): number => {
    const c = peek();
    if (c === undefined) return fail("unexpected end");
    if (c === "(") {
      i++;
      const v = expr();
      if (peek() !== ")") fail("missing )");
      i++;
      return v;
    }
    if (c === "|") {
      i++;
      absDepth++;
      const v = expr();
      if (peek() !== "|") fail("missing |");
      i++;
      absDepth--;
      return Math.abs(v);
    }
    if (c === "√") {
      i++;
      return Math.sqrt(power());
    }
    if (c === "@") {
      i++;
      const n = Number(s[i]);
      i++;
      const v = power();
      return Math.sign(v) * Math.pow(Math.abs(v), 1 / n);
    }
    const num = s.slice(i).match(/^\d+(\.\d+)?|^\.\d+/);
    if (num) {
      i += num[0].length;
      return Number(num[0]);
    }
    if (/[a-z]/.test(c)) {
      i++;
      if (!(c in env)) fail(`unknown variable ${c}`);
      return env[c];
    }
    return fail(`unexpected "${c}"`);
  };
  const v = expr();
  if (peek() !== undefined) fail("trailing text");
  return v;
}

export const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
export const num = (t: string) => evaluate(t);
/** A fraction, whole number or decimal written as text, as a value. */
export const val = (t: string) => evaluate(t.trim());

/** ax² + bx + c from an expression in x. */
export function quadCoeffs(expr: string): [number, number, number] {
  const f = (x: number) => evaluate(expr, { x });
  const c = f(0);
  const a = (f(1) + f(-1) - 2 * c) / 2;
  const b = (f(1) - f(-1)) / 2;
  if (!close(f(2), a * 4 + b * 2 + c) || !close(f(-3), a * 9 - b * 3 + c)) throw new Error(`not a quadratic: ${expr}`);
  return [a, b, c];
}

/** Two expressions in x are the same polynomial. */
export function samePoly(p: string, q: string): boolean {
  return [-3, -1, 0, 1, 2, 5].every((x) => close(evaluate(p, { x }), evaluate(q, { x })));
}

/** An equation in x and y, as the line it draws: y = mx + b (or null for a vertical line). */
export function lineOf(eq: string): { m: number; b: number } | null {
  const [l, r] = eq.split("=");
  const g = (x: number, y: number) => evaluate(l, { x, y }) - evaluate(r, { x, y });
  const yAt = (x: number) => {
    const g0 = g(x, 0);
    const slope = g(x, 1) - g0;
    if (close(slope, 0)) return NaN;
    return -g0 / slope;
  };
  const y0 = yAt(0);
  const y1 = yAt(1);
  if (Number.isNaN(y0)) return null;
  return { m: y1 - y0, b: y0 };
}

export const sameLine = (a: { m: number; b: number } | null, b: { m: number; b: number } | null) =>
  !!a && !!b && close(a.m, b.m) && close(a.b, b.b);

/** The x that makes a linear equation in x true. */
export function solveLinear(left: string, right: string): number {
  const g = (x: number) => evaluate(left, { x }) - evaluate(right, { x });
  const g0 = g(0);
  const slope = g(1) - g0;
  if (!close(g(7), g0 + 7 * slope)) throw new Error(`not linear: ${left} = ${right}`);
  return -g0 / slope;
}

/** A description of a set of x-values ("x < 3", "-2 ≤ x ≤ 5", "x < -1 or x > 4"), as a test. */
export function setOf(text: string): ((x: number) => boolean) | null {
  const t = text.replace(/[−–]/g, "-").trim();
  const parts = t.split(/\s+or\s+/i);
  const tests = parts.map((part) => {
    let m = part.match(/^(-?[\d.]+)\s*(<|≤)\s*x\s*(<|≤)\s*(-?[\d.]+)$/);
    if (m) {
      const [lo, a, b, hi] = [Number(m[1]), m[2], m[3], Number(m[4])];
      return (x: number) => (a === "<" ? x > lo : x >= lo) && (b === "<" ? x < hi : x <= hi);
    }
    m = part.match(/^x\s*(<|>|≤|≥)\s*(-?[\d.]+)$/);
    if (m) {
      const [op, k] = [m[1], Number(m[2])];
      return (x: number) => (op === "<" ? x < k : op === ">" ? x > k : op === "≤" ? x <= k : x >= k);
    }
    return null;
  });
  if (tests.some((f) => !f)) return null;
  return (x: number) => tests.some((f) => f!(x));
}

export function sameSet(f: (x: number) => boolean, g: (x: number) => boolean): boolean {
  for (let x = -40; x <= 40; x += 0.25) if (f(x) !== g(x)) return false;
  return true;
}

/** Of these choices, which are right? The key must be the only one. */
export function onlyRight(p: any, isRight: (choice: string) => boolean): string | null {
  // Read each choice as the grader does: spacing is not part of the answer.
  const right = (p.choices as string[]).filter((c) => isRight(c.replace(/\s+/g, " ").trim()));
  if (right.length !== 1) return `${right.length} right choices: ${JSON.stringify(p.choices)} key ${JSON.stringify(p.answer)}`;
  if (!answerIsRight(p, right[0])) return `the right choice ${JSON.stringify(right[0])} is not the key ${JSON.stringify(p.answer)}`;
  return null;
}

export function expectAnswer(p: any, want: number): string | null {
  const got = Number(p.answer);
  if (typeof p.decimalPlaces === "number") {
    const f = 10 ** p.decimalPlaces;
    // Half up, from the exact value, the way a student rounds.
    const r = Math.round(want * f + 1e-9) / f;
    return close(got, r) ? null : `key ${got}, should be ${r}`;
  }
  return close(got, want) ? null : `key ${got}, should be ${want}`;
}

export const point = (t: string) => {
  const m = t.replace(/[−–]/g, "-").match(/^\((-?[\d.]+),\s*(-?[\d.]+)\)$/);
  return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
};

/* ── The checks, by skill. Each returns null (right), a problem found, or "unread". ── */

export type Check = (p: any) => string | null | "unread";
export const UNITS_ABBR: Record<string, string> = { pounds: "lb", ounces: "oz", feet: "ft", inches: "in", hours: "h", minutes: "min", meters: "m", centimeters: "cm", kilograms: "kg", grams: "g", yards: "yd", gallons: "gal", quarts: "qt" };


/** Word problems that are one equation in disguise: worked out from the story's numbers. Null when the prompt is not one. */
export function wordEquation(p: any): string | null | "unread" | undefined {
  let m;
  if ((m = p.prompt.match(/^(\w+) bought a video game for \$(\d+) and snacks for \$(\d+), and has \$(\d+) left\. How many dollars did \1 have before shopping\?$/))) return expectAnswer(p, +m[2] + +m[3] + +m[4]);
  if ((m = p.prompt.match(/^(\d+) friends split a dinner bill evenly\. Each of them paid \$(\d+)\. How many dollars was the whole bill\?$/))) return expectAnswer(p, +m[1] * +m[2]);
  if ((m = p.prompt.match(/^A gym charges a \$(\d+) sign-up fee plus \$(\d+) a month\. (\w+) has paid \$(\d+) in all\. How many months has \3 been a member\?$/))) {
    const months = (+m[4] - +m[1]) / +m[2];
    return Number.isInteger(months) ? expectAnswer(p, months) : "the months do not come out whole";
  }
  if ((m = p.prompt.match(/^A taxi charges \$(\d+) to start plus \$(\d+) for each mile\. A ride cost \$(\d+)\. How many miles long was the ride\?$/))) {
    const miles = (+m[3] - +m[1]) / +m[2];
    return Number.isInteger(miles) ? expectAnswer(p, miles) : "the miles do not come out whole";
  }
  if ((m = p.prompt.match(/^A rectangle's length is (\d+) cm more than twice its width\. Its perimeter is (\d+) cm\. What is its width, in cm\?$/))) return expectAnswer(p, (+m[2] / 2 - +m[1]) / 3);
  if ((m = p.prompt.match(/^The sum of three consecutive integers is (-?\d+)\. What is the (smallest|largest) of the three\?$/))) {
    const n = (+m[1] - 3) / 3;
    if (!Number.isInteger(n)) return "no three consecutive integers have that sum";
    return expectAnswer(p, m[2] === "smallest" ? n : n + 2);
  }
  if ((m = p.prompt.match(/^Phone plan A costs \$(\d+) a month plus \$(\d+) per GB of data\. Plan B costs \$(\d+) a month plus \$(\d+) per GB\. For how many GB do the plans cost the same\?$/))) return expectAnswer(p, (+m[3] - +m[1]) / (+m[2] - +m[4]));
  return undefined;
}

/** A word problem if it is one, else an equation or an error to find. (wordEquation's null means right, so ?? will not do.) */
export function wordOrLinear(p: any): string | null | "unread" {
  const w = wordEquation(p);
  return w === undefined ? linearOrError(p) : w;
}

export function linearOrError(p: any): string | null | "unread" {
  if (p.type === "error-analysis") {
    const m = p.prompt.match(/^Find the error in this solution of (.*) = (-?\d+)\.$/);
    if (!m) return "unread";
    const x = solveLinear(m[1], m[2]);
    // Each step before the mistake is true of the real solution; the marked one is not.
    const stepTrue = (s: string) => {
      const [l, r] = s.split("=");
      try {
        return close(evaluate(l, { x }), evaluate(r, { x }));
      } catch {
        return false;
      }
    };
    const firstFalse = p.steps.findIndex((s: string) => !stepTrue(s));
    return firstFalse === p.wrongStepIndex ? null : `the first false step is ${firstFalse}, the key says ${p.wrongStepIndex}`;
  }
  if (p.type === "step-order") {
    const m = p.prompt.match(/^Order the steps to solve (.*) = (-?\d+):$/);
    if (!m) return "unread";
    const x = solveLinear(m[1], m[2]);
    const last = p.steps[p.correctOrder[p.correctOrder.length - 2]];
    return last.includes(`x = ${x}`) ? null : `the order does not reach x = ${x}`;
  }
  const m = p.prompt.match(/^Solve for x: (.*) = (-?\d+)$/) ?? p.prompt.match(/^Solve for x: (.*) = (.*)$/);
  if (!m) return "unread";
  return expectAnswer(p, solveLinear(m[1], m[2]));
}

export function systemCheck(p: any): string | null | "unread" {
  const m = p.prompt.match(/^Solve: (.*) and (.*)\. (?:What is (x|y)\?|(Write the solution as a point \(x, y\)\.|Find x and y, one at a time\.))$/);
  if (!m) return "unread";
  const eqs = [m[1], m[2]].map((e) => {
    const [l, r] = e.split("=");
    const g = (x: number, y: number) => evaluate(l, { x, y }) - evaluate(r, { x, y });
    const c0 = g(0, 0);
    return { a: g(1, 0) - c0, b: g(0, 1) - c0, c: -c0 };
  });
  const [e1, e2] = eqs;
  const det = e1.a * e2.b - e2.a * e1.b;
  if (close(det, 0)) return "the system has no single solution";
  const x = (e1.c * e2.b - e2.c * e1.b) / det;
  const y = (e1.a * e2.c - e2.a * e1.c) / det;
  if (m[4]) {
    // Both values, as a point, and the card has to ask for it the way it says it does.
    const key = point(String(p.answer));
    if (!key) return `key ${p.answer} is not a point`;
    if (p.answerForm !== (m[4].startsWith("Write") ? "point" : "point-steps")) return "the answer form does not match the question";
    return close(key.x, x) && close(key.y, y) ? null : `key ${p.answer}, should be (${x}, ${y})`;
  }
  return expectAnswer(p, m[3] === "x" ? x : y);
}

export function expandCheck(p: any): string | null | "unread" {
  const m = p.prompt.match(/^Expand (.*)$/);
  if (!m) return "unread";
  return onlyRight(p, (c) => samePoly(c, m[1]));
}

export function factorCheck(p: any): string | null | "unread" {
  const m = p.prompt.match(/^Factor (?:completely: )?(.*)$/);
  if (!m) return "unread";
  return onlyRight(p, (c) => c !== "Cannot factor" && samePoly(c, m[1]));
}

export function rootCheck(p: any): string | null | "unread" {
  let m;
  if ((m = p.prompt.match(/^Solve (.*) = 0\. What is the (smaller|larger|positive|negative|nonzero) root\?$/))) {
    const roots: number[] = [];
    for (let x = -60; x <= 60; x++) if (close(evaluate(m[1], { x }), 0)) roots.push(x);
    if (roots.length !== 2) return `${roots.length} whole roots`;
    const [lo, hi] = [Math.min(...roots), Math.max(...roots)];
    const want = { smaller: lo, larger: hi, positive: hi, negative: lo, nonzero: roots.find((r) => r !== 0) }[m[2] as "smaller"];
    if (m[2] === "positive" && hi <= 0) return "no positive root";
    if (m[2] === "negative" && lo >= 0) return "no negative root";
    if (m[2] === "nonzero" && !roots.includes(0)) return "no zero root to set aside";
    return expectAnswer(p, want!);
  }
  return "unread";
}

