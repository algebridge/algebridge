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
import { drawIntercepts, drawLine, matchLine, plotPoint, readIntercept, readPoint, readRate, readSlope, withGraphs } from "@/data/algebra1/graph-cards";

import { promptTable } from "@/lib/prompt-table";

/**
 * Everyday situations where something changes at a steady rate. Each one says
 * what x and y are (with units), gives a table or two readings, and asks the
 * question a person in that situation would ask: the answer is the slope.
 */
interface RateScene {
  intro: string;
  xl: string;
  yl: string;
  at: (x: number, y: number) => string;
  ask: string;
  /** "dollars per week": the thing that changes, then what it changes per. */
  unit: string;
  rates: number[];
  /** Range for y at the start (a falling scene is lifted so y stays positive). */
  base: [number, number];
  dx: number[];
  decimal?: boolean;
}
const RATE_SCENES: RateScene[] = [
  { intro: "Maya is saving up for a bike.", xl: "Weeks", yl: "Savings ($)", at: (x, y) => `After ${x} weeks Maya has saved $${y}.`, ask: "How many dollars does Maya add each week?", unit: "dollars per week", rates: [5, 6, 8, 10, 12, 15, 20], base: [10, 60], dx: [1, 2, 3, 4] },
  { intro: "A water tank is filling up.", xl: "Minutes", yl: "Water (gallons)", at: (x, y) => `After ${x} minutes the tank holds ${y} gallons.`, ask: "How many gallons does the tank gain each minute?", unit: "gallons per minute", rates: [3, 4, 5, 6, 8, 9, 12], base: [20, 80], dx: [2, 3, 4, 5] },
  { intro: "A candle is burning down.", xl: "Hours burning", yl: "Height (cm)", at: (x, y) => `After ${x} hours the candle is ${y} cm tall.`, ask: "By how many cm does the candle's height change per hour? (It shrinks: negative.)", unit: "centimeters per hour", rates: [-2, -3, -4, -5, -6], base: [4, 12], dx: [1, 2] },
  { intro: "A phone battery drains while a video plays.", xl: "Hours of video", yl: "Battery (%)", at: (x, y) => `After ${x} hours of video the battery is at ${y}%.`, ask: "What is the battery's rate of change, in percentage points per hour? (It drains: negative.)", unit: "percentage points per hour", rates: [-5, -6, -8, -10, -12], base: [10, 20], dx: [1, 2] },
  { intro: "A taxi charges a starting fee plus a price for each mile.", xl: "Ride length (miles)", yl: "Fare ($)", at: (x, y) => `A ${x}-mile taxi ride costs $${y}.`, ask: "How many dollars does each extra mile cost?", unit: "dollars per mile", rates: [2, 3, 4, 5], base: [3, 6], dx: [2, 3, 4, 5] },
  { intro: "A hiker climbs a steady trail.", xl: "Distance walked (km)", yl: "Height above sea level (m)", at: (x, y) => `After ${x} km the hiker is ${y} meters above sea level.`, ask: "How many meters does the hiker climb for each kilometer?", unit: "meters per kilometer", rates: [20, 30, 40, 50, 60, 80], base: [100, 400], dx: [1, 2, 3] },
  { intro: "A lemonade stand started the day with some cash in the box.", xl: "Cups sold", yl: "Money in the box ($)", at: (x, y) => `After ${x} cups the stand has $${y} in its cash box.`, ask: "How many dollars does each cup add to the cash box?", unit: "dollars per cup", rates: [1, 2, 3, 4], base: [10, 30], dx: [4, 5, 6, 8, 10] },
  { intro: "A file is downloading to a laptop.", xl: "Seconds", yl: "Downloaded (MB)", at: (x, y) => `After ${x} seconds, ${y} MB have downloaded.`, ask: "How many megabytes download each second?", unit: "megabytes per second", rates: [2, 3, 4, 5, 6, 8], base: [0, 20], dx: [2, 3, 4, 5] },
  { intro: "A sunflower is growing in a garden.", xl: "Days", yl: "Height (cm)", at: (x, y) => `On day ${x} the sunflower is ${y} cm tall.`, ask: "How many centimeters does the sunflower grow per day?", unit: "centimeters per day", rates: [1.5, 2.5, 3.5, 4.5], base: [10, 30], dx: [2, 4, 6], decimal: true },
];
/** One scene with its numbers: the first x, the step dx, the rate, and the y readings. */
function rateScene() {
  const sc = pick(RATE_SCENES);
  const rate = pick(sc.rates);
  const dx = pick(sc.dx);
  const x0 = sc.decimal ? 2 * randInt(1, 3) : randInt(2, 6);
  // Rising: y = start + rate * x. Falling: the last of four readings is a low base value.
  const y0 = randInt(sc.base[0], sc.base[1]) + (rate < 0 ? -rate * dx * 3 : rate * x0);
  const yAt = (k: number) => y0 + rate * dx * k;
  const xAt = (k: number) => x0 + dx * k;
  return { sc, rate, dx, x0, y0, xAt, yAt };
}
/** A line y = mx + b told as a story: b is the starting amount, m the change per x. The last three fall. */
interface LineScene {
  lead: string;
  ydesc: string;
  ynoun: string;
  xdesc: string;
  xunit: string;
  xone: string;
  yfmt: (v: number) => string;
  m: number[];
  b: number[];
  fall?: boolean;
  full?: number;
}
const LINE_SCENES: LineScene[] = [
  { lead: "A plumber charges a call-out fee plus an hourly rate.", ydesc: "bill in dollars", ynoun: "bill", xdesc: "hours worked", xunit: "hours", xone: "hour", yfmt: (v) => `$${v}`, m: [30, 35, 40, 45, 50, 60], b: [20, 25, 30, 40, 50] },
  { lead: "A gym charges a joining fee plus a monthly price.", ydesc: "total paid in dollars", ynoun: "total paid", xdesc: "months joined", xunit: "months", xone: "month", yfmt: (v) => `$${v}`, m: [15, 20, 25, 30, 40], b: [20, 25, 30, 40, 50] },
  { lead: "A phone plan is a flat fee plus a price per gigabyte.", ydesc: "monthly bill in dollars", ynoun: "monthly bill", xdesc: "gigabytes used", xunit: "gigabytes", xone: "gigabyte", yfmt: (v) => `$${v}`, m: [2, 3, 4, 5, 6, 8], b: [15, 20, 25, 30, 35] },
  { lead: "Snow is falling on a lawn that already has some snow on it.", ydesc: "snow depth in centimeters", ynoun: "snow depth", xdesc: "hours of snowfall", xunit: "hours", xone: "hour", yfmt: (v) => `${v} cm`, m: [2, 3, 4], b: [3, 5, 8, 10, 12] },
  { lead: "Leo has some money saved and adds the same amount each week.", ydesc: "savings in dollars", ynoun: "savings", xdesc: "weeks from now", xunit: "weeks", xone: "week", yfmt: (v) => `$${v}`, m: [5, 8, 10, 12, 15, 20], b: [10, 20, 30, 40, 50] },
  { lead: "A pool is draining at a steady rate.", ydesc: "water left in gallons", ynoun: "water left", xdesc: "minutes since draining began", xunit: "minutes", xone: "minute", yfmt: (v) => `${v} gallons`, m: [-20, -25, -40, -50], b: [], fall: true },
  { lead: "A phone battery starts full and drains at a steady rate.", ydesc: "battery level in percent", ynoun: "battery level", xdesc: "hours of use", xunit: "hours", xone: "hour", yfmt: (v) => `${v}%`, m: [-4, -5, -10, -20], b: [], fall: true, full: 100 },
  { lead: "A bus card holds some money, and every ride costs the same.", ydesc: "money left in dollars", ynoun: "money left", xdesc: "rides taken", xunit: "rides", xone: "ride", yfmt: (v) => `$${v}`, m: [-2, -3, -4, -5], b: [], fall: true },
];
const withPoint = (s: string, x: number, y: number) => s.replace(/\.$/, ` (${x}, ${y}).`);
/** A table card with the first two columns named as points (so the card can draw them), the intro dropped if it will not fit. */
const tableAsk = (sc: RateScene, xs: number[], ys: number[], ask: string) => {
  const table = promptTable([{ label: sc.xl, cells: xs }, { label: sc.yl, cells: ys }]);
  const tail = `${ask} (The slope of the line through (${xs[0]}, ${ys[0]}) and (${xs[1]}, ${ys[1]}).)`;
  return `${sc.intro} ${table} ${tail}`.length <= 219 ? `${sc.intro} ${table} ${tail}` : `${table} ${tail}`;
};
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** What changes and what it changes per, from "dollars per week". */
const unitParts = (unit: string) => unit.split(" per ") as [string, string];
/** The three usual slips on a rate card: the whole change, upside down, and a flipped sign. */
const rateTraps = (sc: RateScene, rate: number, dx: number, dy: number) => [
  trap(dy, `That is the whole change over ${dx} ${unitParts(sc.unit)[1]}s, not the change for one. Divide it by ${dx}.`, 3),
  trap(Math.round((dx / dy) * 1000) / 1000, `That is upside down. Put the change in ${unitParts(sc.unit)[0]} on top and the change in ${unitParts(sc.unit)[1]}s on the bottom.`, 3),
  trap(-rate, "Check the sign: subtract the earlier reading from the later one, on top and on the bottom.", 1),
];
/** The shared four-step explanation of a rate card. */
const rateSteps = (sc: RateScene, x1: number, y1: number, x2: number, y2: number, rate: number) => {
  const [thing, per] = unitParts(sc.unit);
  return [
    `pick two readings: ${per} ${x1} and ${per} ${x2}`,
    `change in ${thing} = ${y2} − ${y1} = ${y2 - y1}`,
    `change in ${per}s = ${x2} − ${x1} = ${x2 - x1}`,
    `${y2 - y1} ÷ ${x2 - x1} = ${fmtNum(rate)} ${sc.unit}`,
  ].join(" → ");
};

