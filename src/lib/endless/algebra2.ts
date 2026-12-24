import { coef, divideBy, frac, gcd, lin, moveConstant, mul, num, par, plus, poly, root, solveFor, splitRoot, step, until } from "./make";
import type { Problem, Step, Topic } from "./types";

const c = "algebra-2" as const;
const T = (n: number, v: string) => `${n < 0 ? "-" : "+"} ${coef(Math.abs(n), v)}`;
const bin = (b: number, a = 1) => `(${lin(a, b)})`;

const rewrite = (ask: string, math: string, text: string, form: "expanded" | "simplest" | "factored", steps: Step[], extra: Partial<Problem> = {}, factors?: number): Problem => ({
  ask,
  math: [math],
  answer: { kind: "expr", text, form, ...(factors ? { factors } : {}) },
  steps,
  check: "same",
  ...extra,
});

/** a + bi, written the finished way. */
function comp(a: number, b: number): string {
  const im = Math.abs(b) === 1 ? "i" : `${Math.abs(b)}i`;
  if (!b) return num(a);
  if (!a) return `${b < 0 ? "-" : ""}${im}`;
  return `${a} ${b < 0 ? "-" : "+"} ${im}`;
}

const ROOTS = { typing: "Leave roots in your answer. You can type $±$.", keys: ["±"] };
const COMPLEX = { typing: "Use $i$ for the imaginary part.", keys: ["i", "+", "±"], check: "none" as const };
const LOGS = [[2, 3], [2, 4], [2, 5], [2, 6], [3, 2], [3, 3], [3, 4], [4, 2], [4, 3], [5, 2], [5, 3], [6, 2], [7, 2], [10, 2], [10, 3], [9, 2]] as const;

/** (p ± q√m)/d with everything that divides out divided out. */
function rootsText(p: number, q: number, m: number, d: number, tail = ""): string {
  const g = gcd(gcd(p, q), d);
  const [P, Q, D] = [p / g, q / g, d / g];
  const r = (Q === 1 ? "" : `${Q}`) + (tail && m === 1 ? "i" : m === 1 ? "1" : `${tail}sqrt(${m})`);
  const body = P === 0 ? `±${r}` : `${P} ± ${r}`;
  return D === 1 ? body : `{${body}}/${D}`;
}

