import {
  evaluate,
  close,
  num,
  val,
  quadCoeffs,
  samePoly,
  lineOf,
  sameLine,
  solveLinear,
  setOf,
  sameSet,
  onlyRight,
  expectAnswer,
  point,
  UNITS_ABBR,
  wordEquation,
  wordOrLinear,
  linearOrError,
  systemCheck,
  expandCheck,
  factorCheck,
  rootCheck,
} from "./harness.ts";
import type { Check } from "./harness.ts";

/** Algebra 1, unit working-with-units: an independent solver per skill. */
export const checks: Record<string, Check> = {
  "unit-basics": (p) => {
    let m;
    if ((m = p.prompt.match(/^A hiking trail is ([\d.]+) miles long\. You have walked ([\d,]+) feet of it\. How many feet are left\? \(1 mile = 5,280 ft\)$/))) return expectAnswer(p, +m[1] * 5280 - +m[2].replace(/,/g, ""));
    if ((m = p.prompt.match(/^A rug is (\d+) feet long and (\d+) feet wide\. What is its area in square yards\? \(1 yard = 3 feet\)$/))) return expectAnswer(p, (+m[1] * +m[2]) / 9);
    if ((m = p.prompt.match(/^One lap of a running track is 400 meters\. You run (\d+) laps\. How many kilometers did you run\? Write your answer as a decimal\.$/))) return expectAnswer(p, (+m[1] * 400) / 1000);
    if ((m = p.prompt.match(/^A cyclist rides at (\d+) miles per hour\. How fast is that in feet per minute\? \(1 mile = 5,280 ft\)$/))) return expectAnswer(p, (+m[1] * 5280) / 60);
    if ((m = p.prompt.match(/^A cooler holds (\d+) liters of water\. How many (\d+)-milliliter bottles can you fill from it\? \(1 L = 1,000 mL\)$/))) {
      const n = (+m[1] * 1000) / +m[2];
      return Number.isInteger(n) ? expectAnswer(p, n) : "the bottles do not come out whole";
    }
    if ((m = p.prompt.match(/^A hiking trail is (\d+) miles long\. How many feet is that\?/))) return expectAnswer(p, +m[1] * 5280);
    if ((m = p.prompt.match(/ (\d+) inches long\. How many feet long is it\?/))) return expectAnswer(p, +m[1] / 12);
    if ((m = p.prompt.match(/^Convert (\d+) kilometers to meters/))) return expectAnswer(p, +m[1] * 1000);
    if ((m = p.prompt.match(/Which conversion factor converts (\w+) to (\w+)\? \(1 (\w+) = (\d+) (\w+)\)/))) {
      const [from, to] = [UNITS_ABBR[m[1]], UNITS_ABBR[m[2]]];
      const [big, n, small] = [m[3], Number(m[4]), m[5]];
      return onlyRight(p, (c) => {
        const f = c.match(/^(\d+) (\w+) \/ (\d+) (\w+)$/);
        if (!f || f[2] !== to || f[4] !== from) return false;
        const [top, bottom] = [Number(f[1]), Number(f[3])];
        // top "to" = bottom "from" must be a true statement.
        return to === small ? top === n * bottom && from === big : bottom === n * top && to === big;
      });
    }
    return "unread";
  },
  "dimensional-analysis": (p) => {
    let m;
    if ((m = p.prompt.match(/ ([\d.]+) hours\. How many seconds is that\?$/))) return expectAnswer(p, +m[1] * 3600);
    if ((m = p.prompt.match(/^Convert (\d+) days to hours/))) return expectAnswer(p, +m[1] * 24);
    if ((m = p.prompt.match(/ (\d+) days\. How many minutes is that\?$/))) return expectAnswer(p, +m[1] * 24 * 60);
    if ((m = p.prompt.match(/^A (\d+)-kilogram sack of rice is split evenly into (\d+) bags\. How many grams go in each bag\?$/))) {
      const g = (+m[1] * 1000) / +m[2];
      return Number.isInteger(g) ? expectAnswer(p, g) : "grams per bag are not whole";
    }
    if ((m = p.prompt.match(/^A box holds (\d+) cans of beans, and each can weighs (\d+) grams\. How many kilograms of beans are in the box\?( Write your answer as a decimal\.)?$/))) {
      const kg = (+m[1] * +m[2]) / 1000;
      if (!Number.isInteger(kg) && !m[3]) return "a decimal answer with no instruction";
      return expectAnswer(p, kg);
    }
    if ((m = p.prompt.match(/^A toy car rolls (\d+) centimeters per second\. How fast is that in meters per minute\?$/))) return expectAnswer(p, (+m[1] * 60) / 100);
    if ((m = p.prompt.match(/^Every song on a playlist is (\d+) seconds long\. How many songs fit in (\d+) hours?\?$/))) {
      const n = (+m[2] * 3600) / +m[1];
      return Number.isInteger(n) ? expectAnswer(p, n) : "the songs do not come out whole";
    }
    if ((m = p.prompt.match(/^Convert (\d+) kilograms to grams/))) return expectAnswer(p, +m[1] * 1000);
    if ((m = p.prompt.match(/ (\d+) minutes\. How many milliseconds is that\?$/))) return expectAnswer(p, +m[1] * 60000);
    if ((m = p.prompt.match(/^Convert ([\d,]+) grams to kilograms\.( Write your answer as a decimal\.)?$/))) {
      const kg = +m[1].replace(/,/g, "") / 1000;
      if (!Number.isInteger(kg) && !m[2]) return "a decimal answer with no instruction";
      return expectAnswer(p, kg);
    }
    if ((m = p.prompt.match(/ (\d+) weeks\. How many hours is that\?$/))) return expectAnswer(p, +m[1] * 7 * 24);
    if ((m = p.prompt.match(/^A cyclist rides at (\d+) kilometers per hour\. How fast is that in meters per second\?$/))) {
      const v = (+m[1] * 1000) / 3600;
      return Number.isInteger(v) ? expectAnswer(p, v) : "meters per second is not whole";
    }
    if ((m = p.prompt.match(/^Convert (\d+) meters to millimeters/))) return expectAnswer(p, +m[1] * 1000);
    if ((m = p.prompt.match(/^A water tank leaks (\d+) liters per hour\. How many milliliters leak per minute\?$/))) {
      const v = (+m[1] * 1000) / 60;
      return Number.isInteger(v) ? expectAnswer(p, v) : "milliliters per minute is not whole";
    }
    if ((m = p.prompt.match(/ (\d+) yards long\. How many inches long is it\?$/))) return expectAnswer(p, +m[1] * 3 * 12);
    if ((m = p.prompt.match(/^Convert ([\d,]+) seconds to minutes/))) return expectAnswer(p, +m[1].replace(/,/g, "") / 60);
    if ((m = p.prompt.match(/^A student changed a (\d+) km race to centimeters\. Find the error in the work\.$/))) {
      const km = +m[1];
      const s1 = p.steps[1].replace(/,/g, "").match(/^(\d+) km × 1000 m\/km = (\d+) m$/);
      const s2 = p.steps[2].replace(/,/g, "").match(/= (\d+(\.\d+)?) cm$/);
      if (!s1 || +s1[2] !== km * 1000) return "step 2 should be right and is not";
      if (!s2 || +s2[1] === km * 100000) return "step 3 should be the mistake and is right";
      return p.wrongStepIndex === 2 ? null : `wrong step ${p.wrongStepIndex}, should be 2`;
    }
    return "unread";
  },
  "unit-word-problems": (p) => {
    let m;
    if ((m = p.prompt.match(/^A recipe makes (\d+) cookies with (\d+) cups of flour\. How many cups of flour does the recipe need for (\d+) cookies\?$/))) return expectAnswer(p, (+m[2] * +m[3]) / +m[1]);
    if ((m = p.prompt.match(/^You drive (\d+) miles in a car that gets (\d+) miles per gallon\. Gas costs \$([\d.]+) a gallon\. How much does the gas for the trip cost\? \(round to the nearest cent\)$/))) return expectAnswer(p, (+m[1] / +m[2]) * +m[3]);
    if ((m = p.prompt.match(/^A train travels at (\d+) miles per hour\. How many minutes does it take to go (\d+) miles\?$/))) return expectAnswer(p, (+m[2] / +m[1]) * 60);
    if ((m = p.prompt.match(/^A runner finishes (\d+) kilometers in (\d+) minutes\. At the same pace, how many minutes would (\d+) kilometers take\?$/))) return expectAnswer(p, (+m[2] / +m[1]) * +m[3]);
    if ((m = p.prompt.match(/^A (\d+)-ounce bag of trail mix costs \$([\d.]+)\. A (\d+)-ounce bag costs \$([\d.]+)\. How many cents more per ounce does the small bag cost\?$/))) return expectAnswer(p, Math.round((+m[2] / +m[1] - +m[4] / +m[3]) * 100 * 1e6) / 1e6);
    if ((m = p.prompt.match(/^A leaky faucet drips (\d+) milliliters every minute\. How many liters does it waste in one week\? Write your answer as a decimal\.$/))) return expectAnswer(p, (+m[1] * 60 * 24 * 7) / 1000);
    if ((m = p.prompt.match(/^A recipe needs (\d+) mL/))) return expectAnswer(p, +m[1] / 1000);
    if ((m = p.prompt.match(/^You drive (\d+) miles using (\d+) gallons/))) {
      if ((+m[1] / +m[2]) % 1 !== 0) return "miles per gallon is not whole";
      return expectAnswer(p, +m[1] / +m[2]);
    }
    if ((m = p.prompt.match(/^A train travels (\d+) mph for (\d+) hours/))) return expectAnswer(p, +m[1] * +m[2]);
    return "unread";
  },
};
