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

/** Algebra 1, unit modeling-functions: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  // ---- Unit 15: Modeling with Functions ----

  "literal-equations": (seeds) =>
    fillToCount("literal-equations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        // Volume, solved for the height.
        const [l, w, h] = [randInt(3, 12), randInt(2, 9), randInt(2, 15)];
        const V = l * w * h;
        return {
          id: "",
          type: "numeric",
          prompt: `The volume of a box is V = lwh. Solve for h, then find h when V = ${V}, l = ${l} and w = ${w}.`,
          hint: "h is multiplied by both l and w, so divide both sides by lw.",
          answer: h,
          traps: trapsFor(h, [
            trap(V - l * w, "lw multiplies h. Undo multiplying by dividing, not subtracting.", 1),
            trap(V / l, `Divide by w as well: h = V ÷ (l × w).`, 1),
            trap(V * l * w, "Undo multiplying by dividing both sides by lw.", 1),
          ]),
          explanation: `V = lwh → h = V/(lw) → h = ${V} ÷ (${l} × ${w}) = ${V} ÷ ${l * w} = ${h}`,
        };
      }
      if (kind === 1) {
        // Which rearrangement is right?
        const f = pick([
          { prompt: "Solve P = 2l + 2w for w.", answer: "w = (P − 2l)/2", wrong: ["w = (P + 2l)/2", "w = P − 2l", "w = 2(P − l)"], why: ["Moving 2l across the equals sign changes its sign.", "After subtracting 2l, divide by 2: the 2 still multiplies w.", "Subtract 2l first, then divide by 2."] },
          { prompt: "Solve y = mx + b for x.", answer: "x = (y − b)/m", wrong: ["x = (y + b)/m", "x = y − b − m", "x = m(y − b)"], why: ["Moving b across changes its sign.", "m multiplies x, so divide by m.", "To undo multiplying by m, divide by m."] },
          { prompt: "Solve A = (1/2)bh for h.", answer: "h = 2A/b", wrong: ["h = A/(2b)", "h = 2Ab", "h = A − b/2"], why: ["Undo the 1/2 by multiplying by 2: the 2 goes on top.", "b multiplies h, so divide by b.", "The 1/2 and b multiply h, so undo them by multiplying and dividing."] },
          { prompt: "Solve v = u + at for t.", answer: "t = (v − u)/a", wrong: ["t = (v + u)/a", "t = v − u − a", "t = a(v − u)"], why: ["Moving u across changes its sign.", "a multiplies t, so divide by a.", "To undo multiplying by a, divide by a."] },
          { prompt: "Solve ax + by = c for y.", answer: "y = (c − ax)/b", wrong: ["y = (c + ax)/b", "y = c − ax − b", "y = b(c − ax)"], why: ["Moving ax across changes its sign.", "b multiplies y, so divide by b.", "To undo multiplying by b, divide by b."] },
          { prompt: "Solve C = 5(F − 32)/9 for F.", answer: "F = 9C/5 + 32", wrong: ["F = 9C/5 − 32", "F = 5C/9 + 32", "F = 9(C + 32)/5"], why: ["Undo subtracting 32 by adding 32.", "Undo multiplying by 5/9 with its reciprocal, 9/5.", "Undo the fraction first, then add 32 on its own."] },
        ]);
        return {
          id: "",
          type: "multiple-choice",
          prompt: f.prompt,
          hint: "Treat the other letters like numbers and undo what is done to the one you want, in reverse order.",
          answer: f.answer,
          choices: mcChoices(f.answer, f.wrong),
          traps: trapsFor(f.answer, f.wrong.map((w, k) => trap(w, f.why[k], f.prompt.startsWith("Solve C") ? [1, 0, 0][k] : [0, 1, 1][k]))),
          explanation: ({
            "Solve P = 2l + 2w for w.": "subtract 2l from both sides: P − 2l = 2w → divide both sides by 2: w = (P − 2l)/2",
            "Solve y = mx + b for x.": "subtract b from both sides: y − b = mx → divide both sides by m: x = (y − b)/m",
            "Solve A = (1/2)bh for h.": "multiply both sides by 2: 2A = bh → divide both sides by b: h = 2A/b",
            "Solve v = u + at for t.": "subtract u from both sides: v − u = at → divide both sides by a: t = (v − u)/a",
            "Solve ax + by = c for y.": "subtract ax from both sides: by = c − ax → divide both sides by b: y = (c − ax)/b",
            "Solve C = 5(F − 32)/9 for F.": "multiply both sides by 9/5: 9C/5 = F − 32 → add 32 to both sides: F = 9C/5 + 32",
          } as Record<string, string>)[f.prompt],
        };
      }
      if (kind === 2) {
        // Fahrenheit to Celsius, by solving the formula.
        const C = 5 * randInt(-3, 9);
        const F = (9 * C) / 5 + 32;
        return {
          id: "",
          type: "numeric",
          prompt: `F = 1.8C + 32 changes Celsius to Fahrenheit. Solve it for C, then find C when F = ${F}.`,
          hint: "Subtract 32 from both sides first, then divide by 1.8.",
          answer: C,
          traps: trapsFor(C, [
            trap(Math.round(((F + 32) / 1.8) * 100) / 100, "Undo adding 32 by subtracting 32.", 0),
            trap(Math.round((F / 1.8 - 32) * 100) / 100, "Subtract 32 before dividing by 1.8.", 0),
            trap(F - 32, "That is 1.8C. Divide by 1.8 to finish.", 1),
          ]),
          explanation: `C = (F − 32)/1.8 → C = (${F} − 32)/1.8 = ${F - 32}/1.8 = ${C}`,
        };
      }
      if (kind === 3) {
        // Simple interest, solved for the time.
        const P = pick([500, 800, 1000, 1200, 1500, 2000, 2500]);
        const r = pick([2, 3, 4, 5, 6]);
        const t = randInt(2, 6);
        const I = (P * r * t) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `Simple interest is I = Prt. Solve for t, then find how many years $${usNum(P)} takes to earn $${usNum(I)} at ${r}% simple interest.`,
          hint: `t = I/(Pr). Write the rate as a decimal: ${r}% = ${fmtNum(r / 100)}.`,
          answer: t,
          traps: trapsFor(t, [
            trap(I / (P * r), `Use the rate as a decimal: ${r}% is ${fmtNum(r / 100)}, not ${r}.`, 1),
            trap(I / P, "Divide by the rate too: t = I ÷ (P × r).", 0),
          ]),
          explanation: `t = I/(Pr) → t = ${usNum(I)} ÷ (${usNum(P)} × ${fmtNum(r / 100)}) = ${usNum(I)} ÷ ${fmtNum((P * r) / 100)} = ${t} years`,
        };
      }
      if (kind === 4) {
        // Speed from distance and time.
        const r = pick([40, 45, 48, 50, 55, 60, 64, 70]);
        const t = pick([1.5, 2, 2.5, 3, 3.5, 4]);
        const d = r * t;
        return {
          id: "",
          type: "numeric",
          prompt: `Distance is d = rt. Solve for r, then find the average speed in miles per hour for ${fmtNum(d)} miles in ${fmtNum(t)} hours.`,
          hint: "r is multiplied by t, so divide both sides by t: r = d/t.",
          answer: r,
          traps: trapsFor(r, [
            trap(d * t, "Undo multiplying by t by dividing, not multiplying.", 0),
            trap(Math.round((t / d) * 1000) / 1000, "That is hours per mile, upside down. Speed is distance ÷ time.", 0),
            trap(d - t, "r is multiplied by t: divide by t.", 0),
          ]),
          explanation: `r = d/t → r = ${fmtNum(d)} ÷ ${fmtNum(t)} = ${r} miles per hour`,
        };
      }
      // Perimeter, solved for the width.
      const l = randInt(5, 30);
      const w = randInt(2, 25);
      const P = 2 * l + 2 * w;
      return {
        id: "",
        type: "numeric",
        prompt: `A rectangle's perimeter is P = 2l + 2w. Solve for w, then find w when P = ${P} and l = ${l}.`,
        hint: "Subtract 2l from both sides, then divide by 2.",
        answer: w,
        traps: trapsFor(w, [
          trap(P - 2 * l, "That is 2w. Divide by 2 to finish.", 1),
          trap(P / 2 + l, "Subtract the lengths: w = (P − 2l)/2.", 0),
          trap((P - l) / 2, "Both lengths come off: subtract 2l, not l.", 0),
        ]),
        explanation: `w = (P − 2l)/2 → w = (${P} − 2 × ${l})/2 = ${P - 2 * l}/2 = ${w}`,
      };
    }),

  "function-transformations": (seeds) =>
    fillToCount("function-transformations", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const square = randInt(0, 1) === 0;
      const parent = square ? "y = x²" : "y = |x|";
      const shape = (inside: string) => (square ? `(${inside})²` : `|${inside}|`);
      const h = nonZero(-6, 6);
      const k = nonZero(-8, 8);
      const units1 = (n: number) => `${Math.abs(n)} ${Math.abs(n) === 1 ? "unit" : "units"}`;
      const moveWords = `${h > 0 ? "right" : "left"} ${units1(h)} and ${k > 0 ? "up" : "down"} ${units1(k)}`;
      if (kind === 0) {
        const answer = `y = ${shape(shift("x", h))}${plusTerm(k)}`;
        const wrong = [`y = ${shape(shift("x", -h))}${plusTerm(k)}`, `y = ${shape(shift("x", h))}${plusTerm(-k)}`, `y = ${shape(shift("x", k))}${plusTerm(h)}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Move ${parent} ${moveWords}. Which equation is the result?`,
          hint: "A move right or left goes inside, with the opposite sign: right h is x − h. A move up or down is added at the end.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `Inside, the sign is the opposite of the move: ${h > 0 ? "right" : "left"} ${Math.abs(h)} is ${shift("x", h)}.`, 0),
            trap(wrong[1], `Up adds and down subtracts at the end: ${k > 0 ? "up" : "down"} ${Math.abs(k)} is ${plusTerm(k).trim()}.`, 1),
            trap(wrong[2], "The left-right move goes inside the function; the up-down move goes at the end.", 0),
          ]),
          explanation: `${h > 0 ? "right" : "left"} ${Math.abs(h)}: x becomes ${shift("x", h)} inside → ${k > 0 ? "up" : "down"} ${Math.abs(k)}: ${k > 0 ? "add" : "subtract"} ${Math.abs(k)} at the end → ${answer}`,
        };
      }
      if (kind === 1) {
        // The turning point after the moves.
        const askX = randInt(0, 1) === 0;
        const eq = `y = ${shape(shift("x", h))}${plusTerm(k)}`;
        return {
          id: "",
          type: "numeric",
          prompt: `${eq} is ${parent} moved. Where is its ${square ? "vertex" : "corner point"}? Type its ${askX ? "x" : "y"}-coordinate.`,
          hint: `${parent} turns at (0, 0). Read the moves from the rule: inside the ${square ? "brackets" : "bars"} is left or right, at the end is up or down.`,
          answer: askX ? h : k,
          traps: trapsFor(askX ? h : k, [
            askX ? trap(-h, `Inside, ${shift("x", h)} is zero when x = ${h}: the opposite sign of the number shown.`, 0) : trap(-k, "The number at the end is the up-down move, sign and all.", 1),
            askX ? trap(k, "That is the y-coordinate, the number at the end.", 1) : trap(h, "That is the x-coordinate, from inside.", 1),
          ]),
          explanation: `${shift("x", h)} = 0 at x = ${h}, and the rule adds ${k} → the turning point is (${h}, ${k})`,
        };
      }
      if (kind === 2) {
        // Describe a reflection and two moves.
        const answer = `Flipped over the x-axis, moved ${moveWords}`;
        const other = `${h > 0 ? "left" : "right"} ${units1(h)} and ${k > 0 ? "up" : "down"} ${units1(k)}`;
        const swapped = `${k > 0 ? "right" : "left"} ${units1(k)} and ${h > 0 ? "up" : "down"} ${units1(h)}`;
        const wrong = [`Flipped over the x-axis, moved ${other}`, `Moved ${moveWords}, the same way up as ${parent}`, `Flipped over the x-axis, moved ${swapped}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `How does y = -${shape(shift("x", h))}${plusTerm(k)} compare with ${parent}?`,
          hint: "A minus in front flips it over the x-axis. Then read the left-right move inside and the up-down move at the end.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `Inside, ${shift("x", h)} means a move ${h > 0 ? "right" : "left"}: the opposite sign of the number shown.`, 1),
            trap(wrong[1], "The minus in front of the function turns it upside down.", 0),
            trap(wrong[2], "The number inside moves it left or right; the number at the end moves it up or down.", 1),
          ]),
          explanation: `-(...) flips it over the x-axis → ${shift("x", h)} inside moves it ${h > 0 ? "right" : "left"} ${Math.abs(h)} → ${plusTerm(k).trim()} moves it ${k > 0 ? "up" : "down"} ${Math.abs(k)}`,
        };
      }
      if (kind === 3) {
        // Evaluate a moved function at a point.
        const c = randInt(-5, 5);
        const f = (x: number) => (square ? x * x : Math.abs(x)) + c;
        const fRule = square ? quad(1, 0, c) : `|x|${plusTerm(c)}`;
        const s = nonZero(-4, 4);
        const t = nonZero(-6, 6);
        const x = randInt(-4, 4);
        const value = f(x + s) + t;
        return {
          id: "",
          type: "numeric",
          prompt: `f(x) = ${fRule}. If g(x) = f(${shift("x", -s)})${plusTerm(t)}, find g(${x}).`,
          hint: `g(${x}) = f(${x} ${s > 0 ? "+" : "−"} ${Math.abs(s)})${plusTerm(t)}. Work out the input first, then f, then the ${t > 0 ? "addition" : "subtraction"}.`,
          answer: value,
          traps: trapsFor(value, [
            trap(f(x - s) + t, `g uses f(${shift("x", -s)}): at x = ${x} the input is ${x + s}.`, 0),
            trap(f(x) + t, `The input to f is ${x + s}, not ${x}.`, 0),
            trap(f(x + s), `Then ${t > 0 ? "add" : "subtract"} ${Math.abs(t)} at the end.`, 2),
          ]),
          explanation: `g(${x}) = f(${x + s})${plusTerm(t)} → f(${x + s}) = ${f(x + s)} → ${f(x + s)}${plusTerm(t)} = ${value}`,
        };
      }
      if (kind === 4) {
        // A stretch and a move.
        const a = randInt(2, 5);
        const base = square ? "x²" : "|x|";
        const answer = `y = ${a}${base}${plusTerm(-Math.abs(k))}`;
        const wrong = [`y = ${a}${base}${plusTerm(Math.abs(k))}`, `y = ${square ? `(x − ${Math.abs(k)})²` : `|x − ${Math.abs(k)}|`}${a === 1 ? "" : ` + ${a}`}`, `y = (1/${a})${base}${plusTerm(-Math.abs(k))}`, `y = ${base}${plusTerm(a - Math.abs(k))}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which function is ${parent} stretched by a factor of ${a} and then moved down ${units1(k)}?`,
          hint: "A stretch multiplies the whole function by the factor. Down moves subtract at the end.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], "Down subtracts at the end.", 1),
            trap(wrong[1], "A stretch multiplies the function, and a move down subtracts outside it.", 0),
            trap(wrong[2], `A stretch by ${a} multiplies by ${a}; 1/${a} would squash it.`, 0),
            trap(wrong[3], `The ${a} multiplies; it is not added.`, 0),
          ]),
          explanation: `stretch by ${a}: multiply the whole function, y = ${a}${base} → down ${Math.abs(k)}: subtract ${Math.abs(k)} at the end, ${answer}`,
        };
      }
      // Where a point lands after the moves.
      const p = randInt(-3, 3);
      const yAt = square ? p * p : Math.abs(p);
      const askY = randInt(0, 1) === 0;
      return {
        id: "",
        type: "numeric",
        prompt: `The point (${p}, ${yAt}) is on ${parent}. Where does it land on y = ${shape(shift("x", h))}${plusTerm(k)}? Type its new ${askY ? "y" : "x"}-coordinate.`,
        hint: `Every point moves ${moveWords}: add ${h} to x and ${k} to y.`,
        answer: askY ? yAt + k : p + h,
        traps: trapsFor(askY ? yAt + k : p + h, [
          askY ? trap(yAt - k, `The rule adds ${k} at the end, so every y changes by ${k}.`, 1) : trap(p - h, `${shift("x", h)} inside moves points ${h > 0 ? "right" : "left"}: add ${h} to x.`, 0),
          askY ? trap(yAt + h, "The left-right move changes x; y changes by the number at the end.", 1) : trap(p + k, "The up-down move changes y; x changes by the number inside.", 0),
        ]),
        explanation: `(${p}, ${yAt}) → x: ${p} ${h > 0 ? "+" : "−"} ${Math.abs(h)} = ${p + h} → y: ${yAt} ${k > 0 ? "+" : "−"} ${Math.abs(k)} = ${yAt + k} → (${p + h}, ${yAt + k})`,
      };
    }),

  "linear-vs-exponential": (seeds) =>
    fillToCount("linear-vs-exponential", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      if (kind === 0) {
        // A table: equal differences, equal ratios, or neither.
        const type = pick(["Linear", "Exponential", "Neither"] as const);
        const start = randInt(2, 9);
        const step = randInt(2, 6);
        const ys =
          type === "Linear"
            ? [0, 1, 2, 3].map((x) => start + step * x)
            : type === "Exponential"
              ? [0, 1, 2, 3].map((x) => start * Math.min(step, 4) ** x)
              : [0, 1, 2, 3].map((x) => start + x * x * step);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `When x is 0, 1, 2, 3, y is ${ys.join(", ")}. Is the relationship linear, exponential, or neither?`,
          hint: "Check the differences between y-values, then the ratios. Equal differences mean linear; equal ratios mean exponential.",
          answer: type,
          choices: mcChoices(type, ["Linear", "Exponential", "Neither"]),
          traps: trapsFor(type, [
            trap("Linear", "Linear needs the same difference every step. Subtract each y from the next and compare.", 0),
            trap("Exponential", "Exponential needs the same ratio every step. Divide each y by the one before and compare.", 1),
            trap("Neither", type === "Linear" ? "The differences are all the same, which is linear." : "The ratios are all the same, which is exponential.", type === "Linear" ? 0 : 1),
          ]),
          explanation:
            type === "Linear"
              ? `differences: ${ys.slice(1).map((y, k) => y - ys[k]).join(", ")} → all the same → linear`
              : type === "Exponential"
                ? `differences: ${ys.slice(1).map((y, k) => y - ys[k]).join(", ")}, not all the same → ratios: ${ys.slice(1).map((y, k) => fmtNum(y / ys[k])).join(", ")}, all the same → exponential`
                : `differences: ${ys.slice(1).map((y, k) => y - ys[k]).join(", ")}, not all the same → ratios (rounded): ≈ ${ys.slice(1).map((y, k) => fmtNum(Math.round((y / ys[k]) * 100) / 100)).join(", ")}, not all the same either → neither`,
        };
      }
      if (kind === 1) {
        // Continue a table past what is shown.
        const exp = randInt(0, 1) === 0;
        const start = randInt(2, 6);
        const step = exp ? randInt(2, 3) : randInt(3, 9);
        const ys = [0, 1, 2, 3].map((x) => (exp ? start * step ** x : start + step * x));
        const at = randInt(5, exp ? 6 : 12);
        const want = exp ? start * step ** at : start + step * at;
        return {
          id: "",
          type: "numeric",
          prompt: `When x is 0, 1, 2, 3, y is ${ys.join(", ")}. If the pattern continues, what is y when x = ${at}?`,
          hint: "Decide first: the same difference (add) or the same ratio (multiply). Then continue to x = " + at + ".",
          answer: want,
          traps: trapsFor(want, [
            exp ? trap(ys[3] + (ys[3] - ys[2]) * (at - 3), "The differences grow, so the table multiplies: check the ratios.", 0) : trap(Math.round(ys[3] * (ys[3] / ys[2]) ** (at - 3)), "The differences are equal, so the table adds the same amount each step.", 0),
            exp ? trap(start * step * at, `It multiplies by ${step} once per step: ${step}^${at}, not ${step} × ${at}.`, 1) : trap(start * at, `Start at ${start} and add ${step} for each step.`, 1),
          ]),
          explanation: exp ? `ratio ${step} → y = ${start} × ${step}^${at} = ${usNum(want)}` : `difference ${step} → y = ${start} + ${step} × ${at} = ${want}`,
        };
      }
      if (kind === 2) {
        // Which story is exponential (or linear)?
        const wantExp = randInt(0, 1) === 0;
        const linear = seededShuffle([
          "A phone plan adds $15 to the bill each month.",
          "A pool fills by 40 gallons every minute.",
          "A taxi fare rises $2 for every mile.",
          "A candle burns down 3 cm every hour.",
          "A savings jar gets $10 every week.",
        ]);
        const expo = seededShuffle([
          "A town's population grows 4% each year.",
          "A colony of bacteria doubles every hour.",
          "A car loses 15% of its value each year.",
          "A video's views triple every day.",
          "A medicine's amount halves every 6 hours.",
        ]);
        const answer = wantExp ? expo[0] : linear[0];
        const wrong = wantExp ? linear.slice(0, 3) : expo.slice(0, 3);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which situation is modeled by ${wantExp ? "an exponential" : "a linear"} function?`,
          hint: "Linear changes by the same amount each step. Exponential changes by the same factor, or the same percent, each step.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, wrong.map((w) => trap(w, wantExp ? "That changes by the same amount each step, which is linear." : "That changes by the same percent or factor each step, which is exponential.", 1))),
          explanation: `linear adds the same amount each step; exponential multiplies by the same factor or percent → ${answer} ${wantExp ? "It changes by the same factor each step, so it is exponential." : "It changes by the same amount each step, so it is linear."}`,
        };
      }
      if (kind === 3) {
        // When does doubling pass a steady amount?
        const daily = pick([50, 100, 200, 300, 500, 1000]);
        let day = 1;
        while (2 ** (day - 1) <= daily) day += 1;
        return {
          id: "",
          type: "numeric",
          prompt: `Job A pays $${usNum(daily)} a day. Job B pays $1 on day 1 and doubles its pay each day. On which day does Job B first pay more than Job A?`,
          hint: "Job B pays 2^(n − 1) dollars on day n. Keep doubling until it passes Job A.",
          answer: day,
          traps: trapsFor(day, [
            trap(day - 1, `On day ${day - 1} Job B pays $${usNum(2 ** (day - 2))}, which is still not more.`, 1),
            trap(Math.ceil(Math.log2(daily)), "Count day 1 as $1, day 2 as $2, and so on: day n pays 2^(n − 1).", 0),
            trap(daily, "Job B is not adding a dollar a day; it doubles.", 0),
          ]),
          explanation: `day ${day - 1}: $${usNum(2 ** (day - 2))} (not more than $${usNum(daily)}) → day ${day}: $${usNum(2 ** (day - 1))} (more)`,
        };
      }
      if (kind === 4) {
        // The same two points, two models.
        const start = 2 * randInt(1, 3);
        const r = randInt(2, 4);
        const y2 = start * r * r;
        const exp = randInt(0, 1) === 0;
        const want = exp ? start * r ** 3 : start + ((y2 - start) / 2) * 3;
        return {
          id: "",
          type: "numeric",
          prompt: `y is ${start} when x = 0 and ${y2} when x = 2. If y grows ${exp ? "exponentially" : "linearly"}, what is y when x = 3?`,
          hint: exp ? `Exponential: two steps multiply by ${y2 / start} in all, so each step multiplies by its square root.` : `Linear: two steps add ${y2 - start} in all, so each step adds half of that.`,
          answer: want,
          traps: trapsFor(want, [
            exp ? trap(start + ((y2 - start) / 2) * 3, "That treats it as linear. Exponential growth multiplies by the same factor each step.", 0) : trap(start * r ** 3, "That treats it as exponential. Linear growth adds the same amount each step.", 0),
            exp ? trap(y2 * (y2 / start), `The factor ${y2 / start} covers two steps. One step multiplies by ${r}.`, 0) : trap(y2 + (y2 - start), `${y2 - start} is the change over two steps. One step adds ${(y2 - start) / 2}.`, 0),
          ]),
          explanation: exp ? `factor per step: √(${y2} ÷ ${start}) = ${r} → y(3) = ${start} × ${r}³ = ${want}` : `change per step: (${y2} − ${start}) ÷ 2 = ${(y2 - start) / 2} → y(3) = ${start} + 3 × ${(y2 - start) / 2} = ${want}`,
        };
      }
      // A steady gain against a percent gain.
      const P = 1000 * randInt(8, 20);
      const pct = pick([4, 5, 6, 8, 10]);
      const add = Math.round((P * pct) / 100);
      // Same first-year gain; compounding pulls ahead after that.
      const years = randInt(3, 5);
      const num = P * (100 + pct) ** years;
      const den = 100 ** years;
      const townB = Math.floor((2 * num + den) / (2 * den));
      const townA = P + add * years;
      return {
        id: "",
        type: "numeric",
        prompt: `Two towns each have ${usNum(P)} people. Town A gains ${usNum(add)} people a year. Town B grows ${pct}% a year. How many more people does Town B have after ${years} years? (round to the nearest whole number)`,
        hint: `Town A is linear: ${usNum(P)} + ${usNum(add)}t. Town B is exponential: ${usNum(P)} × (1.${pct < 10 ? `0${pct}` : pct})^t. Work out both at t = ${years}.`,
        answer: townB - townA,
        decimalPlaces: 0,
        traps: trapsFor(townB - townA, [
          trap(0, `Both gain ${usNum(add)} in the first year, but Town B's ${pct}% is then taken of a bigger number each year.`, 1),
          trap(townB, "That is Town B's population. Subtract Town A's.", 2),
          trap(townA, "That is Town A's population. The question asks for the difference.", 2),
        ]),
        explanation: `A: ${usNum(P)} + ${usNum(add)} × ${years} = ${usNum(townA)} → B: ${usNum(P)} × ${fmtNum((100 + pct) / 100)}^${years} ≈ ${usNum(townB)} → ${usNum(townB)} − ${usNum(townA)} = ${townB - townA}`,
      };
    }),
};
