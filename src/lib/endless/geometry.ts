import { coef, divideBy, frac, gcd, lin, moveConstant, num, par, plus, root, splitRoot, step, until } from "./make";
import { circle, crossing, exterior, fromAngles, heightTriangle, inscribed, linearPair, parallels, polygon, segment, similar, solid, trapezoid, triangle } from "./figures";
import type { Figure, Problem, Step, Topic } from "./types";

const c = "geometry" as const;

const find = (ask: string, fig: Figure | undefined, text: string, steps: Step[], extra: Partial<Problem> = {}): Problem => ({
  ask,
  math: [],
  ...(fig ? { fig } : {}),
  answer: { kind: "set", text },
  steps,
  check: "solve",
  ...extra,
});

const DEG = "Type just the number, without the degree sign.";
const PI = { typing: "Leave $π$ in the answer.", keys: ["π"], check: "none" as const };
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29], [12, 16, 20]] as const;
const rad = (d: number) => (d * Math.PI) / 180;

/** The ordinary end of an angle problem: ax + b = total. */
const finish = (a: number, b: number, total: number): Step[] => [...(b ? [moveConstant(lin(a, b), b, total, coef(a, "x"))] : []), ...(a > 1 ? [divideBy(a, total - b)] : [])];

export const GEOMETRY: Topic[] = [
  {
    id: "segment-addition",
    course: c,
    unit: "Lines and angles",
    title: "Segment addition",
    idea: "The pieces of a segment **add up to the whole**.",
    kinds: {
      pieces: (r) => {
        const [a, b, k, d, x] = until(() => [r.int(1, 4), r.int(-4, 9), r.int(1, 4), r.int(-4, 9), r.int(3, 9)], ([p, q, s, t, y]) => p * y + q > 4 && s * y + t > 4 && q + t !== 0 && q !== 0 && t !== 0);
        const [m, n] = [a * x + b, k * x + d];
        return find("Point $B$ is on $AC$. Find $x$.", segment(["A", "B", "C"], [lin(a, b), lin(k, d)], [m, n], num(m + n), `Segment AC of length ${m + n}, split at B into ${lin(a, b)} and ${lin(k, d)}`), `x = ${x}`, [
          step("Write the pieces as a sum", `(${lin(a, b)}) + (${lin(k, d)}) = ${m + n}`, "$AB$ and $BC$ sit **end to end** and make all of $AC$."),
          step("Combine like terms", `${lin(a + k, b + d)} = ${m + n}`, `$${a} + ${k} = ${a + k}$ for the $x$ terms, and $${b} ${plus(d)} = ${b + d}$ for the numbers.`),
          ...finish(a + k, b + d, m + n),
        ]);
      },
    },
  },
  {
    id: "angle-pairs",
    course: c,
    unit: "Lines and angles",
    title: "Vertical angles and linear pairs",
    idea: "**Angles across from each other are equal.** Angles side by side on a line **add to 180°**.",
    kinds: {
      vertical: (r) => {
        const [a, b, x] = until(() => [r.int(2, 6), r.nz(-15, 20), r.int(8, 25)], ([p, q, y]) => p * y + q >= 38 && p * y + q <= 140);
        const v = a * x + b;
        return find("Find $x$.", crossing(v, [[0, `(${lin(a, b)})°`], [2, `${v}°`]], `Two lines cross. One angle is ${lin(a, b)} degrees and the angle across from it is ${v} degrees`), `x = ${x}`, [
          step("Set the two angles equal", `${lin(a, b)} = ${v}`, "They are **vertical angles**: across from each other where two lines cross. Vertical angles are always equal."),
          ...finish(a, b, v),
        ], { typing: DEG });
      },
      linear: (r) => {
        const [a, b, x] = until(() => [r.int(2, 6), r.nz(-15, 20), r.int(8, 25)], ([p, q, y]) => p * y + q >= 45 && p * y + q <= 135 && p * y + q !== 90);
        const v = a * x + b;
        const o = 180 - v;
        return find("Find $x$.", linearPair(v, `(${lin(a, b)})°`, `${o}°`, `A straight line split into two angles, ${lin(a, b)} degrees and ${o} degrees`), `x = ${x}`, [
          step("Add the angles to $180$", `(${lin(a, b)}) + ${o} = 180`, "Together the two angles make a straight line, and **a straight line is $180°$**."),
          step("Combine the numbers", `${lin(a, b + o)} = 180`, `$${b} + ${o} = ${b + o}$.`),
          ...finish(a, b + o, 180),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "parallel-lines",
    course: c,
    unit: "Lines and angles",
    title: "Parallel lines and a transversal",
    idea: "Between parallel lines, **matching and alternate angles are equal**. **Same-side angles add to 180°.**",
    kinds: {
      alternate: (r) => {
        const [a, b, x] = until(() => [r.int(2, 6), r.nz(-15, 20), r.int(8, 25)], ([p, q, y]) => p * y + q >= 50 && p * y + q <= 125 && Math.abs(p * y + q - 90) > 6);
        const v = a * x + b;
        return find("The two lines with arrows are parallel. Find $x$.", parallels(v, [{ line: "top", corner: 2, t: `(${lin(a, b)})°` }, { line: "bottom", corner: 0, t: `${v}°` }], `Two parallel lines cut by a third. Alternate interior angles are ${lin(a, b)} degrees and ${v} degrees`), `x = ${x}`, [
          step("Set the two angles equal", `${lin(a, b)} = ${v}`, "They are **alternate interior angles**: between the parallel lines, on opposite sides of the crossing line. Those are equal."),
          ...finish(a, b, v),
        ], { typing: DEG });
      },
      corresponding: (r) => {
        const [a, b, x] = until(() => [r.int(2, 6), r.nz(-15, 20), r.int(8, 25)], ([p, q, y]) => p * y + q >= 50 && p * y + q <= 125 && Math.abs(p * y + q - 90) > 6);
        const v = a * x + b;
        return find("The two lines with arrows are parallel. Find $x$.", parallels(v, [{ line: "top", corner: 0, t: `${v}°` }, { line: "bottom", corner: 0, t: `(${lin(a, b)})°` }], `Two parallel lines cut by a third. Corresponding angles are ${v} degrees and ${lin(a, b)} degrees`), `x = ${x}`, [
          step("Set the two angles equal", `${lin(a, b)} = ${v}`, "They are **corresponding angles**: the same corner at each crossing. Sliding one line onto the other makes them match exactly."),
          ...finish(a, b, v),
        ], { typing: DEG });
      },
      "same-side": (r) => {
        const [a, b, x] = until(() => [r.int(2, 6), r.nz(-15, 20), r.int(8, 25)], ([p, q, y]) => p * y + q >= 55 && p * y + q <= 125 && Math.abs(p * y + q - 90) > 6);
        const v = a * x + b;
        const o = 180 - v;
        return find("The two lines with arrows are parallel. Find $x$.", parallels(v, [{ line: "top", corner: 3, t: `${o}°` }, { line: "bottom", corner: 0, t: `(${lin(a, b)})°` }], `Two parallel lines cut by a third. Same-side interior angles are ${o} degrees and ${lin(a, b)} degrees`), `x = ${x}`, [
          step("Add the angles to $180$", `(${lin(a, b)}) + ${o} = 180`, "They are **same-side interior angles**: between the parallel lines, on the same side of the crossing line. One leans in as much as the other leans out."),
          step("Combine the numbers", `${lin(a, b + o)} = 180`, `$${b} + ${o} = ${b + o}$.`),
          ...finish(a, b + o, 180),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "triangle-angles",
    course: c,
    unit: "Triangles",
    title: "Triangle angle sum",
    idea: "The three angles of any triangle **add to 180°**.",
    kinds: {
      missing: (r) => {
        const [a, b] = until(() => [r.int(32, 95), r.int(32, 85)], ([p, q]) => 180 - p - q >= 48 && p !== 90 && q !== 90);
        const x = 180 - a - b;
        return find("Find $x$.", triangle({ pts: fromAngles(a, b), angles: [`${a}°`, `${b}°`, "x°"], alt: `Triangle with angles ${a} degrees, ${b} degrees and x degrees` }), `x = ${x}`, [
          step("Add the three angles to $180$", `x + ${a} + ${b} = 180`, "Tear the corners off any triangle and they fit together into **a straight line**."),
          step("Combine the numbers", `x + ${a + b} = 180`, "Add the two you know."),
          moveConstant(`x + ${a + b}`, a + b, 180, "x"),
        ], { typing: DEG });
      },
      algebra: (r) => {
        const [k, b, x] = until(() => [r.int(2, 3), r.nz(-12, 20), r.int(28, 55)], ([p, q, y]) => {
          const m = p * y + q;
          return m >= 32 && m <= 100 && 180 - y - m >= 48 && 180 - y - m <= 98;
        });
        const m = k * x + b;
        const o = 180 - x - m;
        return find("Find $x$.", triangle({ pts: fromAngles(x, m), angles: ["x°", `(${lin(k, b)})°`, `${o}°`], alt: `Triangle with angles x degrees, ${lin(k, b)} degrees and ${o} degrees` }), `x = ${x}`, [
          step("Add the three angles to $180$", `x + (${lin(k, b)}) + ${o} = 180`, "The angles of every triangle **add to a straight line**."),
          step("Combine like terms", `${lin(k + 1, b + o)} = 180`, `The $x$ on its own **counts as one**, so there are $${k + 1}$ of them.`),
          ...finish(k + 1, b + o, 180),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "exterior-angle",
    course: c,
    unit: "Triangles",
    title: "Exterior angle of a triangle",
    idea: "The outside angle equals the **two far inside angles** added together.",
    kinds: {
      find: (r) => {
        const [a, t] = until(() => [r.int(35, 75), r.int(35, 80)], ([p, q]) => p + q >= 80 && p + q <= 140);
        const out = a + t;
        const wantOut = r.chance(0.5);
        return find("Find $x$.", exterior(a, t, { a: `${a}°`, c: wantOut ? `${t}°` : "x°", out: wantOut ? "x°" : `${out}°` }, wantOut ? `Triangle with far angles ${a} and ${t} degrees and outside angle x` : `Triangle with far angles ${a} degrees and x, and outside angle ${out} degrees`), `x = ${wantOut ? out : t}`, [
          step("The outside angle is the sum of the two far angles", wantOut ? `x = ${a} + ${t}` : `${out} = ${a} + x`, "The angle next to it inside the triangle makes $180°$ with it, and also makes $180°$ with the other two. So **they have to match**."),
          wantOut ? step("Add", `x = ${out}`, "No need to find the third inside angle first.") : step(`Subtract $${a}$ from both sides`, `x = ${t}`, "Take away the one you know."),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "isosceles",
    course: c,
    unit: "Triangles",
    title: "Isosceles triangles",
    idea: "**Equal sides face equal angles.**",
    kinds: {
      top: (r) => {
        const b = r.int(35, 74);
        const x = 180 - 2 * b;
        return find("The marked sides are equal. Find $x$.", triangle({ pts: fromAngles(b, b), angles: [`${b}°`, null, "x°"], ticks: [1, 2], alt: `Isosceles triangle with a base angle of ${b} degrees and top angle x` }), `x = ${x}`, [
          step("Copy the angle to the other corner", `"other base angle" = ${b}`, "The two marked sides are equal, so **the angles across from them are equal too**."),
          step("Add the three angles to $180$", `x + ${b} + ${b} = 180`, "The angles of every triangle **add to a straight line**."),
          step("Combine, then subtract", [`x + ${2 * b} = 180`, `x = ${x}`], `Take $${2 * b}$ away from both sides.`),
        ], { typing: DEG });
      },
      base: (r) => {
        const b = r.int(35, 74);
        const t = 180 - 2 * b;
        return find("The marked sides are equal. Find $x$.", triangle({ pts: fromAngles(b, b), angles: ["x°", null, `${t}°`], ticks: [1, 2], alt: `Isosceles triangle with a top angle of ${t} degrees and base angle x` }), `x = ${b}`, [
          step("Both base angles are $x$", `x + x + ${t} = 180`, "The two marked sides are equal, so **the angles across from them are equal**. That gives two copies of $x$."),
          step("Combine like terms", `2x + ${t} = 180`, "Two of the same angle."),
          ...finish(2, t, 180),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "pythagorean-theorem",
    course: c,
    unit: "Right triangles",
    title: "Pythagorean theorem",
    idea: "In a right triangle, **the squares of the two short sides** add to **the square of the longest side**.",
    kinds: {
      hypotenuse: (r) => {
        const [a, b, h] = r.pick(TRIPLES);
        return find("Find $x$.", triangle({ pts: [[0, 0], [b, 0], [0, a]], sides: [`${b}`, "x", `${a}`], right: 0, alt: `Right triangle with legs ${a} and ${b} and hypotenuse x` }), `x = ${h}`, [
          step("Write $a^2 + b^2 = c^2$ with your numbers", `${a}^2 + ${b}^2 = x^2`, "$x$ is **across from the right angle**, so it is the longest side and goes alone on its own side."),
          step("Square and add", [`${a * a} + ${b * b} = x^2`, `${h * h} = x^2`], "**Square each one before adding.** Adding first gives a different number."),
          step("Take the square root", `x = ${h}`, "A length is positive, so **only the positive root counts**."),
        ]);
      },
      leg: (r) => {
        const [a, b, h] = r.pick(TRIPLES);
        return find("Find $x$.", triangle({ pts: [[0, 0], [b, 0], [0, a]], sides: ["x", `${h}`, `${a}`], right: 0, alt: `Right triangle with one leg ${a}, hypotenuse ${h} and the other leg x` }), `x = ${b}`, [
          step("Write $a^2 + b^2 = c^2$ with your numbers", `x^2 + ${a}^2 = ${h}^2`, `$${h}$ is **across from the right angle**, so it is the longest side and goes alone.`),
          step("Square the numbers", `x^2 + ${a * a} = ${h * h}`, "Now it is an equation to solve."),
          step(`Subtract $${a * a}$ from both sides`, `x^2 = ${b * b}`, "When you are missing a short side, **you end up subtracting**."),
          step("Take the square root", `x = ${b}`, "A length is positive, so **only the positive root counts**."),
        ]);
      },
      radical: (r) => {
        const [a, b] = until(() => [r.int(2, 9), r.int(2, 9)], ([p, q]) => {
          const [k, m] = splitRoot(p * p + q * q);
          return m > 1 && k > 1 && Math.max(p, q) / Math.min(p, q) < 3.2;
        });
        const n = a * a + b * b;
        const [k, m] = splitRoot(n);
        return find("Find $x$ in simplest radical form.", triangle({ pts: [[0, 0], [b, 0], [0, a]], sides: [`${b}`, "x", `${a}`], right: 0, alt: `Right triangle with legs ${a} and ${b} and hypotenuse x` }), `x = ${root(k, m)}`, [
          step("Write $a^2 + b^2 = c^2$ with your numbers", `${a}^2 + ${b}^2 = x^2`, "$x$ is **across from the right angle**, so it is the longest side."),
          step("Square and add", `${n} = x^2`, `$${a * a} + ${b * b} = ${n}$.`),
          step("Take the square root and simplify", [`x = sqrt(${n}) = sqrt(${k * k} × ${m})`, `x = ${root(k, m)}`], `$${n}$ is not a perfect square, but $${k * k}$ divides it and comes out as $${k}$.`),
        ]);
      },
    },
  },
  {
    id: "special-right-triangles",
    course: c,
    unit: "Right triangles",
    title: "Special right triangles",
    idea: "45-45-90 sides go **1, 1, √2**. 30-60-90 sides go **1, √3, 2**.",
    kinds: {
      "45": (r) => {
        const s = r.int(3, 15);
        const wantH = r.chance(0.5);
        return find("Find $x$.", triangle({ pts: [[0, 0], [1, 0], [0, 1]], sides: [wantH ? `${s}` : "x", wantH ? "x" : `${s}sqrt(2)`, null], angles: [null, "45°", "45°"], right: 0, alt: `45-45-90 triangle, ${wantH ? `leg ${s}, hypotenuse x` : `hypotenuse ${s} root 2, leg x`}` }), `x = ${wantH ? `${s}sqrt(2)` : s}`, [
          step("Match it to the pattern", `"leg : leg : longest" = 1 : 1 : sqrt(2)`, "Two $45°$ angles means **the two legs are equal**, and the longest side is $sqrt(2)$ times a leg."),
          wantH ? step("Multiply the leg by $sqrt(2)$", `x = ${s}sqrt(2)`, "You are going **from a leg to the longest side**.") : step("Divide the longest side by $sqrt(2)$", [`x = {${s}sqrt(2)}/sqrt(2)`, `x = ${s}`], "You are going from the longest side back to a leg, so **undo the multiplying**."),
        ]);
      },
      "30-60": (r) => {
        const s = r.int(3, 14);
        const ask = r.pick(["hyp", "long", "short"] as const);
        // A is 90°, B is 30° (the long leg AB is s√3), C is 60°.
        const sides = ask === "hyp" ? [null, "x", `${s}`] : ask === "long" ? ["x", null, `${s}`] : [null, `${2 * s}`, "x"];
        const text = ask === "hyp" ? `${2 * s}` : ask === "long" ? `${s}sqrt(3)` : `${s}`;
        return find("Find $x$.", triangle({ pts: [[0, 0], [Math.sqrt(3), 0], [0, 1]], sides, angles: [null, "30°", "60°"], right: 0, alt: `30-60-90 triangle, ${ask === "hyp" ? `short leg ${s}, longest side x` : ask === "long" ? `short leg ${s}, long leg x` : `longest side ${2 * s}, short leg x`}` }), `x = ${text}`, [
          step("Match it to the pattern", `"short : long : longest" = 1 : sqrt(3) : 2`, "**The short leg is across from $30°$**, the long leg is across from $60°$, and the longest side is across from the right angle."),
          step(ask === "hyp" ? "Double the short leg" : ask === "long" ? "Multiply the short leg by $sqrt(3)$" : "Halve the longest side", `x = ${ask === "short" ? `${2 * s} ÷ 2 = ${s}` : text}`, ask === "short" ? "The longest side is always **twice the short leg**." : `You know **the short leg** is $${s}$, and everything else is built from it.`),
        ]);
      },
    },
  },
  {
    id: "trig-ratios",
    course: c,
    unit: "Right triangles",
    title: "Sine, cosine and tangent",
    idea: "**SOH CAH TOA**: sine is opposite over hypotenuse, cosine is adjacent over hypotenuse, tangent is opposite over adjacent.",
    kinds: {
      ratio: (r) => {
        const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [4, 3, 5], [12, 5, 13], [15, 8, 17]] as const);
        const fn = r.pick(["sin", "cos", "tan"] as const);
        const [n, d] = fn === "sin" ? [q, h] : fn === "cos" ? [p, h] : [q, p];
        const says = { sin: "opposite over hypotenuse", cos: "adjacent over hypotenuse", tan: "opposite over adjacent" }[fn];
        return find(`Find $${fn}(A)$ as a fraction.`, triangle({ pts: [[0, 0], [p, 0], [p, q]], sides: [`${p}`, `${q}`, `${h}`], right: 1, names: ["A", "B", "C"], angles: [], alt: `Right triangle ABC with the right angle at B, AB ${p}, BC ${q} and AC ${h}` }), `${n}/${d}`, [
          step("Name the sides from angle $A$", `"opposite" = ${q}, "adjacent" = ${p}, "hypotenuse" = ${h}`, "**Opposite** is across from $A$. **Adjacent** touches $A$. The **hypotenuse** is across from the right angle."),
          step(`${{ sin: "Sine", cos: "Cosine", tan: "Tangent" }[fn]} is ${says}`, `${fn}(A) = ${n}/${d}`, "SOH CAH TOA. The names depend on which angle you stand at, so always **start from the angle in the question**."),
        ], { check: "none" });
      },
      side: (r) => {
        const [a, L] = [r.int(24, 62), r.int(6, 25)];
        const fn = r.pick(["sin", "cos", "tan"] as const);
        const exact = { sin: L * Math.sin(rad(a)), cos: L * Math.cos(rad(a)), tan: L * Math.tan(rad(a)) }[fn];
        const ans = exact.toFixed(1);
        const sides = fn === "sin" ? [null, "x", `${L}`] : fn === "cos" ? ["x", null, `${L}`] : [`${L}`, "x", null];
        const base = fn === "tan" ? "adjacent" : "hypotenuse";
        const top = fn === "cos" ? "adjacent" : "opposite";
        return {
          ask: "Find $x$. Round to the **nearest tenth**.",
          math: [],
          fig: triangle({ pts: [[0, 0], [Math.cos(rad(a)), 0], [Math.cos(rad(a)), Math.sin(rad(a))]], sides, right: 1, angles: [`${a}°`, null, null], alt: `Right triangle with an angle of ${a} degrees, ${base} ${L} and ${top} side x` }),
          answer: { kind: "round", text: ans, exact, places: 1 },
          check: "none",
          typing: "Use the calculator, set to degrees.",
          steps: [
            step("Pick the ratio", `${fn}(${a}°) = "${top}" / "${base}"`, `From the $${a}°$ angle, you know the ${base} and want the ${top} side. ${fn === "sin" ? "SOH" : fn === "cos" ? "CAH" : "TOA"} uses exactly those two.`),
            step("Put the numbers in", `${fn}(${a}°) = x/${L}`, "**The unknown is on top**, which makes this quick to solve."),
            step(`Multiply both sides by $${L}$`, [`x = ${L} × ${fn}(${a}°)`, `x ≈ ${ans}`], "**Round only at the very end.**"),
          ],
        };
      },
    },
  },
  {
    id: "similar-triangles",
    course: c,
    unit: "Triangles",
    title: "Similar triangles",
    idea: "Same shape, different size: every pair of matching sides has **the same ratio**.",
    kinds: {
      side: (r) => {
        const [a, b, n, d] = until(() => [r.int(4, 12), r.int(4, 12), r.int(3, 7), r.int(2, 4)], ([p, q, s, t]) => p !== q && (p * s) % t === 0 && (q * s) % t === 0 && s / t >= 1.25 && s / t <= 2.2 && gcd(s, t) === 1);
        const [A, B] = [(a * n) / d, (b * n) / d];
        const shape: [[number, number], [number, number], [number, number]] = [[0, 0], [a, 0], [a * 0.3, Math.sqrt(Math.max(b * b * 0.3, b * b - a * a * 0.09))]];
        return find("The triangles are similar. Find $x$.", similar([`${a}`, null, `${b}`], [`${A}`, null, "x"], n / d, shape, `Two similar triangles. The small one has sides ${a} and ${b}, the large one has matching sides ${A} and x`), `x = ${B}`, [
          step("Match the sides and write a proportion", `x/${b} = ${A}/${a}`, "Put **the large triangle on top both times**. The bottom sides match each other, and the left sides match each other."),
          step("Simplify the ratio you know", `x/${b} = ${frac(n, d)}`, `$${A} ÷ ${a}$ is **how many times bigger** the large triangle is.`),
          step(`Multiply both sides by $${b}$`, [`x = ${b} × ${frac(n, d)}`, `x = ${B}`], "The same scale works on **every side**."),
        ]);
      },
    },
  },
  {
    id: "distance-midpoint",
    course: c,
    unit: "Coordinate geometry",
    title: "Distance and midpoint",
    idea: "Distance is **the Pythagorean theorem on a grid**. The midpoint is **the average of the coordinates**.",
    kinds: {
      distance: (r) => {
        const [x1, y1, dx, dy] = until(() => [r.int(-6, 6), r.int(-6, 6), r.nz(-9, 9), r.nz(-9, 9)], ([, , p, q]) => {
          const [k, m] = splitRoot(p * p + q * q);
          return m === 1 || k > 1;
        });
        const n = dx * dx + dy * dy;
        const [k, m] = splitRoot(n);
        const [x2, y2] = [x1 + dx, y1 + dy];
        return {
          ask: "Find the distance between the points. **Simplify any radical**.",
          math: [`(${x1}, ${y1}) "and" (${x2}, ${y2})`],
          answer: { kind: "set", text: root(k, m) },
          check: "none",
          steps: [
            step("Find how far apart they are each way", [`${x2} - ${par(x1)} = ${dx}`, `${y2} - ${par(y1)} = ${dy}`], "These are the **two legs of a right triangle** drawn on the grid."),
            step("Use the Pythagorean theorem", `d = sqrt((${dx})^2 + (${dy})^2) = sqrt(${n})`, "The straight line between the points is **the longest side**. Squaring removes any minus signs."),
            step(m === 1 ? "Take the root" : "Simplify the root", `d = ${root(k, m)}`, m === 1 ? `$${k} × ${k} = ${n}$.` : `$${n} = ${k * k} × ${m}$, and $sqrt(${k * k}) = ${k}$.`),
          ],
        };
      },
      midpoint: (r) => {
        const [x1, y1, x2, y2] = until(() => [r.int(-9, 9), r.int(-9, 9), r.int(-9, 9), r.int(-9, 9)], ([p, q, s, t]) => p !== s && q !== t);
        const m = `(${frac(x1 + x2, 2)}, ${frac(y1 + y2, 2)})`;
        return {
          ask: "Find the midpoint.",
          math: [`(${x1}, ${y1}) "and" (${x2}, ${y2})`],
          answer: { kind: "set", text: m },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "none",
          steps: [
            step("Average the $x$ values", `{${x1} ${plus(x2)}}/2 = ${frac(x1 + x2, 2)}`, "Halfway between two numbers is **their average**: add them and divide by $2$."),
            step("Average the $y$ values", `{${y1} ${plus(y2)}}/2 = ${frac(y1 + y2, 2)}`, "The same thing in the other direction."),
            step("Write the point", m, "The two averages together."),
          ],
        };
      },
    },
  },
  {
    id: "circle-equations",
    course: c,
    unit: "Coordinate geometry",
    title: "Equation of a circle",
    idea: "(x - h)² + (y - k)² = r², where **(h, k) is the center** and **r is the radius**.",
    kinds: {
      write: (r) => {
        const [h, k, R] = [r.nz(-8, 8), r.nz(-8, 8), r.int(2, 12)];
        const text = `(${lin(1, -h)})^2 + (${lin(1, -k, "y")})^2 = ${R * R}`;
        return {
          ask: "Write the equation of the circle.",
          math: [`"center" (${h}, ${k}) ", radius" ${R}`],
          answer: { kind: "set", text },
          typing: "Type the whole equation.",
          keys: ["x", "y", "(", ")", "+", "="],
          check: "none",
          steps: [
            step("Start from the pattern", "(x - h)^2 + (y - k)^2 = r^2", "It is **the distance formula**: every point on the circle is $r$ away from the center."),
            step("Put the center in", `(${lin(1, -h)})^2 + (${lin(1, -k, "y")})^2 = r^2`, `The pattern subtracts, so the signs come out **opposite to the center** $(${h}, ${k})$.`),
            step("Square the radius", text, `$${R}^2 = ${R * R}$. The right side is **the radius squared**, not the radius.`),
          ],
        };
      },
      read: (r) => {
        const [h, k, R] = [r.nz(-8, 8), r.nz(-8, 8), r.int(2, 12)];
        return {
          ask: "Find the center of the circle.",
          math: [`(${lin(1, -h)})^2 + (${lin(1, -k, "y")})^2 = ${R * R}`],
          answer: { kind: "set", text: `(${h}, ${k})` },
          typing: "Type a point, like $(2, -1)$.",
          keys: ["(", ",", ")"],
          check: "none",
          steps: [
            step("Match it to the pattern", "(x - h)^2 + (y - k)^2 = r^2", "The center is $(h, k)$."),
            step("Ask what makes each group zero", [`${lin(1, -h)} = 0 → x = ${h}`, `${lin(1, -k, "y")} = 0 → y = ${k}`], "The pattern subtracts, so each number comes out with **the opposite sign**."),
            step("Write the center", `(${h}, ${k})`, `The radius would be $sqrt(${R * R}) = ${R}$.`),
          ],
        };
      },
    },
  },
  {
    id: "area",
    course: c,
    unit: "Area and volume",
    title: "Area of triangles and trapezoids",
    idea: "The height always meets the base **at a right angle**.",
    kinds: {
      triangle: (r) => {
        const [b, h] = until(() => [r.int(5, 20), r.int(4, 15)], ([p, q]) => (p * q) % 2 === 0 && p / q < 2.6 && q / p < 1.3);
        return find("Find the area.", heightTriangle(`${b}`, `${h}`, b, h, `Triangle with base ${b} and height ${h}`), `${(b * h) / 2}`, [
          step("Write the formula with your numbers", `A = {1/2} × ${b} × ${h}`, "A triangle is **half of a rectangle** with the same base and height."),
          step("Multiply", `A = ${(b * h) / 2}`, `$${b} × ${h} = ${b * h}$, and half of that is $${(b * h) / 2}$.`),
        ], { check: "none" });
      },
      trapezoid: (r) => {
        const [a, b, h] = until(() => [r.int(4, 12), r.int(8, 20), r.int(4, 12)], ([p, q, s]) => q - p >= 3 && ((p + q) * s) % 2 === 0 && q / s < 3);
        return find("Find the area.", trapezoid(`${a}`, `${b}`, `${h}`, a, b, h, `Trapezoid with parallel sides ${a} and ${b} and height ${h}`), `${((a + b) * h) / 2}`, [
          step("Write the formula with your numbers", `A = {1/2} × (${a} + ${b}) × ${h}`, "The two parallel sides get **averaged**. That turns the trapezoid into a rectangle with the same area."),
          step("Add inside the parentheses", `A = {1/2} × [[${a + b}]] × ${h}`, "Parentheses first."),
          step("Multiply", `A = ${((a + b) * h) / 2}`, `$${a + b} × ${h} = ${(a + b) * h}$, and half of that is $${((a + b) * h) / 2}$.`),
        ], { check: "none" });
      },
    },
  },
  {
    id: "circles",
    course: c,
    unit: "Circles",
    title: "Circumference and area of a circle",
    idea: "Around is **2πr**. Inside is **πr²**.",
    kinds: {
      area: (r) => {
        const R = r.int(3, 14);
        const useD = r.chance(0.4);
        return find("Find the area in terms of $π$.", circle({ ...(useD ? { diameter: `${2 * R}` } : { radius: `${R}` }), alt: useD ? `Circle with diameter ${2 * R}` : `Circle with radius ${R}` }), `${R * R}π`, [
          ...(useD ? [step("Halve the diameter", `r = ${2 * R} ÷ 2 = ${R}`, "The line goes all the way across, so it is **the diameter**. The formula needs the radius.")] : []),
          step("Write the formula with your number", `A = π × ${R}^2`, "Area is measured in squares, so **the radius gets squared**."),
          step("Square the radius", `A = ${R * R}π`, `$${R}^2 = ${R * R}$. Leaving $π$ as a letter **keeps the answer exact**.`),
        ], PI);
      },
      circumference: (r) => {
        const R = r.int(3, 16);
        return find("Find the circumference in terms of $π$.", circle({ radius: `${R}`, alt: `Circle with radius ${R}` }), `${2 * R}π`, [
          step("Write the formula with your number", `C = 2 × π × ${R}`, "**The distance around** is a little more than $3$ diameters, and $2r$ is the diameter."),
          step("Multiply the numbers", `C = ${2 * R}π`, "Leaving $π$ as a letter **keeps the answer exact**."),
        ], PI);
      },
    },
  },
  {
    id: "arcs-sectors",
    course: c,
    unit: "Circles",
    title: "Arc length and sector area",
    idea: "An arc or a sector is **a fraction of the whole circle**: the angle out of 360°.",
    kinds: {
      arc: (r) => {
        const [d, R] = until(() => [r.pick([30, 45, 60, 72, 90, 120, 135, 150]), r.int(3, 18)], ([p, q]) => (p * 2 * q) % 360 === 0);
        const v = (d * 2 * R) / 360;
        return find("Find the length of the arc in terms of $π$.", circle({ radius: `${R}`, sector: { deg: d, t: `${d}°` }, alt: `Circle of radius ${R} with a shaded ${d} degree sector` }), v === 1 ? "π" : `${v}π`, [
          step("Find what fraction of the circle it is", `${d}/360 = ${frac(d, 360)}`, "A full turn is **$360°$**."),
          step("Find the whole circumference", `C = 2 × π × ${R} = ${2 * R}π`, "An arc is **a piece of the edge**, so start from the whole edge."),
          step("Take that fraction of it", `{${frac(d, 360)}} × ${2 * R}π = ${v === 1 ? "" : v}π`, `$${2 * R} × ${frac(d, 360)} = ${v}$.`),
        ], PI);
      },
      sector: (r) => {
        const [d, R] = until(() => [r.pick([30, 40, 45, 60, 72, 90, 120, 135, 150]), r.int(3, 15)], ([p, q]) => (p * q * q) % 360 === 0);
        const v = (d * R * R) / 360;
        return find("Find the area of the shaded sector in terms of $π$.", circle({ radius: `${R}`, sector: { deg: d, t: `${d}°` }, alt: `Circle of radius ${R} with a shaded ${d} degree sector` }), v === 1 ? "π" : `${v}π`, [
          step("Find what fraction of the circle it is", `${d}/360 = ${frac(d, 360)}`, "A full turn is **$360°$**."),
          step("Find the whole area", `A = π × ${R}^2 = ${R * R}π`, "A sector is **a slice of the inside**, so start from the whole inside."),
          step("Take that fraction of it", `{${frac(d, 360)}} × ${R * R}π = ${v === 1 ? "" : v}π`, `$${R * R} × ${frac(d, 360)} = ${v}$.`),
        ], PI);
      },
    },
  },
  {
    id: "inscribed-angles",
    course: c,
    unit: "Circles",
    title: "Inscribed angles",
    idea: "An angle on the edge of a circle is **half of the arc** it opens onto.",
    kinds: {
      angle: (r) => {
        const v = r.int(28, 68);
        const wantArc = r.chance(0.5);
        return find("Find $x$.", inscribed(2 * v, wantArc ? `${v}°` : "x°", wantArc ? "x°" : `${2 * v}°`, wantArc ? `Inscribed angle of ${v} degrees opening onto an arc of x degrees` : `Inscribed angle x opening onto an arc of ${2 * v} degrees`), `x = ${wantArc ? 2 * v : v}`, [
          step("The angle is half of its arc", wantArc ? `${v} = x/2` : `x = ${2 * v}/2`, "The corner of the angle is on the circle, not at the center. From that far back, the arc looks **half as wide**."),
          step(wantArc ? "Multiply both sides by $2$" : "Divide", `x = ${wantArc ? 2 * v : v}`, wantArc ? "Going from the angle to the arc **doubles it**." : "Going from the arc to the angle **halves it**."),
        ], { typing: DEG });
      },
    },
  },
  {
    id: "polygon-angles",
    course: c,
    unit: "Polygons",
    title: "Angles of a polygon",
    idea: "A polygon with n sides splits into **n - 2 triangles**, and each one is worth 180°.",
    kinds: {
      sum: (r) => {
        const n = r.int(5, 12);
        return find("Find the sum of the interior angles.", polygon(n, `Regular polygon with ${n} sides`), `${(n - 2) * 180}`, [
          step("Count the triangles inside", `${n} - 2 = ${n - 2}`, `This polygon has ${n} sides. Drawing every diagonal **from one corner** cuts it into $n - 2$ triangles.`),
          step("Multiply by $180$", `${n - 2} × 180 = ${(n - 2) * 180}`, "Each triangle brings $180°$."),
        ], { check: "none", typing: DEG, ask: `This polygon has $${n}$ sides. Find the sum of its interior angles.` });
      },
      each: (r) => {
        const n = r.pick([5, 6, 8, 9, 10, 12]);
        const s = (n - 2) * 180;
        return find("Find each angle.", polygon(n, `Regular polygon with ${n} sides`), `${s / n}`, [
          step("Find the sum of all the angles", `(${n} - 2) × 180 = ${s}`, `${n} sides split into $${n - 2}$ triangles, each worth $180°$.`),
          step(`Divide by $${n}$`, `${s} ÷ ${n} = ${s / n}`, "Regular means **every angle is the same**, so share the total evenly."),
        ], { check: "none", typing: DEG, ask: `This is a regular polygon with $${n}$ sides. Find the size of each interior angle.` });
      },
    },
  },
  {
    id: "volume",
    course: c,
    unit: "Area and volume",
    title: "Volume",
    idea: "Straight solids are **base area times height**. A cone is **one third** of that.",
    kinds: {
      cylinder: (r) => {
        const [R, h] = [r.int(2, 9), r.int(3, 14)];
        return find("Find the volume in terms of $π$.", solid("cylinder", { r: `${R}`, h: `${h}` }, `Cylinder with radius ${R} and height ${h}`), `${R * R * h}π`, [
          step("Write the formula with your numbers", `V = π × ${R}^2 × ${h}`, "The base is a circle, $πr^2$, **stacked up for the whole height**."),
          step("Square, then multiply", [`V = π × ${R * R} × ${h}`, `V = ${R * R * h}π`], "**Only the radius is squared**, not the height."),
        ], PI);
      },
      cone: (r) => {
        const [R, h] = until(() => [r.int(2, 9), r.int(3, 15)], ([p, q]) => (p * p * q) % 3 === 0);
        return find("Find the volume in terms of $π$.", solid("cone", { r: `${R}`, h: `${h}` }, `Cone with radius ${R} and height ${h}`), `${(R * R * h) / 3}π`, [
          step("Write the formula with your numbers", `V = {1/3} × π × ${R}^2 × ${h}`, "**Three cones fill one cylinder** of the same base and height."),
          step("Square, then multiply", `V = {1/3} × ${R * R * h}π`, `$${R * R} × ${h} = ${R * R * h}$.`),
          step("Take a third", `V = ${(R * R * h) / 3}π`, `$${R * R * h} ÷ 3 = ${(R * R * h) / 3}$.`),
        ], PI);
      },
      sphere: (r) => {
        const R = r.pick([3, 6, 9, 12]);
        return find("Find the volume in terms of $π$.", solid("sphere", { r: `${R}` }, `Sphere with radius ${R}`), `${(4 * R ** 3) / 3}π`, [
          step("Write the formula with your number", `V = {4/3} × π × ${R}^3`, "Volume fills three directions, so **the radius is cubed**."),
          step("Cube the radius", `V = {4/3} × π × ${R ** 3}`, `$${R} × ${R} × ${R} = ${R ** 3}$.`),
          step("Multiply", `V = ${(4 * R ** 3) / 3}π`, `**Divide first** to keep it small: $${R ** 3} ÷ 3 = ${R ** 3 / 3}$, then times $4$.`),
        ], PI);
      },
    },
  },
];
