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

/** One everyday sentence before each conversion-factor card, so the factor is for something. */
const FACTOR_SCENES: Record<string, string> = {
  "pounds-ounces": "A recipe calls for 5 pounds of flour, but the kitchen scale shows ounces.",
  "feet-inches": "A shelf board is 6 feet long, and your tape measure is marked in inches.",
  "hours-minutes": "A movie is 2 hours long, and the timer on your phone counts minutes.",
  "minutes-hours": "A school bus ride lasts 90 minutes, and you want to tell a friend how many hours that is.",
  "meters-centimeters": "A swimming pool is 25 meters long, and the tape measure shows centimeters.",
  "kilograms-grams": "A sack of rice weighs 2 kilograms, and the scale label is in grams.",
  "yards-feet": "A football field is 100 yards long, and you are pacing it out one foot at a time.",
  "gallons-quarts": "A water jug holds 3 gallons, and the recipe counts quarts.",
};

/** Algebra 1, unit working-with-units: practice generators keyed by skill id. */
export const generators: Record<string, SkillGenerator> = {
  "unit-basics": (seeds) =>
    fillToCount("unit-basics", seeds.map(withSpeedTraps), PROBLEMS_PER_SKILL, (i) => {
      // Seven kinds. A quick card on which way a factor goes, a plain
      // conversion, and five that take a conversion and then a question:
      // what is left, how many fit, how fast.
      const kind = i % 7;
      if (kind === 1) {
        // Part of a trail walked, in feet; the rest of it, from miles.
        const quarters = pick([5, 6, 7, 9, 10, 11, 13, 14, 15, 17, 18, 19]);
        const miles = quarters / 4;
        const total = quarters * 1320;
        const walked = randInt(4, Math.floor(total / 1000) - 1) * 1000 + pick([0, 250, 500, 750]);
        const left = total - walked;
        return {
          id: "",
          type: "numeric",
          prompt: `A hiking trail is ${fmtNum(miles)} miles long. You have walked ${usNum(walked)} feet of it. How many feet are left? (1 mile = 5,280 ft)`,
          hint: "Change the trail's length to feet first, so both numbers are in the same unit. Then subtract.",
          answer: left,
          traps: trapsFor(left, [
            trap(total, "That is the whole trail in feet. Take away the part already walked.", 1),
            trap(Math.floor(miles) * 5280 - walked, `The part of a mile counts too: ${fmtNum(miles - Math.floor(miles))} of a mile is ${usNum((miles - Math.floor(miles)) * 5280)} feet.`, 0),
            trap(miles - walked, "Miles and feet are different units. Change the miles to feet before subtracting.", 0),
          ]),
          explanation: `${fmtNum(miles)} mi × 5,280 ft/mi = ${usNum(total)} ft → ${usNum(total)} − ${usNum(walked)} = ${usNum(left)} ft left`,
        };
      }
      if (kind === 2) {
        // A rug in feet, its area in square yards: a square yard is 9 square feet.
        const p = randInt(2, 6);
        let q = randInt(2, 7);
        if (q === p) q += 1;
        const [a, b] = [3 * p, 3 * q];
        return {
          id: "",
          type: "numeric",
          prompt: `A rug is ${a} feet long and ${b} feet wide. What is its area in square yards? (1 yard = 3 feet)`,
          hint: "Change each side to yards first, then multiply. Or find the area in square feet first, then divide by 9, since a square yard is 3 ft by 3 ft.",
          answer: p * q,
          traps: trapsFor(p * q, [
            trap(a * b, "That is the area in square feet. Each square yard holds 3 × 3 = 9 of them.", 0),
            trap((a * b) / 3, "A square yard is 3 feet by 3 feet, so it holds 9 square feet, not 3.", 0),
            trap((a + b) / 3, "Area multiplies the length by the width. Adding them gives half the distance around the rug.", 2),
          ]),
          explanation: `length: ${a} ft ÷ 3 = ${p} yd → width: ${b} ft ÷ 3 = ${q} yd → area: ${p} × ${q} = ${p * q} square yards (or: ${a} × ${b} = ${a * b} square feet, and ${a * b} ÷ 9 = ${p * q} square yards)`,
        };
      }
      if (kind === 3) {
        const laps = pick([3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17]);
        const km = (laps * 400) / 1000;
        return {
          id: "",
          type: "numeric",
          prompt: `One lap of a running track is 400 meters. You run ${laps} laps. How many kilometers did you run? Write your answer as a decimal.`,
          hint: "Multiply the laps by 400 to get meters. Then divide by 1,000 to get kilometers, since 1 km = 1,000 m.",
          answer: km,
          traps: trapsFor(km, [
            trap(laps * 400, "That is the distance in meters. A kilometer is 1,000 meters, so divide by 1,000.", 1),
            trap((laps * 400) / 100, "A kilometer is 1,000 meters, not 100.", 1),
            trap(laps / 400, `Each lap is 400 meters, so the meters are ${laps} × 400. Then change them to kilometers.`, 0),
          ]),
          explanation: `${laps} × 400 m = ${usNum(laps * 400)} m → ${usNum(laps * 400)} ÷ 1,000 = ${fmtNum(km)} km`,
        };
      }
      if (kind === 4) {
        const mph = randInt(8, 25);
        return {
          id: "",
          type: "numeric",
          prompt: `A cyclist rides at ${mph} miles per hour. How fast is that in feet per minute? (1 mile = 5,280 ft)`,
          hint: "Multiply by 5,280 to get feet per hour. Then divide by 60, since an hour has 60 minutes.",
          answer: mph * 88,
          traps: trapsFor(mph * 88, [
            trap(mph * 5280, "That is feet per hour. An hour has 60 minutes, so divide by 60 as well.", 1),
            trap(mph * 5280 * 60, "A minute is shorter than an hour, so fewer feet go by in it: divide by 60.", 1),
            trap((mph * 5280) / 3600, "Dividing by 3,600 gives feet per second. A minute is 60 seconds' worth.", 1),
          ]),
          explanation: `${mph} mi/h × 5,280 ft/mi = ${usNum(mph * 5280)} ft/h → ${usNum(mph * 5280)} ÷ 60 = ${usNum(mph * 88)} ft per minute`,
        };
      }
      if (kind === 5) {
        // Bottles filled from a cooler: liters to milliliters, then divide.
        const ml = pick([250, 400, 500, 600, 750]);
        const liters = ml === 750 || ml === 600 ? 3 * randInt(1, 5) : ml === 400 ? 2 * randInt(2, 8) : randInt(3, 15);
        const bottles = (liters * 1000) / ml;
        return {
          id: "",
          type: "numeric",
          prompt: `A cooler holds ${liters} liters of water. How many ${ml}-milliliter bottles can you fill from it? (1 L = 1,000 mL)`,
          hint: `Change the cooler to milliliters first, so both amounts are in the same unit. Then divide by ${ml}, the size of one bottle.`,
          answer: bottles,
          traps: trapsFor(bottles, [
            trap(liters * 1000, "That is the whole cooler in milliliters. Divide it by the size of one bottle.", 1),
            trap(liters / ml, "Change liters to milliliters first: the cooler and the bottle have to be in the same unit.", 0),
            // One liter's worth. With a 10-liter cooler this is also what 100 mL
            // to the liter gives, so it comes first and says both.
            trap(1000 / ml, `That is how many bottles one liter fills, since a liter is 1,000 mL. The cooler holds ${liters} liters.`, 0),
            trap((liters * 100) / ml, "A liter is 1,000 milliliters, not 100.", 0),
          ]),
          explanation: `${liters} L × 1,000 mL/L = ${usNum(liters * 1000)} mL → ${usNum(liters * 1000)} ÷ ${ml} = ${bottles} bottles`,
        };
      }
      if (kind === 6) {
        const inches = randInt(12, 240);
        const feet = inches / 12;
        const even = Number.isInteger(feet);
        const rounded = Math.round(feet * 100) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `${pick(["A shelf board is", "A curtain rod is", "A wooden fence panel is", "A skate park ramp is"])} ${inches} inches long. How many feet long is it?${even ? "" : " (round to the hundredths place)"}`,
          hint: "Divide by 12, since 12 inches make 1 foot.",
          answer: even ? feet : rounded,
          decimalPlaces: even ? undefined : 2,
          traps: trapsFor(even ? feet : rounded, [
            trap(inches * 12, "Inches are the smaller unit, so the number of feet is smaller: every 12 inches make one foot, so divide by 12.", 1),
            trap(inches - 12, "Subtracting 12 takes away one foot's worth of inches. Every 12 inches is a foot, so divide by 12.", 1),
          ]),
          explanation: [
            "12 inches make 1 foot, so feet = inches ÷ 12",
            ...(even
              ? [`${inches} ÷ 12 = ${feet} feet`]
              : [`${inches} ÷ 12 ≈ ${(inches / 12).toFixed(4)}`, `round to the hundredths: ${rounded.toFixed(2)} feet`]),
          ].join(" → "),
        };
      }
      // A conversion factor, from everyday pairs: the one with the old unit on the bottom.
      const f = pick(CONVERSION_FACTORS);
      return {
        id: "",
        type: "multiple-choice",
        prompt: `${FACTOR_SCENES[f.from + "-" + f.to] ?? ""} Which conversion factor converts ${f.from} to ${f.to}? (${f.fact})`.trim(),
        hint: `Put ${f.from} on the bottom so they cancel, and ${f.to} on top.`,
        answer: f.right,
        choices: mcChoices(f.right, [...f.wrong]),
        traps: trapsFor(f.right, f.wrong.map((w, k) => trap(w, FACTOR_WHY[k], k === 1 ? 0 : 1))),
        explanation: [
          `${f.fact}: the bigger number goes with the smaller unit`,
          `${f.from} go on the bottom so they cancel, ${f.to} go on top`,
          `multiply by ${f.right}`,
        ].join(" → "),
      };
    }),

  "dimensional-analysis": (seeds) =>
    fillToCount("dimensional-analysis", seeds, PROBLEMS_PER_SKILL, (i) => {
      // Twelve kinds, so a session rarely meets the same one twice (a student
      // wrote in that questions kept coming back with only the numbers changed).
      const kind = i % 12;
      if (kind === 0) {
        const hours = randInt(2, 24);
        const half = randInt(0, 1) === 1;
        const total = half ? hours + 0.5 : hours;
        return {
          id: "",
          type: "numeric",
          prompt: `${pick(["A movie marathon lasts", "A road trip takes", "A video game stream runs for", "A long flight takes"])} ${total} hours. How many seconds is that?`,
          hint: "1 hour = 60 minutes, and 1 minute = 60 seconds, so 1 hour = 3,600 seconds.",
          answer: total * 3600,
          traps: trapsFor(total * 3600, [
            trap(total * 60, "Multiplying by 60 turns hours into minutes. Seconds take another 60: 1 hour = 60 × 60 = 3600 seconds.", 1),
            trap(total / 3600, "Hours are the bigger unit, so the number of seconds is bigger: multiply by 3600.", 0),
          ]),
          explanation: `${total} h × 60 min/h = ${usNum(total * 60)} min → ${usNum(total * 60)} min × 60 s/min = ${usNum(total * 3600)} seconds`,
        };
      }
      if (kind === 1) {
        const days = randInt(2, 10);
        return {
          id: "",
          type: "numeric",
          prompt: `${pick(["A camping trip lasts", "A school break lasts", "A band tour lasts", "A science fair project takes"])} ${days} days. How many minutes is that?`,
          hint: "Two factors: 1 day = 24 hours, and 1 hour = 60 minutes.",
          answer: days * 1440,
          traps: trapsFor(days * 1440, [
            trap(days * 24, "That is hours. Each hour is 60 minutes, so multiply by 60 too.", 1),
            trap(days * 60, "That skips the hours: a day is 24 hours, and each hour is 60 minutes.", 0),
            trap(days * 12 * 60, "A day has 24 hours, not 12: the clock face goes around twice.", 0),
            trap(days * 86400, "That goes one factor too far, all the way to seconds.", 1),
          ]),
          explanation: `${days} days × 24 h/day = ${days * 24} h → ${days * 24} h × 60 min/h = ${usNum(days * 1440)} minutes`,
        };
      }
      if (kind === 2) {
        // A real mistake, every time: a factor upside down, or the wrong power of ten.
        const km = randInt(2, 9);
        const m = km * 1000;
        const mistake = pick([
          { step: `${usNum(m)} m × 1 m/100 cm = ${usNum(m / 100)} cm`, why: "The factor is upside down: meters must be on the bottom to cancel." },
          { step: `${usNum(m)} m × 10 cm/m = ${usNum(m * 10)} cm`, why: "A meter is 100 centimeters, not 10." },
          { step: `${usNum(m)} m × 1000 cm/m = ${usNum(m * 1000)} cm`, why: "A meter is 100 centimeters, not 1000." },
        ]);
        return {
          id: "",
          type: "error-analysis",
          prompt: `A student changed a ${km} km race to centimeters. Find the error in the work.`,
          hint: "Check each conversion factor: is it right side up, and is its number right?",
          wrongStepIndex: 2,
          steps: [`Start with ${km} km.`, `${km} km × 1000 m/km = ${usNum(m)} m`, mistake.step],
          explanation: `${mistake.why} ${usNum(m)} m × 100 cm/m = ${usNum(m * 100)} cm.`,
        };
      }
      if (kind === 3) {
        const kg = randInt(2, 20);
        const bags = pick([4, 5, 8, 10, 20, 25]);
        const each = (kg * 1000) / bags;
        return {
          id: "",
          type: "numeric",
          prompt: `A ${kg}-kilogram sack of rice is split evenly into ${bags} bags. How many grams go in each bag?`,
          hint: "Change the sack to grams first (1 kg = 1,000 g). Then divide by the number of bags.",
          answer: each,
          traps: trapsFor(each, [
            trap(kg / bags, "That is kilograms per bag. Multiply by 1,000 to get grams.", 0),
            trap(kg * 1000, `That is the whole sack in grams. Share it into ${bags} bags: divide.`, 1),
            trap((kg * 100) / bags, "Kilo means a thousand: 1 kg = 1,000 g, not 100.", 0),
          ]),
          explanation: `${kg} kg × 1,000 g/kg = ${usNum(kg * 1000)} g → ${usNum(kg * 1000)} ÷ ${bags} = ${usNum(each)} grams per bag`,
        };
      }
      if (kind === 5) {
        const cans = randInt(6, 24);
        const grams = pick([250, 300, 400, 425, 450, 500]);
        const kg = (cans * grams) / 1000;
        const whole = Number.isInteger(kg);
        return {
          id: "",
          type: "numeric",
          prompt: `A box holds ${cans} cans of beans, and each can weighs ${grams} grams. How many kilograms of beans are in the box?${whole ? "" : " Write your answer as a decimal."}`,
          hint: "Multiply to find the grams in the whole box. Then divide by 1,000 to change grams to kilograms (1 kg = 1,000 g).",
          answer: kg,
          traps: trapsFor(kg, [
            trap(cans * grams, "That is the box in grams. Divide by 1,000 to get kilograms.", 1),
            trap((cans * grams) / 100, "A kilogram is 1,000 grams, not 100.", 1),
            trap(grams / 1000, "That is one can. The box holds all of them.", 0),
          ]),
          explanation: `${cans} × ${grams} g = ${usNum(cans * grams)} g → ${usNum(cans * grams)} ÷ 1,000 = ${fmtNum(kg)} kilograms`,
        };
      }
      if (kind === 6) {
        const weeks = randInt(2, 8);
        return {
          id: "",
          type: "numeric",
          prompt: `${pick(["A summer camp lasts", "A drama rehearsal period lasts", "A volunteer program lasts"])} ${weeks} weeks. How many hours is that?`,
          hint: "Two steps: 1 week = 7 days, and 1 day = 24 hours.",
          answer: weeks * 168,
          traps: trapsFor(weeks * 168, [
            trap(weeks * 7, "That is days. Each day has 24 hours, so multiply by 24 too.", 1),
            trap(weeks * 24, "That skips the days: a week is 7 days, and each day is 24 hours.", 0),
          ]),
          explanation: `${weeks} weeks × 7 days/week = ${weeks * 7} days → ${weeks * 7} days × 24 hours/day = ${weeks * 168} hours`,
        };
      }
      if (kind === 7) {
        const k = randInt(1, 6);
        const kmh = 18 * k;
        return {
          id: "",
          type: "numeric",
          prompt: `A cyclist rides at ${kmh} kilometers per hour. How fast is that in meters per second?`,
          hint: "Multiply by 1,000 to get meters per hour (1 km = 1,000 m). Then divide by 3,600, since an hour has 3,600 seconds.",
          answer: 5 * k,
          traps: trapsFor(5 * k, [
            trap(kmh * 1000, "That is meters per hour. An hour is 3600 seconds, so divide by 3600 as well.", 1),
            trap(300 * k, "That divides by 60, which gives meters per minute. An hour is 3600 seconds.", 1),
          ]),
          explanation: `${kmh} km/h × 1000 m/km = ${usNum(kmh * 1000)} m/h → ${usNum(kmh * 1000)} m/h ÷ 3600 s/h = ${5 * k} meters per second`,
        };
      }
      if (kind === 8) {
        const cm = 5 * randInt(2, 19);
        const perMinute = (cm * 60) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `A toy car rolls ${cm} centimeters per second. How fast is that in meters per minute?`,
          hint: "Multiply by 60 to get centimeters per minute. Then divide by 100, since 100 centimeters make a meter.",
          answer: perMinute,
          traps: trapsFor(perMinute, [
            trap(cm * 60, "That is centimeters per minute. Divide by 100 to get meters.", 1),
            trap(cm / 100, "That is meters per second. A minute is 60 seconds, so multiply by 60.", 0),
            trap((cm * 60) / 1000, "A meter is 100 centimeters, not 1,000.", 1),
          ]),
          explanation: `${cm} cm/s × 60 s/min = ${usNum(cm * 60)} cm/min → ${usNum(cm * 60)} ÷ 100 = ${fmtNum(perMinute)} meters per minute`,
        };
      }
      if (kind === 9) {
        const step = randInt(1, 8);
        const liters = 3 * step;
        return {
          id: "",
          type: "numeric",
          prompt: `A water tank leaks ${liters} liters per hour. How many milliliters leak per minute?`,
          hint: "Multiply by 1,000 to get milliliters per hour (1 L = 1,000 mL). Then divide by 60, since an hour has 60 minutes.",
          answer: 50 * step,
          traps: trapsFor(50 * step, [
            trap(liters * 1000, "That is milliliters per hour. An hour is 60 minutes, so divide by 60 as well.", 1),
            trap(liters * 60000, "Minutes are shorter than hours, so less leaks per minute: divide by 60, not multiply.", 1),
          ]),
          explanation: `${liters} L/h × 1000 mL/L = ${usNum(liters * 1000)} mL/h → ${usNum(liters * 1000)} mL/h ÷ 60 min/h = ${50 * step} milliliters per minute`,
        };
      }
      if (kind === 10) {
        const yards = randInt(2, 30);
        return {
          id: "",
          type: "numeric",
          prompt: `${pick(["A roll of ribbon is", "A climbing rope is", "A roll of fabric is"])} ${yards} yards long. How many inches long is it?`,
          hint: "Two steps: 1 yard = 3 feet, and 1 foot = 12 inches.",
          answer: yards * 36,
          traps: trapsFor(yards * 36, [
            trap(yards * 3, "That is feet. Each foot is 12 inches, so multiply by 12 too.", 1),
            trap(yards * 12, "That skips the feet: a yard is 3 feet, and each foot is 12 inches.", 0),
          ]),
          explanation: `${yards} yd × 3 ft/yd = ${yards * 3} ft → ${yards * 3} ft × 12 in/ft = ${yards * 36} inches`,
        };
      }
      if (kind === 11) {
        const song = pick([150, 180, 200, 225, 240]);
        const hours = randInt(1, 3);
        const songs = (hours * 3600) / song;
        return {
          id: "",
          type: "numeric",
          prompt: `Every song on a playlist is ${song} seconds long. How many songs fit in ${hours === 1 ? "1 hour" : `${hours} hours`}?`,
          hint: "Change the hours to seconds first (1 hour = 3,600 seconds), then divide by one song.",
          answer: songs,
          traps: trapsFor(songs, [
            trap(hours * 3600, "That is the playlist in seconds. Divide by the length of one song.", 1),
            trap(Math.round(((hours * 60) / song) * 100) / 100, "An hour is 3,600 seconds, not 60. Change hours to seconds before dividing.", 0),
            trap((hours * 3600 * song) / 3600, "Count how many songs fit: divide the total time by one song.", 1),
          ]),
          explanation: `${hours} h × 3,600 s/h = ${usNum(hours * 3600)} s → ${usNum(hours * 3600)} ÷ ${song} = ${songs} songs`,
        };
      }
      const minutes = randInt(2, 20);
      return {
        id: "",
        type: "numeric",
        prompt: `${pick(["A science experiment runs for", "A race timer is set for", "A stopwatch app records a run of"])} ${minutes} minutes. How many milliseconds is that?`,
        hint: "1 minute = 60 seconds = 60,000 milliseconds.",
        answer: minutes * 60000,
        traps: trapsFor(minutes * 60000, [
          trap(minutes * 60, "That is seconds. Each second is 1000 milliseconds, so keep going.", 1),
          trap(minutes * 1000, "1000 milliseconds make one second, and a minute is 60 seconds: 60 × 1000 milliseconds per minute.", 0),
        ]),
        explanation: `${minutes} min × 60 s/min = ${minutes * 60} s → ${minutes * 60} s × 1,000 ms/s = ${usNum(minutes * 60000)} milliseconds`,
      };
    }),

  "unit-word-problems": (seeds) =>
    fillToCount("unit-word-problems", seeds, PROBLEMS_PER_SKILL, (i) => {
      // Real errands, each two or three moves long: find a rate, then use it.
      const kind = i % 7;
      if (kind === 0) {
        // A recipe scaled up: small numbers, so it works in the head too.
        const cups = pick([2, 3, 4]);
        const batch = pick([8, 10, 12, 15]);
        const times = pick([2, 3]);
        const cookies = batch * times;
        return {
          id: "",
          type: "numeric",
          prompt: `A recipe makes ${batch} cookies with ${cups} cups of flour. How many cups of flour does the recipe need for ${cookies} cookies?`,
          hint: `How many batches is ${cookies} cookies? Each batch takes ${cups} cups.`,
          answer: cups * times,
          traps: trapsFor(cups * times, [
            trap(times, `That is the number of batches. Each batch takes ${cups} cups of flour.`, 1),
            trap(cups + times, "Each batch takes the full amount of flour again: multiply, not add.", 1),
            trap(cookies * cups, `${cookies} cookies is ${times} batches, not ${cookies}. Find the batches first.`, 0),
          ]),
          explanation: `${cookies} ÷ ${batch} = ${times} batches → ${times} × ${cups} = ${cups * times} cups of flour`,
        };
      }
      if (kind === 1) {
        // Gas for a trip: miles to gallons, gallons to dollars.
        const mpg = pick([20, 24, 25, 28, 30, 32, 35, 40]);
        const gallons = randInt(4, 15);
        const miles = mpg * gallons;
        const priceCents = pick([299, 315, 325, 340, 359, 375, 389, 405, 419]);
        const cost = (gallons * priceCents) / 100;
        return {
          id: "",
          type: "numeric",
          prompt: `You drive ${miles} miles in a car that gets ${mpg} miles per gallon. Gas costs $${money(priceCents / 100)} a gallon. How much does the gas for the trip cost? (round to the nearest cent)`,
          hint: "Two steps: miles ÷ miles per gallon gives the gallons used, and gallons × the price gives the cost.",
          answer: cost,
          decimalPlaces: 2,
          traps: trapsFor(cost, [
            trap(gallons, "That is the gallons of gas used. Multiply by the price of a gallon to get the cost.", 1),
            trap((miles * priceCents) / 100, "That pays for a gallon every mile. Find the gallons first: miles ÷ miles per gallon.", 0),
            trap(Math.round((miles / (priceCents / 100)) * 100) / 100, "Find the gallons first (miles ÷ miles per gallon), then multiply by the price per gallon.", 0),
          ]),
          explanation: `${miles} ÷ ${mpg} = ${gallons} gallons → ${gallons} × $${money(priceCents / 100)} = $${money(cost)}`,
        };
      }
      if (kind === 2) {
        const mph = pick([40, 45, 48, 50, 60, 72, 75, 80]);
        let minutes = 5 * randInt(2, 18);
        while ((mph * minutes) % 60 !== 0) minutes += 5;
        const miles = (mph * minutes) / 60;
        return {
          id: "",
          type: "numeric",
          prompt: `A train travels at ${mph} miles per hour. How many minutes does it take to go ${miles} miles?`,
          hint: "Time = distance ÷ speed gives hours. Then change hours to minutes.",
          answer: minutes,
          traps: trapsFor(minutes, [
            trap(miles / mph, "That is the time in hours. Multiply by 60 for minutes.", 1),
            trap(miles * mph, "Time is distance divided by speed, not times it.", 0),
            trap(Math.round((mph / miles) * 60 * 100) / 100, "Divide the distance by the speed: miles ÷ miles per hour gives hours.", 0),
          ]),
          explanation: `${miles} ÷ ${mph} = ${fmtNum(miles / mph)} hours → ${fmtNum(miles / mph)} × 60 = ${minutes} minutes`,
        };
      }
      if (kind === 3) {
        // A pace, then a longer run at the same pace.
        const pace = randInt(4, 8);
        const km1 = randInt(3, 6);
        let km2 = randInt(7, 15);
        if (km2 === 2 * km1) km2 += 1;
        return {
          id: "",
          type: "numeric",
          prompt: `A runner finishes ${km1} kilometers in ${pace * km1} minutes. At the same pace, how many minutes would ${km2} kilometers take?`,
          hint: "Find the minutes for one kilometer first, then multiply by the new distance.",
          answer: pace * km2,
          traps: trapsFor(pace * km2, [
            trap(pace, "That is the minutes for one kilometer. Multiply by the new distance.", 1),
            trap(pace * km1 * km2, "That multiplies the whole run's time by the new distance. Find the minutes per kilometer first: divide.", 0),
            trap(pace * km1 + km2, "Each extra kilometer adds a full kilometer's worth of minutes, not one minute.", 1),
          ]),
          explanation: `${pace * km1} ÷ ${km1} = ${pace} minutes per km → ${pace} × ${km2} = ${pace * km2} minutes`,
        };
      }
      if (kind === 4) {
        // Which bag is the better deal, in cents per ounce.
        const small = pick([8, 10, 12]);
        const big = pick([16, 20, 24, 32]);
        const bigRate = randInt(18, 35);
        const gap = randInt(2, 8);
        const smallRate = bigRate + gap;
        return {
          id: "",
          type: "numeric",
          prompt: `A ${small}-ounce bag of trail mix costs $${money((small * smallRate) / 100)}. A ${big}-ounce bag costs $${money((big * bigRate) / 100)}. How many cents more per ounce does the small bag cost?`,
          hint: "Find each bag's price for one ounce: divide its price by its ounces. Then subtract.",
          answer: gap,
          traps: trapsFor(gap, [
            trap(smallRate, "That is the small bag's price for one ounce. Subtract the big bag's price per ounce.", 2),
            trap(big * bigRate - small * smallRate, "That compares the bags' prices. Compare one ounce of each: divide each price by its ounces.", 0),
            trap(bigRate, "That is the big bag's price for one ounce. The question asks how much more the small bag's ounce costs.", 2),
          ]),
          explanation: `small bag: $${money((small * smallRate) / 100)} ÷ ${small} = ${smallRate}¢ per ounce → big bag: $${money((big * bigRate) / 100)} ÷ ${big} = ${bigRate}¢ per ounce → ${smallRate} − ${bigRate} = ${gap} cents`,
        };
      }
      if (kind === 5) {
        const ml = randInt(2, 9);
        const liters = (ml * 60 * 24 * 7) / 1000;
        return {
          id: "",
          type: "numeric",
          prompt: `A leaky faucet drips ${ml} milliliters every minute. How many liters does it waste in one week? Write your answer as a decimal.`,
          hint: "Chain the factors: minutes in an hour, hours in a day, days in a week, then milliliters to liters.",
          answer: liters,
          traps: trapsFor(liters, [
            trap(ml * 60 * 24 * 7, "That is the week in milliliters. Divide by 1,000 for liters.", 3),
            trap((ml * 60 * 24) / 1000, "That is one day. A week is 7 days.", 2),
            trap((ml * 60 * 7) / 1000, "That skips the hours in a day: a day is 24 hours, not one.", 1),
          ]),
          explanation: `${ml} mL/min × 60 min/h = ${ml * 60} mL per hour → ${ml * 60} × 24 h/day = ${usNum(ml * 1440)} mL per day → ${usNum(ml * 1440)} × 7 days = ${usNum(ml * 10080)} mL → ${usNum(ml * 10080)} ÷ 1,000 = ${fmtNum(liters)} L`,
        };
      }
      // Built from a real mileage, so the answer comes out whole.
      const mpg = randInt(18, 40);
      let gallons = randInt(2, 12);
      if (mpg === 30 && gallons === 5) gallons = 6; // the hand-written card is 150 miles on 5 gallons
      const miles = mpg * gallons;
      return {
        id: "",
        type: "numeric",
        prompt: `You drive ${miles} miles using ${gallons} gallons of gas. How many miles per gallon?`,
        hint: "Divide miles by gallons.",
        answer: mpg,
        traps: trapsFor(mpg, [
          trap(gallons / miles, "That is gallons per mile, upside down. Miles per gallon is miles divided by gallons.", 0),
          trap(miles * gallons, "Per means divide: miles per gallon is the miles divided by the gallons.", 0),
          trap(miles - gallons, "Per means divide, not subtract.", 0),
        ]),
        explanation: `miles per gallon means miles ÷ gallons → ${miles} ÷ ${gallons} = ${mpg} miles per gallon`,
      };
    }),
};
