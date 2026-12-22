/* eslint-disable @typescript-eslint/no-unused-vars */
import type { PracticeProblem, Trap } from "@/types";
import {
  coef,
  fillToCount,
  fmtNum,
  frac,
  hashString,
  lin,
  mcChoices,
  plusTerm,
  PROBLEM_NAMES,
  PROBLEMS_PER_SKILL,
  quad,
  randInt,
  seededShuffle,
  trapsFor,
  twoVar,
  withSeededGeneration,
  withUniqueChoices,
} from "@/lib/problem-utils";
import {
  gcd,
  lcm,
  pick,
  pickTwo,
  nonZero,
  usNum,
  money,
  par,
  less,
  shift,
  factor,
  times,
  evalLin,
  SUBSCRIPTS,
  sub,
  ordinal,
  listOf,
  fracX,
  mono,
  poly,
  sortedData,
  rad,
  trap,
  FACTOR_WHY,
  CONVERSION_FACTORS,
  withSpeedTraps,
  NAMES,
} from "@/data/algebra1/gen-helpers";
import type { SkillGenerator } from "@/data/algebra1/gen-helpers";
import { drawParabola, readParabola, withGraphs } from "@/data/algebra1/graph-cards";

/** Made-up everyday scenes for parabolas. The vertex is the lowest point of the first two and the highest of the last two. */
type VertexScene = { lead: (eq: string) => string; low: boolean; xq: string; yq: string };
const VERTEX_SCENES: VertexScene[] = [
  { lead: (eq) => `A bakery's daily cost is y = ${eq} dollars for x dozen muffins.`, low: true, xq: "For how many dozen muffins is the cost lowest?", yq: "What is the lowest cost, in dollars?" },
  { lead: (eq) => `A drone dips and climbs again. Its height is y = ${eq} meters after x seconds.`, low: true, xq: "After how many seconds is it lowest?", yq: "How low does it get, in meters?" },
  { lead: (eq) => `A fountain's water jet is y = ${eq} feet high at x feet from the nozzle.`, low: false, xq: "How many feet from the nozzle is the jet highest?", yq: "How high does the jet get, in feet?" },
  { lead: (eq) => `A toy rocket's height is y = ${eq} meters after x seconds.`, low: false, xq: "After how many seconds is it highest?", yq: "How high does it get, in meters?" },
];
const sceneFor = (low: boolean): VertexScene => pick(VERTEX_SCENES.filter((sc) => sc.low === low));
/** A scene's lead and its lowest-value question, so the two always come from the same scene. */
const lowestCard = (eq: string): string => {
  const sc = sceneFor(true);
  return `${sc.lead(eq)} ${sc.yq} (Complete the square to find it.)`;
};
const vertexDef = (sc: VertexScene) => `The vertex is the ${sc.low ? "lowest" : "highest"} point of the curve.`;

