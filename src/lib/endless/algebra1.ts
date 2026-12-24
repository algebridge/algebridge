import { coef, divideBy, FLIP, frac, gcd, lcm, lin, moveConstant, mul, num, par, plus, poly, root, solveFor, splitRoot, step, TWO_ANSWERS, until } from "./make";
import type { Problem, Rng, Step, Topic } from "./types";

const c = "algebra-1" as const;

const rewrite = (ask: string, math: string, text: string, form: "expanded" | "simplest" | "factored", steps: Step[], extra: Partial<Problem> = {}, factors?: number): Problem => ({
  ask,
  math: [math],
  answer: { kind: "expr", text, form, ...(factors ? { factors } : {}) },
  steps,
  check: "same",
  ...extra,
});

const INEQ = { typing: "Type an inequality, like $x > 3$.", keys: ["x", "<", ">", "≤", "≥"] };
const sign = (r: Rng) => r.pick(["<", ">", "<=", ">="]);
const T = (n: number, v: string) => `${n < 0 ? "-" : "+"} ${coef(Math.abs(n), v)}`;

/** "Subtract 2x from both sides" when it moves right to left. */
function moveX(left: string, right: string, k: number, after: string): Step {
  const op = k > 0 ? "-" : "+";
  const t = coef(Math.abs(k), "x");
  return step(k > 0 ? `Subtract $${t}$ from both sides` : `Add $${t}$ to both sides`, [`${left} [[${op} ${t}]] ${right} [[${op} ${t}]]`, after], "You want **every $x$ on one side**. Doing the same thing to both sides keeps them balanced.");
}

/** The pair that multiplies to `prod` and adds to `sum`, explained. */
const pairStep = (p: number, q: number, lead = "") =>
  step(
    `Find two numbers that multiply to $${p * q}$ and add to $${p + q}$`,
    [`${par(p)} × ${par(q)} = ${p * q}`, `${p} ${plus(q)} = ${p + q}`],
    `${lead}Multiplying out $(x + m)(x + n)$ gives $x^2 + (m + n)x + mn$. So the pair has to **add to the middle number and multiply to the last one**.`
  );

const bin = (b: number, a = 1) => `(${lin(a, b)})`;

