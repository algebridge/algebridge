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
import { promptTable } from "@/lib/prompt-table";

const COUNT_WORD: Record<number, string> = { 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten", 11: "Eleven" };

/** Small everyday data sets: what was counted, and what the numbers are called. */
const DATA_CTX = [
  { intro: (w: string) => `${w} students counted their texts.`, label: "Texts", noun: "number of texts" },
  { intro: (w: string) => `${w} students counted books they read.`, label: "Books read", noun: "number of books" },
  { intro: (w: string) => `${w} students timed their trip (min).`, label: "Trip time", noun: "trip time in minutes" },
  { intro: (w: string) => `A bakery sold muffins on ${w.toLowerCase()} days.`, label: "Muffins sold", noun: "number of muffins sold" },
];
/** Data sets where one big value is believable. */
const OUTLIER_CTX = [
  { intro: (w: string) => `${w} friends counted the texts they sent today.`, label: "Texts sent" },
  { intro: (w: string) => `${w} students counted the videos they watched this week.`, label: "Videos watched" },
];

/** Algebra 1, unit data-statistics: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  // ---- Unit 14: Data & Statistics ----

  "center-spread": (seeds) =>
    fillToCount("center-spread", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 6;
      const ctx = pick(DATA_CTX);
      const tab = (vals: number[], label = ctx.label) => promptTable([{ label, cells: vals }]);
      if (kind === 0) {
        // A median, from data in the order it was collected.
        const n = pick([7, 9, 8, 10]);
        const sorted = sortedData(n, 4, 48);
        const shown = seededShuffle(sorted);
        const mid = n / 2;
        const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[mid - 1] + sorted[mid]) / 2;
        const whole = Number.isInteger(median);
        const mean = sorted.reduce((s, v) => s + v, 0) / n;
        return {
          id: "",
          type: "numeric",
          prompt: `${ctx.intro(COUNT_WORD[n])} ${tab(shown)} Find the median, the middle value in order.${whole ? "" : " Write your answer as a decimal."}`,
          hint: n % 2 ? "Put the numbers in order first. The median is the one in the middle." : "Put the numbers in order first. With an even count, the median is halfway between the two middle numbers.",
          answer: median,
          traps: trapsFor(median, [
            trap(shown[Math.floor(n / 2)], "That is the middle of the list as written. Sort the numbers first; the median is the middle of the sorted list.", 0),
            trap(Math.round(mean * 100) / 100, "That is the mean. The median is the middle value once the data is in order.", 1),
            n % 2 ? null : trap(sorted[mid - 1], "With an even count there are two middle numbers. The median is halfway between them.", 2),
          ]),
          explanation: `In order: ${sorted.join(", ")} → ${n % 2 ? `the middle value is ${median}` : `the middle two are ${sorted[mid - 1]} and ${sorted[mid]} → (${sorted[mid - 1]} + ${sorted[mid]}) ÷ 2 = ${fmtNum(median)}`}`,
        };
      }
      if (kind === 1) {
        // A mean that comes out whole.
        const n = randInt(4, 6);
        const target = randInt(36, 46);
        let vals = Array.from({ length: n - 1 }, () => randInt(30, 50));
        let last = n * target - vals.reduce((s, v) => s + v, 0);
        while (last < 25 || last > 50) {
          vals = Array.from({ length: n - 1 }, () => randInt(30, 50));
          last = n * target - vals.reduce((s, v) => s + v, 0);
        }
        vals = seededShuffle([...vals, last]);
        const sum = n * target;
        const sorted = [...vals].sort((a, b) => a - b);
        const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
        return {
          id: "",
          type: "numeric",
          prompt: `A student's ${COUNT_WORD[n].toLowerCase()} quiz scores, out of 50, are ${listOf(vals.map(String))}. What is the mean (the average)?`,
          hint: `Add all ${n} scores, then divide by ${n}.`,
          answer: target,
          traps: trapsFor(target, [
            trap(sum, `That is the total. Divide it by the ${n} scores.`, 1),
            trap(Math.round((sum / (n - 1)) * 100) / 100, `There are ${n} scores, so divide by ${n}.`, 1),
            trap(median, "That is the median, the middle score. The mean adds them all and shares the total equally.", 0),
          ]),
          explanation: `${vals.join(" + ")} = ${sum} → ${sum} ÷ ${n} = ${target}`,
        };
      }
      if (kind === 2 || kind === 5) {
        // Quartiles with the middle value left out of both halves.
        const n = pick([7, 11]);
        const sorted = sortedData(n, 2, 60, true);
        const shown = seededShuffle(sorted);
        const q1 = n === 7 ? sorted[1] : sorted[2];
        const q3 = n === 7 ? sorted[5] : sorted[8];
        const median = sorted[(n - 1) / 2];
        const iqr = q3 - q1;
        if (kind === 2) {
          return {
            id: "",
            type: "numeric",
            prompt: `${ctx.intro(COUNT_WORD[n])} ${tab(shown)} Find the interquartile range (IQR): Q3 − Q1, the spread of the middle half of the data.`,
            hint: "Order the data and find the median. Q1 is the median of the lower half and Q3 of the upper half (the middle value belongs to neither). IQR = Q3 − Q1.",
            answer: iqr,
            traps: trapsFor(iqr, [
              trap(sorted[n - 1] - sorted[0], "That is the range, the biggest minus the smallest. The IQR is the spread of the middle half: Q3 − Q1.", 3),
              trap(q3 - median, "That is Q3 minus the median. The IQR runs from Q1 to Q3.", 2),
              trap(q3, "That is Q3. Subtract Q1 from it.", 3),
            ]),
            explanation: `In order: ${sorted.join(", ")} → median ${median} → Q1 = ${q1} and Q3 = ${q3} → IQR = ${q3} − ${q1} = ${iqr}`,
          };
        }
        const fence = q3 + 1.5 * iqr;
        const whole = Number.isInteger(fence);
        return {
          id: "",
          type: "numeric",
          prompt: `${ctx.intro(COUNT_WORD[n])} ${tab(shown)} Find the upper fence: Q3 plus 1.5 times the IQR. Values above it are outliers.${whole ? "" : " Write your answer as a decimal."}`,
          hint: "Find Q1 and Q3 first (the middle value belongs to neither half), then the IQR, then Q3 + 1.5 × IQR.",
          answer: fence,
          traps: trapsFor(fence, [
            trap(q3 + iqr, "Multiply the IQR by 1.5 before adding it to Q3.", 2),
            trap(1.5 * iqr, "That is 1.5 × IQR. The fence starts at Q3, so add Q3.", 2),
            trap(median + 1.5 * iqr, "The fence is measured from Q3, the top of the middle half, not from the median.", 2),
          ]),
          explanation: `Q1 = ${q1}, Q3 = ${q3} → IQR = ${iqr} → ${q3} + 1.5 × ${iqr} = ${fmtNum(fence)}`,
        };
      }
      if (kind === 3) {
        // How much an outlier pulls the mean.
        let base = Array.from({ length: 6 }, () => randInt(10, 30));
        while (base.reduce((s, v) => s + v, 0) % 6 !== 0) base = Array.from({ length: 6 }, () => randInt(10, 30));
        const s6 = base.reduce((s, v) => s + v, 0);
        let outlier = 3 * Math.max(...base) + randInt(0, 20);
        while ((s6 + outlier) % 7 !== 0) outlier += 1;
        const with7 = (s6 + outlier) / 7;
        const without = s6 / 6;
        const sorted = [...base, outlier].sort((a, b) => a - b);
        const shown = seededShuffle([...base, outlier]);
        const oc = pick(OUTLIER_CTX);
        return {
          id: "",
          type: "numeric",
          prompt: `${oc.intro("Seven")} ${promptTable([{ label: oc.label, cells: shown }])} The ${outlier} is an outlier (far from the rest). How much does the mean go down when it is removed?`,
          hint: "Find the mean with all 7 values, then the mean of the other 6. Subtract.",
          answer: with7 - without,
          traps: trapsFor(with7 - without, [
            trap(with7, "That is the mean with the outlier. Find the mean without it too, then subtract.", 2),
            trap(without, "That is the mean without the outlier. Subtract it from the mean with it.", 2),
            trap(sorted[3] - (sorted[2] + sorted[3]) / 2, "That is how the median moves. The question is about the mean.", 0),
          ]),
          explanation: `With it: ${s6 + outlier} ÷ 7 = ${with7} → without it: ${s6} ÷ 6 = ${without} → ${with7} − ${without} = ${with7 - without}`,
        };
      }
      // The score needed for a target mean.
      const target = randInt(38, 46);
      let four = Array.from({ length: 4 }, () => randInt(32, 50));
      let need = 5 * target - four.reduce((s, v) => s + v, 0);
      while (need < 25 || need > 50) {
        four = Array.from({ length: 4 }, () => randInt(32, 50));
        need = 5 * target - four.reduce((s, v) => s + v, 0);
      }
      const sum4 = four.reduce((s, v) => s + v, 0);
      return {
        id: "",
        type: "numeric",
        prompt: `Four test scores out of 50 are ${listOf(four.map(String))}. What fifth score makes the mean (average) exactly ${target}?`,
        hint: `For a mean of ${target} over 5 tests, the five scores must add up to 5 × ${target}. Subtract what is already there.`,
        answer: need,
        traps: trapsFor(need, [
          trap(target, "Scoring the target itself only works when the others already average it.", 0),
          trap(4 * target - sum4, "There are five tests, so the total has to be 5 times the target.", 0),
          trap(Math.round(((sum4 + target) / 5) * 100) / 100, "That is the mean if the fifth score were the target. Work backward from the total the five must reach.", 0),
        ]),
        explanation: `5 × ${target} = ${5 * target} → ${four.join(" + ")} = ${sum4} → ${5 * target} − ${sum4} = ${need}`,
      };
    }),

  "trend-lines": (seeds) =>
    fillToCount("trend-lines", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      // Each context: what x and y are, and lines of fit that read sensibly.
      const ctx = pick([
        { x: "hours studied", y: "test score", xy: "hours studied (x) and test score (y)", ask: "What test score", yn: "test score", xu: "hour", yu: "points", m: pick([4, 5, 6, 7, 8]), b: randInt(48, 62), xs: [1, 6], back: (y: string) => `How many hours of studying does the line say gives a score of ${y}?`, miss: (x: number, a: string) => `A student studied ${x} hours and scored ${a}.` },
        { x: "weeks since planting", y: "plant height in cm", xy: "weeks since planting (x) and plant height in cm (y)", ask: "What plant height in cm", yn: "plant's height", xu: "week", yu: "cm", m: pick([1.5, 2, 2.5, 3]), b: randInt(3, 12), xs: [2, 10], back: (y: string) => `After how many weeks does the line predict a height of ${y} cm?`, miss: (x: number, a: string) => `A plant ${x} weeks old measured ${a} cm.` },
        { x: "age of a car in years", y: "price in dollars", xy: "car age in years (x) and price in dollars (y)", ask: "What price in dollars", yn: "price", xu: "year", yu: "dollars", m: -pick([1200, 1500, 1800, 2000, 2500]), b: 1000 * randInt(18, 32), xs: [1, 7], back: (y: string) => `At what age, in years, does the line predict a price of $${y}?`, miss: (x: number, a: string) => `A ${x}-year-old car sold for $${a}.` },
        { x: "outside temperature in °F", y: "cups of lemonade sold", xy: "temperature in °F (x) and cups of lemonade sold (y)", ask: "How many cups sold", yn: "number of cups sold", xu: "degree", yu: "cups", m: pick([2, 3, 4]), b: -randInt(80, 125), xs: [70, 95], back: (y: string) => `At what temperature, in °F, does the line predict ${y} cups sold?`, miss: (x: number, a: string) => `On a ${x}°F day the stand sold ${a} cups.` },
      ] as const);
      const line = `y = ${lin(ctx.m, ctx.b)}`;
      const setup = `The line of fit, a line that follows the trend, for ${ctx.xy} is ${line}.`;
      if (kind === 0) {
        const x = randInt(ctx.xs[0], ctx.xs[1]);
        const y = ctx.m * x + ctx.b;
        return {
          id: "",
          type: "numeric",
          prompt: `${setup} ${ctx.ask} does the line predict when x = ${x}?${Number.isInteger(y) ? "" : " Write your answer as a decimal."}`,
          hint: `Put ${x} in for x and work out y.`,
          answer: y,
          traps: trapsFor(y, [
            trap(ctx.m * x, `Add the intercept, ${ctx.b}, after multiplying.`, 2),
            trap(ctx.m + x + ctx.b, `${coef(ctx.m)} means ${ctx.m} times x.`, 1),
          ]),
          explanation: `y = ${ctx.m}(${x})${plusTerm(ctx.b)} → = ${fmtNum(ctx.m * x)}${plusTerm(ctx.b)} → = ${fmtNum(y)}`,
        };
      }
      if (kind === 1) {
        // Working backward: which x gives this prediction?
        const x = randInt(ctx.xs[0], ctx.xs[1]);
        const y = ctx.m * x + ctx.b;
        return {
          id: "",
          type: "numeric",
          prompt: `${setup} ${ctx.back(usNum(y))}`,
          hint: `Set ${lin(ctx.m, ctx.b)} equal to ${usNum(y)} and solve for x.`,
          answer: x,
          traps: trapsFor(x, [
            trap(Math.round((y / ctx.m) * 100) / 100, `${ctx.b < 0 ? "Add" : "Subtract"} the intercept before dividing by the slope.`, 1),
            trap(ctx.m * y + ctx.b, `${usNum(y)} is the y-value. Solve for x rather than putting it in.`, 0),
          ]),
          explanation: `${lin(ctx.m, ctx.b)} = ${usNum(y)} → ${coef(ctx.m)} = ${usNum(y - ctx.b)} → x = ${x}`,
        };
      }
      if (kind === 2) {
        // What the slope means in context.
        const up = ctx.m > 0;
        const size = usNum(Math.abs(ctx.m));
        const answer = `The ${ctx.yn} goes ${up ? "up" : "down"} about ${size} ${ctx.yu} for each extra ${ctx.xu}.`;
        const wrong = [
          `The ${ctx.yn} goes ${up ? "down" : "up"} about ${size} ${ctx.yu} for each extra ${ctx.xu}.`,
          `The ${ctx.yn} is about ${size} ${ctx.yu} when x is 0.`,
          `The ${ctx.yn} goes ${up ? "up" : "down"} about ${usNum(Math.abs(ctx.b))} ${ctx.yu} for each extra ${ctx.xu}.`,
        ];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `${setup} The slope, ${usNum(ctx.m)}, is the number multiplying x. What does it tell you?`,
          hint: "The slope is the change in y for each 1 added to x. Its sign says whether y goes up or down.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The slope is ${up ? "positive, so y goes up" : "negative, so y goes down"} as x grows.`, 1),
            trap(wrong[1], "The value of y when x is 0 is the intercept, not the slope.", 0),
            trap(wrong[2], `That number is the intercept. The slope is ${usNum(ctx.m)}.`, 0),
          ]),
          explanation: `the slope is the change in y for each 1 added to x: ${usNum(ctx.m)} → it is ${up ? "positive, so y goes up" : "negative, so y goes down"}: ${answer}`,
        };
      }
      if (kind === 3) {
        // A residual: actual minus predicted.
        const x = randInt(ctx.xs[0], ctx.xs[1]);
        const predicted = ctx.m * x + ctx.b;
        const step = Math.abs(ctx.m) >= 1000 ? 100 : 1;
        const res = nonZero(-8, 8) * step;
        const actual = predicted + res;
        return {
          id: "",
          type: "numeric",
          prompt: `${setup} ${ctx.miss(x, usNum(actual))} Find the residual: actual minus predicted.`,
          hint: "Find the predicted y from the line first. Residual = actual − predicted.",
          answer: res,
          traps: trapsFor(res, [
            trap(-res, "Subtract in the order actual minus predicted: the sign tells whether the point is above or below the line.", 1),
            trap(predicted, "That is the predicted value. Subtract it from the actual value.", 1),
          ]),
          explanation: `predicted = ${ctx.m}(${x})${plusTerm(ctx.b)} = ${usNum(predicted)} → ${usNum(actual)} − ${usNum(predicted)} = ${usNum(res)}`,
        };
      }
      // Correlation: strength, direction, and what it cannot show.
      const variant = randInt(0, 2);
      if (variant === 0) {
        const rs = seededShuffle(pick([
          [-0.91, 0.62, 0.18, -0.45],
          [0.88, -0.35, 0.51, -0.07],
          [-0.79, 0.4, -0.55, 0.12],
          [0.95, -0.6, 0.3, -0.85],
          [-0.97, 0.9, -0.2, 0.44],
        ]));
        const strongest = rs.reduce((best, r) => (Math.abs(r) > Math.abs(best) ? r : best));
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Four data sets have correlation coefficients (r, how closely points follow a straight line): ${listOf(rs.map((r) => `r = ${r}`))}. Which shows the strongest linear relationship?`,
          hint: "Strength is how close r is to 1 or −1. The sign only gives the direction.",
          answer: `r = ${strongest}`,
          choices: mcChoices(`r = ${strongest}`, rs.map((r) => `r = ${r}`)),
          traps: trapsFor(
            `r = ${strongest}`,
            rs.filter((r) => r !== strongest).map((r) => trap(`r = ${r}`, r > 0 && Math.abs(r) < Math.abs(strongest) ? "A positive r is not stronger than a negative one. Compare how far each is from 0." : "Compare how far each r is from 0: the farthest is the strongest.", 1))
          ),
          explanation: `strength is the distance from 0: ${rs.map((r) => `|${r}| = ${Math.abs(r)}`).join(", ")} → ${Math.abs(strongest)} is the farthest from 0, so r = ${strongest} is the strongest`,
        };
      }
      if (variant === 1) {
        const r = Math.sign(ctx.m) * pick([0.92, 0.86, 0.89, 0.94, 0.28, 0.31, 0.15, 0.12]);
        const strong = Math.abs(r) >= 0.7;
        const answer = `A ${strong ? "strong" : "weak"} ${r > 0 ? "positive" : "negative"} linear relationship`;
        const wrong = [
          `A ${strong ? "strong" : "weak"} ${r > 0 ? "negative" : "positive"} linear relationship`,
          `A ${strong ? "weak" : "strong"} ${r > 0 ? "positive" : "negative"} linear relationship`,
          "Proof that one variable causes the other",
        ];
        return {
          id: "",
          type: "multiple-choice",
          prompt: `The correlation coefficient, r, tells how closely points follow a straight line. The correlation between ${ctx.x} and ${ctx.y} in a data set is r = ${r}. What does it show?`,
          hint: "The sign gives the direction. Close to 1 or −1 is strong; close to 0 is weak.",
          answer,
          choices: mcChoices(answer, wrong),
          traps: trapsFor(answer, [
            trap(wrong[0], `The sign of r is the direction: ${r > 0 ? "positive" : "negative"}.`, 0),
            trap(wrong[1], `|r| = ${Math.abs(r)} is ${strong ? "close to 1, so the relationship is strong" : "close to 0, so the relationship is weak"}.`, 1),
            trap(wrong[2], "Correlation measures how well the points follow a line. A cause takes more than that to show.", 1),
          ]),
          explanation: `r = ${r}: the sign is ${r > 0 ? "positive" : "negative"} → |r| = ${Math.abs(r)} is ${strong ? "close to 1, so strong" : "close to 0, so weak"}: ${answer.toLowerCase()}`,
        };
      }
      const pair = pick([
        { a: "ice cream sales", b: "sunburns", c: "hot, sunny weather" },
        { a: "hours of sleep", b: "test scores", c: "students who plan their week" },
        { a: "the number of firefighters at a fire", b: "the damage done", c: "the size of the fire" },
        { a: "shoe size", b: "reading level among children", c: "age" },
      ]);
      const r = pick([0.78, 0.84, 0.81, 0.9]);
      const answer = `They tend to rise together; something else, like ${pair.c}, may drive both.`;
      const wrong = [`Raising ${pair.a} will raise ${pair.b}.`, `${pair.a.charAt(0).toUpperCase()}${pair.a.slice(1)} and ${pair.b} move in opposite directions.`, "The data are too weak to show any pattern."];
      return {
        id: "",
        type: "multiple-choice",
        prompt: `The correlation coefficient, r, tells how closely points follow a straight line. In a data set, ${pair.a} and ${pair.b} have r = ${r}. Which conclusion is sound?`,
        hint: "A strong correlation shows the variables move together. Ask whether a third thing could explain both.",
        answer,
        choices: mcChoices(answer, wrong),
        traps: trapsFor(answer, [
          trap(wrong[0], "Correlation shows a pattern, not a cause. A third factor can move both.", 1),
          trap(wrong[1], `r is positive, so they move in the same direction.`, 0),
          trap(wrong[2], `r = ${r} is close to 1: a strong pattern.`, 0),
        ]),
        explanation: `r = ${r} is a strong positive correlation: they tend to rise together → a correlation alone cannot show a cause: ${pair.c} could drive both`,
      };
    }),

  "two-way-tables": (seeds) =>
    fillToCount("two-way-tables", seeds, PROBLEMS_PER_SKILL, (i) => {
      const kind = i % 5;
      const ctx = pick([
        { g: ["9th graders", "10th graders"], head: "Grade", intro: "Students told how they get to school.", rows: ["Walk", "Bus"], c: ["walk", "ride the bus"], ask: "walk to school" },
        { g: ["juniors", "seniors"], head: "Class", intro: "Students picked their practice time.", rows: ["Morning", "Evening"], c: ["prefer morning practice", "prefer evening practice"], ask: "prefer morning practice" },
        { g: ["6th graders", "7th graders"], head: "Grade", intro: "Students voted on the class party food.", rows: ["Pizza", "Tacos"], c: ["picked pizza", "picked tacos"], ask: "picked pizza" },
        { g: ["band members", "athletes"], head: "Group", intro: "Students told what kind of books they read.", rows: ["E-books", "Paper books"], c: ["read e-books", "read paper books"], ask: "read e-books" },
      ] as const);
      // Counts chosen so the fractions asked for reduce cleanly but not always to the same thing.
      let [a, b, c, d] = [randInt(8, 40), randInt(8, 40), randInt(8, 40), randInt(8, 40)];
      if (kind === 4) {
        // Make the raw counts and the rates disagree some of the time.
        if (randInt(0, 1) === 0) {
          a = 5 * randInt(6, 9);
          b = 5 * randInt(8, 11);
          c = 5 * randInt(3, 5);
          d = 5 * randInt(1, 3);
        }
        if (a * (c + d) === c * (a + b)) d += 1;
      }
      const T = a + b + c + d;
      const story = `${ctx.intro} ${promptTable([{ label: ctx.head, cells: [...ctx.g] }, { label: ctx.rows[0], cells: [a, c] }, { label: ctx.rows[1], cells: [b, d] }])}`;
      if (kind === 0) {
        return {
          id: "",
          type: "numeric",
          prompt: `${story} What fraction of all the students are ${ctx.g[1]} who ${ctx.c[0]}? Write it as a fraction.`,
          hint: "A joint relative frequency: one cell of the table divided by the grand total.",
          answer: c / T,
          traps: trapsFor(c / T, [
            trap(c / (c + d), `That divides by the ${ctx.g[1]} only. The question asks about all the students surveyed.`, 1),
            trap(c / (a + c), `That divides by the students who ${ctx.c[0]}. The question asks about all the students surveyed.`, 1),
            trap(c, "That is the count. A relative frequency divides it by the total.", 1),
          ]),
          explanation: `total = ${a} + ${b} + ${c} + ${d} = ${T} → ${c}/${T}${frac(c, T) === `${c}/${T}` ? "" : ` = ${frac(c, T)}`}`,
        };
      }
      if (kind === 1) {
        return {
          id: "",
          type: "numeric",
          prompt: `${story} What fraction of all the students ${ctx.ask}? Write it as a fraction.`,
          hint: "A marginal relative frequency: add the column, then divide by the grand total.",
          answer: (a + c) / T,
          traps: trapsFor((a + c) / T, [
            trap(a / T, `That counts only the ${ctx.g[0]}. Add the ${ctx.g[1]} who ${ctx.c[0]} too.`, 0),
            trap((a + c) / (a + b), `Divide by everyone surveyed, ${ctx.g[1]} included.`, 1),
            trap(a + c, "That is the count. Divide it by the total.", 1),
          ]),
          explanation: `${a} + ${c} = ${a + c} of ${T} → ${a + c}/${T}${frac(a + c, T) === `${a + c}/${T}` ? "" : ` = ${frac(a + c, T)}`}`,
        };
      }
      if (kind === 2) {
        return {
          id: "",
          type: "numeric",
          prompt: `${story} What fraction of the ${ctx.g[0]} ${ctx.ask}? Write it as a fraction.`,
          hint: `A conditional relative frequency: only the ${ctx.g[0]} count, so divide by their total.`,
          answer: a / (a + b),
          traps: trapsFor(a / (a + b), [
            trap(a / T, `That divides by everyone. The question is only about the ${ctx.g[0]}.`, 0),
            trap(a / (a + c), `That divides by the students who ${ctx.c[0]}. The question asks about the ${ctx.g[0]}.`, 0),
            trap(a / b, `Divide by all the ${ctx.g[0]}, both answers together: ${a} + ${b}.`, 0),
          ]),
          explanation: `${ctx.g[0]}: ${a} + ${b} = ${a + b} → ${a}/${a + b}${frac(a, a + b) === `${a}/${a + b}` ? "" : ` = ${frac(a, a + b)}`}`,
        };
      }
      if (kind === 3) {
        return {
          id: "",
          type: "numeric",
          prompt: `${story} Of the students who ${ctx.ask}, what fraction are ${ctx.g[1]}? Write it as a fraction.`,
          hint: `This time the group is the students who ${ctx.ask}: divide by their total.`,
          answer: c / (a + c),
          traps: trapsFor(c / (a + c), [
            trap(c / (c + d), `That is the share of ${ctx.g[1]} who ${ctx.c[0]}. The question starts from the students who ${ctx.ask}.`, 0),
            trap(c / T, "That divides by everyone. Only the students who give that answer count.", 0),
          ]),
          explanation: `who ${ctx.ask}: ${a} + ${c} = ${a + c} → ${c}/${a + c}${frac(c, a + c) === `${c}/${a + c}` ? "" : ` = ${frac(c, a + c)}`}`,
        };
      }
      const r0 = a / (a + b);
      const r1 = c / (c + d);
      const answer = r0 > r1 ? `The ${ctx.g[0]}` : `The ${ctx.g[1]}`;
      return {
        id: "",
        type: "multiple-choice",
        prompt: `${story} Which group has the greater share of its own students who ${ctx.ask}?`,
        hint: "Compare rates, not counts: divide each group's count by that group's own total.",
        answer,
        choices: mcChoices(answer, [`The ${ctx.g[0]}`, `The ${ctx.g[1]}`, "They have the same share"]),
        traps: trapsFor(answer, [
          trap(r0 > r1 ? `The ${ctx.g[1]}` : `The ${ctx.g[0]}`, "A bigger count can come from a bigger group. Compare each group's share of its own total.", 2),
          trap("They have the same share", `Work out both: ${a}/${a + b} and ${c}/${c + d} are different.`, 2),
        ]),
        explanation: `${ctx.g[0]}: ${a}/${a + b} ≈ ${Math.round(r0 * 100)}% → ${ctx.g[1]}: ${c}/${c + d} ≈ ${Math.round(r1 * 100)}% → ${answer.toLowerCase()} have the greater share`,
      };
    }),
};