export const ALGEBRA_2: Topic[] = [
  {
    id: "completing-the-square",
    course: c,
    unit: "Quadratics",
    title: "Completing the square",
    idea: "Add **the square of half the middle number**, and the left side becomes a perfect square.",
    kinds: {
      solve: (r) => {
        const [h, n] = until(() => [r.nz(-6, 6), r.int(2, 30)], ([, m]) => splitRoot(m)[1] !== 1);
        const [k, m] = splitRoot(n);
        const [b, C] = [-2 * h, h * h - n];
        const text = `x = ${h} ± ${root(k, m)}`;
        return solveFor(`${poly([1, b, C])} = 0`, text, [
          step(C > 0 ? `Subtract $${C}$ from both sides` : C < 0 ? `Add $${-C}$ to both sides` : "Leave the right side at zero", `${poly([1, b, 0])} = ${-C}`, "Clear some room on the left. The next step needs to **put a better number there**."),
          step(`Add $${h * h}$ to both sides`, `${poly([1, b, 0])} [[+ ${h * h}]] = ${-C} [[+ ${h * h}]]`, `Take **half of** $${b}$, which is $${b / 2}$, and **square it**. That is the number that makes a perfect square.`),
          step("Write the left side as a square", `(${lin(1, -h)})^2 = ${n}`, `It always factors with **half the middle number**, $${b / 2}$.`),
          step("Take the square root of both sides", `${lin(1, -h)} = [[±]] ${root(k, m)}`, k > 1 ? `$sqrt(${n}) = ${root(k, m)}$. Keep **both the plus and the minus**.` : "Keep **both the plus and the minus**."),
          step("Get $x$ alone", text, h > 0 ? `Add $${h}$ to both sides.` : `Subtract $${-h}$ from both sides.`),
        ], { ...ROOTS, ask: "Solve for $x$ **by completing the square**." });
      },
    },
  },
  {
    id: "quadratic-formula-radicals",
    course: c,
    unit: "Quadratics",
    title: "Quadratic formula with radicals",
    idea: "Put a, b and c into the formula, **simplify the root**, then **reduce the whole fraction**.",
    kinds: {
      real: (r) => {
        const [A, B, C] = until(() => [r.int(1, 3), r.nz(-8, 8), r.nz(-7, 7)], ([p, q, s]) => {
          const D = q * q - 4 * p * s;
          return D > 0 && splitRoot(D)[1] !== 1 && gcd(gcd(p, q), s) === 1;
        });
        const D = B * B - 4 * A * C;
        const [k, m] = splitRoot(D);
        const text = `x = ${rootsText(-B, k, m, 2 * A)}`;
        const reduces = gcd(gcd(B, k), 2 * A) > 1;
        return solveFor(`${poly([A, B, C])} = 0`, text, [
          step("Read off the numbers", `a = ${A}, "  " b = ${B}, "  " c = ${C}`, "Each one **takes the sign in front of it**."),
          step("Put them into the formula", `x = {-${par(B)} ± sqrt((${B})^2 - 4(${A})(${C}))}/{2(${A})}`, "The formula is $x = {-b ± sqrt(b^2 - 4ac)}/{2a}$."),
          step("Work out what is under the root", `x = {${-B} ± sqrt(${D})}/${2 * A}`, `$(${B})^2 - 4(${A})(${C}) = ${D}$. Watch the signs: **subtracting a negative adds**.`),
          ...(k > 1 ? [step("Simplify the root", `x = {${-B} ± ${root(k, m)}}/${2 * A}`, `$${D} = ${k * k} × ${m}$, and $sqrt(${k * k}) = ${k}$.`)] : []),
          ...(reduces ? [step("Reduce every part", text, `$${gcd(gcd(B, k), 2 * A)}$ divides all three numbers. You can only cancel if it divides **both terms on top**.`)] : []),
        ], ROOTS);
      },
      complex: (r) => {
        const [A, B, C] = until(() => [r.int(1, 2), 2 * r.nz(-4, 4), r.int(2, 20)], ([p, q, s]) => q * q - 4 * p * s < 0 && gcd(gcd(p, q), s) === 1);
        const D = B * B - 4 * A * C;
        const [k, m] = splitRoot(-D);
        const text = `x = ${rootsText(-B, k, m, 2 * A, "i")}`;
        return solveFor(`${poly([A, B, C])} = 0`, text, [
          step("Put the numbers into the formula", `x = {-${par(B)} ± sqrt((${B})^2 - 4(${A})(${C}))}/{2(${A})}`, `Here $a = ${A}$, $b = ${B}$ and $c = ${C}$.`),
          step("Work out what is under the root", `x = {${-B} ± sqrt(${D})}/${2 * A}`, "It is negative, so there are **no real answers**. The answers use $i$."),
          step("Take out $i$ and simplify", `x = {${-B} ± ${k === 1 ? "" : k}i${m === 1 ? "" : `sqrt(${m})`}}/${2 * A}`, `$sqrt(-1) = i$, so $sqrt(${D}) = i sqrt(${-D})$${k > 1 ? `, and $sqrt(${-D}) = ${root(k, m)}$` : ""}.`),
          step("Reduce every part", text, "Divide **each term on top** by the bottom."),
        ], { ask: "Solve for $x$. Include **complex solutions**.", answer: { kind: "complex", text }, ...COMPLEX });
      },
    },
  },
  {
    id: "discriminant",
    course: c,
    unit: "Quadratics",
    title: "The discriminant",
    idea: "b² - 4ac tells you **how many real answers there are** before you solve anything.",
    kinds: {
      count: (r) => {
        const options = ["Two real solutions", "One real solution", "No real solutions"];
        const want = r.int(0, 2);
        const [A, B, C] = until(() => {
          if (want === 1) {
            const [p, q] = [r.int(1, 4), r.nz(-6, 6)];
            return [p * p, 2 * p * q, q * q];
          }
          return [r.int(1, 5), r.nz(-9, 9), r.nz(-9, 9)];
        }, ([p, q, s]) => Math.sign(q * q - 4 * p * s) === [1, 0, -1][want]);
        const D = B * B - 4 * A * C;
        return {
          ask: "How many **real** solutions does the equation have?",
          math: [`${poly([A, B, C])} = 0`],
          answer: { kind: "choice", text: options[want], options },
          check: "none",
          steps: [
            step("Put the numbers into $b^2 - 4ac$", `(${B})^2 - 4(${A})(${C})`, "This is **the part under the root** in the quadratic formula. It decides everything."),
            step("Work it out", `${B * B} ${plus(-4 * A * C)} = ${D}`, "**Square first**, then the multiplying."),
            step("Read the sign", `${D} ${D > 0 ? ">" : D < 0 ? "<" : "="} 0`, D > 0 ? "A positive number has two square roots, so there are **two real solutions**." : D < 0 ? "A negative number has no real square root, so there are **no real solutions**." : "The root of zero is zero, so plus and minus give the same answer: **one real solution**."),
          ],
        };
      },
    },
  },
  {
    id: "vertex-form",
    course: c,
    unit: "Quadratics",
    title: "Writing vertex form",
    idea: "Complete the square and the vertex is sitting **in plain sight**: a(x - h)² + k.",
    kinds: {
      write: (r) => {
        const [h, k] = [r.nz(-7, 7), r.nz(-12, 12)];
        const text = `(${lin(1, -h)})^2 ${plus(k)}`;
        const C = h * h + k;
        return {
          ask: "Write the quadratic in vertex form **by completing the square**.",
          math: [`y = ${poly([1, -2 * h, C])}`],
          answer: { kind: "expr", text, form: "simplest", of: "y" },
          typing: "Start with $y =$.",
          keys: ["y", "=", "x", "(", ")", "+"],
          check: "none",
          steps: [
            step("Square half of the middle number", `(${-2 * h} ÷ 2)^2 = (${-h})^2 = ${h * h}`, "That is the number that makes **a perfect square** with the first two terms."),
            step("Add it and take it away again", `y = (${poly([1, -2 * h, h * h])}) [[- ${h * h}]] ${plus(C)}`, "Adding and subtracting the same number **changes nothing**. It only lets you group a perfect square."),
            step("Factor the square and combine the rest", `y = ${text}`, `The vertex is $(${h}, ${k})$.`),
          ],
        };
      },
    },
  },
  {
    id: "complex-numbers",
    course: c,
    unit: "Complex numbers",
    title: "Adding and multiplying complex numbers",
    idea: "**Treat i like a letter**, then remember that **i² is -1**.",
    kinds: {
      multiply: (r) => {
        const [a, b, k, d] = [r.nz(-6, 7), r.nz(-6, 6), r.nz(-6, 7), r.nz(-6, 6)];
        const [re, im] = [a * k - b * d, a * d + b * k];
        return {
          ask: "Multiply. Write the answer as $a + bi$.",
          math: [`(${comp(a, b)})(${comp(k, d)})`],
          answer: { kind: "complex", text: comp(re, im) },
          ...COMPLEX,
          steps: [
            step("Multiply every pair", `${a * k} ${T(a * d, "i")} ${T(b * k, "i")} ${T(b * d, "i^2")}`, "Same as multiplying two binomials: **four products**."),
            step("Replace $i^2$ with $-1$", `${a * k} ${T(a * d, "i")} ${T(b * k, "i")} [[${plus(-b * d)}]]`, "$i$ is the square root of $-1$, so **squaring it gives $-1$**. That flips the sign of the last term."),
            step("Combine", comp(re, im), "Real parts together, $i$ parts together."),
          ],
        };
      },
      subtract: (r) => {
        const [a, b, k, d] = until(() => [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)], ([p, q, s, t]) => q !== t && p !== s);
        return {
          ask: "Simplify. Write the answer as $a + bi$.",
          math: [`(${comp(a, b)}) - (${comp(k, d)})`],
          answer: { kind: "complex", text: comp(a - k, b - d) },
          ...COMPLEX,
          steps: [
            step("Change both signs in the second number", `${comp(a, b)} [[${plus(-k)} ${T(-d, "i")}]]`, "The minus sign in front applies to **the whole group**."),
            step("Combine", comp(a - k, b - d), "Real parts together, $i$ parts together. **They never mix.**"),
          ],
        };
      },
    },
  },
  {
    id: "powers-of-i",
    course: c,
    unit: "Complex numbers",
    title: "Powers of i",
    idea: "The powers of i **repeat every four**: i, -1, -i, 1.",
    kinds: {
      power: (r) => {
        const n = r.int(9, 75);
        const k = n % 4;
        const text = ["1", "i", "-1", "-i"][k];
        return {
          ask: "Simplify.",
          math: [`i^${n}`],
          answer: { kind: "complex", text },
          ...COMPLEX,
          steps: [
            step("Divide the exponent by $4$", `${n} = 4 × ${Math.floor(n / 4)} + ${k}`, "$i^4 = 1$, so every group of four **can be thrown away**."),
            step("Keep only the remainder", `i^${n} = i^${k}`, `The $${Math.floor(n / 4)}$ groups of four each multiply to $1$.`),
            step("Read it from the cycle", `i^${k} = ${text}`, "The cycle is $i^0 = 1$, $i^1 = i$, $i^2 = -1$, $i^3 = -i$."),
          ],
        };
      },
    },
  },
  {
    id: "polynomial-division",
    course: c,
    unit: "Polynomials",
    title: "Dividing polynomials",
    idea: "Synthetic division: **bring down, multiply, add, repeat**.",
    kinds: {
      synthetic: (r) => {
        const [p, a, b, d] = [r.nz(-5, 5), r.int(1, 3), r.nz(-6, 6), r.nz(-8, 8)];
        const [A, B, C, D] = mul([1, -p], [a, b, d]);
        return rewrite("Divide.", `{${poly([A, B, C, D])}}/{${lin(1, -p)}}`, poly([a, b, d]), "expanded", [
          step("Set up synthetic division", `"use" ${p} "with" ${A}, ${B}, ${C}, ${D}`, `$${lin(1, -p)} = 0$ when $x = ${p}$, so $${p}$ goes outside. The list is **every number in front**, with a $0$ for any missing power.`),
          step("Bring down the first number", `[[${a}]]`, "It starts the answer."),
          step(`Multiply by $${p}$, then add`, [`${B} + (${p})(${a}) = [[${b}]]`, `${C} + (${p})(${b}) = [[${d}]]`, `${D} + (${p})(${d}) = [[0]]`], "Each result goes under the next number. The last one is **the remainder**, and $0$ means it divides evenly."),
          step("Read off the answer", poly([a, b, d]), "The powers start **one lower** than the original, because you divided by an $x$."),
        ]);
      },
    },
  },
  {
    id: "remainder-theorem",
    course: c,
    unit: "Polynomials",
    title: "Remainder theorem",
    idea: "The remainder when you divide by x - c is **just the polynomial at c**.",
    kinds: {
      find: (r) => {
        const [p, a, b, k, d] = [r.pick([-3, -2, -1, 1, 2, 3]), r.int(1, 3), r.nz(-5, 5), r.nz(-6, 6), r.nz(-9, 9)];
        const v = a * p ** 3 + b * p * p + k * p + d;
        return {
          ask: "Find the remainder of the division.",
          math: [`(${poly([a, b, k, d])}) ÷ (${lin(1, -p)})`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step("Find what makes the divisor zero", `x = ${p}`, `$${lin(1, -p)} = 0$ there. The part that divides evenly becomes zero too, so **only the remainder is left**.`),
            step("Put it into the polynomial", `${a === 1 ? "" : a}(${p})^3 ${b < 0 ? "-" : "+"} ${Math.abs(b)}(${p})^2 ${k < 0 ? "-" : "+"} ${Math.abs(k)}(${p}) ${plus(d)}`, "No long division needed."),
            step("Work it out", `${a * p ** 3} ${plus(b * p * p)} ${plus(k * p)} ${plus(d)} = ${v}`, v === 0 ? "A remainder of $0$ means the divisor **is a factor**." : "**Powers first**, then multiply, then add in order."),
          ],
        };
      },
    },
  },
  {
    id: "factoring-cubes",
    course: c,
    unit: "Polynomials",
    title: "Sum and difference of cubes",
    idea: "a³ ± b³ = (a ± b)(a² ∓ ab + b²).",
    kinds: {
      cubes: (r) => {
        const [a, b] = until(() => [r.int(1, 4), r.nz(-6, 6)], ([p, q]) => gcd(p, q) === 1 && Math.abs(q) > 1);
        const text = `(${lin(a, b)})(${poly([a * a, -a * b, b * b])})`;
        return rewrite("Factor completely.", `${coef(a ** 3, "x^3")} ${plus(b ** 3)}`, text, "factored", [
          step("Write both terms as cubes", `(${coef(a, "x")})^3 ${b < 0 ? "-" : "+"} (${Math.abs(b)})^3`, `**Two perfect cubes**: $${Math.abs(b)}^3 = ${Math.abs(b) ** 3}$${a > 1 ? ` and $${a}^3 = ${a ** 3}$` : ""}.`),
          step("Write the short factor", `(${lin(a, b)})( ... )`, "It has **the same sign as the problem**."),
          step("Write the long factor", text, "Square the first, multiply the two and use the opposite sign, square the last. **The last sign is always plus.**"),
        ], {}, 2);
      },
    },
  },
  {
    id: "factoring-grouping",
    course: c,
    unit: "Polynomials",
    title: "Factoring by grouping",
    idea: "Split four terms into **two pairs** and pull out what each pair shares.",
    kinds: {
      group: (r) => {
        const [a, k, d] = until(() => [r.nz(-7, 7), r.int(1, 4), r.pick([2, 3, 5, 6, 7, -2, -3, -5, -6, -7])], ([p, q, s]) => gcd(q, s) === 1 && Math.abs(p) > 1);
        const [A, B, C, D] = [k, k * a, d, d * a];
        const text = `(${lin(1, a)})(${poly([k, 0, d])})`;
        return rewrite("Factor completely.", poly([A, B, C, D]), text, "factored", [
          step("Split it into two pairs", `(${poly([A, B, 0, 0])}) + (${poly([C, D])})`, "**Four terms with nothing shared by all of them** is the sign to try grouping."),
          step("Pull out what each pair shares", `${coef(k, "x^2")}(${lin(1, a)}) ${plus(d)}(${lin(1, a)})`, "**If the parentheses match, it is working.** If they are opposites, pull out a negative instead."),
          step("Pull out the matching group", text, `Both parts have $(${lin(1, a)})$. The second one does not factor any further with whole numbers.`),
        ], {}, 2);
      },
    },
  },
  {
    id: "rational-exponents",
    course: c,
    unit: "Radicals",
    title: "Rational exponents",
    idea: "The bottom of the exponent is **the root**. The top is **the power**.",
    kinds: {
      evaluate: (r) => {
        const [b, q, p] = until(() => [r.int(2, 5), r.pick([2, 3, 4]), r.int(1, 4)], ([x, y, z]) => gcd(y, z) === 1 && x ** y <= 130 && x ** z <= 130 && z !== y);
        const B = b ** q;
        const neg = r.chance(0.3);
        const names: Record<number, string> = { 2: "square", 3: "cube", 4: "fourth" };
        return {
          ask: "Evaluate.",
          math: [`${B}^{${neg ? "-" : ""}${p}/${q}}`],
          answer: { kind: "set", text: neg ? `1/${b ** p}` : num(b ** p) },
          check: "same",
          steps: [
            ...(neg ? [step("Move the power under a $1$", `1/{${B}^{${p}/${q}}}`, "A negative exponent means **one over the same thing** with a positive exponent.")] : []),
            step(`Take the ${names[q]} root`, `${neg ? "1/" : ""}{${neg ? `[[${b}]]^${p}` : `[[${b}]]^${p}`}}`, `The bottom of the exponent is $${q}$, and $${b}^${q} = ${B}$. **Doing the root first** keeps the numbers small.`),
            step(p === 1 ? "A power of 1 changes nothing" : `Raise it to the power $${p}$`, neg ? `1/${b ** p}` : num(b ** p), `The top of the exponent is $${p}$.`),
          ],
        };
      },
    },
  },
  {
    id: "radical-equations",
    course: c,
    unit: "Radicals",
    title: "Radical equations",
    idea: "**Get the root alone**, square both sides, then **check for false answers**.",
    kinds: {
      simple: (r) => {
        const [a, k, d] = [r.int(2, 5), r.int(2, 8), r.nz(-6, 6)];
        const [b, x] = until(() => [r.nz(-12, 15), 0] as const, ([q]) => (k * k - q) % a === 0 && k * k !== q).map((v, i, l) => (i ? (k * k - l[0]) / a : v));
        return solveFor(`sqrt(${lin(a, b)}) ${plus(d)} = ${k + d}`, `x = ${x}`, [
          moveConstant(`sqrt(${lin(a, b)}) ${plus(d)}`, d, k + d, `sqrt(${lin(a, b)})`),
          step("Square both sides", `${lin(a, b)} = [[${k * k}]]`, "Squaring **undoes a square root**. The root had to be alone first, or squaring would make a mess."),
          moveConstant(lin(a, b), b, k * k, `${a}x`),
          divideBy(a, k * k - b),
        ]);
      },
      extraneous: (r) => {
        const [b, t] = until(() => [r.int(1, 6), r.int(2, 5)], ([p, q]) => q * q - (p + q) !== 0);
        const s = b + t;
        const a = t * t - s;
        const o = 2 * b + 1 - s;
        return solveFor(`sqrt(${lin(1, a)}) = x - ${b}`, `x = ${s}`, [
          step("Square both sides", [`${lin(1, a)} = (x - ${b})^2`, `${lin(1, a)} = ${poly([1, -2 * b, b * b])}`], "The right side is a binomial, so squaring it gives **three terms**."),
          step("Move everything to one side", `0 = ${poly([1, -2 * b - 1, b * b - a])}`, "It is a quadratic, so **set it equal to zero**."),
          step("Factor and solve", [`0 = ${bin(-s)}${bin(-o)}`, `x = ${s} "or" x = ${o}`], "These are **only candidates**. Squaring can let a false answer in."),
          step("Check both in the original", [`sqrt(${s + a}) = ${t} "and" ${s} - ${b} = ${t}`, `sqrt(${o + a}) = ${t - 1} "but" ${o} - ${b} = ${o - b}`], `$${s}$ works. $${o}$ makes the right side negative, and a square root is **never negative**, so throw it out.`),
        ], { typing: "Check for false answers before you submit." });
      },
    },
  },
  {
    id: "simplifying-rational-expressions",
    course: c,
    unit: "Rational expressions",
    title: "Simplifying rational expressions",
    idea: "Factor the top and the bottom, then **cancel whole factors**.",
    kinds: {
      cancel: (r) => {
        const [p, q, s] = until(() => [r.nz(-8, 8), r.nz(-8, 8), r.nz(-8, 8)], ([a, b, d]) => a !== b && a !== d && b !== d && a + b !== 0 && a + d !== 0);
        return rewrite("Simplify.", `{${poly([1, p + q, p * q])}}/{${poly([1, p + s, p * s])}}`, `{${lin(1, q)}}/{${lin(1, s)}}`, "simplest", [
          step("Factor the top", `{${bin(p)}${bin(q)}}/{${poly([1, p + s, p * s])}}`, `$${par(p)} × ${par(q)} = ${p * q}$ and $${p} ${plus(q)} = ${p + q}$.`),
          step("Factor the bottom", `{${bin(p)}${bin(q)}}/{${bin(p)}${bin(s)}}`, `$${par(p)} × ${par(s)} = ${p * s}$ and $${p} ${plus(s)} = ${p + s}$.`),
          step(`Cancel $${bin(p)}$`, `{${lin(1, q)}}/{${lin(1, s)}}`, "It multiplies the whole top and the whole bottom, so it divides to $1$. **You cannot cancel the $x$ that is left**, because it is being added to something."),
        ], { keys: ["x", "+", "(", ")"] });
      },
    },
  },
  {
    id: "adding-rational-expressions",
    course: c,
    unit: "Rational expressions",
    title: "Adding rational expressions",
    idea: "Same as adding fractions: **build a common denominator first**.",
    kinds: {
      add: (r) => {
        const [a, b, p, q] = until(() => [r.int(2, 7), r.int(2, 7), r.nz(-6, 6), r.nz(-6, 6)], ([x, y, m, n]) => m !== n && x * n + y * m !== 0 && gcd(x + y, x * n + y * m) === 1);
        const top = lin(a + b, a * q + b * p);
        return rewrite("Add. Simplify the top.", `${a}/${bin(p)} + ${b}/${bin(q)}`, `{${top}}/{${bin(p)}${bin(q)}}`, "simplest", [
          step("Build the common denominator", `{${a}${bin(q)}}/{${bin(p)}${bin(q)}} + {${b}${bin(p)}}/{${bin(p)}${bin(q)}}`, "Multiply each fraction, top and bottom, by **the factor it is missing**."),
          step("Put it over one bottom", `{${a}${bin(q)} + ${b}${bin(p)}}/{${bin(p)}${bin(q)}}`, "Now the pieces are **the same size**, so the tops can be added."),
          step("Multiply out and combine the top", `{${top}}/{${bin(p)}${bin(q)}}`, `$${lin(a, a * q)}$ and $${lin(b, b * p)}$ add to $${top}$. **Leave the bottom factored.**`),
        ], { keys: ["x", "+", "(", ")"] });
      },
    },
  },
  {
    id: "rational-equations",
    course: c,
    unit: "Rational expressions",
    title: "Rational equations",
    idea: "**Cross multiply** to clear the denominators, and never accept an answer that **makes one zero**.",
    kinds: {
      cross: (r) => {
        const [a, b, p, x] = until(() => [r.int(2, 9), r.int(2, 9), r.nz(-7, 7), r.nz(-9, 9)], ([m, n, s, y]) => m !== n && y + s !== 0 && (m * y) % 1 === 0 && ((n - m) * y) % m === 0 && n > m && (n * y) / m - y !== s);
        // a/x = b/(x + q) with q chosen so that x works.
        const q = ((b - a) * x) / a;
        void p;
        return solveFor(`${a}/x = ${b}/{${lin(1, q)}}`, `x = ${x}`, [
          step("Cross multiply", `${a}(${lin(1, q)}) = ${b}x`, "Multiplying both sides by both bottoms **clears the fractions in one move**."),
          step("Multiply out", `${lin(a, a * q)} = ${b}x`, `The $${a}$ multiplies **both terms**.`),
          step(`Subtract $${a}x$ from both sides`, `${a * q} = ${b - a === 1 ? "x" : `${b - a}x`}`, "Get every $x$ on one side."),
          ...(b - a > 1 ? [step(`Divide both sides by $${b - a}$`, `x = ${x}`, `**Neither bottom is zero** at $x = ${x}$, so the answer counts.`)] : []),
        ]);
      },
    },
  },
  {
    id: "evaluating-logs",
    course: c,
    unit: "Exponentials and logs",
    title: "Evaluating logarithms",
    idea: "A log asks: **what power of the base gives this number?**",
    kinds: {
      basic: (r) => {
        const [b, e] = r.pick(LOGS);
        const neg = r.chance(0.35);
        const inside = neg ? `1/${b ** e}` : num(b ** e);
        return {
          ask: "Evaluate.",
          math: [`log_${b === 10 ? "{10}" : b}(${inside})`],
          answer: { kind: "set", text: num(neg ? -e : e) },
          check: "none",
          steps: [
            step("Turn the log into a question about powers", `${b}^x = ${inside}`, `$log_{${b}}$ of a number is **the exponent** that $${b}$ needs to make that number.`),
            ...(neg ? [step(`Write it as a power of $${b}$`, `${inside} = ${b}^{-${e}}`, `$${b ** e} = ${b}^${e}$, and being on the bottom **makes the exponent negative**.`)] : [step(`Count up the powers of $${b}$`, `${b}^${e} = ${b ** e}`, `Multiply $${b}$ by itself until you reach $${b ** e}$.`)]),
            step("The exponent is the answer", `x = ${neg ? -e : e}`, "A log is always **just an exponent**."),
          ],
        };
      },
    },
  },
  {
    id: "log-properties",
    course: c,
    unit: "Exponentials and logs",
    title: "Log properties",
    idea: "Adding logs **multiplies what is inside**. Subtracting **divides**.",
    kinds: {
      combine: (r) => {
        const [b, e, m, k] = until(() => [r.pick([2, 3, 4, 5, 6]), r.int(1, 4), r.int(2, 12), r.int(2, 9)], ([p, q, s, t]) => p ** q <= 256 && (p ** q * t) % s === 0 && (p ** q * t) / s > 1 && s !== t && (p ** q * t) / s !== t && (p ** q * t) / s <= 90);
        const n = (b ** e * k) / m;
        return {
          ask: "Evaluate without a calculator.",
          math: [`log_${b}(${m}) + log_${b}(${n}) - log_${b}(${k})`],
          answer: { kind: "set", text: num(e) },
          check: "none",
          steps: [
            step("Adding logs: multiply the insides", `log_${b}(${m} × ${n}) - log_${b}(${k}) = log_${b}([[${m * n}]]) - log_${b}(${k})`, "Logs are exponents, and **exponents add when you multiply**. The bases have to match."),
            step("Subtracting logs: divide the insides", `log_${b}(${m * n} ÷ ${k}) = log_${b}([[${(m * n) / k}]])`, "**Exponents subtract when you divide.**"),
            step("Evaluate the log", `${b}^${e} = ${b ** e} → log_${b}(${b ** e}) = ${e}`, `Ask what power of $${b}$ gives $${b ** e}$.`),
          ],
        };
      },
    },
  },
  {
    id: "exponential-equations",
    course: c,
    unit: "Exponentials and logs",
    title: "Exponential equations",
    idea: "Write both sides with **the same base**, then **the exponents must be equal**.",
    kinds: {
      "same-base": (r) => {
        const [b, a, k, x] = until(() => [r.pick([2, 3, 5]), r.int(1, 3), r.nz(-5, 5), r.nz(-3, 5)], ([p, q, s, y]) => q * y + s >= 2 && p ** (q * y + s) <= 700);
        const e = a * x + k;
        return solveFor(`${b}^{${lin(a, k)}} = ${b ** e}`, `x = ${x}`, [
          step(`Write $${b ** e}$ as a power of $${b}$`, `${b}^{${lin(a, k)}} = ${b}^[[${e}]]`, `Keep multiplying $${b}$ by itself until you reach $${b ** e}$.`),
          step("Set the exponents equal", `${lin(a, k)} = ${e}`, "If the bases are the same and the results are the same, **the exponents have to match**."),
          moveConstant(lin(a, k), k, e, coef(a, "x")),
          ...(a > 1 ? [divideBy(a, e - k)] : []),
        ]);
      },
      "two-bases": (r) => {
        const [b, m, n, k] = until(() => [r.pick([2, 3]), r.int(2, 4), r.int(2, 4), r.nz(-6, 6)], ([p, q, s, t]) => q !== s && p ** q <= 81 && p ** s <= 81 && (s * t) % (q - s) === 0);
        const x = (n * k) / (m - n);
        return solveFor(`${b ** m}^x = ${b ** n}^{${lin(1, k)}}`, `x = ${x}`, [
          step(`Write both as powers of $${b}$`, `(${b}^${m})^x = (${b}^${n})^{${lin(1, k)}}`, `$${b ** m} = ${b}^${m}$ and $${b ** n} = ${b}^${n}$.`),
          step("Multiply the exponents", `${b}^{${m}x} = ${b}^{${lin(n, n * k)}}`, "A power of a power **multiplies the exponents**."),
          step("Set the exponents equal", `${m}x = ${lin(n, n * k)}`, "The bases match now, so **the exponents must be equal**."),
          step(`Subtract $${n}x$ from both sides`, `${coef(m - n, "x")} = ${n * k}`, "Get every $x$ on one side."),
          ...(m - n === 1 ? [] : [divideBy(m - n, n * k)]),
        ]);
      },
    },
  },
  {
    id: "log-equations",
    course: c,
    unit: "Exponentials and logs",
    title: "Logarithmic equations",
    idea: "**Rewrite the log as a power** and the log is gone.",
    kinds: {
      rewrite: (r) => {
        const [b, e] = r.pick(LOGS.filter(([p]) => p < 10));
        const [a, k] = until(() => [r.int(2, 5), r.nz(-12, 12)], ([p, q]) => (b ** e - q) % p === 0 && b ** e !== q);
        const x = (b ** e - k) / a;
        return solveFor(`log_${b}(${lin(a, k)}) = ${e}`, `x = ${x}`, [
          step("Rewrite it as a power", `${lin(a, k)} = ${b}^${e}`, `$log_${b}$ of something equals $${e}$ means $${b}$ **to the power** $${e}$ gives that something.`),
          step("Work out the power", `${lin(a, k)} = [[${b ** e}]]`, `Multiply $${b}$ by itself: $${b}^${e} = ${b ** e}$.`),
          moveConstant(lin(a, k), k, b ** e, `${a}x`),
          divideBy(a, b ** e - k),
        ]);
      },
    },
  },
  {
    id: "inverse-functions",
    course: c,
    unit: "Functions",
    title: "Inverse functions",
    idea: "**Swap x and y**, then solve for y. The inverse runs the function backwards.",
    kinds: {
      linear: (r) => {
        const [a, b] = [r.pick([2, 3, 4, 5, 6, 7, -2, -3, -4]), r.nz(-12, 12)];
        const text = a > 0 ? `{${lin(1, -b)}}/${a}` : `{${lin(-1, b)}}/${-a}`;
        return {
          ask: "Find $f^{-1}(x)$.",
          math: [`f(x) = ${lin(a, b)}`],
          answer: { kind: "expr", text, form: "simplest" },
          typing: "Type just the expression in $x$.",
          keys: ["x", "+", "(", ")"],
          check: "none",
          steps: [
            step("Write $y$ for $f(x)$ and swap the letters", [`y = ${lin(a, b)}`, `[[x]] = ${lin(a, b, "y").replace("y", "[[y]]")}`], "An inverse turns outputs back into inputs, so $x$ and $y$ **trade places**."),
            step(b > 0 ? `Subtract $${b}$ from both sides` : `Add $${-b}$ to both sides`, `${lin(1, -b)} = ${a}y`, "Now solve for $y$ as usual."),
            step(`Divide both sides by $${a}$`, `y = ${text}`, a > 0 ? "**The whole left side** is divided, not just the $x$." : `Dividing by a negative **changes both signs on top**.`),
            step("Name it", `f^{-1}(x) = ${text}`, "The small $-1$ means inverse here. **It is not an exponent.**"),
          ],
        };
      },
    },
  },
  {
    id: "composition",
    course: c,
    unit: "Functions",
    title: "Composition of functions",
    idea: "f(g(x)) means: **do g first**, then feed the result into f.",
    kinds: {
      number: (r) => {
        const [a, b, k, d, x] = [r.nz(-4, 5), r.nz(-8, 8), r.pick([1, 2, -1]), r.nz(-6, 6), r.nz(-4, 4)];
        const g = k * x * x + d;
        const f = a * g + b;
        return {
          ask: `Find $f(g(${x}))$.`,
          math: [`f(x) = ${lin(a, b)}`, `g(x) = ${poly([k, 0, d])}`],
          answer: { kind: "set", text: num(f) },
          check: "none",
          steps: [
            step("Start with the inside function", `g(${x}) = ${k === 1 ? "" : k === -1 ? "-" : k}(${x})^2 ${plus(d)} = [[${g}]]`, "**The inside runs first**, the same way inner parentheses do."),
            step("Feed that into the outside function", `f([[${g}]]) = ${a}(${g}) ${plus(b)}`, `The output of $g$ becomes **the input of $f$**.`),
            step("Work it out", `f(${g}) = ${f}`, `$${a * g} ${plus(b)} = ${f}$.`),
          ],
        };
      },
      rule: (r) => {
        const [a, b, k, d] = [r.pick([2, 3, 4, -2, -3]), r.nz(-8, 8), r.pick([1, 2, 3, 5]), r.nz(-7, 7)];
        const text = lin(a * k, a * d + b);
        return {
          ask: "Find $f(g(x))$ and simplify.",
          math: [`f(x) = ${lin(a, b)}`, `g(x) = ${lin(k, d)}`],
          answer: { kind: "expr", text, form: "expanded" },
          keys: ["x", "+"],
          check: "none",
          steps: [
            step("Put all of $g(x)$ in for the $x$ in $f$", `f(g(x)) = ${a}([[${lin(k, d)}]]) ${plus(b)}`, "Keep the parentheses. **Everything in $g(x)$** gets multiplied."),
            step("Multiply out", `f(g(x)) = ${lin(a * k, a * d)} ${plus(b)}`, `The $${a}$ multiplies **both terms**.`),
            step("Combine the numbers", `f(g(x)) = ${text}`, `$${a * d} ${plus(b)} = ${a * d + b}$.`),
          ],
        };
      },
    },
  },
  {
    id: "geometric-series",
    course: c,
    unit: "Sequences and series",
    title: "Sum of a geometric series",
    idea: "S = a(1 - rⁿ)/(1 - r) **adds every term at once**.",
    kinds: {
      finite: (r) => {
        const [a, q, n] = [r.int(1, 6), r.pick([2, 3, -2, 4]), r.int(5, 8)];
        const rn = q ** n;
        const s = (a * (1 - rn)) / (1 - q);
        return {
          ask: `Find the sum of the first $${n}$ terms.`,
          math: [`${a} ${plus(a * q)} ${plus(a * q * q)} ${plus(a * q ** 3)} + ...`],
          answer: { kind: "set", text: num(s) },
          check: "none",
          steps: [
            step("Find the first term and the ratio", `a = ${a}, "  " r = ${a * q} ÷ ${a} = ${q}`, "Divide any term by **the one before it**."),
            step("Put them into the formula", `S = {${a}(1 - ${par(q)}^${n})}/{1 - ${par(q)}}`, "The formula is $S = {a(1 - r^n)}/{1 - r}$. It works because multiplying the sum by $r$ lines up almost every term to **cancel**."),
            step("Work out the power", `S = {${a}(1 - ${par(rn)})}/{${1 - q}} = {${a * (1 - rn)}}/{${1 - q}}`, `$${par(q)}^${n} = ${rn}$.`),
            step("Divide", `S = ${s}`, "That is the whole sum in one go."),
          ],
        };
      },
    },
  },
  {
    id: "radians",
    course: c,
    unit: "Trigonometry",
    title: "Degrees and radians",
    idea: "180° is **the same turn as π radians**.",
    kinds: {
      "to-radians": (r) => {
        const d = r.pick([30, 45, 60, 120, 135, 150, 210, 225, 240, 270, 300, 315, 330, 36, 72, 108, 20, 40, 100]);
        const g = gcd(d, 180);
        const [n, m] = [d / g, 180 / g];
        const text = `{${n === 1 ? "" : n}π}/${m}`;
        return {
          ask: "Convert to radians. Leave $π$ in the answer.",
          math: [`${d}°`],
          answer: { kind: "set", text },
          keys: ["π"],
          check: "none",
          steps: [
            step("Multiply by $π/180$", `${d} × π/180 = {${d}π}/180`, "$π$ radians and $180°$ are **the same turn**, so this fraction is worth $1$. Degrees go on the bottom to cancel."),
            step(`Reduce by $${g}$`, text, `$${g}$ divides both $${d}$ and $180$.`),
          ],
        };
      },
      "to-degrees": (r) => {
        const [n, m] = until(() => [r.int(1, 11), r.pick([2, 3, 4, 5, 6, 9, 10, 12])], ([p, q]) => gcd(p, q) === 1 && p < 2 * q);
        const v = (n * 180) / m;
        return {
          ask: "Convert to degrees.",
          math: [`{${n === 1 ? "" : n}π}/${m}`],
          answer: { kind: "set", text: num(v) },
          typing: "Type just the number, without the degree sign.",
          check: "none",
          steps: [
            step("Replace $π$ with $180$", `{${n} × 180}/${m}`, "$π$ radians and $180°$ are **the same turn**."),
            step("Work it out", `${n} × ${180 / m} = ${v}`, `Divide first: $180 ÷ ${m} = ${180 / m}$.`),
          ],
        };
      },
    },
  },
  {
    id: "unit-circle",
    course: c,
    unit: "Trigonometry",
    title: "Exact trig values",
    idea: "Find **the reference angle for the size**, and **the quadrant for the sign**.",
    kinds: {
      value: (r) => {
        const fn = r.pick(["sin", "cos", "tan"] as const);
        const d = r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]);
        const quad = Math.floor(d / 90) + 1;
        const ref = quad === 2 ? 180 - d : quad === 3 ? d - 180 : 360 - d;
        const size = { sin: { 30: "1/2", 45: "sqrt(2)/2", 60: "sqrt(3)/2" }, cos: { 30: "sqrt(3)/2", 45: "sqrt(2)/2", 60: "1/2" }, tan: { 30: "sqrt(3)/3", 45: "1", 60: "sqrt(3)" } }[fn][ref as 30 | 45 | 60];
        const negative = fn === "sin" ? quad > 2 : fn === "cos" ? quad === 2 || quad === 3 : quad !== 3;
        const text = `${negative ? "-" : ""}${size}`;
        const what = { sin: "Sine is the height on the unit circle", cos: "Cosine is the left-right position on the unit circle", tan: "Tangent is sine divided by cosine" }[fn];
        return {
          ask: "Find the exact value.",
          math: [`${fn}(${d}°)`],
          answer: { kind: "set", text },
          typing: "Leave roots in your answer.",
          check: "none",
          steps: [
            step("Find the reference angle", quad === 2 ? `180° - ${d}° = ${ref}°` : quad === 3 ? `${d}° - 180° = ${ref}°` : `360° - ${d}° = ${ref}°`, `$${d}°$ is in quadrant ${quad}. The reference angle is **how far it is from the $x$-axis**.`),
            step("Take the value for that angle", `${fn}(${ref}°) = ${size}`, ref === 45 ? "This comes from the $45$-$45$-$90$ triangle." : "This comes from the $30$-$60$-$90$ triangle."),
            step("Decide the sign", `${fn}(${d}°) = ${text}`, `${what}, and in quadrant ${quad} that is ${negative ? "negative" : "positive"}.`),
          ],
        };
      },
    },
  },
];
