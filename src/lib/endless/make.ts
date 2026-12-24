import type { Problem, Rng, Step } from "./types";

/** Seeded numbers (mulberry32): a topic, a kind and a seed always make the same problem. */
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  return {
    int,
    nz: (lo, hi) => {
      let n = 0;
      while (n === 0) n = int(lo, hi);
      return n;
    },
    pick: (list) => list[Math.floor(next() * list.length)],
    chance: (p) => next() < p,
  };
}

export const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

/** Decimals without floating point dust. */
export const num = (n: number): string => String(Number(n.toFixed(8)));

/** A negative number in parentheses, for a place where a bare minus would run into a sign. */
export const par = (n: number): string => (n < 0 ? `(${num(n)})` : num(n));

/** "+ 5" or "- 5", for the middle of a line. */
export const plus = (n: number): string => (n < 0 ? `- ${num(-n)}` : `+ ${num(n)}`);

/** n/d in lowest terms: "3/4", "-3/4", "5". */
export function frac(n: number, d: number): string {
  const g = gcd(n, d) || 1;
  const s = n * d < 0 ? "-" : "";
  const a = Math.abs(n / g);
  const b = Math.abs(d / g);
  return b === 1 ? `${a === 0 ? "" : s}${a}` : `${s}${a}/${b}`;
}

/** A number or a fraction in front of a letter: "3x", "-x", "{2/3}x". */
export function coef(n: number, letter: string, d = 1): string {
  const f = frac(n, d);
  if (!f.includes("/")) return f === "1" ? letter : f === "-1" ? `-${letter}` : `${f}${letter}`;
  return f.startsWith("-") ? `-{${f.slice(1)}}${letter}` : `{${f}}${letter}`;
}

/** A sum of terms in order, zeros dropped: poly([1, -5, 6]) is "x^2 - 5x + 6". */
export function poly(coefs: number[], v = "x"): string {
  const top = coefs.length - 1;
  let out = "";
  coefs.forEach((c, k) => {
    if (c === 0) return;
    const e = top - k;
    const body = e === 0 ? num(Math.abs(c)) : `${Math.abs(c) === 1 ? "" : num(Math.abs(c))}${v}${e === 1 ? "" : `^${e}`}`;
    out += out ? ` ${c < 0 ? "-" : "+"} ${body}` : `${c < 0 ? "-" : ""}${body}`;
  });
  return out || "0";
}

/** ax + b, ready to put anywhere. */
export const lin = (a: number, b: number, v = "x"): string => poly([a, b], v);

export const mul = (p: number[], q: number[]): number[] => {
  const out = Array(p.length + q.length - 1).fill(0);
  p.forEach((a, i) => q.forEach((b, j) => (out[i + j] += a * b)));
  return out;
};

/** 72 is 36 × 2: the largest square inside n, as [6, 2]. */
export function splitRoot(n: number): [number, number] {
  let k = Math.floor(Math.sqrt(n));
  while (n % (k * k) !== 0) k -= 1;
  return [k, n / (k * k)];
}

/** a√b written the finished way: "6sqrt(2)", "sqrt(3)", "5". */
export function root(a: number, b: number): string {
  if (b === 1) return num(a);
  return `${a === 1 ? "" : a === -1 ? "-" : num(a)}sqrt(${b})`;
}

/** 360 as 2^3 × 3^2 × 5. */
export function primes(n: number): string {
  const out: string[] = [];
  let m = n;
  for (let p = 2; p * p <= m; p += 1) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e += 1;
    }
    if (e) out.push(e === 1 ? `${p}` : `${p}^${e}`);
  }
  if (m > 1) out.push(`${m}`);
  return out.join(" × ");
}

export const step = (doing: string, lines: string | string[], why: string): Step => ({ do: doing, lines: Array.isArray(lines) ? lines : [lines], why });

/** "Subtract 5 from both sides", with the line it is written on and the line it leaves. */
export function moveConstant(left: string, b: number, right: number, leftAfter: string, rel = "="): Step {
  const n = Math.abs(b);
  const op = b > 0 ? "-" : "+";
  return step(
    b > 0 ? `Subtract $${n}$ from both sides` : `Add $${n}$ to both sides`,
    [`${left} [[${op} ${n}]] ${rel} ${num(right)} [[${op} ${n}]]`, `${leftAfter} ${rel} ${num(right - b)}`],
    b > 0
      ? `The $+ ${n}$ is in the way of $x$. Subtracting $${n}$ cancels it, and doing the same to the other side **keeps the two sides balanced**.`
      : `The $- ${n}$ is in the way of $x$. Adding $${n}$ cancels it, and doing the same to the other side **keeps the two sides balanced**.`
  );
}

/** "Divide both sides by 3". The answer may be a fraction. */
export function divideBy(a: number, right: number, v = "x", rel = "=", relAfter = rel): Step {
  const flips = a < 0 && rel !== "=";
  if (a === -1)
    return step(
      flips ? "Multiply both sides by $-1$ and flip the sign" : "Multiply both sides by $-1$",
      `${v} ${relAfter} ${num(-right)}`,
      flips
        ? `$-${v}$ is $-1$ times $${v}$. Multiplying an inequality by a negative number reverses which side is bigger, so **the sign flips**.`
        : `$-${v}$ is $-1$ times $${v}$, so multiplying by $-1$ leaves $${v}$ alone. **The other side changes sign too**.`
    );
  return step(
    flips ? `Divide both sides by $${a}$ and flip the sign` : `Divide both sides by $${a}$`,
    [`{${num(a)}${v}}/{[[${num(a)}]]} ${relAfter} {${num(right)}}/{[[${num(a)}]]}`, `${v} ${relAfter} ${frac(right, a)}`],
    flips
      ? `$${num(a)}${v}$ means $${num(a)}$ times $${v}$, and dividing undoes that. Dividing an inequality by a negative number reverses which side is bigger, so **the sign flips**.`
      : `$${num(a)}${v}$ means $${num(a)}$ times $${v}$. Dividing by $${num(a)}$ **undoes the multiplying** and leaves $${v}$ by itself.`
  );
}

export const FLIP: Record<string, string> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };

/** Keeps drawing numbers until they make a good problem. */
export function until<T>(draw: () => T, good: (t: T) => boolean): T {
  for (let k = 0; k < 500; k += 1) {
    const t = draw();
    if (good(t)) return t;
  }
  throw new Error("no numbers fit this kind of problem");
}

export const solveFor = (math: string, text: string, steps: Step[], extra: Partial<Problem> = {}): Problem => ({
  ask: "Solve for $x$.",
  math: [math],
  answer: { kind: "set", text },
  steps,
  check: "solve",
  ...extra,
});

export const TWO_ANSWERS = "Two answers? Put a comma between them.";