/** Algebra 1, unit linear-equations-graphs: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {

  "coordinate-plane": (seeds) =>
    fillToCount("coordinate-plane", seeds, PROBLEMS_PER_SKILL, withGraphs([1, 4, 7, 9], (n) => (n % 2 === 0 ? plotPoint(n / 2) : readPoint((n - 1) / 2)), (i) => {
      // Points that get used: how far apart, the middle, a reflection, a
      // slide, a rectangle's missing corner and area. A quadrant card warms up.
      const kind = [0, 1, 2, 3, 4, 5, 6, 1, 2, 4, 5, 6][i % 12];
      // Four in five of the cards that can be a real place are one: a town map, a drone, a garden.
      const story = i % 5 !== 0;
      const [placeA, placeB] = pick([["the library", "the park"], ["Dani's house", "the school"], ["the pier", "the lighthouse"], ["the bakery", "the bus stop"]]);
      if (kind === 1) {
        // Two points on a horizontal or a vertical line: count across zero.
        const across = randInt(0, 1) === 0;
        const fixed = nonZero(-7, 7);
        const a = -randInt(1, 8);
        const b = randInt(1, 9);
        const [p, q] = across ? [`(${a}, ${fixed})`, `(${b}, ${fixed})`] : [`(${fixed}, ${a})`, `(${fixed}, ${b})`];
        return {
          id: "",
          type: "numeric",
          prompt: story ? `On a town map, each grid square is 1 block. ${cap(placeA)} is at ${p} and ${placeB} is at ${q}. How far apart are they, in blocks?` : `How far apart are the points ${p} and ${q}?`,
          hint: `The ${across ? "y" : "x"}-values match, so count along the ${across ? "x" : "y"}-axis: from ${a} up to 0, then on to ${b}.`,
          answer: b - a,
          traps: trapsFor(b - a, [
            trap(b + a, `${a} is ${-a} steps on the other side of zero. Those steps count too: subtract, ${b} − (${a}).`, 1),
            trap(Math.abs(fixed), "That number is the same in both points, so it does not change. Count along the other axis.", 0),
          ]),
          explanation: [
            `the ${across ? "y" : "x"}-values are both ${fixed}, so count along the ${across ? "x" : "y"}-axis: ${b} − (${a})`,
            `subtracting a negative adds: ${b} − (${a}) = ${b} + ${-a}`,
            `${b} + ${-a} = ${b - a}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // A midpoint, with even sums so it lands on whole numbers.
        const mx = randInt(-5, 5);
        const my = randInt(-5, 5);
        const dx = nonZero(-6, 6);
        const dy = nonZero(-6, 6);
        const [x1, y1, x2, y2] = [mx - dx, my - dy, mx + dx, my + dy];
        const answer = `(${mx}, ${my})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: story ? `On a town map, each grid square is 1 block. ${cap(placeA)} is at (${x1}, ${y1}) and ${placeB} is at (${x2}, ${y2}). A food truck parks at the midpoint between them. Where is it?` : `What is the midpoint of (${x1}, ${y1}) and (${x2}, ${y2})?`,
          hint: "Average the x-values, and average the y-values: add each pair and divide by 2.",
          answer,
          choices: mcChoices(answer, [`(${my}, ${mx})`, `(${x2 - x1}, ${y2 - y1})`, `(${(x2 - x1) / 2}, ${(y2 - y1) / 2})`, `(${x1 + x2}, ${y1 + y2})`]),
          traps: trapsFor(answer, [
            trap(`(${my}, ${mx})`, "The coordinates are in the wrong order: x first, then y.", 2),
            trap(`(${x2 - x1}, ${y2 - y1})`, "That is how far apart they are, not the middle. Add each pair and divide by 2.", 0),
            trap(`(${(x2 - x1) / 2}, ${(y2 - y1) / 2})`, "That is half the distance between them. The midpoint averages them: add, then divide by 2.", 0),
            trap(`(${x1 + x2}, ${y1 + y2})`, "Those are the sums. Divide each one by 2.", 0),
          ]),
          explanation: `x: (${x1} + ${par(x2)}) ÷ 2 = ${mx} → y: (${y1} + ${par(y2)}) ÷ 2 = ${my} → the midpoint is ${answer}`,
        };
      }
      if (kind === 3) {
        // A reflection over one axis.
        const x = nonZero(-8, 8);
        const y = nonZero(-8, 8);
        const overY = randInt(0, 1) === 0;
        const answer = overY ? `(${-x}, ${y})` : `(${x}, ${-y})`;
        const other = overY ? `(${x}, ${-y})` : `(${-x}, ${y})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Reflect the point (${x}, ${y}) across the ${overY ? "y" : "x"}-axis. Where does it land?`,
          hint: overY ? "Across the y-axis, the point flips left to right: its x changes sign and its y stays." : "Across the x-axis, the point flips top to bottom: its y changes sign and its x stays.",
          answer,
          choices: mcChoices(answer, [other, `(${-x}, ${-y})`, `(${y}, ${x})`]),
          traps: trapsFor(answer, [
            trap(other, `That reflects across the ${overY ? "x" : "y"}-axis. Across the ${overY ? "y-axis the x" : "x-axis the y"} changes sign.`, 0),
            trap(`(${-x}, ${-y})`, "Both signs changed: that turns the point halfway around the origin. A reflection over one axis changes one sign.", 0),
            trap(`(${y}, ${x})`, "Swapping x and y reflects across the line y = x, not an axis.", 2),
          ]),
          explanation: [
            `across the ${overY ? "y" : "x"}-axis, ${overY ? "x" : "y"} changes sign and ${overY ? "y" : "x"} stays the same`,
            overY ? `x: ${x} becomes ${-x}, y stays ${y}` : `y: ${y} becomes ${-y}, x stays ${x}`,
            `the point lands on ${answer}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // A slide right or left, then up or down.
        const x = randInt(-6, 6);
        const y = randInt(-6, 6);
        const dx = nonZero(-8, 8);
        const dy = nonZero(-8, 8);
        const answer = `(${x + dx}, ${y + dy})`;
        const moves = `${Math.abs(dx)} ${Math.abs(dx) === 1 ? "unit" : "units"} ${dx > 0 ? "right" : "left"} and ${Math.abs(dy)} ${Math.abs(dy) === 1 ? "unit" : "units"} ${dy > 0 ? "up" : "down"}`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: story ? `Start at (${x}, ${y}) on a map grid. A drone flies ${moves}. Where does it land?` : `Start at (${x}, ${y}). Move ${moves}. Where do you land?`,
          hint: "Right and left change x; up and down change y. Right and up add, left and down subtract.",
          answer,
          choices: mcChoices(answer, [`(${x + dy}, ${y + dx})`, `(${x - dx}, ${y + dy})`, `(${x + dx}, ${y - dy})`, `(${x - dx}, ${y - dy})`]),
          traps: trapsFor(answer, [
            trap(`(${x + dy}, ${y + dx})`, "The moves went to the wrong coordinates: right and left change x, up and down change y.", 0),
            trap(`(${x - dx}, ${y + dy})`, `Moving ${dx > 0 ? "right adds to" : "left takes away from"} x.`, 0),
            trap(`(${x + dx}, ${y - dy})`, `Moving ${dy > 0 ? "up adds to" : "down takes away from"} y.`, 1),
            trap(`(${x - dx}, ${y - dy})`, "Both moves went the opposite way. Right and up add; left and down subtract.", 0),
          ]),
          explanation: `x: ${x} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${x + dx} → y: ${y} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${y + dy} → ${answer}`,
        };
      }
      if (kind === 5 || kind === 6) {
        // A rectangle with sides on grid lines.
        const left = randInt(-8, 2);
        const right = left + randInt(3, 9);
        const bottom = randInt(-8, 1);
        const top = bottom + randInt(2, 8);
        const corners = [`(${left}, ${top})`, `(${right}, ${top})`, `(${right}, ${bottom})`, `(${left}, ${bottom})`];
        const missing = randInt(0, 3);
        const given = corners.filter((_, k) => k !== missing);
        if (kind === 5) {
          const area = (right - left) * (top - bottom);
          return {
            id: "",
            type: "numeric",
            prompt: story ? `Three corners of a rectangular garden are ${listOf(given)} on a map where 1 unit is 1 meter. What is the garden's area in square meters?` : `Three corners of a rectangle are ${listOf(given)}. What is the rectangle's area?`,
            hint: "Subtract the smaller x from the bigger x to get the width. Do the same with the y-values to get the height. Then multiply.",
            answer: area,
            traps: trapsFor(area, [
              trap(2 * (right - left + top - bottom), "That is the perimeter, the distance around. Area is width × height.", 2),
              trap((right + left) * (top + bottom), "Each side's length is a difference: the bigger coordinate minus the smaller one.", 0),
              trap(Math.abs(right * top), "Area needs the side lengths: count from one corner to the next.", 0),
            ]),
            explanation: [
              `width = ${less(right, left)}${left === 0 ? "" : ` = ${right - left}`}`,
              `height = ${less(top, bottom)}${bottom === 0 ? "" : ` = ${top - bottom}`}`,
              `area = ${right - left} × ${top - bottom} = ${area}`,
            ].join(" → "),
          };
        }
        const answer = corners[missing];
        const [mx, my] = [[left, right][missing === 1 || missing === 2 ? 1 : 0], [top, bottom][missing >= 2 ? 1 : 0]];
        return {
          id: "",
          type: "multiple-choice",
          prompt: story ? `Three corners of a rectangular garden are ${listOf(given)} on a map where 1 unit is 1 meter. Where is the fourth corner?` : `Three corners of a rectangle are ${listOf(given)}. What is the fourth corner?`,
          hint: "The missing corner takes the x-value that shows up only once and the y-value that shows up only once.",
          answer,
          choices: mcChoices(answer, [`(${my}, ${mx})`, `(${left + right - mx}, ${top + bottom - my})`, `(${mx}, ${top + bottom - my})`, `(${left + right - mx}, ${my})`]),
          traps: trapsFor(answer, [
            trap(`(${my}, ${mx})`, "The coordinates are in the wrong order: x first, then y.", 3),
            trap(`(${left + right - mx}, ${top + bottom - my})`, "That is the corner already given across from it. The missing one is the corner nobody has used yet.", 2),
            trap(`(${mx}, ${top + bottom - my})`, "That point is already a corner. Use the x and the y that each appear only once among the three.", 2),
            trap(`(${left + right - mx}, ${my})`, "That point is already a corner. Use the x and the y that each appear only once among the three.", 2),
          ]),
          explanation: [
            `the x-values used are ${left} and ${right}`,
            `the y-values used are ${bottom} and ${top}`,
            `among the three corners, x = ${mx} shows up once and y = ${my} shows up once`,
            `the fourth corner is ${answer}`,
          ].join(" → "),
        };
      }
      const x = nonZero(-8, 8);
      const y = nonZero(-8, 8);
      const quadrant = x > 0 && y > 0 ? "Quadrant I" : x < 0 && y > 0 ? "Quadrant II" : x < 0 && y < 0 ? "Quadrant III" : "Quadrant IV";
      // A wrong quadrant names the sign it misread: x's (step 0), y's (step 1), or the map itself (step 2).
      const quadStep = (sx: number, sy: number) => (Math.sign(x) !== sx && Math.sign(y) === sy ? 0 : Math.sign(y) !== sy && Math.sign(x) === sx ? 1 : 2);
      return {
        id: "",
        type: "multiple-choice",
        prompt: `In which quadrant is the point (${x}, ${y})?`,
        hint: "Check the signs of x and y: Quadrant I is (+, +), then count counterclockwise.",
        answer: quadrant,
        choices: mcChoices(quadrant, ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV"]),
        traps: trapsFor(quadrant, [
          trap("Quadrant I", "Quadrant I is where x and y are both positive. Check the signs of this point against that.", quadStep(1, 1)),
          trap("Quadrant II", "Quadrant II is where x is negative and y is positive. Check the signs of this point against that.", quadStep(-1, 1)),
          trap("Quadrant III", "Quadrant III is where x and y are both negative. Check the signs of this point against that.", quadStep(-1, -1)),
          trap("Quadrant IV", "Quadrant IV is where x is positive and y is negative. Check the signs of this point against that.", quadStep(1, -1)),
        ]),
        explanation: [
          `x = ${x} is ${x > 0 ? "positive" : "negative"}`,
          `y = ${y} is ${y > 0 ? "positive" : "negative"}`,
          `(${x > 0 ? "+" : "−"}, ${y > 0 ? "+" : "−"}) is ${quadrant}`,
        ].join(" → "),
      };
    })),

  slope: (seeds) =>
    fillToCount("slope", seeds, PROBLEMS_PER_SKILL, withGraphs([2, 6], (n) => (n % 2 === 0 ? readSlope() : readRate("rate")), (i) => {
      // 7 in 10 cards are set in a real situation (stories, tables, a ramp).
      const kind = [0, 3, 2, 3, 1, 7, 3, 2, i % 20 < 10 ? 4 : 5, 3][i % 10];
      /** A subtraction worked out: (5, -2) → "5 − (-2) = 7", (5, 0) → "5". */
      const diff = (a: number, b: number) => (b === 0 ? `${a}` : `${a} − ${par(b)} = ${a - b}`);
      if (kind === 1) {
        // Vertical and horizontal lines, from points, so every one is a new card.
        const a = randInt(-5, 6);
        const b = randInt(-5, 5);
        const step = randInt(2, 7);
        if (i % 14 === 1) {
          return {
            id: "",
            type: "multiple-choice",
            prompt: `What is the slope of the line through (${a}, ${b}) and (${a}, ${b + step})?`,
            hint: "Look at the x-values. What is the run?",
            answer: "Undefined",
            choices: mcChoices("Undefined", ["0", `${step}`, `1/${step}`]),
            traps: trapsFor("Undefined", [
              trap("0", "The x-values match, so the run is 0, and the slope is rise ÷ 0. Dividing by 0 is undefined, not 0.", 2),
              trap(`${step}`, "That is the rise on its own. Slope is rise over run, and here the run is 0.", 2),
              trap(`1/${step}`, "Slope is rise over run. The run here is 0, so 0 sits on the bottom of the fraction.", 2),
            ]),
            explanation: [
              `rise = ${diff(b + step, b)}`,
              `the x-values are both ${a}, so the run is 0`,
              `slope = ${step}/0, and dividing by 0 is undefined: the line is vertical`,
            ].join(" → "),
          };
        }
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the slope of the line through (${b}, ${a}) and (${b + step}, ${a})?`,
          hint: "Look at the y-values. What is the rise?",
          answer: "0",
          choices: mcChoices("0", ["Undefined", `${step}`, `${-step}`]),
          traps: trapsFor("0", [
            trap("Undefined", "Undefined is for a run of 0, a vertical line. Here the y-values match, so it is the rise that is 0, and 0 divided by anything is 0.", 2),
            trap(`${step}`, "That is the run on its own. Slope is rise over run, and the rise here is 0.", 2),
            trap(`${-step}`, "That is the run with a sign on it. Slope is rise over run, and the rise here is 0.", 2),
          ]),
          explanation: [
            `the y-values are both ${a}, so the rise is 0`,
            `run = ${diff(b + step, b)}`,
            `slope = 0/${step} = 0: the line is horizontal`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // A table of readings from a steady change: the slope is the rate.
        const { sc, rate, xAt, yAt, dx } = rateScene();
        const xs = [0, 1, 2, 3].map(xAt);
        const ys = [0, 1, 2, 3].map(yAt);
        const ask = `${sc.ask}${sc.decimal ? " Write it as a decimal." : ""}`;
        const base = `${sc.intro} ${promptTable([{ label: sc.xl, cells: xs }, { label: sc.yl, cells: ys }])} ${ask}`;
        const [thing, per] = unitParts(sc.unit);
        return {
          id: "",
          type: "numeric",
          prompt: tableAsk(sc, xs, ys, ask),
          hint: `Pick two columns. Divide how much the ${thing} changed by how much the ${per}s changed.`,
          answer: rate,
          traps: trapsFor(rate, rateTraps(sc, rate, dx, ys[1] - ys[0])),
          explanation: rateSteps(sc, xs[0], ys[0], xs[1], ys[1], rate),
        };
      }
      if (kind === 3) {
        // Two readings in a story: how fast does it change?
        const { sc, rate, xAt, yAt, dx } = rateScene();
        const k = randInt(1, 3);
        const ask = `${sc.ask}${sc.decimal ? " Write it as a decimal." : ""}`;
        const [thing, per] = unitParts(sc.unit);
        return {
          id: "",
          type: "numeric",
          prompt: `${withPoint(sc.at(xAt(0), yAt(0)), xAt(0), yAt(0))} ${withPoint(sc.at(xAt(k), yAt(k)), xAt(k), yAt(k))} ${ask}`,
          hint: `The rate is the slope: how much the ${thing} changed, divided by how much the ${per}s changed. ${rate > 0 ? "It went up, so the slope is positive." : "It went down, so the slope is negative."}`,
          answer: rate,
          traps: trapsFor(rate, rateTraps(sc, rate, dx * k, yAt(k) - yAt(0))),
          explanation: rateSteps(sc, xAt(0), yAt(0), xAt(k), yAt(k), rate),
        };
      }
      if (kind === 4) {
        // A missing y-coordinate, from the slope.
        const x1 = randInt(-5, 4);
        const y1 = randInt(-6, 6);
        const [top, bottom] = pick([[2, 1], [3, 1], [-2, 1], [-3, 1], [1, 2], [3, 2], [-1, 2], [-3, 2], [2, 3], [-2, 3], [4, 1], [-4, 1]]);
        const run = bottom * randInt(1, 4);
        const x2 = x1 + run;
        const k = y1 + (top * run) / bottom;
        const m = frac(top, bottom);
        return {
          id: "",
          type: "numeric",
          prompt: `The line through (${x1}, ${y1}) and (${x2}, k) has slope ${m}. What is k?`,
          hint: `Slope = rise ÷ run. From x = ${x1} to x = ${x2} is a run of ${run}, so the rise is ${m} × ${run}. Add the rise to the starting y-value, ${y1}, to get k.`,
          answer: k,
          traps: trapsFor(k, [
            trap((top * run) / bottom, `That is the rise. Add it to the starting y-value, ${y1}.`, 2),
            trap(y1 - (top * run) / bottom, "A positive slope goes up to the right and a negative one down: check the sign of the rise.", 1),
            trap(y1 + top / bottom, `The run is ${run}, so the rise is ${m} times ${run}, not ${m} once.`, 1),
          ]),
          explanation: `run = ${less(x2, x1)}${x1 === 0 ? "" : ` = ${run}`} → rise = ${m} × ${run} = ${(top * run) / bottom} → k = ${y1} + ${par((top * run) / bottom)} = ${k}`,
        };
      }
      if (kind === 5) {
        // A missing x-coordinate, from the slope.
        const x1 = randInt(-5, 5);
        const y1 = randInt(-6, 6);
        const m = nonZero(-4, 4);
        const run = nonZero(-4, 5);
        const y2 = y1 + m * run;
        const k = x1 + run;
        return {
          id: "",
          type: "numeric",
          prompt: `The line through (${x1}, ${y1}) and (k, ${y2}) has slope ${m}. What is k?`,
          hint: `The rise is ${less(y2, y1)}${y1 === 0 ? "" : ` = ${y2 - y1}`}. Since slope = rise ÷ run, the run is the rise ÷ the slope.`,
          answer: k,
          traps: trapsFor(k, [
            trap(run, `That is the run. Add it to the starting x-value, ${x1}.`, 2),
            trap(x1 + (y2 - y1) * m, "The run is the rise divided by the slope, not times it.", 1),
            trap(x1 - run, "Check the sign of the run: the rise and the slope together decide it.", 1),
          ]),
          explanation: `rise = ${less(y2, y1)}${y1 === 0 ? "" : ` = ${y2 - y1}`} → run = ${y2 - y1} ÷ ${par(m)} = ${run} → k = ${x1} + ${par(run)} = ${k}`,
        };
      }
      if (kind === 6 || kind === 7) {
        // Rise over run on something you can stand on: a ramp, a roof, a road.
        const [what, unit, rise, run] = pick<[string, string, number, number]>([
          ["A wheelchair ramp", "feet", pick([1, 2, 3]), pick([12, 24, 36])],
          ["A roof", "feet", pick([4, 5, 6, 8]), 12],
          ["A mountain road", "meters", pick([20, 30, 40, 50]), pick([100, 200, 400])],
          ["A skateboard ramp", "feet", pick([2, 3, 4]), pick([6, 8, 10])],
        ]);
        const m = rise / run;
        return {
          id: "",
          type: "numeric",
          prompt: `${what} rises ${rise} ${unit} over a horizontal distance of ${run} ${unit}, so on a graph it goes from (0, 0) to (${run}, ${rise}). What is its slope (rise divided by run)? Give it as a whole number or a fraction.`,
          hint: `Slope is rise over run: how far it goes up, divided by how far it goes across.`,
          answer: m,
          traps: trapsFor(m, [
            trap(run / rise, "That is run over rise, upside down. The rise (how far up) goes on top.", 2),
            trap(rise, "That is the rise on its own. Divide it by the run.", 2),
            trap(run, "That is the run. Slope is rise over run: the rise goes on top.", 2),
          ]),
          explanation: [`rise = ${rise} ${unit} (how far up)`, `run = ${run} ${unit} (how far across)`, `slope = ${rise}/${run}${`${rise}/${run}` === frac(rise, run) ? "" : ` = ${frac(rise, run)}`}`].join(" → "),
        };
      }
      const x1 = randInt(-4, 4);
      const y1 = randInt(-5, 5);
      const run = randInt(1, 6);
      const rise = nonZero(-6, 6);
      const [p, q] = randInt(0, 1) === 0 ? [[x1, y1], [x1 + run, y1 + rise]] : [[x1 + run, y1 + rise], [x1, y1]];
      return {
        id: "",
        type: "numeric",
        prompt: `Find the slope between (${p[0]}, ${p[1]}) and (${q[0]}, ${q[1]}). Give it as a whole number or a fraction.`,
        hint: "m = (y₂ − y₁) / (x₂ − x₁). A fraction like 2/3 is a fine answer.",
        answer: rise / run,
        traps: trapsFor(rise / run, [
          trap(run / rise, "That is run over rise. Slope is rise over run: the change in y goes on top.", 2),
          trap(-rise / run, "Subtract in the same order on top and bottom: (y₂ − y₁) over (x₂ − x₁), second point minus first both times.", 1),
          trap(rise, "That is the rise. Divide it by the run.", 2),
          trap(run, "That is the run. Slope is rise over run.", 2),
        ]),
        explanation: [
          `rise = ${diff(q[1], p[1])}`,
          `run = ${diff(q[0], p[0])}`,
          `m = ${q[1] - p[1]}/${q[0] - p[0]}${`${q[1] - p[1]}/${q[0] - p[0]}` === frac(rise, run) ? "" : ` = ${frac(rise, run)}`}`,
        ].join(" → "),
      };
    })),

  "graphing-lines": (seeds) =>
    fillToCount("graphing-lines", seeds, PROBLEMS_PER_SKILL, withGraphs([0, 3, 5, 8], (n) => (n % 2 === 0 ? drawLine() : n % 4 === 1 ? matchLine() : readRate("start")), (i) => {
      // 7 in 10 cards are a real line: a fee plus a price, or something draining. The plain cards fill the rest.
      const slot = ["P", "A", "B", "E", "P", "C", "D", "A", "P", "B"][i % 10];
      const kind = (Math.floor(i / 10) * 3 + (i % 10 === 0 ? 0 : i % 10 === 4 ? 1 : 2)) % 6;
      if (slot !== "P") {
        const sc = LINE_SCENES[slot === "D" ? randInt(5, LINE_SCENES.length - 1) : randInt(0, LINE_SCENES.length - 1)];
        const sm = pick(sc.m);
        const n = randInt(8, 20);
        const sb = sc.fall ? (sc.full ?? Math.abs(sm) * n) : pick(sc.b);
        const eq = `y = ${lin(sm, sb)}`;
        const x = sc.fall ? randInt(1, Math.max(2, Math.floor(sb / Math.abs(sm)) - 1)) : randInt(2, 9);
        const y = sm * x + sb;
        const setup = `${sc.lead} The ${sc.ydesc} is ${eq}, where x is the ${sc.xdesc}.`;
        const common = { id: "", type: "numeric" as const };
        if (slot === "A") {
          return {
            ...common,
            prompt: `${setup} What is the ${sc.ynoun} ${/bill|total paid/.test(sc.ynoun) ? "for" : "after"} ${x} ${x === 1 ? sc.xone : sc.xunit}?`,
            hint: `Put x = ${x} into ${eq}: multiply first, then add the start.`,
            answer: y,
            traps: trapsFor(y, [
              trap(sm * x, "That is only the part that changes with x. The start (the number added on its own) counts too.", 2),
              trap((sm + sb) * x, "Only the x term is multiplied by x. The start is added once.", 1),
              trap(sm + sb + x, "x is multiplied by the number in front of it, not added.", 1),
            ]),
            explanation: [`put x = ${x} into ${eq}`, `multiply first: ${sm} × ${x} = ${sm * x}`, `add the start: ${sm * x} + ${sb} = ${y}`].join(" → "),
          };
        }
        if (slot === "B") {
          return {
            ...common,
            prompt: `${setup} The ${sc.ynoun} is ${sc.yfmt(y)}. How many ${sc.xunit} is that?`,
            hint: `Put y = ${y} into ${eq}, then undo the start and the multiplying.`,
            answer: x,
            traps: trapsFor(x, [
              trap(y / sm, `Take away the start, ${sb}, before dividing by ${sm}.`, 1),
              trap(y - sb, `That is the part that comes from x. Divide it by ${sm} to get x.`, 2),
              trap((y + sb) / sm, `The start is added in the equation, so take it away: subtract ${sb}, do not add it.`, 1),
            ]),
            explanation: [`${y} = ${sm}x + ${sb}`, `take away the start: ${y} − ${sb} = ${y - sb}, so ${sm}x = ${y - sb}`, `divide by ${sm}: x = ${y - sb} ÷ ${par(sm)} = ${x}`].join(" → "),
          };
        }
        if (slot === "C") {
          return {
            ...common,
            prompt: `${setup} What is the ${sc.ynoun} when x is 0? (That is the y-intercept.)`,
            hint: "When x is 0, the x term disappears.",
            answer: sb,
            traps: trapsFor(sb, [
              trap(sm, "That is the slope, how much the value changes for each x. The y-intercept is the number added on its own.", 1),
              trap(sm + sb, "x is 0, so the x term is 0, not added.", 1),
              trap(-sb, "Keep the sign as the equation shows it.", 2),
            ]),
            explanation: [`put x = 0 into ${eq}`, `${sm} × 0 = 0`, `y = 0 + ${sb} = ${sb}`].join(" → "),
          };
        }
        if (slot === "D") {
          const stop = Math.abs(sb / sm);
          return {
            ...common,
            prompt: `${setup} After how many ${sc.xunit} is the ${sc.ynoun} 0? (That number is the x-intercept.)`,
            hint: `Set y = 0 in ${eq} and solve for x.`,
            answer: stop,
            traps: trapsFor(stop, [
              trap(sb, "That is the y-intercept, the value at the start. Set y = 0 and solve for x.", 0),
              trap(sb * Math.abs(sm), "To undo the multiplying by x, divide, do not multiply.", 2),
              trap(-stop, "Time cannot be negative here: divide the start by the rate and keep the sign that makes sense.", 2),
            ]),
            explanation: [`set y = 0: 0 = ${sm}x + ${sb}`, `take away the start: ${-sb} = ${sm}x`, `divide by ${par(sm)}: x = ${-sb} ÷ ${par(sm)} = ${stop}`].join(" → "),
          };
        }
        return {
          ...common,
          prompt: `${setup} How much does the ${sc.ynoun} change per extra ${sc.xone}? (That is the slope.)`,
          hint: "In y = mx + b, the number multiplying x is the slope.",
          answer: sm,
          traps: trapsFor(sm, [
            trap(sb, "That is the starting amount (the y-intercept), not how much it changes for each x.", 0),
            trap(-sm, "Keep the sign of the number in front of x: it tells whether the value goes up or down.", 1),
            trap(sm + sb, "Those are two different numbers: the slope is just the one multiplying x.", 0),
          ]),
          explanation: ["in y = mx + b, the number multiplying x is the slope", `here that number is ${sm}`, `so the ${sc.ynoun} changes by ${sm} for each extra ${sc.xone}`].join(" → "),
        };
      }
      const m = nonZero(-4, 4);
      const b = randInt(-6, 6);
      if (kind === 0) {
        return {
          id: "",
          type: "multiple-choice",
          prompt: `What is the y-intercept of y = ${lin(m, b)}?`,
          hint: "In y = mx + b, the y-intercept is b.",
          answer: `${b}`,
          choices: mcChoices(`${b}`, [`${m}`, `${-b}`, `${m + b}`, `${b + 1}`]),
          traps: trapsFor(`${b}`, [
            trap(`${m}`, "That is the slope, the number multiplying x. The y-intercept is the number standing on its own.", 1),
            trap(`${-b}`, "Right number, wrong sign. The y-intercept is the constant with the sign it is written with.", 1),
            trap(`${m + b}`, "Adding the slope and the constant mixes two different things. The y-intercept is the constant alone.", 1),
          ]),
          explanation: [
            `y = ${lin(m, b)} is in the form y = mx + b`,
            `m = ${m} is the slope and b = ${b} is the y-intercept`,
            `the line crosses the y-axis at (0, ${b}), so the y-intercept is ${b}`,
          ].join(" → "),
        };
      }
      if (kind === 2) {
        // A point on the line with its x missing: work backward from y.
        const a = randInt(-6, 8);
        const y = m * a + b;
        return {
          id: "",
          type: "numeric",
          prompt: `The point (a, ${y}) is on the line y = ${lin(m, b)}. What is a?`,
          hint: `Put ${y} in for y and solve for x: ${y} = ${lin(m, b)}.`,
          answer: a,
          traps: trapsFor(a, [
            trap(m * y + b, `${y} is the y-value. Put it in for y, then solve for x.`, 0),
            trap((y + b) / m, `${b === 0 ? "Divide by the slope" : `The ${Math.abs(b)} moves across with its sign changed`}.`, 1),
            trap(-a, `Dividing by ${m} keeps track of signs: check yours.`, b === 0 ? 1 : 2),
          ]),
          explanation: [
            `put ${y} in for y: ${y} = ${lin(m, b, "a")}`,
            b === 0 ? null : `${b > 0 ? `take ${b} from` : `add ${-b} to`} both sides: ${y - b} = ${coef(m, "a")}`,
            `a = ${y - b} ÷ ${par(m)} = ${a}`,
          ].filter(Boolean).join(" → "),
        };
      }
      if (kind === 3) {
        // Where a line crosses the x-axis.
        const [top, bottom] = pick([[1, 1], [2, 1], [3, 1], [-2, 1], [-3, 1], [2, 3], [-2, 3], [3, 2], [-3, 2], [1, 2], [-1, 2], [4, 3]]);
        const root = bottom * nonZero(-4, 4);
        const intercept = -(top * root) / bottom;
        const slope = bottom === 1 ? coef(top) : `${top < 0 ? "-" : ""}(${Math.abs(top)}/${bottom})x`;
        const line = `y = ${slope}${plusTerm(intercept)}`;
        return {
          id: "",
          type: "numeric",
          prompt: `Where does the line ${line} cross the x-axis? Type the x-value.`,
          hint: "On the x-axis, y = 0. Put 0 in for y and solve for x.",
          answer: root,
          traps: trapsFor(root, [
            trap(intercept, "That is where it crosses the y-axis. On the x-axis it is y that is 0.", 0),
            trap(-root, `Moving the ${Math.abs(intercept)} across changes its sign: check the signs.`, 1),
            trap((-intercept * top) / bottom, `Undo multiplying by ${frac(top, bottom)} with its reciprocal, ${frac(bottom, top)}.`, 2),
          ]),
          explanation: [
            `on the x-axis y = 0: 0 = ${slope}${plusTerm(intercept)}`,
            `move the ${Math.abs(intercept)} across, changing its sign: ${slope} = ${-intercept}`,
            bottom === 1
              ? `divide by ${par(top)}: x = ${-intercept} ÷ ${par(top)} = ${root}`
              : `multiply by the reciprocal ${frac(bottom, top)}: x = ${par(-intercept)} × ${top < 0 ? `(${frac(bottom, top)})` : frac(bottom, top)} = ${root}`,
          ].join(" → "),
        };
      }
      if (kind === 4) {
        // From the y-intercept, two steps of the slope.
        const [top, bottom] = pick([[1, 2], [2, 3], [3, 2], [-1, 2], [-2, 3], [-3, 2], [3, 4], [-3, 4], [2, 5], [1, 3], [-1, 3], [4, 3]]);
        const slope = `${top < 0 ? "-" : ""}(${Math.abs(top)}/${bottom})x`;
        const answer = `(${2 * bottom}, ${b + 2 * top})`;
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Start at the y-intercept of y = ${slope}${plusTerm(b)} and follow the slope for two steps, each one ${bottom} to the right and ${top > 0 ? `${top} up` : `${-top} down`}. Where do you end up?`,
          hint: `The y-intercept is (0, ${b}). Two runs of ${bottom} and two rises of ${top} from there.`,
          answer,
          choices: mcChoices(answer, [`(${bottom}, ${b + top})`, `(${2 * top}, ${b + 2 * bottom})`, `(${2 * bottom}, ${2 * top})`, `(${2 * bottom}, ${b - 2 * top})`]),
          traps: trapsFor(answer, [
            trap(`(${bottom}, ${b + top})`, "That is one step of the slope. The question takes two.", 2),
            trap(`(${2 * top}, ${b + 2 * bottom})`, "Rise and run traded places: the run (the bottom of the slope) moves x, the rise moves y.", 1),
            trap(`(${2 * bottom}, ${2 * top})`, `The start is the y-intercept, (0, ${b}), so the rises add on to ${b}.`, 0),
            trap(`(${2 * bottom}, ${b - 2 * top})`, `The slope's sign decides up or down: ${top > 0 ? "positive goes up" : "negative goes down"}.`, 1),
          ]),
          explanation: [
            `start at the y-intercept, (0, ${b})`,
            `first step: ${bottom} right and ${top > 0 ? `${top} up` : `${-top} down`} lands on (${bottom}, ${b + top})`,
            `second step: ${bottom} right and ${top > 0 ? `${top} up` : `${-top} down`} again lands on (${2 * bottom}, ${b + 2 * top})`,
          ].join(" → "),
        };
      }
      if (kind === 5) {
        // Which of these points is on the line?
        const x = nonZero(-5, 5);
        const y = m * x + b;
        const answer = `(${x}, ${y})`;
        // Near misses, none of which happens to sit on the line.
        // The last number is the step of the explanation the slip happens in.
        const near: [number, number, string, number][] = [
          [y, x, "The coordinates are swapped. Put the x-value, the first number, into the equation.", 1],
          [x, y + 2, "Put the point's x into the equation and compare the y that comes out with this point's y.", 1],
          [-x, y, "Put this point's x into the equation, sign and all, and compare the y that comes out.", 0],
          [x, -m * x + b, `Work out ${coef(m)} for this x carefully: a negative times a positive is negative.`, 0],
          [x + 1, y - m, "Put the point's x into the equation and compare the y that comes out with this point's y.", 1],
        ];
        const off = near.filter(([px, py]) => py !== m * px + b);
        return {
          id: "",
          type: "multiple-choice",
          prompt: `Which point is on the line y = ${lin(m, b)}?`,
          hint: "Put each point's x into the equation. The right point's y matches what comes out.",
          answer,
          choices: mcChoices(answer, off.map(([px, py]) => `(${px}, ${py})`)),
          traps: trapsFor(answer, off.map(([px, py, why, step]) => trap(`(${px}, ${py})`, why, step))),
          explanation: [
            `put x = ${x} into the equation: y = ${evalLin(m, b, x)}`,
            `the y that comes out matches the point's y, so ${answer} is on the line`,
          ].join(" → "),
        };
      }
      const x = randInt(-4, 6);
      return {
        id: "",
        type: "numeric",
        prompt: `For y = ${lin(m, b)}, what is y when x = ${x}?`,
        hint: `Put ${x} in for x.`,
        answer: m * x + b,
        traps: trapsFor(m * x + b, [
          trap(m * x, `That is ${m} times ${x}. The ${b < 0 ? `− ${-b}` : `+ ${b}`} still has to go on.`, 2),
          trap(m + x + b, `${coef(m)} means ${m} times x, not ${m} plus x.`, 1),
          x < 0 ? trap(m * -x + b, `x = ${x} is negative: ${m} times ${x} keeps the minus sign.`, 1) : null,
        ]),
        explanation: (() => {
          const mult = m === 1 ? `(${x})` : m === -1 ? `-(${x})` : `${m}(${x})`;
          return [
            `put ${x} in for x: y = ${mult}${plusTerm(b)}`,
            `multiply first: ${mult} = ${m * x}`,
            b === 0 ? null : `then add: ${m * x}${plusTerm(b)} = ${m * x + b}`,
          ].filter(Boolean).join(" → ");
        })(),
      };
    })),

  intercepts: (seeds) =>
    fillToCount("intercepts", seeds, PROBLEMS_PER_SKILL, withGraphs([1, 4, 7], (n) => (n % 2 === 0 ? drawIntercepts() : readIntercept()), (i) => {
      // 7 in 10 cards are a real situation: a budget (the intercepts are "all of one thing") or something that runs down.
      const slot = ["R1x", "P", "R1y", "R2", "P", "R1x", "R2", "P", "R1y", "R2"][i % 10];
      const kind = (Math.floor(i / 10) * 3 + (i % 10 === 1 ? 0 : i % 10 === 4 ? 1 : 2)) % 4;
      if (slot === "R1x" || slot === "R1y") {
        const [who, xn, yn] = pick([["A family", "adult tickets", "kid tickets"], ["A club", "T-shirts", "caps"], ["A class", "notebooks", "pens"], ["A team", "water bottles", "snack packs"]]);
        const pa = pick([2, 3, 4, 5, 6, 8, 9, 10, 12]);
        const pb = pick([2, 3, 4, 5, 6, 8, 9, 10, 12].filter((v) => v !== pa));
        const unit = lcm(pa, pb);
        const total = unit * randInt(Math.ceil(24 / unit), Math.max(2, Math.floor(80 / unit)));
        const [xi, yi] = [total / pa, total / pb];
        const askX = slot === "R1x";
        const answer = askX ? xi : yi;
        const other = askX ? yi : xi;
        const [mine, none, price] = askX ? [xn, yn, pa] : [yn, xn, pb];
        return {
          id: "",
          type: "numeric",
          prompt: `${who} spends exactly $${total} on ${xn} (x, $${pa} each) and ${yn} (y, $${pb} each), so ${pa}x + ${pb}y = ${total}. With no ${none}, how many ${mine}? (That is the ${askX ? "x" : "y"}-intercept.)`,
          hint: `No ${none} means ${askX ? "y" : "x"} = 0. What is left is ${price} times the number of ${mine}.`,
          answer,
          traps: trapsFor(answer, [
            trap(other, `That is how many ${none} the money buys when nothing else is bought: the other intercept.`, 0),
            trap(total, `That is the money, not the number of ${mine}. Divide it by the price, $${price}.`, 2),
            trap(Math.round((total / (pa + pb)) * 100) / 100, `With no ${none}, only the ${mine} cost anything, so divide by $${price} alone.`, 1),
          ]),
          explanation: [`no ${none} means ${askX ? "y" : "x"} = 0`, `${askX ? pa : pb}${askX ? "x" : "y"} = ${total}`, `${askX ? "x" : "y"} = ${total} ÷ ${price} = ${answer}`].join(" → "),
        };
      }
      if (slot === "R2") {
        const [thing, yu, xu, xone, rates, spans] = pick<[string, string, string, string, number[], number[]]>([
          ["A candle", "cm", "hours", "hour", [2, 3, 4, 5, 6], [4, 5, 6, 8, 10]],
          ["A pool", "gallons", "minutes", "minute", [20, 25, 30, 40, 50], [5, 8, 10, 12]],
          ["A gift card", "dollars", "weeks", "week", [5, 8, 10, 12], [3, 4, 5, 6, 8]],
        ]);
        const rate = pick(rates);
        const span = pick(spans);
        const top = rate * span;
        return {
          id: "",
          type: "numeric",
          prompt: `${thing} starts at ${top} ${yu} and is down to 0 after ${span} ${xu}. Its graph crosses the y-axis at (0, ${top}) and the x-axis at (${span}, 0). What is its slope, in ${yu} per ${xone}? (It drops, so it is negative.)`,
          hint: "The two crossing points are two points on the line. Slope = change in y ÷ change in x.",
          answer: -rate,
          traps: trapsFor(-rate, [
            trap(rate, "The line goes down as x grows, so the slope is negative.", 3),
            trap(-span / top, `That is upside down. The change in ${yu} goes on top.`, 3),
            trap(-top, `That is the starting amount (the y-intercept), not the change per ${xone}.`, 3),
          ]),
          explanation: [`the two points are (0, ${top}) and (${span}, 0)`, `change in ${yu}: from ${top} down to 0 is ${-top}`, `change in ${xu}: from 0 to ${span} is ${span}`, `slope = ${-top} ÷ ${span} = ${-rate} ${yu} per ${xone}`].join(" → "),
        };
      }
      const k = nonZero(-8, 8);
      if (kind === 2) {
        // The triangle a line cuts off with the two axes.
        const xi = randInt(2, 10);
        let yi = randInt(2, 10);
        if ((xi * yi) % 2 === 1) yi += 1;
        const g = gcd(xi, yi);
        const [a, b, c] = [yi / g, xi / g, (xi * yi) / g];
        const area = (xi * yi) / 2;
        return {
          id: "",
          type: "numeric",
          prompt: `The line ${twoVar(a, b)} = ${c} makes a triangle with the x-axis and the y-axis. What is the triangle's area?`,
          hint: "Find both intercepts first: they are the triangle's base and height. Then area = ½ × base × height.",
          answer: area,
          traps: trapsFor(area, [
            trap(xi * yi, "That is base × height. A triangle is half of that rectangle.", 4),
            trap(xi + yi, "Those are the base and the height. Area multiplies them and takes half.", 4),
            trap(c / 2, `${c} is the constant in the equation. Find where the line meets each axis first.`, 0),
          ]),
          explanation: [
            `x-intercept: set y = 0, so ${coef(a)} = ${c}`,
            `x = ${c} ÷ ${a} = ${xi}, the base`,
            `y-intercept: set x = 0, so ${coef(b, "y")} = ${c}`,
            `y = ${c} ÷ ${b} = ${yi}, the height`,
            `area = ½ × ${xi} × ${yi} = ${area}`,
          ].join(" → "),
        };
      }
      if (kind === 3) {
        // The slope from the two intercepts.
        const p = nonZero(-8, 8);
        const q = nonZero(-8, 8);
        const m = -q / p;
        return {
          id: "",
          type: "numeric",
          prompt: `A line crosses the x-axis at (${p}, 0) and the y-axis at (0, ${q}). What is its slope? Give it as a whole number or a fraction.`,
          hint: "The intercepts are two points on the line. Slope = change in y ÷ change in x.",
          answer: m,
          traps: trapsFor(m, [
            trap(q / p, "Go from one point to the other: (0 − y) on top and (x − 0)... keep the same order on top and bottom.", 1),
            trap(-p / q, "That is run over rise. The change in y goes on top.", 2),
            trap(q, "That is the y-intercept. The slope compares the change in y with the change in x.", 2),
          ]),
          explanation: [
            `from (${p}, 0) to (0, ${q}), y goes from 0 to ${q}: change in y = ${q}`,
            `change in x = 0 − ${par(p)} = ${-p}`,
            `m = ${q}/${-p}${`${q}/${-p}` === frac(q, -p) ? "" : ` = ${frac(q, -p)}`}`,
          ].join(" → "),
        };
      }
      if (kind === 0) {
        let a = nonZero(-5, 5);
        let b = pick([1, 2, 3, -1, -2]);
        let c = a * k;
        if (a < 0) [a, b, c] = [-a, -b, -c];
        return {
          id: "",
          type: "numeric",
          prompt: `Find the x-intercept of ${twoVar(a, b)} = ${c}. Type its x-value.`,
          hint: "At the x-intercept, y = 0.",
          answer: k,
          traps: trapsFor(k, [
            trap(c, `That is ${coef(a)} after setting y = 0. Divide by ${a}.`, 1),
            trap(c / b, "That is the y-intercept, where x = 0. For the x-intercept, set y = 0 and solve for x.", 0),
          ]),
          explanation: [
            `at the x-intercept y = 0, so the y-term drops out: ${coef(a)} = ${c}`,
            `x = ${c} ÷ ${a} = ${k}, so the x-intercept is (${k}, 0)`,
          ].join(" → "),
        };
      }
      let a = nonZero(-5, 5);
      let b = nonZero(-5, 5);
      let c = b * k;
      if (a < 0) [a, b, c] = [-a, -b, -c];
      return {
        id: "",
        type: "numeric",
        prompt: `Find the y-intercept of ${twoVar(a, b)} = ${c}. Type its y-value.`,
        hint: "At the y-intercept, x = 0.",
        answer: k,
        traps: trapsFor(k, [
          trap(c, `That is ${coef(b, "y")} after setting x = 0. Divide by ${b}.`, 1),
          trap(c / a, "That is the x-intercept, where y = 0. For the y-intercept, set x = 0 and solve for y.", 0),
        ]),
        explanation: [
          `at the y-intercept x = 0, so the x-term drops out: ${coef(b, "y")} = ${c}`,
          `y = ${c} ÷ ${par(b)} = ${k}, so the y-intercept is (0, ${k})`,
        ].join(" → "),
      };
    })),
};