export const ALGEBRA_1: Topic[] = [
  {
    id: "two-step-equations",
    course: c,
    unit: "Equations",
    title: "Two-step equations",
    idea: "Undo the **adding or subtracting first**, then the multiplying or dividing.",
    kinds: {
      negative: (r) => {
        const [a, b, x] = until(() => [r.nz(-9, 9), r.nz(-15, 15), r.nz(-9, 9)], ([p]) => Math.abs(p) > 1);
        return solveFor(`${lin(a, b)} = ${a * x + b}`, `x = ${x}`, [moveConstant(lin(a, b), b, a * x + b, coef(a, "x")), divideBy(a, a * x)]);
      },
      fraction: (r) => {
        const [a, b, q] = [r.int(2, 8), r.nz(-12, 12), r.nz(-8, 9)];
        return solveFor(`x/${a} ${plus(b)} = ${q + b}`, `x = ${a * q}`, [
          moveConstant(`x/${a} ${plus(b)}`, b, q + b, `x/${a}`),
          step(`Multiply both sides by $${a}$`, [`[[${a} ×]] x/${a} = ${q} [[× ${a}]]`, `x = ${a * q}`], `$x$ is being divided by $${a}$, and multiplying by $${a}$ **undoes that**.`),
        ]);
      },
      backwards: (r) => {
        const [b, a, x] = [r.int(2, 20), r.int(2, 7), r.nz(-6, 9)];
        return solveFor(`${b} - ${a}x = ${b - a * x}`, `x = ${x}`, [
          step(`Subtract $${b}$ from both sides`, [`${b} - ${a}x [[- ${b}]] = ${b - a * x} [[- ${b}]]`, `-${a}x = ${-a * x}`], `The $${b}$ is positive, so subtract it. **The minus sign stays** with the $${a}x$.`),
          divideBy(-a, -a * x),
        ]);
      },
    },
  },
  {
    id: "multi-step-equations",
    course: c,
    unit: "Equations",
    title: "Equations with parentheses",
    idea: "**Clear the parentheses**, **combine like terms**, then undo what is left.",
    kinds: {
      distribute: (r) => {
        const [k, a, b, x] = until(() => [r.int(2, 6), r.int(1, 4), r.nz(-8, 8), r.nz(-7, 9)], ([p, q, s, t]) => q * t + s !== 0 && p > 0);
        const rhs = k * (a * x + b);
        return solveFor(`${k}(${lin(a, b)}) = ${rhs}`, `x = ${x}`, [
          step(`Multiply $${k}$ into the parentheses`, `[[${lin(k * a, k * b)}]] = ${rhs}`, `The $${k}$ outside **multiplies both terms inside**.`),
          moveConstant(lin(k * a, k * b), k * b, rhs, `${k * a}x`),
          divideBy(k * a, k * a * x),
        ]);
      },
      combine: (r) => {
        const [k, b, m, x] = until(() => [r.int(2, 5), r.nz(-6, 6), r.nz(-6, 7), r.nz(-6, 8)], ([p, , q]) => p + q > 1);
        const rhs = k * (x + b) + m * x;
        return solveFor(`${k}(${lin(1, b)}) ${T(m, "x")} = ${rhs}`, `x = ${x}`, [
          step(`Multiply $${k}$ into the parentheses`, `[[${lin(k, k * b)}]] ${T(m, "x")} = ${rhs}`, `The $${k}$ **multiplies both terms inside**. The $${coef(m, "x")}$ is outside, so it is left alone.`),
          step("Combine the $x$ terms", `[[${k + m}x]] ${plus(k * b)} = ${rhs}`, `$${k} ${plus(m)} = ${k + m}$, so there are $${k + m}$ of them in total.`),
          moveConstant(lin(k + m, k * b), k * b, rhs, `${k + m}x`),
          divideBy(k + m, (k + m) * x),
        ]);
      },
    },
  },
  {
    id: "variables-both-sides",
    course: c,
    unit: "Equations",
    title: "Variables on both sides",
    idea: "Collect the **x terms on one side** and the **numbers on the other**.",
    kinds: {
      simple: (r) => {
        const [a, k, b, x] = until(() => [r.int(3, 9), r.int(-4, 7), r.nz(-12, 12), r.nz(-8, 8)], ([p, q]) => q !== 0 && p - q > 1);
        const d = (a - k) * x + b;
        return solveFor(`${lin(a, b)} = ${lin(k, d)}`, `x = ${x}`, [
          moveX(lin(a, b), `= ${lin(k, d)}`, k, `${lin(a - k, b)} = ${d}`),
          moveConstant(lin(a - k, b), b, d, `${a - k}x`),
          divideBy(a - k, (a - k) * x),
        ]);
      },
      brackets: (r) => {
        const [p, b, k, x] = until(() => [r.int(3, 7), r.nz(-5, 5), r.int(1, 5), r.nz(-6, 7)], ([m, , n]) => m - n > 1);
        const d = (p - k) * x + p * b;
        return solveFor(`${p}(${lin(1, b)}) = ${lin(k, d)}`, `x = ${x}`, [
          step(`Multiply $${p}$ into the parentheses`, `[[${lin(p, p * b)}]] = ${lin(k, d)}`, `The $${p}$ outside **multiplies both terms inside**.`),
          moveX(lin(p, p * b), `= ${lin(k, d)}`, k, `${lin(p - k, p * b)} = ${d}`),
          moveConstant(lin(p - k, p * b), p * b, d, `${p - k}x`),
          divideBy(p - k, (p - k) * x),
        ]);
      },
    },
  },
  {
    id: "how-many-solutions",
    course: c,
    unit: "Equations",
    title: "One, none or infinitely many solutions",
    idea: "When the x terms cancel, what is left is either **always true or never true**.",
    kinds: {
      count: (r) => {
        const [k, b] = [r.int(2, 6), r.nz(-6, 6)];
        const type = r.pick(["none", "all"] as const);
        const d = type === "all" ? k * b : k * b + r.nz(-6, 6);
        const options = ["One solution", "No solution", "Infinitely many solutions"];
        return {
          ask: "How many solutions does the equation have?",
          math: [`${k}(${lin(1, b)}) = ${lin(k, d)}`],
          answer: { kind: "choice", text: type === "all" ? options[2] : options[1], options },
          check: "none",
          steps: [
            step(`Multiply $${k}$ into the parentheses`, `[[${lin(k, k * b)}]] = ${lin(k, d)}`, `The $${k}$ outside **multiplies both terms inside**.`),
            step(`Subtract $${k}x$ from both sides`, `${k * b} ${type === "all" ? "=" : "≠"} ${d}`, "Both sides have the same number of $x$, so **the letter disappears completely**."),
            step("Read what is left", type === "all" ? '"Infinitely many solutions"' : '"No solution"', type === "all" ? "The two sides are the same thing, so **any number you pick for $x$ works**." : "These two numbers are never equal, so **no value of $x$** can make the equation true."),
          ],
        };
      },
    },
  },
  {
    id: "equations-fractions",
    course: c,
    unit: "Equations",
    title: "Equations with fractions",
    idea: "**Multiply every term by a common denominator** and the fractions are gone.",
    kinds: {
      lcd: (r) => {
        const [a, b, t] = until(() => [r.int(2, 6), r.int(2, 8), r.nz(-3, 4)], ([p, q]) => p !== q && lcm(p, q) <= 24);
        const m = lcm(a, b);
        const x = m * t;
        const [p, q] = [m / a, m / b];
        const rhs = x / a + x / b;
        return solveFor(`x/${a} + x/${b} = ${rhs}`, `x = ${x}`, [
          step(`Multiply every term by $${m}$`, [`[[${m}]] × x/${a} + [[${m}]] × x/${b} = [[${m}]] × ${par(rhs)}`, `${coef(p, "x")} + ${coef(q, "x")} = ${m * rhs}`], `$${m}$ is the smallest number both $${a}$ and $${b}$ divide into, so **both fractions cancel at once**.`),
          step("Combine the $x$ terms", `${p + q}x = ${m * rhs}`, "Now it is an ordinary equation with no fractions."),
          divideBy(p + q, m * rhs),
        ]);
      },
      over: (r) => {
        const [a, b, d, q] = until(() => [r.int(2, 6), r.nz(-9, 9), r.int(2, 6), r.nz(-6, 7)], ([p, s, m, n]) => (m * n - s) % p === 0 && m * n - s !== 0 && gcd(p, m) === 1);
        const x = (d * q - b) / a;
        return solveFor(`{${lin(a, b)}}/${d} = ${q}`, `x = ${x}`, [
          step(`Multiply both sides by $${d}$`, `${lin(a, b)} = [[${d * q}]]`, `**The whole top** is divided by $${d}$, so undo that first.`),
          moveConstant(lin(a, b), b, d * q, `${a}x`),
          divideBy(a, d * q - b),
        ]);
      },
      coefficient: (r) => {
        const [p, q, t, b] = until(() => [r.int(2, 5), r.int(2, 7), r.nz(-4, 5), r.nz(-9, 9)], ([m, n]) => gcd(m, n) === 1 && m !== n);
        const x = q * t;
        return solveFor(`{${p}/${q}}x ${plus(b)} = ${p * t + b}`, `x = ${x}`, [
          moveConstant(`{${p}/${q}}x ${plus(b)}`, b, p * t + b, `{${p}/${q}}x`),
          step(`Multiply both sides by $${q}/${p}$`, [`[[${q}/${p}]] × {${p}/${q}}x = ${p * t} × [[${q}/${p}]]`, `x = ${x}`], `$${q}/${p}$ is the flip of $${p}/${q}$. **A number times its flip is $1$**, which leaves $x$ alone.`),
        ]);
      },
    },
  },
  {
    id: "absolute-value-equations",
    course: c,
    unit: "Equations",
    title: "Absolute value equations",
    idea: "Two different numbers are the same distance from zero, so there are **two equations to solve**.",
    kinds: {
      plain: (r) => {
        const [a, x, y] = until(() => [r.int(1, 4), r.int(-8, 9), r.int(-8, 9)], ([p, m, n]) => m > n && (p * (m + n)) % 2 === 0 && p * (m + n) !== 0 && (p * (m - n)) % 2 === 0);
        const b = (-a * (x + y)) / 2;
        const k = (a * (x - y)) / 2;
        return solveFor(`|${lin(a, b)}| = ${k}`, `x = ${x} "or" x = ${y}`, [
          step("Split it into two equations", `${lin(a, b)} = ${k} "or" ${lin(a, b)} = [[-${k}]]`, `What is inside the bars is $${k}$ **away from zero**, so it could be $${k}$ or $-${k}$.`),
          step(b > 0 ? `Subtract $${b}$ in both` : `Add $${-b}$ in both`, `${coef(a, "x")} = ${k - b} "or" ${coef(a, "x")} = ${-k - b}`, "Each one is an ordinary equation now."),
          ...(a > 1 ? [step(`Divide by $${a}$ in both`, `x = ${x} "or" x = ${y}`, "**Both answers count.** Put each one back in and the distance comes out the same.")] : []),
        ], { typing: TWO_ANSWERS });
      },
      isolate: (r) => {
        const [k, b, m, d] = [r.int(2, 5), r.nz(-7, 7), r.int(2, 9), r.nz(-9, 9)];
        const [x, y] = [m - b, -m - b];
        return solveFor(`${k}|${lin(1, b)}| ${plus(d)} = ${k * m + d}`, `x = ${x} "or" x = ${y}`, [
          moveConstant(`${k}|${lin(1, b)}| ${plus(d)}`, d, k * m + d, `${k}|${lin(1, b)}|`),
          step(`Divide both sides by $${k}$`, `|${lin(1, b)}| = [[${m}]]`, "**Get the bars completely alone** before you split. Splitting too early gives wrong answers."),
          step("Split it into two equations", `${lin(1, b)} = ${m} "or" ${lin(1, b)} = [[-${m}]]`, `What is inside the bars is $${m}$ away from zero, **on either side**.`),
          step(b > 0 ? `Subtract $${b}$ in both` : `Add $${-b}$ in both`, `x = ${x} "or" x = ${y}`, "**Both answers count.**"),
        ], { typing: TWO_ANSWERS });
      },
    },
  },
  {
    id: "linear-inequalities",
    course: c,
    unit: "Inequalities",
    title: "Two-step inequalities",
    idea: "Solve it like an equation, and **flip the sign if you multiply or divide by a negative**.",
    kinds: {
      flip: (r) => {
        const [a, b, x, s] = [r.int(2, 8), r.nz(-12, 12), r.nz(-8, 8), sign(r)];
        return solveFor(`${lin(-a, b)} ${s} ${-a * x + b}`, `x ${FLIP[s]} ${x}`, [moveConstant(lin(-a, b), b, -a * x + b, `-${a}x`, s), divideBy(-a, -a * x, "x", s, FLIP[s])], INEQ);
      },
      plain: (r) => {
        const [a, b, x, s] = [r.int(2, 9), r.nz(-12, 12), r.nz(-8, 8), sign(r)];
        return solveFor(`${lin(a, b)} ${s} ${a * x + b}`, `x ${s} ${x}`, [moveConstant(lin(a, b), b, a * x + b, `${a}x`, s), divideBy(a, a * x, "x", s)], INEQ);
      },
    },
  },
  {
    id: "multi-step-inequalities",
    course: c,
    unit: "Inequalities",
    title: "Multi-step inequalities",
    idea: "Clear parentheses, collect the x terms, then undo. Flip the sign **only when you divide by a negative**.",
    kinds: {
      "both-sides": (r) => {
        const [a, k, b, x, s] = until(() => [r.int(2, 5), r.int(3, 9), r.nz(-10, 10), r.nz(-7, 7), sign(r)] as const, ([p, q]) => q - p > 1);
        const d = (a - k) * x + b;
        return solveFor(`${lin(a, b)} ${s} ${lin(k, d)}`, `x ${FLIP[s]} ${x}`, [
          moveX(lin(a, b), `${s} ${lin(k, d)}`, k, `${lin(a - k, b)} ${s} ${d}`),
          moveConstant(lin(a - k, b), b, d, coef(a - k, "x"), s),
          divideBy(a - k, (a - k) * x, "x", s, FLIP[s]),
        ], INEQ);
      },
      brackets: (r) => {
        const [k, b, x, s] = [r.int(2, 7), r.nz(-8, 8), r.nz(-7, 8), sign(r)];
        const rhs = -k * (x + b);
        return solveFor(`-${k}(${lin(1, b)}) ${s} ${rhs}`, `x ${FLIP[s]} ${x}`, [
          step(`Multiply $-${k}$ into the parentheses`, `[[${lin(-k, -k * b)}]] ${s} ${rhs}`, "The minus sign **goes to both terms**. Multiplying out one side does not flip anything."),
          moveConstant(lin(-k, -k * b), -k * b, rhs, `-${k}x`, s),
          divideBy(-k, -k * x, "x", s, FLIP[s]),
        ], INEQ);
      },
    },
  },
  {
    id: "compound-inequalities",
    course: c,
    unit: "Inequalities",
    title: "Compound inequalities",
    idea: "Whatever you do to the middle, **do to both ends**.",
    kinds: {
      between: (r) => {
        const [a, b, x, y] = until(() => [r.int(2, 6), r.nz(-9, 9), r.int(-7, 4), r.int(-3, 9)], ([, , m, n]) => n - m > 1);
        const [s, t] = [r.pick(["<", "<="]), r.pick(["<", "<="])];
        return solveFor(`${a * x + b} ${s} ${lin(a, b)} ${t} ${a * y + b}`, `${x} ${s} x ${t} ${y}`, [
          step(b > 0 ? `Subtract $${b}$ from all three parts` : `Add $${-b}$ to all three parts`, `${a * x} ${s} ${a}x ${t} ${a * y}`, "This is two inequalities written at once. The same move on **every part** keeps both true."),
          step(`Divide all three parts by $${a}$`, `${x} ${s} x ${t} ${y}`, `$${a}$ is positive, so **neither sign flips**.`),
        ], { typing: "Type it as one chain, like $-1 < x <= 4$.", keys: ["x", "<", ">", "≤", "≥"] });
      },
    },
  },
  {
    id: "slope",
    course: c,
    unit: "Lines",
    title: "Slope from two points",
    idea: "Slope is how far up the line goes for each step to the right: **rise over run**.",
    kinds: {
      points: (r) => {
        const [x1, y1, dx, dy] = until(() => [r.int(-6, 6), r.int(-6, 6), r.nz(-7, 7), r.nz(-8, 8)], ([, , p]) => Math.abs(p) > 1);
        const [x2, y2] = [x1 + dx, y1 + dy];
        const g = gcd(dx, dy);
        return {
          ask: "Find the slope of the line through the two points.",
          math: [`(${x1}, ${y1}) "and" (${x2}, ${y2})`],
          answer: { kind: "set", text: frac(dy, dx) },
          check: "none",
          steps: [
            step("Write the slope formula", "m = {y_2 - y_1}/{x_2 - x_1}", "The change in $y$ is the **rise** and goes **on top**. The change in $x$ is the **run** and goes **underneath**."),
            step("Put the coordinates in", `m = {[[${y2}]] - ${par(y1)}}/{[[${x2}]] - ${par(x1)}}`, "Start with **the same point** on the top and the bottom, or the sign comes out wrong."),
            step("Subtract", `m = {${dy}}/{${dx}}`, "Watch for subtracting a negative, which **turns into adding**."),
            ...(g > 1 || dx < 0 ? [step("Simplify", `m = ${frac(dy, dx)}`, dx < 0 ? "**Two negatives cancel**, and one negative goes out in front. Then reduce." : `$${g}$ divides both numbers.`)] : []),
          ],
        };
      },
    },
  },
  {
    id: "slope-intercept",
    course: c,
    unit: "Lines",
    title: "Writing equations of lines",
    idea: "A line is **y = mx + b**. Find the slope m, then use a point to find b.",
    kinds: {
      "slope-point": (r) => {
        const [m, x, b] = [r.nz(-6, 6), r.nz(-5, 6), r.int(-9, 9)];
        const y = m * x + b;
        return {
          ask: "Write the equation of the line in **slope-intercept form**.",
          math: [`"slope" ${m} ", through" (${x}, ${y})`],
          answer: { kind: "expr", text: lin(m, b), form: "expanded", of: "y" },
          typing: "Start with $y =$.",
          keys: ["y", "=", "x", "+"],
          check: "none",
          steps: [
            step("Put the slope into $y = mx + b$", `y = [[${coef(m, "x")}]] + b`, "Every line that is not vertical can be written this way. $m$ is **the slope** and $b$ is where it **crosses the $y$-axis**."),
            step("Use the point to find $b$", [`${y} = ${m}(${x}) + b`, `${y} = ${m * x} + b`], `The line goes through $(${x}, ${y})$, so $x = ${x}$ and $y = ${y}$ **have to work together**.`),
            step("Solve for $b$", `b = ${b}`, `${m * x < 0 ? "Add" : "Subtract"} $${Math.abs(m * x)}$ ${m * x < 0 ? "to" : "from"} both sides.`),
            step("Write the equation", `y = ${lin(m, b)}`, "Keep $x$ and $y$ as letters: they stand for **every point on the line**."),
          ],
        };
      },
      "two-points": (r) => {
        const [m, x1, dx, b] = until(() => [r.nz(-4, 5), r.int(-5, 4), r.int(1, 5), r.int(-8, 8)], ([, x, d]) => x !== 0 && x + d !== 0);
        const [y1, x2] = [m * x1 + b, x1 + dx];
        const y2 = m * x2 + b;
        return {
          ask: "Write the equation of the line through the points in **slope-intercept form**.",
          math: [`(${x1}, ${y1}) "and" (${x2}, ${y2})`],
          answer: { kind: "expr", text: lin(m, b), form: "expanded", of: "y" },
          typing: "Start with $y =$.",
          keys: ["y", "=", "x", "+"],
          check: "none",
          steps: [
            step("Find the slope", `m = {${y2} - ${par(y1)}}/{${x2} - ${par(x1)}} = ${m}`, "**Change in $y$ over change in $x$.**"),
            step("Put one point into $y = mx + b$", [`${y1} = ${m}(${x1}) + b`, `${y1} = ${m * x1} + b`], "Either point works, because **both are on the line**."),
            step("Solve for $b$", `b = ${b}`, `${m * x1 < 0 ? "Add" : "Subtract"} $${Math.abs(m * x1)}$ ${m * x1 < 0 ? "to" : "from"} both sides.`),
            step("Write the equation", `y = ${lin(m, b)}`, "**Check it with the other point**: put its $x$ in and its $y$ should come out."),
          ],
        };
      },
    },
  },
  {
    id: "standard-to-slope",
    course: c,
    unit: "Lines",
    title: "Standard form to slope-intercept form",
    idea: "**Get y alone** on the left side.",
    kinds: {
      convert: (r) => {
        const [B, m, b] = until(() => [r.nz(-6, 6), r.nz(-5, 5), r.nz(-7, 7)], ([p]) => Math.abs(p) > 1);
        const [A, k] = [-m * B, b * B];
        const math = `${coef(A, "x")} ${T(B, "y")} = ${k}`;
        return {
          ask: "Solve for $y$ to write the line in **slope-intercept form**.",
          math: [math],
          answer: { kind: "expr", text: lin(m, b), form: "expanded", of: "y" },
          typing: "Start with $y =$.",
          keys: ["y", "=", "x", "+"],
          check: "solve",
          steps: [
            step(A > 0 ? `Subtract $${coef(A, "x")}$ from both sides` : `Add $${coef(-A, "x")}$ to both sides`, `${coef(B, "y")} = [[${coef(-A, "x")}]] ${plus(k)}`, "That moves the $x$ term to the other side. It **cannot combine** with the plain number, so write them next to each other."),
            step(`Divide every term by $${B}$`, [`y = {${coef(-A, "x")}}/{${B}} + {${k}}/{${B}}`, `y = ${lin(m, b)}`], `$${B}$ multiplies $y$, so divide it away from **everything on the right**, not just the first term.`),
          ],
        };
      },
    },
  },
  {
    id: "intercepts",
    course: c,
    unit: "Lines",
    title: "x- and y-intercepts",
    idea: "On the x-axis **y is 0**. On the y-axis **x is 0**.",
    kinds: {
      find: (r) => {
        const [p, q, k] = until(() => [r.nz(-8, 8), r.nz(-8, 8), r.int(1, 2)], ([a, b]) => Math.abs(a) !== Math.abs(b) && Math.abs(a) > 1 && Math.abs(b) > 1);
        const m = (lcm(p, q) * k) as number;
        const [A, B] = [m / p, m / q].map((v) => (m / p < 0 ? -v : v));
        const K = m / p < 0 ? -m : m;
        const wantX = r.chance(0.5);
        const v = wantX ? "x" : "y";
        const other = wantX ? "y" : "x";
        return {
          ask: `Find the $${v}$-intercept.`,
          math: [`${coef(A, "x")} ${T(B, "y")} = ${K}`],
          answer: { kind: "set", text: `${v} = ${wantX ? p : q}`, alts: [wantX ? `(${p}, 0)` : `(0, ${q})`] },
          check: "none",
          steps: [
            step(`Put $0$ in for $${other}$`, `${wantX ? coef(A, "x") : coef(B, "y")} = ${K}`, `The $${v}$-intercept is where the line crosses the $${v}$-axis, and every point there has $${other} = 0$. **That whole term disappears.**`),
            ...(Math.abs(wantX ? A : B) === 1 && (wantX ? A : B) === 1 ? [] : [divideBy(wantX ? A : B, K, v)]),
            step("Name the point", wantX ? `(${p}, 0)` : `(0, ${q})`, `Typing just $${wantX ? p : q}$ is fine too.`),
          ],
        };
      },
    },
  },
  {
    id: "parallel-perpendicular",
    course: c,
    unit: "Lines",
    title: "Parallel and perpendicular slopes",
    idea: "Parallel lines have **equal slopes**. For perpendicular, **flip the slope and change its sign**.",
    kinds: {
      perpendicular: (r) => {
        const [n, d, b] = until(() => [r.nz(-7, 7), r.int(1, 6), r.nz(-9, 9)], ([p, q]) => gcd(p, q) === 1 && Math.abs(p) !== q);
        return {
          ask: "Find the slope of a line **perpendicular** to this one.",
          math: [`y = ${coef(n, "x", d)} ${plus(b)}`],
          answer: { kind: "set", text: frac(-d, n) },
          check: "none",
          steps: [
            step("Read the slope", `m = ${frac(n, d)}`, `In $y = mx + b$ the slope is **the number multiplying $x$**. The $${b}$ only moves the line up or down.`),
            step("Flip it", `${d}/${Math.abs(n)}`, d === 1 ? `Think of $${Math.abs(n)}$ as $${Math.abs(n)}/1$ first.` : "Turning a line a quarter turn **swaps its rise and its run**."),
            step("Change the sign", `m = [[${frac(-d, n)}]]`, `If one line climbs, a line at right angles to it falls. Check: the two slopes **multiply to $-1$**.`),
          ],
        };
      },
    },
  },
  {
    id: "substitution",
    course: c,
    unit: "Systems",
    title: "Systems by substitution",
    idea: "If you know what y equals, you can **trade it for that everywhere**.",
    kinds: {
      "y-alone": (r) => {
        const [m, b, x, A, B] = until(() => [r.nz(-4, 5), r.nz(-8, 8), r.nz(-6, 6), r.nz(-4, 5), r.nz(-4, 4)], ([p, , , s, t]) => s + t * p !== 0 && Math.abs(s + t * p) !== 1);
        const y = m * x + b;
        const k = A * x + B * y;
        return {
          ask: "Solve the system.",
          math: [`y = ${lin(m, b)}`, `${coef(A, "x")} ${T(B, "y")} = ${k}`],
          answer: { kind: "set", text: `(${x}, ${y})` },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "solve",
          steps: [
            step("Put the first equation into the second", `${coef(A, "x")} ${B < 0 ? "-" : "+"} ${Math.abs(B) === 1 ? "" : Math.abs(B)}([[${lin(m, b)}]]) = ${k}`, `$y$ and $${lin(m, b)}$ are **the same thing**, so one can replace the other. Keep the parentheses.`),
            step("Multiply out and combine", `${lin(A + B * m, B * b)} = ${k}`, "Now there is **only one letter**, so you can solve it."),
            moveConstant(lin(A + B * m, B * b), B * b, k, coef(A + B * m, "x")),
            ...(A + B * m === 1 ? [] : [divideBy(A + B * m, (A + B * m) * x)]),
            step("Put $x$ back in to find $y$", `y = ${m}(${x}) ${plus(b)} = ${y}`, "Use the equation that **already has $y$ alone**. It is the quickest."),
            step("Write the point", `(${x}, ${y})`, "This is **where the two lines cross**, so it works in both equations."),
          ],
        };
      },
    },
  },
  {
    id: "elimination",
    course: c,
    unit: "Systems",
    title: "Systems by elimination",
    idea: "Line up **opposite terms** and **add the equations** so one letter disappears.",
    kinds: {
      add: (r) => {
        const [a, b, d, x, y] = until(() => [r.int(1, 6), r.int(1, 6), r.int(1, 6), r.nz(-6, 7), r.nz(-6, 7)], ([p, , q]) => p + q > 1);
        const [k, m] = [a * x + b * y, d * x - b * y];
        return {
          ask: "Solve the system.",
          math: [`${coef(a, "x")} + ${coef(b, "y")} = ${k}`, `${coef(d, "x")} - ${coef(b, "y")} = ${m}`],
          answer: { kind: "set", text: `(${x}, ${y})` },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "solve",
          steps: [
            step("Add the two equations", `${a + d}x = ${k + m}`, `$+ ${coef(b, "y")}$ and $- ${coef(b, "y")}$ are **opposites, so they cancel**. Equal things added to equal things stay equal.`),
            divideBy(a + d, k + m),
            step("Put $x$ into either equation", `${a}(${x}) + ${coef(b, "y")} = ${k}`, "The first one works. So would the second."),
            step("Solve for $y$", [`${coef(b, "y")} = ${b * y}`, ...(b > 1 ? [`y = ${y}`] : [])], `${a * x < 0 ? "Add" : "Subtract"} $${Math.abs(a * x)}$ ${a * x < 0 ? "to" : "from"} both sides${b > 1 ? `, then divide by $${b}$` : ""}.`),
            step("Write the point", `(${x}, ${y})`, "Check it in **the equation you did not use**."),
          ],
        };
      },
      multiply: (r) => {
        const [a, b, d, k, x, y] = until(() => [r.int(1, 5), r.int(1, 4), r.int(1, 5), r.int(2, 4), r.nz(-5, 6), r.nz(-5, 6)], ([p, , q, s]) => p * s + q > 1 && p !== q);
        const [m, n] = [a * x - b * y, d * x + b * k * y];
        return {
          ask: "Solve the system.",
          math: [`${coef(a, "x")} - ${coef(b, "y")} = ${m}`, `${coef(d, "x")} + ${coef(b * k, "y")} = ${n}`],
          answer: { kind: "set", text: `(${x}, ${y})` },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "solve",
          steps: [
            step(`Multiply the first equation by $${k}$`, `[[${coef(a * k, "x")} - ${coef(b * k, "y")} = ${m * k}]]`, `That makes the $y$ terms opposites: $- ${b * k}y$ and $+ ${b * k}y$. **Multiply every term**, including the right side.`),
            step("Add it to the second equation", `${a * k + d}x = ${m * k + n}`, "The $y$ terms **cancel**."),
            divideBy(a * k + d, m * k + n),
            step("Put $x$ into the second equation", [`${d === 1 ? x : `${d}(${x})`} + ${coef(b * k, "y")} = ${n}`, `${coef(b * k, "y")} = ${b * k * y}`, `y = ${y}`], "Either original equation works."),
            step("Write the point", `(${x}, ${y})`, "This is **where the two lines cross**."),
          ],
        };
      },
    },
  },
  {
    id: "function-notation",
    course: c,
    unit: "Functions",
    title: "Function notation",
    idea: "f(3) means: **put 3 in for x everywhere** and see what comes out.",
    kinds: {
      evaluate: (r) => {
        const [a, b, k, x] = [r.pick([1, 2, 3, -1, -2]), r.nz(-6, 6), r.nz(-9, 9), r.nz(-4, 5)];
        const v = a * x * x + b * x + k;
        const A = a === 1 ? "" : a === -1 ? "-" : num(a);
        return {
          ask: `Find $f(${x})$.`,
          math: [`f(x) = ${poly([a, b, k])}`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step(`Put $${x}$ in for every $x$`, `f(${x}) = ${A}([[${x}]])^2 ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}([[${x}]]) ${plus(k)}`, `$f(${x})$ is not $f$ times $${x}$. It is **the output** when the input is $${x}$.`),
            step("Square first", `f(${x}) = ${A}([[${x * x}]]) ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}(${x}) ${plus(k)}`, "**Powers come before multiplying.**"),
            step("Multiply, then add in order", [`f(${x}) = ${a * x * x} ${plus(b * x)} ${plus(k)}`, `f(${x}) = ${v}`], "Then add from left to right."),
          ],
        };
      },
    },
  },
  {
    id: "arithmetic-sequences",
    course: c,
    unit: "Sequences",
    title: "Arithmetic sequences",
    idea: "Each term **adds the same number**, so the nth term is the first plus n - 1 of those jumps.",
    kinds: {
      term: (r) => {
        const [a, d, n] = [r.int(-10, 15), r.nz(-7, 9), r.int(12, 40)];
        const v = a + (n - 1) * d;
        return {
          ask: `Find term number $${n}$ of the sequence.`,
          math: [`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step("Find the jump", `d = ${a + d} - ${par(a)} = ${d}`, "Subtract any term from the one after it. **The jump is the same every time.**"),
            step("Write the formula", `a_n = a_1 + (n - 1)d`, "The first term has had **no jumps yet**, so term $n$ has had $n - 1$ of them."),
            step("Put the numbers in", [`a_{${n}} = ${a} + (${n} - 1)(${d})`, `a_{${n}} = ${a} ${plus((n - 1) * d)} = ${v}`], `That is the first term and $${n - 1}$ jumps of $${d}$.`),
          ],
        };
      },
      rule: (r) => {
        const [a, d] = until(() => [r.int(-10, 15), r.nz(-7, 9)], ([p, q]) => p !== q);
        return {
          ask: "Write a formula for the $n$th term.",
          math: [`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...`],
          answer: { kind: "expr", text: lin(d, a - d, "n"), form: "expanded" },
          typing: "Use the letter $n$.",
          keys: ["n", "+"],
          check: "none",
          steps: [
            step("Find the jump", `d = ${a + d} - ${par(a)} = ${d}`, "Subtract any term from **the one after it**."),
            step("Put it into the formula", `a_n = ${a} + (n - 1)(${d})`, "Term $n$ has had $n - 1$ **jumps from the first term**."),
            step("Multiply out and combine", [`a_n = ${a} ${T(d, "n")} ${plus(-d)}`, `a_n = ${lin(d, a - d, "n")}`], `**Check with $n = 1$**: it should give back $${a}$.`),
          ],
        };
      },
    },
  },
  {
    id: "geometric-sequences",
    course: c,
    unit: "Sequences",
    title: "Geometric sequences",
    idea: "Each term **multiplies by the same number**, so the nth term has that number multiplied in n - 1 times.",
    kinds: {
      term: (r) => {
        const [a, q, n] = [r.int(1, 6), r.pick([2, 3, -2, 4, -3]), r.int(6, 8)];
        const v = a * q ** (n - 1);
        return {
          ask: `Find term number $${n}$ of the sequence.`,
          math: [`${a}, ${a * q}, ${a * q * q}, ${a * q ** 3}, ...`],
          answer: { kind: "set", text: num(v) },
          check: "none",
          steps: [
            step("Find the ratio", `${a * q} ÷ ${a} = ${q}`, "**Divide any term by the one before it.** It comes out the same every time."),
            step("Write the formula", "a_n = a_1 × r^{n - 1}", "The first term **has not been multiplied yet**, so term $n$ has been multiplied $n - 1$ times."),
            step("Put the numbers in", [`a_${n} = ${a} × (${q})^${n - 1}`, `a_${n} = ${a} × ${par(q ** (n - 1))} = ${v}`], "**The power comes before the multiplying.**"),
          ],
        };
      },
    },
  },
  {
    id: "exponent-rules",
    course: c,
    unit: "Exponents and radicals",
    title: "Exponent rules",
    idea: "Same base: multiplying **adds the exponents**, dividing **subtracts them**, and a power of a power **multiplies them**.",
    kinds: {
      product: (r) => {
        const [a, b, m, n] = [r.int(2, 8), r.int(2, 8), r.int(2, 7), r.int(2, 7)];
        return rewrite("Simplify.", `${a}x^${m} * ${b}x^${n}`, `${a * b}x^${m + n}`, "simplest", [
          step("Multiply the numbers", `[[${a * b}]] * x^${m} * x^${n}`, "The **order of multiplying does not matter**, so the plain numbers can go first."),
          step("Add the exponents", [`${a * b}x^{${m} [[+]] ${n}}`, `${a * b}x^${m + n}`], `$x^${m}$ is ${m} copies of $x$ and $x^${n}$ is ${n} more. That makes $${m + n}$ **copies in all**.`),
        ]);
      },
      quotient: (r) => {
        const [k, b, m, n] = until(() => [r.int(2, 7), r.int(2, 6), r.int(5, 12), r.int(2, 6)], ([, , p, q]) => p - q > 1);
        return rewrite("Simplify.", `{${k * b}x^${m}}/{${b}x^${n}}`, `${k}x^${m - n}`, "simplest", [
          step("Divide the numbers", `[[${k}]] * x^${m}/x^${n}`, `$${k * b} ÷ ${b} = ${k}$.`),
          step("Subtract the exponents", [`${k}x^{${m} [[-]] ${n}}`, `${k}x^${m - n}`], `${n} copies of $x$ on the bottom **cancel** ${n} of the ${m} on top.`),
        ]);
      },
      power: (r) => {
        const [a, m, n, e] = [r.int(2, 5), r.int(2, 6), r.int(2, 6), r.int(2, 3)];
        return rewrite("Simplify.", `(${a}x^${m}y^${n})^${e}`, `${a ** e}x^${m * e}y^${n * e}`, "simplest", [
          step(`Give the power to every factor`, `[[${a}^${e}]] * (x^${m})^${e} * (y^${n})^${e}`, "Everything inside is multiplied together, so **each piece gets repeated**. That includes the number."),
          step("Work out the number and multiply the exponents", `${a ** e}x^${m * e}y^${n * e}`, `$(x^${m})^${e}$ is $x^${m}$ written ${e} times, so the exponent is $${m} × ${e} = ${m * e}$.`),
        ], { keys: ["x", "y"] });
      },
    },
  },
  {
    id: "negative-exponents",
    course: c,
    unit: "Exponents and radicals",
    title: "Negative exponents",
    idea: "A negative exponent moves the power to **the other side of the fraction bar**.",
    kinds: {
      number: (r) => {
        const [b, e] = r.pick([[2, 3], [2, 4], [2, 5], [3, 2], [3, 3], [4, 2], [4, 3], [5, 2], [6, 2], [7, 2], [10, 3]] as const);
        return {
          ask: "Evaluate. Write the answer as a **fraction**.",
          math: [`${b}^{-${e}}`],
          answer: { kind: "set", text: `1/${b ** e}`, form: "fraction" },
          check: "same",
          steps: [
            step("Move the power under a $1$", `1/{${b}^${e}}`, "Each step down in the exponent divides by the base. Going below zero means **dividing instead of multiplying**. It does not make the number negative."),
            step("Work out the power", `1/${b ** e}`, `$${b}^${e} = ${Array(e).fill(b).join(" × ")} = ${b ** e}$.`),
          ],
        };
      },
      letters: (r) => {
        const [a, m, n, k] = [r.int(2, 9), r.int(2, 7), r.int(2, 7), r.int(1, 5)];
        return rewrite("Simplify. Use positive exponents only.", `{${a}x^{-${m}}y^${n}}/{y^{-${k}}}`, `{${a}y^${n + k}}/{x^${m}}`, "simplest", [
          step(`Move $x^{-${m}}$ to the bottom`, `{${a}y^${n}}/{[[x^${m}]]y^{-${k}}}`, "A negative exponent on top **belongs on the bottom** with a positive exponent."),
          step(`Move $y^{-${k}}$ to the top`, `{${a}y^${n}[[y^${k}]]}/{x^${m}}`, `The same rule works the other way. The $${a}$ has no negative exponent, so it **stays put**.`),
          step("Add the exponents of $y$", `{${a}y^${n + k}}/{x^${m}}`, "Same base multiplied, so **the exponents add**."),
        ], { keys: ["x", "y"] });
      },
    },
  },
  {
    id: "scientific-notation",
    course: c,
    unit: "Exponents and radicals",
    title: "Scientific notation",
    idea: "**One digit in front of the point**, times a power of 10 that counts how far the point moved.",
    kinds: {
      large: (r) => {
        const [d, e] = [until(() => r.int(11, 99), (n) => n % 10 !== 0), r.int(3, 7)];
        const n = (d / 10) * 10 ** e;
        return {
          ask: "Write the number in **scientific notation**.",
          math: [num(Math.round(n))],
          answer: { kind: "set", text: `${num(d / 10)} × 10^${e}`, form: "scientific" },
          typing: "Type it like $4.5 × 10^3$.",
          keys: ["×"],
          check: "same",
          steps: [
            step("Move the point to just after the first digit", `[[${num(d / 10)}]]`, "The front number has to be **at least $1$ and less than $10$**."),
            step("Count how far it moved", `${num(d / 10)} × 10^[[${e}]]`, `The point moved $${e}$ places left. Multiplying by $10^${e}$ moves it back, so **the value has not changed**.`),
          ],
        };
      },
      small: (r) => {
        const [d, e] = [until(() => r.int(11, 99), (n) => n % 10 !== 0), r.int(2, 5)];
        return {
          ask: "Write the number in **scientific notation**.",
          math: [(d / 10 / 10 ** e).toFixed(e + 1)],
          answer: { kind: "set", text: `${num(d / 10)} × 10^{-${e}}`, form: "scientific" },
          typing: "Type it like $4.5 × 10^{-3}$.",
          keys: ["×"],
          check: "same",
          steps: [
            step("Move the point to just after the first digit that is not zero", `[[${num(d / 10)}]]`, "The front number has to be **at least $1$ and less than $10$**."),
            step("Count how far it moved", `${num(d / 10)} × 10^{[[-${e}]]}`, `The point moved $${e}$ places right, which made the number bigger. **The negative exponent makes it small again.**`),
          ],
        };
      },
    },
  },
  {
    id: "simplifying-radicals",
    course: c,
    unit: "Exponents and radicals",
    title: "Simplifying radicals",
    idea: "Pull the **biggest perfect square** out from under the root.",
    kinds: {
      single: (r) => {
        const [k, b, a] = [r.int(2, 7), r.pick([2, 3, 5, 6, 7, 10]), r.pick([1, 1, 2, 3])];
        const n = k * k * b;
        return {
          ask: "Simplify the radical.",
          math: [root(a, n)],
          answer: { kind: "set", text: root(a * k, b) },
          check: "same",
          steps: [
            step("Find the biggest perfect square inside", `${n} = [[${k * k}]] × ${b}`, `Run through $4, 9, 16, 25, 36, 49$. **The biggest one** that divides $${n}$ is $${k * k}$.`),
            step("Split the root", `${a === 1 ? "" : a}sqrt(${k * k}) × sqrt(${b})`, "The root of a product is **the product of the roots**."),
            step("Take the root of the square", root(a * k, b), a === 1 ? `$sqrt(${k * k}) = ${k}$, and $sqrt(${b})$ has **no square left in it**.` : `$sqrt(${k * k}) = ${k}$, and it **multiplies the** $${a}$ already in front.`),
          ],
        };
      },
      add: (r) => {
        const [b, m, n] = until(() => [r.pick([2, 3, 5]), r.int(2, 6), r.int(2, 6)], ([, p, q]) => p !== q);
        const s = r.pick([1, -1]);
        const [p, q] = s < 0 && m < n ? [n, m] : [m, n];
        const op = s > 0 ? "+" : "-";
        return {
          ask: "Simplify.",
          math: [`sqrt(${p * p * b}) ${op} sqrt(${q * q * b})`],
          answer: { kind: "set", text: root(p + s * q, b) },
          check: "same",
          steps: [
            step("Simplify each root", [`sqrt(${p * p * b}) = sqrt(${p * p} × ${b}) = ${p}sqrt(${b})`, `sqrt(${q * q * b}) = sqrt(${q * q} × ${b}) = ${q}sqrt(${b})`], "You cannot add what is under the roots. **Simplify first** and see if they match."),
            step("Combine like roots", [`[[${p}]]sqrt(${b}) ${op} [[${q}]]sqrt(${b})`, root(p + s * q, b)], `Treat $sqrt(${b})$ **like a letter**: $${p}$ of them ${s > 0 ? "and" : "take away"} $${q}$ of them.`),
          ],
        };
      },
    },
  },
  {
    id: "adding-polynomials",
    course: c,
    unit: "Polynomials",
    title: "Adding and subtracting polynomials",
    idea: "Combine terms with **the same power**. A minus sign in front of parentheses **changes every sign inside**.",
    kinds: {
      subtract: (r) => {
        const [p, q] = until(() => [[r.int(2, 8), r.nz(-9, 9), r.nz(-9, 9)], [r.int(1, 7), r.nz(-9, 9), r.nz(-9, 9)]], ([a, b]) => a.every((v, i) => v !== b[i]));
        const d = p.map((v, i) => v - q[i]);
        const neg = q.map((v) => -v);
        return rewrite("Simplify.", `(${poly(p)}) - (${poly(q)})`, poly(d), "expanded", [
          step("Change every sign in the second parentheses", `${poly(p)} [[${neg[0] < 0 ? "-" : "+"} ${poly([Math.abs(neg[0]), 0, 0])} ${T(neg[1], "x")} ${plus(neg[2])}]]`, "Subtracting the whole group means subtracting each term, so **each sign flips**. Missing the later ones is the most common slip here."),
          step("Combine like terms", poly(d), "Match $x^2$ with $x^2$, $x$ with $x$, and numbers with numbers. **The exponents do not change.**"),
        ]);
      },
      add: (r) => {
        const [p, q] = until(() => [[r.int(2, 8), r.nz(-9, 9), r.nz(-9, 9)], [r.nz(-7, 7), r.nz(-9, 9), r.nz(-9, 9)]], ([a, b]) => a.every((v, i) => v + b[i] !== 0));
        return rewrite("Simplify.", `(${poly(p)}) + (${poly(q)})`, poly(p.map((v, i) => v + q[i])), "expanded", [
          step("Group matching powers", `(${p[0]}x^2 ${T(q[0], "x^2")}) + (${coef(p[1], "x")} ${T(q[1], "x")}) + (${p[2]} ${plus(q[2])})`, "Adding a group **does not change any signs**, so the parentheses can go."),
          step("Combine each group", poly(p.map((v, i) => v + q[i])), "Add the numbers in front and **leave the exponents alone**."),
        ]);
      },
    },
  },
  {
    id: "multiplying-binomials",
    course: c,
    unit: "Polynomials",
    title: "Multiplying binomials",
    idea: "**Every term** in the first parentheses multiplies **every term in the second**.",
    kinds: {
      foil: (r) => {
        const [a, b, k, d] = [r.int(1, 4), r.nz(-8, 8), r.int(1, 4), r.nz(-8, 8)];
        const p = mul([a, b], [k, d]);
        return rewrite("Multiply.", `(${lin(a, b)})(${lin(k, d)})`, poly(p), "expanded", [
          step("Multiply every pair", `${coef(a * k, "x^2")} ${T(a * d, "x")} ${T(b * k, "x")} ${plus(b * d)}`, "**First, outside, inside, last**: four products, so nothing gets missed."),
          step("Combine the middle terms", poly(p), `$${a * d} ${plus(b * k)} = ${p[1]}$${p[1] === 0 ? ", so the $x$ terms cancel" : ""}.`),
        ]);
      },
      square: (r) => {
        const [a, b] = [r.int(1, 5), r.nz(-9, 9)];
        const p = mul([a, b], [a, b]);
        return rewrite("Multiply.", `(${lin(a, b)})^2`, poly(p), "expanded", [
          step("Write it out twice", `(${lin(a, b)})(${lin(a, b)})`, `Squaring means **multiplying it by itself**. It is not $${a === 1 ? "" : a * a}x^2 + ${b * b}$, because the middle terms would be missing.`),
          step("Multiply every pair", `${coef(a * a, "x^2")} ${T(a * b, "x")} ${T(a * b, "x")} ${plus(b * b)}`, "The outside and inside products are **the same**."),
          step("Combine the middle terms", poly(p), `Two of them make $${coef(2 * a * b, "x")}$.`),
        ]);
      },
    },
  },
  {
    id: "factoring-gcf",
    course: c,
    unit: "Factoring",
    title: "Factoring out the GCF",
    idea: "Ask **what every term shares**, and pull it out front.",
    kinds: {
      gcf: (r) => {
        const [g, a, b, e] = until(() => [r.int(2, 9), r.int(1, 7), r.nz(-9, 9), r.int(1, 3)], ([, p, q]) => gcd(p, q) === 1 && Math.abs(q) > 1);
        const px = e === 1 ? "x" : `x^${e}`;
        return rewrite("Factor completely.", `${g * a}x^${e + 1} ${T(g * b, px)}`, `${g}${px}(${lin(a, b)})`, "factored", [
          step("Find what both terms share", `"GCF:" ${g}${px}`, `$${g}$ is **the biggest number that divides both** $${g * a}$ and $${Math.abs(g * b)}$. Both terms have at least $${px}$.`),
          step("Divide each term by it", `[[${g}${px}]](${lin(a, b)})`, `$${g * a}x^${e + 1} ÷ ${g}${px} = ${coef(a, "x")}$, and the second term leaves $${b}$. **Multiply back out to check.**`),
        ], {}, e + 1);
      },
    },
  },
  {
    id: "factoring-trinomials",
    course: c,
    unit: "Factoring",
    title: "Factoring trinomials",
    idea: "Find two numbers that **multiply to the last number** and **add to the middle one**.",
    kinds: {
      simple: (r) => {
        const [p, q] = until(() => [r.nz(-9, 10), r.nz(-9, 10)], ([m, n]) => m + n !== 0);
        return rewrite("Factor completely.", poly([1, p + q, p * q]), `${bin(p)}${bin(q)}`, "factored", [
          pairStep(p, q),
          step("Put them into the parentheses", `(x [[${plus(p)}]])(x [[${plus(q)}]])`, "The order of the two factors **does not matter**. Multiply them out to check."),
        ], {}, 2);
      },
      "gcf-first": (r) => {
        const [g, p, q] = until(() => [r.int(2, 5), r.nz(-6, 7), r.nz(-6, 7)], ([, m, n]) => m + n !== 0);
        return rewrite("Factor completely.", poly([g, g * (p + q), g * p * q]), `${g}${bin(p)}${bin(q)}`, "factored", [
          step(`Pull out the $${g}$`, `[[${g}]](${poly([1, p + q, p * q])})`, "Always look for **a number every term shares** first. It makes the rest much smaller."),
          pairStep(p, q, `Now factor what is in the parentheses. `),
          step("Put them into the parentheses", `${g}(x [[${plus(p)}]])(x [[${plus(q)}]])`, `Keep the $${g}$ in front. **It is part of the answer.**`),
        ], {}, 2);
      },
    },
  },
  {
    id: "factoring-leading",
    course: c,
    unit: "Factoring",
    title: "Factoring when a is not 1",
    idea: "Multiply a and c, **split the middle term** with that pair, then factor by grouping.",
    kinds: {
      ac: (r) => {
        const [a, b, k, d] = until(() => [r.int(2, 5), r.nz(-7, 7), r.int(1, 3), r.nz(-7, 7)], ([p, q, s, t]) => gcd(p, q) === 1 && gcd(s, t) === 1 && p * t + q * s !== 0 && p * t !== q * s);
        const [A, B, C] = mul([a, b], [k, d]);
        const [m, n] = [a * d, b * k];
        return rewrite("Factor completely.", poly([A, B, C]), `${bin(b, a)}${bin(d, k)}`, "factored", [
          step(`Multiply the first and last numbers`, `${A} × ${par(C)} = ${A * C}`, "This is the trick that lets the pair method work **when $x^2$ has a number in front**."),
          step(`Find two numbers that multiply to $${A * C}$ and add to $${B}$`, [`${par(m)} × ${par(n)} = ${A * C}`, `${m} ${plus(n)} = ${B}`], "List the pairs that multiply correctly and **check their sums**."),
          step("Split the middle term", `${A}x^2 [[${T(m, "x")} ${T(n, "x")}]] ${plus(C)}`, `$${coef(B, "x")}$ is worth the same as those two together, so **nothing has changed**.`),
          step("Factor each half", `${coef(a, "x")}(${lin(k, d)}) ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "1" : Math.abs(b)}(${lin(k, d)})`, "Pull out what the first two terms share, then what the last two share. **Matching groups** mean you are on track."),
          step("Pull out the matching group", `${bin(b, a)}${bin(d, k)}`, `Both halves have $(${lin(k, d)})$ in them.`),
        ], {}, 2);
      },
    },
  },
  {
    id: "difference-of-squares",
    course: c,
    unit: "Factoring",
    title: "Difference of squares",
    idea: "a² - b² always factors as **(a + b)(a - b)**.",
    kinds: {
      plain: (r) => {
        const [a, b] = until(() => [r.int(1, 7), r.int(2, 11)], ([p, q]) => gcd(p, q) === 1);
        return rewrite("Factor completely.", `${coef(a * a, "x^2")} - ${b * b}`, `(${lin(a, b)})(${lin(a, -b)})`, "factored", [
          step("Write both terms as squares", `(${coef(a, "x")})^2 - (${b})^2`, "Two perfect squares with a minus between them. This pattern **does not work with a plus**."),
          step("Use the pattern", `(${lin(a, b)})(${lin(a, -b)})`, "One factor adds and one subtracts, so **the middle terms cancel** when you multiply back."),
        ], {}, 2);
      },
    },
  },
  {
    id: "quadratics-factoring",
    course: c,
    unit: "Quadratics",
    title: "Solving quadratics by factoring",
    idea: "If two things multiply to zero, **one of them has to be zero**.",
    kinds: {
      zero: (r) => {
        const [p, q] = until(() => [r.nz(-9, 9), r.nz(-9, 9)], ([m, n]) => m + n !== 0 && m > n);
        return solveFor(`${poly([1, -(p + q), p * q])} = 0`, `x = ${p} "or" x = ${q}`, [
          pairStep(-p, -q),
          step("Factor the left side", `${bin(-p)}${bin(-q)} = 0`, "Now it is two things multiplied together, and **the total is zero**."),
          step("Set each factor equal to zero", `${lin(1, -p)} = 0 "or" ${lin(1, -q)} = 0`, "The only way to multiply and get zero is if **one of the pieces is zero**."),
          step("Solve each one", `x = ${p} "or" x = ${q}`, "The answers have **the opposite signs** of the numbers in the parentheses."),
        ], { typing: TWO_ANSWERS });
      },
      rearrange: (r) => {
        const [p, q, k] = until(() => [r.nz(-8, 8), r.nz(-8, 8), r.nz(-12, 12)], ([m, n, s]) => m + n !== 0 && m > n && m * n + s !== 0);
        return solveFor(`${poly([1, -(p + q), p * q + k])} = ${k}`, `x = ${p} "or" x = ${q}`, [
          step(k > 0 ? `Subtract $${k}$ from both sides` : `Add $${-k}$ to both sides`, `${poly([1, -(p + q), p * q])} = [[0]]`, "Factoring only helps when **one side is zero**, so get everything onto the left first."),
          pairStep(-p, -q),
          step("Factor", `${bin(-p)}${bin(-q)} = 0`, "Two things multiplied together make zero."),
          step("Solve each one", `x = ${p} "or" x = ${q}`, "One of the factors **has to be zero**."),
        ], { typing: TWO_ANSWERS });
      },
    },
  },
  {
    id: "square-root-method",
    course: c,
    unit: "Quadratics",
    title: "Solving by square roots",
    idea: "**Get the square alone**, then take the root of both sides. Remember **plus and minus**.",
    kinds: {
      shifted: (r) => {
        const [h, k] = [r.nz(-9, 9), r.int(2, 10)];
        return solveFor(`(${lin(1, -h)})^2 = ${k * k}`, `x = ${h + k} "or" x = ${h - k}`, [
          step("Take the square root of both sides", `${lin(1, -h)} = [[±]] ${k}`, `Both $${k}$ and $-${k}$ square to $${k * k}$, so **you need both**.`),
          step("Split it into two equations", `${lin(1, -h)} = ${k} "or" ${lin(1, -h)} = -${k}`, "The plus or minus stands for **two separate equations**."),
          step(h > 0 ? `Add $${h}$ in both` : `Subtract $${-h}$ in both`, `x = ${h + k} "or" x = ${h - k}`, "Do the same move in each one."),
        ], { typing: TWO_ANSWERS });
      },
      radical: (r) => {
        const [a, n, b] = until(() => [r.int(2, 5), r.int(5, 60), r.nz(-12, 12)], ([, m]) => splitRoot(m)[1] !== 1 && splitRoot(m)[0] > 1);
        const [k, m] = splitRoot(n);
        const ans = root(k, m);
        return solveFor(`${a}x^2 ${plus(b)} = ${a * n + b}`, `x = ${ans} "or" x = -${ans}`, [
          moveConstant(`${a}x^2 ${plus(b)}`, b, a * n + b, `${a}x^2`),
          divideBy(a, a * n, "x^2"),
          step("Take the square root of both sides", `x = [[±]] sqrt(${n})`, "A positive and a negative number both square to this, so **keep both**."),
          step("Simplify the root", `x = ± ${ans}`, `$${n} = ${k * k} × ${m}$, and $sqrt(${k * k}) = ${k}$.`),
        ], { typing: "Leave roots in your answer. You can type $±$.", keys: ["±"] });
      },
    },
  },
  {
    id: "quadratic-formula",
    course: c,
    unit: "Quadratics",
    title: "Quadratic formula",
    idea: "Read off **a, b and c**, and the formula gives every solution.",
    kinds: {
      rational: (r) => {
        const [a, p, k, q] = until(() => [r.int(2, 4), r.nz(-7, 7), 1, r.nz(-5, 5)], ([m, n, s, t]) => gcd(m, n) === 1 && m * t + n * s !== 0 && -n / m !== -t);
        const [A, B, C] = mul([a, p], [k, q]);
        const D = B * B - 4 * A * C;
        const s = Math.sqrt(D);
        const [x, y] = [frac(-B + s, 2 * A), frac(-B - s, 2 * A)];
        return solveFor(`${poly([A, B, C])} = 0`, `x = ${x} "or" x = ${y}`, [
          step("Read off the numbers", `a = ${A}, "  " b = ${B}, "  " c = ${C}`, "Match it to $ax^2 + bx + c = 0$. Each one **takes the sign in front of it**."),
          step("Put them into the formula", `x = {-${par(B)} ± sqrt((${B})^2 - 4(${A})(${C}))}/{2(${A})}`, "The formula is $x = {-b ± sqrt(b^2 - 4ac)}/{2a}$. **Parentheses around each number** protect the signs."),
          step("Work out what is under the root", [`(${B})^2 - 4(${A})(${C}) = ${D}`, `x = {${-B} ± sqrt(${D})}/${2 * A} = {${-B} ± ${s}}/${2 * A}`], `$sqrt(${D}) = ${s}$ exactly, so there are **two clean answers**.`),
          step("Do it once with plus, once with minus", `x = {${-B} + ${s}}/${2 * A} = ${x} "or" x = {${-B} - ${s}}/${2 * A} = ${y}`, "Then reduce each fraction."),
        ], { typing: TWO_ANSWERS });
      },
    },
  },
  {
    id: "vertex",
    course: c,
    unit: "Quadratics",
    title: "Vertex of a parabola",
    idea: "The vertex sits at x = -b/2a, **halfway between the two sides**.",
    kinds: {
      standard: (r) => {
        const [a, h, k] = [r.pick([1, 1, 2, 3, -1, -2]), r.nz(-5, 5), r.int(-9, 9)];
        const [B, C] = [-2 * a * h, a * h * h + k];
        const A = a === 1 ? "" : a === -1 ? "-" : num(a);
        return {
          ask: "Find the vertex of the parabola.",
          math: [`y = ${poly([a, B, C])}`],
          answer: { kind: "set", text: `(${h}, ${k})` },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "none",
          steps: [
            step("Use $x = -b/{2a}$", [`x = -{${B}}/{2(${a})}`, `x = ${h}`], `Here $a = ${a}$ and $b = ${B}$. A parabola is symmetric, and **this is its middle**.`),
            step("Put that $x$ back in", `y = ${A}([[${h}]])^2 ${B < 0 ? "-" : "+"} ${Math.abs(B)}([[${h}]]) ${plus(C)}`, "The vertex is **a point on the curve**, so its $y$ comes from the equation."),
            step("Work it out", `y = ${a * h * h} ${plus(B * h)} ${plus(C)} = ${k}`, "**Square first**, then multiply, then add."),
            step("Write the point", `(${h}, ${k})`, a > 0 ? "The parabola opens up, so this is its **lowest point**." : "The parabola opens down, so this is its **highest point**."),
          ],
        };
      },
    },
  },
];