/** Algebra 1, unit quadratic-functions: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "graphing-parabolas": (seeds) =>
    fillToCount("graphing-parabolas", seeds, PROBLEMS_PER_SKILL, withGraphs([1, 3, 6, 8], (n) => (n % 2 === 0 ? drawParabola(n / 2) : readParabola((n - 1) / 2)), (i) => {
      const kind = i % 7;
      if (kind === 0) {
        const a = randInt(1, 4) * (randInt(0, 1) === 0 ? -1 : 1);
        const k = randInt(-8, 8);
        const up = a > 0;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A parabola is a U-shaped curve. Does y = ${quad(a, 0, k)} open up (like a bowl) or down (like a hill)?`,
          hint: "Check the sign of a, the number in front of x².",
          answer: up ? "Up" : "Down",
          choices: mcChoices(up ? "Up" : "Down", ["Up", "Down", "Left", "Right"]),
          traps: trapsFor(up ? "Up" : "Down", [
            trap(up ? "Down" : "Up", "The sign of a, the number in front of x², decides: positive opens up, negative opens down. Check its sign.", 1),
            trap("Left", "A parabola written as y = ... opens up or down. Left and right are for x = ... shapes.", 1),
            trap("Right", "A parabola written as y = ... opens up or down. Left and right are for x = ... shapes.", 1),
          ]),
          explanation: `a = ${a}, the number in front of x² → a is ${up ? "positive, so it opens up" : "negative, so it opens down"}`,
        };
      }
      if (kind === 1) {
        const h = randInt(1, 6);
        const k = randInt(1, 9);
        const eq = `(${shift("x", h)})²${plusTerm(k)}`;
        const askX = randInt(0, 1) === 0;
        const sc = sceneFor(true);
        return {
          id: "",
          type: "numeric",
          prompt: `${sc.lead(eq)} ${vertexDef(sc)} ${askX ? sc.xq : sc.yq} (That is the ${askX ? "x" : "y"}-coordinate of the vertex.)`,
          hint: "In y = (x − h)² + k the vertex is (h, k). Watch the sign of h.",
          answer: askX ? h : k,
          traps: trapsFor(askX ? h : k, [
            askX
              ? trap(-h, `In y = (x − h)² + k the vertex's x is h, and the sign inside the bracket is the opposite of h: (x + 3)² has h = −3.`, 1)
              : trap(-k, "The vertex's y is k, the number added at the end, with the sign it is written with.", 1),
            askX ? trap(k, "That is the y-coordinate of the vertex, the number added at the end. The x-coordinate comes from inside the bracket.", 2) : trap(h, "That comes from inside the bracket, which gives the x-coordinate. The vertex's y is the number added at the end.", 2),
            askX ? trap(-k, "That is the y-coordinate of the vertex with its sign flipped. The x-coordinate comes from inside the bracket.", 2) : trap(-h, "That comes from inside the bracket, which gives the x-coordinate. The vertex's y is the number added at the end.", 2),
          ]),
          explanation: `y = (x − h)² + k has vertex (h, k) → ${shift("x", h)} inside means h = ${h}, and the end gives k = ${k} → the vertex is (${h}, ${k}), so the ${askX ? "x" : "y"}-coordinate is ${askX ? h : k}`,
        };
      }
      if (kind === 2) {
        const b = 2 * nonZero(-6, 6);
        const c = randInt(-9, 9);
        return {
          id: "",
          type: "numeric",
          prompt: `The axis of symmetry of y = ${quad(1, b, c)} is the line x = k. (It splits the parabola into two mirror halves.) What is k?`,
          hint: "The axis of symmetry is x = −b / (2a).",
          answer: -b / 2,
          traps: trapsFor(-b / 2, [
            trap(b / 2, "x = −b / (2a): the minus sign in front of b matters.", 2),
            trap(-b, "That is −b. Divide it by 2a, which is 2 here.", 2),
            trap(b, "That is b itself. The axis is at x = −b / (2a).", 1),
            trap(c, "c is where the parabola crosses the y-axis, not its axis of symmetry.", 0),
          ]),
          explanation: `a = 1 and b = ${b} → x = −b / (2a) = −(${b}) / (2 × 1) → = ${-b} / 2 = ${-b / 2}`,
        };
      }
      // A scene: positive h, and the start (c) is never below zero, so the numbers can be heights, times and costs.
      const a = pick([1, 1, 2, -1, -2]);
      const h = a > 0 ? randInt(1, 4) : randInt(1, 3);
      const k = a > 0 ? randInt(1, 9) : -a * h * h + randInt(0, 5);
      const b = -2 * a * h;
      const c = k + a * h * h;
      const eq = quad(a, b, c);
      const std = `y = ${eq}`;
      const sc = sceneFor(a > 0);
      if (kind === 3) {
        // The vertex's height, from standard form: two steps.
        return {
          id: "",
          type: "numeric",
          prompt: `${sc.lead(eq)} ${vertexDef(sc)} ${sc.yq} (That is the y-coordinate of the vertex.)`,
          hint: `Find the vertex's x first: x = −b / (2a). Then put it into the equation to get y.`,
          answer: k,
          traps: trapsFor(k, [
            trap(h, "That is the vertex's x-coordinate. Put it into the equation to find y.", 1),
            trap(c, "c is where the parabola crosses the y-axis, which is the vertex only when b = 0.", 1),
            trap(a * h * h - b * h + c, `Put x = ${h} in with its sign: ${b}(${h}) is ${b * h}.`, 1),
          ]),
          explanation: `x = −(${b}) / (2 × ${par(a)}) = ${h} → y = ${a === 1 ? "" : a === -1 ? "-" : a}(${h})²${b === 0 ? "" : ` ${b * h < 0 ? "−" : "+"} ${Math.abs(b * h)}`}${plusTerm(c)} = ${k}`,
        };
      }
      if (kind === 4) {
        const answer = `(${h}, ${k})`;
        const wrong = [`(${-h}, ${k})`, `(${h}, ${c})`, `(${k}, ${h})`, `(${-h}, ${a * h * h - b * h + c})`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${sc.lead(eq)} ${vertexDef(sc)} Which point (x, y) is the vertex?`,
          hint: "x = −b / (2a) gives the vertex's x. Put it back in for its y.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "x = −b / (2a): the minus in front of b changes its sign.", 0),
            trap(wrong[1], `${c} is the y-intercept. Put the vertex's x into the equation for its y.`, 1),
            trap(wrong[2], "The coordinates are in the wrong order: x first.", 2),
            trap(wrong[3], "The x-value's sign is off, and the y-value came from it.", 0),
          ]),
          explanation: `x = −(${b}) / (2 × ${par(a)}) = ${h} → y = ${a === 1 ? "" : a === -1 ? "-" : a}(${h})² ${b * h < 0 ? "−" : "+"} ${Math.abs(b * h)}${plusTerm(c)} = ${k} → vertex ${answer}`,
        };
      }
      if (kind === 5) {
        // Where an arch meets the water: factor out the minus, then pick one.
        const r = randInt(1, 8);
        const s2 = randInt(r + 1, 9);
        const larger = randInt(0, 1) === 0;
        const want = larger ? s2 : r;
        const eq5 = quad(-1, r + s2, -r * s2);
        return {
          id: "",
          type: "numeric",
          prompt: `A bridge arch is y = ${eq5} meters high at x meters from a post on the left shore. It meets the water where y = 0 (the x-intercepts). How far from the post is its ${larger ? "right" : "left"} end?`,
          hint: "At the water, y = 0. Factor out the minus sign first, then set each factor equal to 0.",
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? r : s2, `That is the ${larger ? "left" : "right"} end of the arch. The question asks for the ${larger ? "right" : "left"} one.`, 2),
            trap(-want, "A factor (x − r) is 0 when x = r: the opposite sign of the number in the bracket.", 1),
            trap(-r * s2, "That is the height at the post, where x = 0, not a place where the arch meets the water.", 0),
          ]),
          explanation: `y = 0 → ${eq5} = 0 → factor out −1: −(${quad(1, -(r + s2), r * s2)}) = 0 → −${factor(-r)}${factor(-s2)} = 0 → x = ${r} or x = ${s2} → the ${larger ? "right" : "left"} end is ${want} meters from the post`,
        };
      }
      // A thrown ball's highest point.
      const t = randInt(1, 4);
      const v = 32 * t;
      const h0 = randInt(0, 20);
      const top = 16 * t * t + h0;
      return {
        id: "",
        type: "numeric",
        prompt: `A ball's height is h = -16t² + ${v}t${plusTerm(h0)} feet after t seconds. What is its greatest height, in feet?`,
        hint: "The greatest height is at the vertex: t = −b / (2a). Then put that t into the equation.",
        answer: top,
        traps: trapsFor(top, [
          trap(t, "That is the time it reaches the top. Put it into the equation for the height.", 1),
          trap(v * t + h0, `-16t² still counts: at t = ${t} it takes away ${16 * t * t}.`, 1),
          trap(h0, "That is the height it starts from, at t = 0.", 1),
        ]),
        explanation: `t = −${v} / (2 × -16) = ${t} → h = -16(${t})² + ${v}(${t})${plusTerm(h0)} = ${-16 * t * t} + ${v * t}${plusTerm(h0)} = ${top} feet`,
      };
    })),

  "solving-by-factoring": (seeds) =>
    fillToCount("solving-by-factoring", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        const r = nonZero(-9, 12);
        let s = nonZero(-9, 12);
        while (s === r || s === -r) s = s + 1 === 0 ? 2 : s + 1;
        const bigger = randInt(0, 1) === 0;
        const want = bigger ? Math.max(r, s) : Math.min(r, s);
        const eq = `${quad(1, -(r + s), r * s)} = 0`;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${eq}. What is the ${bigger ? "larger" : "smaller"} root? (A root is a value of x that makes the equation true.)`,
          hint: `Factor it into two brackets, then set each one equal to 0.`,
          answer: want,
          traps: trapsFor(want, [
            trap(bigger ? Math.min(r, s) : Math.max(r, s), `That is the other root. The question asks for the ${bigger ? "larger" : "smaller"} one.`, 2),
            trap(-want, "A factor (x − r) is 0 when x = r: the root has the opposite sign from the number inside the bracket.", 1),
            trap(bigger ? -Math.min(r, s) : -Math.max(r, s), "That is the other root with its sign flipped. A factor (x − r) is 0 when x = r.", 1),
          ]),
          explanation: `${factor(-r)}${factor(-s)} = 0 → x = ${r} or x = ${s} → the ${bigger ? "larger" : "smaller"} root is ${want}`,
        };
      }
      if (kind === 1) {
        const n = randInt(2, 15);
        const positive = randInt(0, 1) === 1;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve x² − ${n * n} = 0. What is the ${positive ? "positive" : "negative"} root? (A root is a value of x that makes the equation true.)`,
          hint: "A difference of squares, or add the number to both sides and take the square root.",
          answer: positive ? n : -n,
          traps: trapsFor(positive ? n : -n, [
            trap(positive ? -n : n, `That is the other root. The question asks for the ${positive ? "positive" : "negative"} one.`, 2),
            trap(n * n, `That is x². Take the square root: x² = ${n * n} has two roots, one of each sign.`, 0),
            trap((n * n) / 2, "Halving is not a square root. Which number times itself gives the constant?", 0),
          ]),
          explanation: `${n * n} = ${n}², so x² − ${n * n} = (x + ${n})(x − ${n}) → (x + ${n})(x − ${n}) = 0 → x = ${n} or x = ${-n}, so the ${positive ? "positive" : "negative"} root is ${positive ? n : -n}`,
        };
      }
      if (kind === 2) {
        // Everything on one side first.
        const r = randInt(2, 11);
        const s = -randInt(2, 11);
        const b = -(r + s);
        const c = -r * s;
        if (b === 0) {
          return {
            id: "",
            type: "numeric",
            prompt: `Solve x² = ${c}. What is the positive root? (A root is a value of x that makes the equation true.)`,
            hint: "Take the square root of both sides: there is a positive root and a negative one.",
            answer: r,
            traps: trapsFor(r, [trap(-r, "That is the negative root. The question asks for the positive one.", 2), trap(c / 2, "Halving is not a square root.", 1)]),
            explanation: `x² = ${c} → x = ${r} or x = ${-r} → the positive root is ${r}`,
          };
        }
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${quad(1, b, 0)} = ${c}. What is the positive root? (A root is a value of x that makes the equation true.)`,
          hint: `Get 0 on one side first: ${quad(1, b, -c)} = 0. Then factor.`,
          answer: r,
          traps: trapsFor(r, [
            trap(-s, "That is the negative root with its sign flipped. Factor after moving everything to one side.", 1),
            trap(s, "That is the negative root. The question asks for the positive one.", 3),
            trap(c, `${c} is on the right side. Bring it across so the equation equals 0, then factor.`, 0),
          ]),
          explanation: `${quad(1, b, -c)} = 0 → ${factor(-r)}${factor(-s)} = 0 → x = ${r} or x = ${s} → the positive root is ${r}`,
        };
      }
      if (kind === 3) {
        // A leading number, and one root that is a fraction.
        const a = pick([2, 3]);
        let p = nonZero(-5, 5);
        while (gcd(a, Math.abs(p)) !== 1) p = nonZero(-5, 5);
        let q = nonZero(-6, 6);
        if (a * q + p === 0) q += 1;
        // (ax + p)(x + q) = 0 → x = −p/a or x = −q.
        const fracRoot = -p / a;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${quad(a, a * q + p, p * q)} = 0. One root (a value of x that makes it true) is a fraction. What is that root? Give it as a fraction.`,
          hint: `Factor as (${a}x + ?)(x + ?): the numbers multiply to ${p * q}, and the outer and inner products add to ${coef(a * q + p)}.`,
          answer: fracRoot,
          traps: trapsFor(fracRoot, [
            trap(-q, "That is the whole-number root. The question asks for the fraction.", 2),
            trap(p / a, `${a}x${plusTerm(p)} = 0 gives ${a}x = ${-p}: the sign flips as ${Math.abs(p)} moves across.`, 1),
            trap(-p, `${a}x = ${-p}, so divide by ${a} as well.`, 2),
          ]),
          explanation: `(${a}x${plusTerm(p)})(x${plusTerm(q)}) = 0 → ${a}x = ${-p} or x = ${-q} → x = ${frac(-p, a)}`,
        };
      }
      if (kind === 4) {
        // A rectangle's width from its area.
        const w = randInt(3, 12);
        const d = randInt(2, 7);
        const area = w * (w + d);
        return {
          id: "",
          type: "numeric",
          prompt: `A rectangle's length is ${d} meters more than its width. Its area is ${area} square meters. What is its width, in meters?`,
          hint: `Call the width w. Then w(w + ${d}) = ${area}: move ${area} across, factor, and keep the root that makes sense for a length.`,
          answer: w,
          traps: trapsFor(w, [
            trap(w + d, "That is the length. The question asks for the width.", 3),
            trap(-(w + d), "A width cannot be negative, so that root is set aside.", 3),
            trap(Math.round(Math.sqrt(area) * 100) / 100, "The sides differ, so the area is not a square's: solve w(w + d) = area.", 0),
          ]),
          explanation: `w(w + ${d}) = ${area} → ${quad(1, d, -area, "w")} = 0 → (w − ${w})(w + ${w + d}) = 0 → w = ${w} meters`,
        };
      }
      if (i % 12 === 5) {
        // A ball that lands: h = −16(t − p)(t + q), so the landing time is p and the other root is a negative time.
        const p = randInt(2, 5);
        const q = randInt(1, p - 1);
        const eq = quad(-16, 16 * (p - q), 16 * p * q, "t");
        return {
          id: "",
          type: "numeric",
          prompt: `A ball is thrown up from a balcony. Its height is h = ${eq} feet after t seconds. It lands when h = 0. After how many seconds does it land?`,
          hint: "Set h = 0, take out the common factor −16, then factor and set each bracket to 0.",
          answer: p,
          traps: trapsFor(p, [
            trap(-q, `That root is a negative time, before the throw. The ball lands at the positive root.`, 3),
            trap(16 * p * q, "That is the starting height at t = 0, not a time.", 0),
            trap(q, `Check it: t = ${q} puts the ball in the air, not on the ground.`, 1),
          ]),
          explanation: `0 = ${eq} → take out −16: 0 = −16(${quad(1, -(p - q), -p * q, "t")}) → 0 = −16(t − ${p})(t + ${q}) → t = ${p} or t = ${-q} → a time cannot be negative, so it lands at t = ${p} seconds`,
        };
      }
      // x on both sides with no constant: factor out x.
      const k = randInt(2, 6);
      const r = randInt(2, 9);
      return {
        id: "",
        type: "numeric",
        prompt: `Solve ${k}x² = ${k * r}x. What is the nonzero root? (A root is a value of x that makes the equation true.)`,
        hint: `Move everything to one side and factor out ${k}x: ${k}x(x − ${r}) = 0.`,
        answer: r,
        traps: trapsFor(r, [
          trap(0, "0 is one root, and the question asks for the other one.", 2),
          trap(k * r, `${k}x² = ${k * r}x: divide out ${k} as well.`, 1),
          trap(-r, `${k}x(x − ${r}) = 0 is zero at x = +${r}.`, 2),
        ]),
        explanation: `${k}x² − ${k * r}x = 0 → ${k}x(x − ${r}) = 0 → x = 0 or x = ${r}`,
      };
    }),

  "completing-square": (seeds) =>
    fillToCount("completing-square", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 0) {
        const b = randInt(2, 40) * 2;
        const square = (b / 2) ** 2;
        const minus = randInt(0, 1) === 1;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Complete the square: x² ${minus ? "−" : "+"} ${b}x + ___ = (x ${minus ? "−" : "+"} ${b / 2})²`,
          hint: minus ? "Take half of the x coefficient, then square it. A square is never negative." : "Take half of the x coefficient, then square it: (b/2)².",
          answer: `${square}`,
          choices: mcChoices(`${square}`, minus ? [`${-b}`, `${b / 2}`, `${b * b}`, `${-square}`] : [`${b}`, `${b / 2}`, `${b * b}`]),
          traps: trapsFor(`${square}`, [
            trap(`${b}`, `Half of ${b} first, then square it: (${b}/2)².`, 0),
            trap(`${-b}`, `Half of −${b}, then squared: (−${b / 2})². A square is never negative.`, 0),
            trap(`${b / 2}`, `Half of ${b} is ${b / 2}. Now square it.`, 1),
            trap(`${b * b}`, `Square half of ${b}, not ${b} itself: (${b}/2)².`, 0),
            trap(`${-square}`, `(−${b / 2})² is positive: a negative times a negative.`, 1),
          ]),
          explanation: `half of ${minus ? "−" : ""}${b} is ${minus ? "−" : ""}${b / 2} → ${minus ? `(−${b / 2})` : b / 2}² = ${square}`,
        };
      }
      if (kind === 1) {
        // Solve by completing the square.
        const r = randInt(-9, 9);
        let s = randInt(-9, 9);
        while (s === r || (r + s) % 2 !== 0) s = randInt(-9, 9);
        const b = -(r + s);
        const c = r * s;
        const h = b / 2;
        const rhs = h * h - c;
        const larger = randInt(0, 1) === 0;
        const want = larger ? Math.max(r, s) : Math.min(r, s);
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${quad(1, b, c)} = 0 by completing the square. What is the ${larger ? "larger" : "smaller"} root?`,
          hint: `${c === 0 ? "" : `Move the ${Math.abs(c)} across. `}Add (b/2)² to both sides, write the left side as a square, then take the square root of both sides.`,
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? Math.min(r, s) : Math.max(r, s), `That is the other root. The question asks for the ${larger ? "larger" : "smaller"} one.`, h === 0 ? 3 : 5),
            trap(-h + rhs, `Take the square root of ${rhs} before moving it: √${rhs} = ${Math.sqrt(rhs)}.`, h === 0 ? 1 : 3),
            trap(Math.sqrt(rhs), `That is √${rhs}. Then ${h > 0 ? "subtract" : "add"} ${Math.abs(h)} to finish.`, h === 0 ? 2 : 4),
          ]),
          explanation:
            h === 0
              ? `x² = ${-c} → x = ±${Math.sqrt(rhs)} → x = ${r} or x = ${s} → the ${larger ? "larger" : "smaller"} root is ${want}`
              : `${quad(1, b, 0)} = ${-c} → ${quad(1, b, 0)} + ${h * h} = ${-c} + ${h * h} → (${shift("x", -h)})² = ${rhs} → ${shift("x", -h)} = ±${Math.sqrt(rhs)} → x = ${r} or x = ${s} → the ${larger ? "larger" : "smaller"} root is ${want}`,
        };
      }
      // The lowest-value kind is a cost or a height, so its numbers stay realistic: the vertex is at a positive x and the lowest value is positive.
      const half = kind === 3 ? -randInt(1, 8) : nonZero(-8, 8);
      const b = 2 * half;
      let c = kind === 3 ? half * half + randInt(1, 12) : randInt(-12, 15);
      // The picture shows half, half squared and b, so the asked-for k must not equal one of them.
      while (kind === 2 && [Math.abs(half), half * half, Math.abs(b)].includes(Math.abs(c - half * half))) c += 1;
      const k = c - half * half;
      if (kind === 2 || kind === 3) {
        // The k of vertex form, or the lowest value it names.
        const askMin = kind === 3;
        return {
          id: "",
          type: "numeric",
          prompt: askMin ? lowestCard(quad(1, b, c)) : `Write ${quad(1, b, c)} in the form (x − h)² + k. What is k?`,
          hint: `Half of ${b} is ${half}, and ${par(half)}² = ${half * half}. Add it to make a square, and take it away again to keep things balanced.`,
          answer: k,
          traps: trapsFor(k, [
            trap(c + half * half, `Adding ${half * half} to make the square means taking ${half * half} away too.`, 0),
            trap(c - b * b, `Square half of ${b}, not all of it: ${par(half)}² = ${half * half}.`, 0),
            trap(c, `${c} is the constant before completing the square.`, 1),
            askMin ? trap(-half, `That is where the minimum happens, x = ${-half}. The question asks for the minimum value of y.`, 2) : null,
          ]),
          explanation: `${quad(1, b, c)} = (${quad(1, b, 0)} + ${half * half})${plusTerm(c)} − ${half * half} → (${shift("x", -half)})²${plusTerm(k)} → ${askMin ? "the minimum value is" : "k ="} ${k}`,
        };
      }
      // The whole vertex form.
      const answer = `(${shift("x", -half)})²${plusTerm(k)}`;
      const wrong = [`(${shift("x", -half)})²${plusTerm(c)}`, `(${shift("x", -b)})²${plusTerm(c - b * b)}`, `(${shift("x", half)})²${plusTerm(k)}`, `(${shift("x", -half)})²${plusTerm(c + half * half)}`];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Which is ${quad(1, b, c)} written in vertex form? (Vertex form is (x − h)² + k.)`,
        hint: `Half of ${b} is ${half}. (${shift("x", -half)})² makes ${quad(1, b, half * half)}, so take ${half * half} back off.`,
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, [
          trap(wrong[0], `(${shift("x", -half)})² adds ${half * half} that was never there: take it back off.`, 1),
          trap(wrong[1], `Use half of ${b}, not all of it.`, 0),
          trap(wrong[2], `Multiply it out: (${shift("x", half)})² gives ${coef(-b)}, the wrong sign in the middle.`, 2),
          trap(wrong[3], `The ${half * half} added to make the square is taken away, not added again.`, 1),
        ]),
        explanation: `half of ${b} is ${half}, and ${par(half)}² = ${half * half} → ${quad(1, b, c)} = (${quad(1, b, half * half)})${plusTerm(c)} − ${half * half} → = ${answer}`,
      };
    }),

  "quadratic-formula": (seeds) =>
    fillToCount("quadratic-formula", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      if (kind === 0) {
        // A toy rocket and a target height: the peak is h0 + j², so 2, 1 and 0 times are all easy to build.
        const outcome = pick(["2", "1", "0"] as const);
        const j = randInt(2, 6);
        const v = 8 * j;
        const h0 = randInt(2, 20);
        const peak = h0 + j * j;
        const target = outcome === "2" ? peak - randInt(1, j * j - 1) : outcome === "1" ? peak : peak + randInt(1, 8);
        const a = -16;
        const c = h0 - target;
        const disc = v * v - 4 * a * c;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A toy rocket's height is h = -16t² + ${v}t + ${h0} feet after t seconds. At how many different times is it exactly ${target} feet high?`,
          hint: `Set h = ${target} and move everything to one side. Then work out the discriminant, b² − 4ac: positive means 2 times, zero means 1, negative means 0.`,
          answer: outcome,
          choices: mcChoices(outcome, ["0", "1", "2", "3"]),
          traps: trapsFor(outcome, [
            trap("3", "A quadratic equation has at most 2 real solutions, so at most 2 times.", 1),
            ...["0", "1", "2"].map((o) => trap(o, `Set h = ${target}: -16t² + ${v}t ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0. Work out b² − 4ac with a = -16, b = ${v} and c = ${c}, then read its sign: negative means 0 times, zero means 1, positive means 2.`, 0)),
          ]),
          explanation: `-16t² + ${v}t + ${h0} = ${target} → -16t² + ${v}t ${c < 0 ? "−" : "+"} ${Math.abs(c)} = 0 → b² − 4ac = ${v}² − 4(-16)(${par(c)}) = ${disc} → ${disc > 0 ? "positive, so it is that high at 2 different times" : disc === 0 ? "zero, so it is that high at exactly 1 time" : "negative, so it never gets that high (0 times)"}`,
        };
      }
      if (kind === 2) {
        // A toy rocket passing a height: the formula, then rounding.
        let v = 0;
        let h0 = 0;
        let d = 0;
        let disc = 0;
        for (let t = 0; t < 60; t += 1) {
          v = randInt(24, 56);
          h0 = randInt(2, 20);
          d = randInt(1, Math.floor((v * v) / 64) - 1);
          disc = v * v - 64 * d;
          if (disc > 0 && !Number.isInteger(Math.sqrt(disc))) break;
          [v, h0, d, disc] = [40, 5, 3, 1408];
        }
        const target = h0 + d;
        const larger = randInt(0, 1) === 0;
        const root = (v + (larger ? 1 : -1) * Math.sqrt(disc)) / 32;
        const rounded = Math.round(root * 100) / 100;
        const other = Math.round(((v + (larger ? -1 : 1) * Math.sqrt(disc)) / 32) * 100) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `A toy rocket's height is h = -16t² + ${v}t + ${h0} feet after t seconds. ${larger ? `After how many seconds is it ${target} feet high again, on the way down?` : `After how many seconds is it first ${target} feet high, on the way up?`} (round to the hundredths place)`,
          hint: `Set h = ${target} and move everything to one side: -16t² + ${v}t ${h0 - target < 0 ? "−" : "+"} ${Math.abs(h0 - target)} = 0. Then use the quadratic formula with a = -16.`,
          answer: rounded,
          decimalPlaces: 2,
          traps: trapsFor(rounded, [
            trap(other, `That is the other time: the rocket is ${target} feet high once on the way up and once on the way down. The ${larger ? "+" : "−"} in ± gives the ${larger ? "later" : "earlier"} one.`, 1),
            trap(Math.round((v / 32) * 100) / 100, "That is the time of the very top. The rocket is at this height earlier or later than that.", 0),
            trap(Math.round(((v + (larger ? 1 : -1) * Math.sqrt(disc)) / 16) * 100) / 100, "The bottom of the formula is 2a = 2 × (-16) = -32.", 1),
          ]),
          explanation: `-16t² + ${v}t + ${h0} = ${target} → -16t² + ${v}t ${h0 - target < 0 ? "−" : "+"} ${Math.abs(h0 - target)} = 0 → b² − 4ac = ${v}² − 4(-16)(${par(h0 - target)}) = ${disc} → t = (−${v} ${larger ? "−" : "+"} √${disc}) / (-32) ≈ ${rounded.toFixed(2)} seconds`,
        };
      }
      if (kind === 3) {
        const a = pick([1, 2, 3, -1, -2]);
        const b = randInt(-9, 9);
        const c = nonZero(-9, 9);
        const disc = b * b - 4 * a * c;
        return {
          id: "",
          type: "numeric",
          prompt: `What is the discriminant of ${quad(a, b, c)} = 0? (That is b² − 4ac, the part under the square root in the quadratic formula.)`,
          hint: "The discriminant is b² − 4ac. Watch the signs of a and c.",
          answer: disc,
          traps: trapsFor(disc, [
            trap(b * b + 4 * a * c, `It is b² minus 4ac: with a = ${a} and c = ${c}, 4ac = ${4 * a * c}.`, 2),
            trap(-(b * b) - 4 * a * c, "b² is never negative: square b, sign and all.", 1),
            trap(b - 4 * a * c, "Square b first.", 1),
          ]),
          explanation: `b² − 4ac = ${par(b)}² − 4(${a})(${par(c)}) → = ${b * b} − ${par(4 * a * c)} → = ${disc}`,
        };
      }
      if (kind === 4) {
        // A ball in the air: when does it land?
        const v = randInt(20, 60);
        const h0 = randInt(3, 40);
        const disc = v * v + 64 * h0;
        const t = (-v - Math.sqrt(disc)) / -32;
        const rounded = Math.round(t * 100) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `A ball is thrown upward from ${h0} feet with a speed of ${v} feet per second, so its height is h = -16t² + ${v}t + ${h0}. After how many seconds does it hit the ground? (round to the hundredths place)`,
          hint: `It hits the ground when h = 0. Use the quadratic formula with a = -16, b = ${v}, c = ${h0}, and keep the positive answer.`,
          answer: rounded,
          decimalPlaces: 2,
          traps: trapsFor(rounded, [
            trap(Math.round(((-v + Math.sqrt(disc)) / -32) * 100) / 100, "Time after the throw is positive: keep the positive root.", 1),
            trap(Math.round((v / 32) * 100) / 100, "That is when it reaches the top. It lands later, when h = 0.", 0),
            trap(Math.round(((v + Math.sqrt(disc)) / 16) * 100) / 100, "The bottom of the formula is 2a = 2 × (-16) = -32.", 1),
          ]),
          explanation: `0 = -16t² + ${v}t + ${h0} → t = (−${v} − √(${v * v} + ${64 * h0})) / (-32) = (−${v} − √${disc}) / (-32) ≈ ${rounded.toFixed(2)} seconds`,
        };
      }
      // A bridge arch that meets the water at two whole numbers.
      const r = randInt(1, 8);
      const s2 = randInt(r + 1, 9);
      const a = pick([-1, -1, -2]);
      const right = randInt(0, 1) === 0;
      const want = right ? s2 : r;
      const b = -a * (r + s2);
      const c = a * r * s2;
      const eq = quad(a, b, c);
      const disc = b * b - 4 * a * c;
      return {
        id: "",
        type: "numeric",
        prompt: `A bridge arch is y = ${eq} meters high at x meters from a post on the left shore. The arch meets the water where y = 0. Use the quadratic formula to find how far from the post its ${right ? "right" : "left"} end is.`,
        hint: "Set y = 0 and use x = (−b ± √(b² − 4ac)) / 2a. Watch the minus signs when a is negative.",
        answer: want,
        traps: trapsFor(want, [
          trap(right ? r : s2, `That is the ${right ? "left" : "right"} end of the arch. The question asks for the ${right ? "right" : "left"} one.`, 2),
          trap(-want, "Distances from the post are positive here. Check the signs when you put b and 2a in: −b and 2a both carry the minus of a.", 1),
          trap(c, "That is the height at the post, where x = 0, not a place where the arch meets the water.", 0),
        ]),
        explanation: `a = ${a}, b = ${b}, c = ${c} → b² − 4ac = ${par(b)}² − 4(${a})(${par(c)}) = ${disc} → √${disc} = ${Math.sqrt(disc)} → x = (${-b} ± ${Math.sqrt(disc)}) / ${2 * a} → x = ${r} or x = ${s2} → the ${right ? "right" : "left"} end is ${want} meters from the post`,
      };
    }),
};
