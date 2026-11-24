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

/** Algebra 1, unit quadratic-functions: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "graphing-parabolas": (seeds) =>
    fillToCount("graphing-parabolas", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 7;
      if (kind === 0) {
        const a = randInt(1, 4) * (randInt(0, 1) === 0 ? -1 : 1);
        const k = randInt(-8, 8);
        const up = a > 0;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Does y = ${quad(a, 0, k)} open up or down?`,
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
        const h = nonZero(-6, 6);
        const k = randInt(-8, 8);
        const vertexForm = `y = (${shift("x", h)})²${plusTerm(k)}`;
        const askX = randInt(0, 1) === 0;
        return {
          id: "",
          type: "numeric",
          prompt: `What is the ${askX ? "x" : "y"}-coordinate of the vertex of ${vertexForm}?`,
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
          prompt: `The axis of symmetry of y = ${quad(1, b, c)} is the line x = k. What is k?`,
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
      const a = pick([1, 1, 2, -1, -2, 3]);
      const h = nonZero(-5, 5);
      const k = randInt(-9, 9);
      const b = -2 * a * h;
      const c = k + a * h * h;
      const std = `y = ${quad(a, b, c)}`;
      if (kind === 3) {
        // The vertex's height, from standard form: two steps.
        return {
          id: "",
          type: "numeric",
          prompt: `What is the y-coordinate of the vertex of ${std}?`,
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
          prompt: `What is the vertex of ${std}?`,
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
        // Where it crosses the x-axis: factor and pick one.
        const r = nonZero(-8, 9);
        let s = nonZero(-8, 9);
        while (s === r || s === -r) s = nonZero(-8, 9);
        const larger = randInt(0, 1) === 0;
        const want = larger ? Math.max(r, s) : Math.min(r, s);
        return {
          id: "",
          type: "numeric",
          prompt: `The parabola y = ${quad(1, -(r + s), r * s)} crosses the x-axis twice. What is the ${larger ? "larger" : "smaller"} x-intercept?`,
          hint: "On the x-axis, y = 0. Factor the quadratic and set each factor equal to 0.",
          answer: want,
          traps: trapsFor(want, [
            trap(larger ? Math.min(r, s) : Math.max(r, s), `That is the other x-intercept. The question asks for the ${larger ? "larger" : "smaller"} one.`, 2),
            trap(-want, "A factor (x − r) is 0 when x = r: the opposite sign of the number in the bracket.", 1),
            trap(r * s, "That is the y-intercept, where x = 0.", 0),
          ]),
          explanation: `0 = ${factor(-r)}${factor(-s)} → x = ${r} or x = ${s} → the ${larger ? "larger" : "smaller"} is ${want}`,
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
    }),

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
          prompt: `Solve ${eq}. What is the ${bigger ? "larger" : "smaller"} root?`,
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
          prompt: `Solve x² − ${n * n} = 0. What is the ${positive ? "positive" : "negative"} root?`,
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
            prompt: `Solve x² = ${c}. What is the positive root?`,
            hint: "Take the square root of both sides: there is a positive root and a negative one.",
            answer: r,
            traps: trapsFor(r, [trap(-r, "That is the negative root. The question asks for the positive one.", 2), trap(c / 2, "Halving is not a square root.", 1)]),
            explanation: `x² = ${c} → x = ${r} or x = ${-r} → the positive root is ${r}`,
          };
        }
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${quad(1, b, 0)} = ${c}. What is the positive root?`,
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
          prompt: `Solve ${quad(a, a * q + p, p * q)} = 0. One root is a fraction. What is that root? Give it as a fraction.`,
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
      // x on both sides with no constant: factor out x.
      const k = randInt(2, 6);
      const r = randInt(2, 9);
      return {
        id: "",
        type: "numeric",
        prompt: `Solve ${k}x² = ${k * r}x. What is the nonzero root?`,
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
      const half = nonZero(-8, 8);
      const b = 2 * half;
      const c = randInt(-12, 15);
      const k = c - half * half;
      if (kind === 2 || kind === 3) {
        // The k of vertex form, or the lowest value it names.
        const askMin = kind === 3;
        return {
          id: "",
          type: "numeric",
          prompt: askMin ? `What is the minimum value of y = ${quad(1, b, c)}?` : `Write ${quad(1, b, c)} in the form (x − h)² + k. What is k?`,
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
        prompt: `Which is ${quad(1, b, c)} written in vertex form?`,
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
        // The outcome is chosen first, so 2, 1 and 0 each come up.
        const outcome = pick(["2", "1", "0"] as const);
        let b: number;
        let c: number;
        const a = pick([1, 1, 2, 3]);
        if (outcome === "2") {
          b = nonZero(-9, 9);
          c = Math.floor((b * b) / (4 * a)) - randInt(1, 6);
        } else if (outcome === "1") {
          const r = nonZero(-5, 5);
          // a(x − r)² = ax² − 2arx + ar²
          b = -2 * a * r;
          c = a * r * r;
        } else {
          b = randInt(-6, 6);
          c = Math.floor((b * b) / (4 * a)) + randInt(1, 8);
        }
        const disc = b * b - 4 * a * c;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `For ${quad(a, b, c)} = 0, how many real solutions?`,
          hint: "Work out the discriminant, b² − 4ac: positive means 2, zero means 1, negative means 0.",
          answer: outcome,
          choices: mcChoices(outcome, ["0", "1", "2", "Infinitely many"]),
          traps: trapsFor(outcome, [
            trap("Infinitely many", "A quadratic equation has at most 2 real solutions.", 1),
            ...["0", "1", "2"].map((o) => trap(o, `Work out b² − 4ac with a = ${a}, b = ${b} and c = ${c}, then read its sign: negative means 0 solutions, zero means 1, positive means 2.`, 0)),
          ]),
          explanation: `b² − 4ac = ${par(b)}² − 4(${a})(${par(c)}) = ${disc} → ${disc > 0 ? "positive, so 2 real solutions" : disc === 0 ? "zero, so exactly 1 real solution" : "negative, so 0 real solutions"}`,
        };
      }
      if (kind === 2) {
        // Roots that are not whole: the formula, then rounding.
        let a = pick([1, 2, 3]);
        let b = nonZero(-7, 7);
        let c = nonZero(-8, 8);
        let disc = b * b - 4 * a * c;
        for (let t = 0; t < 20 && (disc <= 0 || Number.isInteger(Math.sqrt(disc))); t += 1) {
          a = pick([1, 2, 3]);
          b = nonZero(-7, 7);
          c = nonZero(-8, 8);
          disc = b * b - 4 * a * c;
        }
        if (disc <= 0 || Number.isInteger(Math.sqrt(disc))) [a, b, c, disc] = [2, 3, -4, 41];
        const larger = randInt(0, 1) === 0;
        const root = (-b + (larger ? 1 : -1) * Math.sqrt(disc)) / (2 * a);
        const rounded = Math.round(root * 100) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `Solve ${quad(a, b, c)} = 0 with the quadratic formula. What is the ${larger ? "larger" : "smaller"} root? (round to the hundredths place)`,
          hint: `x = (−b ± √(b² − 4ac)) / 2a with a = ${a}, b = ${b}, c = ${c}. Work out b² − 4ac first.`,
          answer: rounded,
          decimalPlaces: 2,
          traps: trapsFor(rounded, [
            trap(Math.round(((-b + (larger ? -1 : 1) * Math.sqrt(disc)) / (2 * a)) * 100) / 100, `That is the other root: the ${larger ? "+" : "−"} in ± gives the ${larger ? "larger" : "smaller"} one.`, 1),
            trap(Math.round(((b + (larger ? 1 : -1) * Math.sqrt(disc)) / (2 * a)) * 100) / 100, "The formula starts with −b: the sign of b flips.", 1),
            trap(Math.round((-b + (larger ? 1 : -1) * Math.sqrt(disc)) * 100) / 100, "Divide the whole top by 2a.", 1),
          ]),
          explanation: `b² − 4ac = ${par(b)}² − 4(${a})(${par(c)}) = ${disc} → x = (${-b} ${larger ? "+" : "−"} √${disc}) / ${2 * a} ≈ ${rounded.toFixed(2)}`,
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
          prompt: `What is the discriminant of ${quad(a, b, c)} = 0?`,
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
      const r = nonZero(-9, 11);
      let s = nonZero(-9, 11);
      while (s === r) s = nonZero(-9, 11);
      const bigger = randInt(0, 1) === 0;
      const want = bigger ? Math.max(r, s) : Math.min(r, s);
      return {
        id: "",
        type: "numeric",
        prompt: `Solve ${quad(1, -(r + s), r * s)} = 0. What is the ${bigger ? "larger" : "smaller"} root?`,
        hint: "Factor it, or use x = (−b ± √(b² − 4ac)) / 2a.",
        answer: want,
        traps: trapsFor(want, [
          trap(bigger ? Math.min(r, s) : Math.max(r, s), `That is the other root. The question asks for the ${bigger ? "larger" : "smaller"} one.`, 2),
          trap(-want, "A factor (x − r) is 0 when x = r: the root has the opposite sign from the number inside the bracket.", 1),
          trap(r + s, `${r + s} is the sum of the two roots (that is −b). The question asks for one root.`, 0),
        ]),
        explanation: `factor: ${quad(1, -(r + s), r * s)} = ${factor(-r)}${factor(-s)} → x = ${r} or x = ${s} → the ${bigger ? "larger" : "smaller"} root is ${want}`,
      };
    }),
};
