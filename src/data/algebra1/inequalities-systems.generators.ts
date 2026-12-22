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
import { drawInequality, matchInequality, regionGraph, withGraphs } from "@/data/algebra1/graph-cards";

/** Algebra 1, unit inequalities-systems: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "graphing-inequalities": (seeds) =>
    fillToCount("graphing-inequalities", seeds, PROBLEMS_PER_SKILL, withGraphs([0, 3, 5, 8], (n) => (n % 2 === 0 ? drawInequality() : matchInequality()), (i) => {
      const kind = i % 6;
      const m = nonZero(-4, 4);
      const b = randInt(-6, 6);
      const sym = pick(["<", ">", "≤", "≥"] as const);
      const strict = sym === "<" || sym === ">";
      const above = sym === ">" || sym === "≥";
      const ineq = `y ${sym} ${lin(m, b)}`;
      if (kind === 1) {
        // Which point is a solution: test each one.
        const holds = (x: number, y: number) => {
          const v = m * x + b;
          return sym === ">" ? y > v : sym === "<" ? y < v : sym === "≥" ? y >= v : y <= v;
        };
        const x0 = randInt(-3, 3);
        const line = m * x0 + b;
        const good = above ? line + randInt(1, 4) : line - randInt(1, 4);
        const answer = `(${x0}, ${good})`;
        const cands: [number, number][] = [
          [x0, above ? line - randInt(1, 4) : line + randInt(1, 4)],
          [x0 + 1, above ? m * (x0 + 1) + b - 2 : m * (x0 + 1) + b + 2],
          [good, x0],
          strict ? [x0 - 1, m * (x0 - 1) + b] : [x0 - 1, above ? m * (x0 - 1) + b - 1 : m * (x0 - 1) + b + 1],
        ];
        const off = cands.filter(([x, y]) => !holds(x, y));
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which point is a solution of ${ineq}? A solution is a point whose x and y make the inequality true.`,
          hint: "Put each point's x into the right side. The point works when its y makes the inequality true.",
          answer,
          choices: mcChoices(answer, off.map(([x, y]) => `(${x}, ${y})`)),
          traps: trapsFor(
            answer,
            off.map(([x, y]) =>
              trap(
                `(${x}, ${y})`,
                y === m * x + b ? `That point sits right on the line, and ${sym} leaves the line out.` : `Put that point's x into ${lin(m, b)} and compare: its y makes ${sym} false.`,
                x === good && y === x0 && good !== x0 ? 0 : 1
              )
            )
          ),
          explanation: `put x = ${x0} into the right side: ${lin(m, b)} = ${line} → compare the point's y: ${good} ${sym} ${line} is true → so ${answer} is a solution`,
        };
      }
      if (kind === 2) {
        // Solving for y flips the sign when y's coefficient is negative.
        const B = randInt(2, 4);
        const A = nonZero(-6, 6);
        const C = B * randInt(-5, 5);
        const FL = { ">": "<", "<": ">", "≥": "≤", "≤": "≥" } as const;
        const slope = fracX(A, B);
        const answer = `y ${FL[sym]} ${slope}${plusTerm(-C / B)}`;
        const wrong = [`y ${sym} ${slope}${plusTerm(-C / B)}`, `y ${FL[sym]} ${fracX(-A, B)}${plusTerm(-C / B)}`, `y ${FL[sym]} ${slope}${plusTerm(C / B)}`];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which inequality is ${twoVar(A, -B)} ${sym} ${C} solved for y?`,
          hint: `Move the x term across, then divide every term by -${B}. Dividing by a negative flips the sign.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `Dividing by -${B}, a negative, flips the inequality sign.`, 1),
            trap(wrong[1], "Moving the x term across changes its sign, and dividing by the negative changes it back.", 0),
            trap(wrong[2], `Divide the constant by -${B} too: its sign changes.`, 1),
          ]),
          explanation: `move the x term across: ${coef(-B, "y")} ${sym} ${lin(-A, C)} → divide every term by -${B} and flip the sign: ${answer}`,
        };
      }
      if (kind === 3 || kind === 4 || kind === 5) {
        // A snack budget as an inequality.
        const who = pick(NAMES);
        const chip = randInt(2, 4);
        let drink = randInt(2, 5);
        if (drink === chip) drink += 1;
        const budget = 5 * randInt(6, 12);
        if (kind === 5) {
          // Which purchase fits the budget: a point inside the shaded region, in context.
          const a = randInt(2, Math.floor(budget / chip) - 4);
          const most = Math.floor((budget - chip * a) / drink);
          const good = randInt(Math.max(0, most - 3), most);
          const plans: [number, number][] = [[a, good], [a, most + 1], [a + 1, most + 1], [a + 3, most + 2]];
          const text = (pl: [number, number]) => `${pl[0]} bags of chips and ${pl[1]} drinks`;
          const answer = text(plans[0]);
          const wrongs = plans.slice(1);
          return {
            id: "",
            type: "multiple-choice",
            prompt: `${who} can spend at most $${budget} on snacks. Chips cost $${chip} a bag and drinks cost $${drink} each. Which purchase stays within the budget?`,
            hint: `Find each plan's total cost: ${chip} times the bags plus ${drink} times the drinks. The cost has to be $${budget} or less.`,
            answer,
            choices: mcChoices(answer, wrongs.map(text)),
            traps: trapsFor(answer, wrongs.map((pl) => trap(text(pl), `Add it up: ${chip} × ${pl[0]} + ${drink} × ${pl[1]} = ${chip * pl[0] + drink * pl[1]}, which is more than $${budget}.`, 1))),
            explanation: `chips: ${chip} × ${a} = ${chip * a} → drinks: ${drink} × ${good} = ${drink * good} → total ${chip * a + drink * good}, and ${chip * a + drink * good} ≤ ${budget} → so ${answer} fits the budget`,
          };
        }
        if (kind === 3) {
          const answer = `${chip}x + ${drink}y ≤ ${budget}`;
          const wrong = [`${chip}x + ${drink}y ≥ ${budget}`, `${drink}x + ${chip}y ≤ ${budget}`, `x + y ≤ ${budget}`];
          return {
            id: "",
            type: "multiple-choice",
            prompt: `${who} can spend at most $${budget} on snacks. Chips cost $${chip} a bag and drinks cost $${drink} each. Which inequality shows the bags of chips, x, and drinks, y, that ${who} can buy?`,
            hint: "The cost is the price of each item times how many. At most means the cost is less than or equal to the budget.",
            answer,
            choices: mcChoices(answer, wrong),
            traps: trapsFor(answer, [
              trap(wrong[0], "At most means the cost stays at or under the budget: ≤.", 2),
              trap(wrong[1], "Each price goes with its own item: chips with x, drinks with y.", 0),
              trap(wrong[2], "That counts items. The budget is in dollars, so each count is multiplied by its price.", 0),
            ]),
            explanation: `x bags of chips cost ${chip}x dollars and y drinks cost ${drink}y dollars → the total cost is ${chip}x + ${drink}y → at most $${budget} means ≤: ${answer}`,
          };
        }
        const bags = randInt(2, Math.floor(budget / chip) - 3);
        const most = Math.floor((budget - chip * bags) / drink);
        return {
          id: "",
          type: "numeric",
          prompt: `${who} can spend at most $${budget} on snacks. Chips cost $${chip} a bag and drinks cost $${drink} each. ${who} buys ${bags} bags of chips. What is the greatest number of drinks ${who} can also buy?`,
          hint: `Write ${chip}(${bags}) + ${drink}y ≤ ${budget} and solve for y. Only whole drinks count.`,
          answer: most,
          traps: trapsFor(most, [
            trap(Math.floor(budget / drink), `The chips take ${chip} × ${bags} dollars out of the budget first.`, 1),
            trap(most + 1, `${most + 1} drinks would bring the total over $${budget}.`, 3),
            trap(budget - chip * bags, "That is the money left for drinks. Divide by the price of a drink.", 2),
          ]),
          explanation: `${chip}(${bags}) + ${drink}y ≤ ${budget} → subtract ${chip * bags}: ${drink}y ≤ ${budget - chip * bags} → y ≤ ${fmtNum(Math.round(((budget - chip * bags) / drink) * 100) / 100)} → the most is ${most}`,
        };
      }
      // How the graph looks: the line, and the side.
      const answer = `${strict ? "Dashed" : "Solid"} line, shade ${above ? "above" : "below"}`;
      const all = ["Solid line, shade above", "Solid line, shade below", "Dashed line, shade above", "Dashed line, shade below"];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Graph ${ineq}. The boundary is the line y = ${lin(m, b)}. How is it drawn, and which side is shaded?`,
        hint: "< and > leave the line out (dashed); ≤ and ≥ include it (solid). With y alone, > and ≥ shade above, < and ≤ below.",
        answer,
        choices: mcChoices(answer, all),
        traps: trapsFor(
          answer,
          all.map((c) =>
            trap(
              c,
              c.startsWith(strict ? "Solid" : "Dashed") ? (strict ? "< and > leave the line itself out, so the boundary is dashed." : "≤ and ≥ include the line itself, so the boundary is solid.") : "With y by itself, > and ≥ mean y-values above the line, and < and ≤ below it.",
              c.startsWith(strict ? "Solid" : "Dashed") ? 0 : 1
            )
          )
        ),
        explanation: `${sym} ${strict ? "leaves out" : "includes"} the line, so it is ${strict ? "dashed" : "solid"} → with y alone, ${sym} means y-values ${above ? "above" : "below"} the line, so shade ${above ? "above" : "below"}`,
      };
    })),

  "compound-inequalities": (seeds) =>
    fillToCount("compound-inequalities", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      const a = randInt(2, 6);
      const c = randInt(1, 10);
      if (kind === 0) {
        const left = randInt(1, 6);
        const right = left + randInt(2, 8);
        const low = a * left + c;
        const high = a * right + c;
        const correct = `${left} < x < ${right}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve: ${low} < ${a}x + ${c} < ${high}`,
          hint: "Subtract the constant from all three parts, then divide all three by the coefficient.",
          answer: correct,
          choices: mcChoices(correct, [`${left - 1} < x < ${right + 1}`, `${left} < x < ${right + 2}`, `x < ${right}`, `${low - c} < x < ${high - c}`]),
          traps: trapsFor(correct, [
            trap(`${low - c} < x < ${high - c}`, `That is after subtracting ${c} from all three parts. Divide all three parts by ${a} to finish.`, 1),
            trap(`x < ${right}`, "That keeps one end. Both ends of a compound inequality stay.", 1),
            trap(`${left - 1} < x < ${right + 1}`, `The ends are off. Subtract ${c} from all three parts, then divide all three by ${a}.`, 1),
            trap(`${left} < x < ${right + 2}`, `One end is off. Whatever is done to the middle is done to both ends: subtract ${c}, then divide by ${a}.`, 1),
          ]),
          explanation: `subtract ${c} from all three parts: ${low - c} < ${a}x < ${high - c} → divide all three parts by ${a}: ${correct}`,
        };
      }
      if (kind === 1) {
        // An OR to solve, not one to read back.
        const lo = randInt(-6, -1);
        const hi = randInt(1, 6);
        const correct = `x < ${lo} or x > ${hi}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve: ${a}x + ${c} < ${a * lo + c} OR ${a}x + ${c} > ${a * hi + c}`,
          hint: "Solve each inequality on its own. OR keeps every x that works for either one.",
          answer: correct,
          choices: mcChoices(correct, [`${lo} < x < ${hi}`, `x < ${a * lo} or x > ${a * hi}`, `x > ${hi}`, `x < ${lo}`]),
          traps: trapsFor(correct, [
            trap(`${lo} < x < ${hi}`, "That is the between case. OR keeps everything that works for either inequality: two rays pointing away from each other.", 2),
            trap(`x < ${a * lo} or x > ${a * hi}`, `The ${a} was never divided out: ${a}x < ${a * lo} gives x < ${lo}.`, 1),
            trap(`x > ${hi}`, "That is one of the two. OR keeps both.", 2),
            trap(`x < ${lo}`, "That is one of the two. OR keeps both.", 2),
          ]),
          explanation: `subtract ${c} from each side: ${a}x < ${a * lo} or ${a}x > ${a * hi} → divide each by ${a}: x < ${lo} or x > ${hi} → OR keeps both: ${correct}`,
        };
      }
      if (kind === 2) {
        // A negative coefficient in the middle: both signs flip.
        const k = nonZero(-4, 9);
        const L = randInt(-6, 3);
        const U = L + randInt(2, 7);
        const hi = k - a * L;
        const lo = k - a * U;
        const correct = `${L} < x ≤ ${U}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Solve: ${lo} ≤ ${k} − ${a}x < ${hi}`,
          hint: `Subtract ${k} from all three parts, then divide all three by -${a}. Dividing by a negative flips both signs.`,
          answer: correct,
          choices: mcChoices(correct, [`${L} ≤ x < ${U}`, `${-U} < x ≤ ${-L}`, `x ≤ ${L} or x > ${U}`, `${lo - k} ≤ x < ${hi - k}`]),
          traps: trapsFor(correct, [
            trap(`${L} ≤ x < ${U}`, `Dividing by -${a} flips both signs, so the ≤ and the < trade ends.`, 1),
            trap(`${-U} < x ≤ ${-L}`, `Dividing by -${a} changes the signs of the numbers too.`, 1),
            trap(`x ≤ ${L} or x > ${U}`, "Flipping the signs keeps x between two numbers; it does not split it in two.", 2),
            trap(`${lo - k} ≤ x < ${hi - k}`, `That is -${a}x after subtracting ${k}. Divide all three parts by -${a} and flip.`, 1),
          ]),
          explanation: `subtract ${k} from all three parts: ${lo - k} ≤ -${a}x < ${hi - k} → divide all three by -${a} and flip both signs: ${U} ≥ x > ${L} → write it from low to high: ${correct}`,
        };
      }
      if (kind === 3) {
        // The third test score that earns a B.
        let [lo, hi, s1, s2] = [80, 90, 88, 92];
        for (let tries = 0; tries < 30; tries += 1) {
          const l = pick([70, 75, 80]);
          const h = l + pick([5, 10]);
          const a1 = randInt(70, 98);
          const a2 = randInt(70, 98);
          if (3 * h - a1 - a2 <= 100 && 3 * h - 3 * l >= 15) {
            [lo, hi, s1, s2] = [l, h, a1, a2];
            break;
          }
        }
        const L = 3 * lo - s1 - s2;
        const U = 3 * hi - s1 - s2;
        const correct = `${L} ≤ x < ${U}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `To earn a B, the average of three test scores must be at least ${lo} and less than ${hi}. You scored ${s1} and ${s2} on the first two tests. Which scores x on the third test earn a B?`,
          hint: `Write ${lo} ≤ (${s1} + ${s2} + x)/3 < ${hi}. Multiply all three parts by 3, then subtract ${s1 + s2}.`,
          answer: correct,
          choices: mcChoices(correct, [`${lo} ≤ x < ${hi}`, `${L} < x ≤ ${U}`, `${3 * lo} ≤ x < ${3 * hi}`, `x ≥ ${L}`]),
          traps: trapsFor(correct, [
            trap(`${lo} ≤ x < ${hi}`, "Those are the limits for the average. The third score is what pulls the average into that range.", 0),
            trap(`${L} < x ≤ ${U}`, "At least means the low end counts (≤), and less than leaves the high end out (<).", 0),
            trap(`${3 * lo} ≤ x < ${3 * hi}`, `Those are the totals for all three tests. Take off the ${s1 + s2} already scored.`, 2),
            trap(`x ≥ ${L}`, `There is a ceiling too: the average must stay under ${hi}.`, 0),
          ]),
          explanation: `${s1} + ${s2} = ${s1 + s2}, so ${lo} ≤ (${s1 + s2} + x)/3 < ${hi} → multiply all three parts by 3: ${3 * lo} ≤ ${s1 + s2} + x < ${3 * hi} → subtract ${s1 + s2} from all three: ${correct}`,
        };
      }
      // A real cost or size that has to stay between two limits.
      const scenes = [
        { text: (c: number, r: number, lo: number, hi: number) => `A taxi ride costs ${c} + ${r}x dollars for x miles. You want to spend at least $${lo} and at most $${hi}, so ${lo} ≤ ${c} + ${r}x ≤ ${hi}. Which miles x work?`, c: [3, 4, 5], r: [2, 3, 4] },
        { text: (c: number, r: number, lo: number, hi: number) => `A gym charges $${c} to join plus $${r} per class, so ${c} + ${r}x dollars for x classes. You budget between $${lo} and $${hi}: ${lo} ≤ ${c} + ${r}x ≤ ${hi}. Which x work?`, c: [10, 15, 20], r: [4, 5, 6] },
        { text: (c: number, r: number, lo: number, hi: number) => `A plant is ${c} + ${r}x cm tall after x weeks. It can go outside when it is between ${lo} and ${hi} cm tall: ${lo} ≤ ${c} + ${r}x ≤ ${hi}. Which weeks x work?`, c: [6, 8, 10, 12], r: [2, 3, 4] },
      ];
      const sc = pick(scenes);
      const cc = pick(sc.c);
      const rr = pick(sc.r);
      const L = randInt(2, 6);
      const U = L + randInt(3, 8);
      const lo = cc + rr * L;
      const hi = cc + rr * U;
      const correct = `${L} ≤ x ≤ ${U}`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: sc.text(cc, rr, lo, hi),
        hint: `Subtract ${cc} from all three parts, then divide all three by ${rr}.`,
        answer: correct,
        choices: mcChoices(correct, [`${lo} ≤ x ≤ ${hi}`, `${L} < x < ${U}`, `${lo - cc} ≤ x ≤ ${hi - cc}`, `x ≤ ${U}`]),
        traps: trapsFor(correct, [
          trap(`${lo} ≤ x ≤ ${hi}`, "Those are the limits for the cost or height, not for x. Solve for x.", 0),
          trap(`${L} < x < ${U}`, "The limits themselves are allowed (at least, at most), so the signs are ≤.", 1),
          trap(`${lo - cc} ≤ x ≤ ${hi - cc}`, `That is after subtracting ${cc}. Divide all three parts by ${rr} to finish.`, 1),
          trap(`x ≤ ${U}`, "There is a low limit too: x has to stay between both.", 1),
        ]),
        explanation: `subtract ${cc} from all three parts: ${lo - cc} ≤ ${rr}x ≤ ${hi - cc} → divide all three parts by ${rr}: ${correct}`,
      };
    }),

  "systems-inequalities": (seeds) =>
    fillToCount("systems-inequalities", seeds, PROBLEMS_PER_SKILL, withGraphs([2, 5, 8], (n) => regionGraph(n), (i) => {
      const kind = i % 4;
      if (kind === 3) {
        // A fruit buy with a budget and a minimum count.
        const who = pick(NAMES);
        const apple = randInt(1, 3);
        const orange = apple + randInt(1, 2);
        const budget = 5 * randInt(4, 8);
        const need = randInt(Math.floor(budget / orange) - 1, Math.floor(budget / apple) - 3);
        const ok = (a: number, o: number) => apple * a + orange * o <= budget && a + o >= need;
        const all: [number, number][] = [];
        for (let a = 0; a <= budget; a += 1) for (let o = 0; o <= budget; o += 1) if (a + o <= budget) all.push([a, o]);
        const goods = all.filter(([a, o]) => ok(a, o) && a >= 2 && o >= 1);
        const [ga, go] = goods.length ? goods[randInt(0, goods.length - 1)] : [need, 0];
        const bads: [number, number][] = [
          [ga + 3, go + 3],
          [Math.max(0, ga - 3), Math.max(0, go - 2)],
          [ga + 5, go],
          [Math.max(0, need - 4), 0],
          [0, Math.max(0, need - 5)],
        ];
        const wrongPlans = bads.filter(([a, o]) => !ok(a, o));
        const text = (a: number, o: number) => `${a} apples and ${o} oranges`;
        const answer = text(ga, go);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${who} has at most $${budget} for fruit: apples cost $${apple}, oranges $${orange}. ${who} wants at least ${need} pieces. With x apples and y oranges: ${coef(apple, "x")} + ${coef(orange, "y")} ≤ ${budget} and x + y ≥ ${need}. Which purchase works?`,
          hint: `Check the money: ${apple} × apples + ${orange} × oranges has to be ${budget} or less. Then check the count: apples + oranges has to be at least ${need}.`,
          answer,
          choices: mcChoices(answer, wrongPlans.map(([a, o]) => text(a, o))),
          traps: trapsFor(answer, wrongPlans.map(([a, o]) => trap(text(a, o), `Check both limits for that plan: the money against $${budget}, and the number of pieces against ${need}.`, apple * a + orange * o > budget ? 1 : 0))),
          explanation: `check the money: ${apple}(${ga}) + ${orange}(${go}) = ${apple * ga + orange * go} ≤ ${budget} ✓ → check the count: ${ga} + ${go} = ${ga + go} ≥ ${need} ✓ → both limits hold, so ${answer} works`,
        };
      }
      if (kind === 1) {
        // One inequality in standard form, one with y alone.
        const s = randInt(2, 9);
        const m = nonZero(-3, 3);
        const b = randInt(-5, 3);
        const ok = (x: number, y: number) => x + y < s && y >= m * x + b;
        const pts: [number, number][] = [];
        for (let x = -4; x <= 6; x += 1) for (let y = -8; y <= 10; y += 1) pts.push([x, y]);
        const good = pts.filter(([x, y]) => ok(x, y));
        const [gx, gy] = good[randInt(0, good.length - 1)] ?? [0, b];
        const answer = `(${gx}, ${gy})`;
        // Near misses: each breaks one of the two.
        const fails: [number, number][] = [
          [gx, s - gx + randInt(0, 2)],
          [gx, m * gx + b - randInt(1, 3)],
          [gx + randInt(1, 3), s - gx],
          [gx - 2, m * (gx - 2) + b - 1],
        ];
        const wrongPts = fails.filter(([x, y]) => !ok(x, y));
        const wrong = wrongPts.map(([x, y]) => `(${x}, ${y})`);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which point satisfies x + y < ${s} AND y ≥ ${lin(m, b)}? A point has to make both inequalities true.`,
          hint: "Test each point in both inequalities. It has to pass both.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, wrongPts.map(([x, y]) => trap(`(${x}, ${y})`, "Put that point into both inequalities: one of them comes out false. AND needs both true.", x + y < s ? 1 : 0))),
          explanation: `test x + y < ${s}: ${gy === 0 ? `${gx}` : `${gx} + ${par(gy)}`} = ${gx + gy} < ${s} ✓ → test y ≥ ${lin(m, b)}: at x = ${gx} the line is ${evalLin(m, b, gx)}, and ${gy} ≥ ${m * gx + b} ✓ → both are true, so ${answer} works`,
        };
      }
      if (kind === 2) {
        // A bake sale plan that meets both limits.
        const cookie = randInt(1, 2);
        const brownie = cookie + randInt(1, 2);
        const most = 5 * randInt(4, 8);
        const goal = 5 * randInt(Math.ceil((cookie * most * 0.6) / 5), Math.floor((brownie * most * 0.8) / 5));
        const ok = (c: number, b: number) => c + b <= most && cookie * c + brownie * b >= goal;
        const plans: [number, number][] = [];
        for (let c = 0; c <= most; c += 1) for (let b = 0; b <= most; b += 1) if (c + b <= most + 6) plans.push([c, b]);
        const good = plans.filter(([c, b]) => ok(c, b) && c >= 2 && b >= 2);
        const [gc, gb] = good.length ? good[randInt(0, good.length - 1)] : [2, most - 2];
        const answer = `${gc} cookies and ${gb} brownies`;
        const fails: [number, number][] = [
          [gc + 4, gb + 4],
          [Math.max(0, gc - 6), Math.max(0, gb - 6)],
          [gb + 6, gc + 6],
          [most, 3],
          [3, Math.max(0, Math.floor(goal / brownie) - 4)],
        ];
        const wrongPlans = fails.filter(([c, b]) => !ok(c, b));
        const wrong = wrongPlans.map(([c, b]) => `${c} cookies and ${b} brownies`);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `A club sells cookies for $${cookie} and brownies for $${brownie}. It wants to raise at least $${goal} and can bake at most ${most} treats. Which plan works?`,
          hint: `Write c + b ≤ ${most} and ${cookie === 1 ? "" : cookie}c + ${brownie}b ≥ ${goal}. A plan has to pass both.`,
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, wrongPlans.map(([c, b]) => trap(`${c} cookies and ${b} brownies`, `Check both limits for that plan: the number of treats against ${most}, and the money against $${goal}.`, c + b > most ? 0 : 1))),
          explanation: `count the treats: ${gc} + ${gb} = ${gc + gb} ≤ ${most} ✓ → count the money: ${cookie}(${gc}) + ${brownie}(${gb}) = ${cookie * gc + brownie * gb} ≥ ${goal} ✓ → both limits hold, so ${answer} works`,
        };
      }
      const m = randInt(1, 6);
      const b = randInt(-6, 8);
      const px = randInt(-3, 4);
      const line = m * px + b;
      // The floor always sits under the line at px, so a point between them exists.
      const floor = Math.min(randInt(-6, 2), line - 1);
      const vy = Math.max(floor + 1, line - randInt(0, 3));
      const valid = `(${px}, ${vy})`;
      const over = `(${px}, ${line + randInt(1, 5)})`;
      const onFloor = `(${px + randInt(1, 4)}, ${floor})`;
      const under = `(${px - randInt(1, 4)}, ${floor - randInt(1, 3)})`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `Which point satisfies y ≤ ${lin(m, b)} AND y > ${floor}? A point has to make both inequalities true.`,
        hint: "Put each point's x and y into both inequalities; it has to pass both.",
        answer: valid,
        choices: mcChoices(valid, [over, onFloor, under]),
        traps: trapsFor(valid, [
          trap(over, `Put its x into ${lin(m, b)}: that point's y comes out bigger than the line's value, so it fails y ≤ ${lin(m, b)}.`, 0),
          trap(onFloor, `y = ${floor} is not greater than ${floor}. The second inequality is strict, so the floor itself is out.`, 1),
          trap(under, `That point's y is below ${floor}, so it fails y > ${floor}. AND means both have to hold.`, 1),
        ]),
        explanation: `test y ≤ ${lin(m, b)}: at x = ${px} the line is ${evalLin(m, b, px)}, and ${vy} ≤ ${line} ✓ → test y > ${floor}: ${vy} > ${floor} ✓ → both are true, so ${valid} works`,
      };
    })),
};
