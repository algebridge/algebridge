import type { CheckHelpers, Checks } from "../algebra2-checks.ts";

/** "3π/2", "π/4", "6π", "π" → the number in front of π (1.5, 0.25, 6, 1); anything else → null. */
function piCoef(text: string): number | null {
  const m = text.replace(/\s+/g, "").match(/^(\d*)π(?:\/(\d+))?$/);
  if (!m) return null;
  return (m[1] === "" ? 1 : Number(m[1])) / (m[2] ? Number(m[2]) : 1);
}

/** "76°" → 76; anything else → null. */
function degrees(text: string): number | null {
  const m = text.trim().match(/^(\d+(?:\.\d+)?)°$/);
  return m ? Number(m[1]) : null;
}

export default function checks(h: CheckHelpers): Checks {
  const { expectAnswer, onlyRight, close } = h;
  /** A rounded answer: the prompt's rounding must be the key's. */
  const rounded = (p: any, dp: number, want: number) => (p.decimalPlaces === dp ? expectAnswer(p, want) : `the prompt rounds to ${dp} places, the key has ${p.decimalPlaces}`);
  /** A non-whole answer must come with "Write it as a decimal." */
  const exact = (p: any, note: string | undefined, want: number) => {
    if (!Number.isInteger(Math.round(want * 1e9) / 1e9) && !note) return "a non-whole answer with no word on how to write it";
    return expectAnswer(p, want);
  };
  const piChoice = (p: any, want: number) => onlyRight(p, (c) => {
    const v = piCoef(c);
    return v !== null && close(v, want);
  });
  const degChoice = (p: any, want: number) => onlyRight(p, (c) => {
    const v = degrees(c);
    return v !== null && close(v, want);
  });

  return {
    "geo-circle-angles": (p) => {
      const t = p.prompt as string;
      let m;
      // Inscribed (viewing) angle from its arc.
      if ((m = t.match(/^You stand at ([A-Z]) on the edge of a round pond\. Posts ([A-Z]) and ([A-Z]) are on the edge too, and the arc from \2 to \3 that skips you measures (\d+)°\. How wide is your viewing angle ([A-Z])([A-Z])([A-Z]) \(an inscribed angle\), in degrees\?$/))) {
        if (m[6] !== m[1] || [m[5], m[7]].sort().join("") !== [m[2], m[3]].sort().join("")) return "the angle does not open onto the named arc";
        return expectAnswer(p, Number(m[4]) / 2);
      }
      // Arc from the viewing angle.
      if ((m = t.match(/^You stand at ([A-Z]) on the edge of a round pond\. Posts ([A-Z]) and ([A-Z]) are on the edge too, and your viewing angle ([A-Z])([A-Z])([A-Z]) \(an inscribed angle\) is (\d+)°\. How many degrees is the arc from \2 to \3 that skips you\?$/))) {
        if (m[5] !== m[1] || [m[4], m[6]].sort().join("") !== [m[2], m[3]].sort().join("")) return "the arc is not the one the angle opens onto";
        return expectAnswer(p, 2 * Number(m[7]));
      }
      // Central and inscribed angles on one arc.
      if ((m = t.match(/^A round stage has center O\. Spotlights at ([A-Z]) and ([A-Z]) and a camera at ([A-Z]) are on its edge\. (?:The camera's angle ([A-Z])([A-Z])([A-Z])|The angle ([A-Z])([A-Z])([A-Z]) at the center) measures (\d+)°\. What does (?:the camera's angle ([A-Z])([A-Z])([A-Z])|the angle ([A-Z])([A-Z])([A-Z]) at the center) measure\?$/))) {
        const x = Number(m[10]);
        const given = m[4] ? [m[4], m[5], m[6]] : [m[7], m[8], m[9]];
        const asked = m[11] ? [m[11], m[12], m[13]] : [m[14], m[15], m[16]];
        const givenCentral = !m[4];
        if (givenCentral === !m[11]) return "the question asks for the given angle";
        const ends = [m[1], m[2]].sort().join("");
        if ([given[0], given[2]].sort().join("") !== ends || [asked[0], asked[2]].sort().join("") !== ends) return "the two angles do not open onto the same arc";
        if (givenCentral ? given[1] !== "O" || asked[1] !== m[3] : asked[1] !== "O" || given[1] !== m[3]) return "the corners are not the center and the camera";
        // The central angle is twice the inscribed angle on the same arc.
        return degChoice(p, givenCentral ? x / 2 : 2 * x);
      }
      // An angle inscribed on a diameter.
      if ((m = t.match(/^([A-Z])([A-Z]) is a straight road through the center of a round park \(a diameter\)\. A fountain ([A-Z]) is on the park's edge\. Angle ([A-Z])([A-Z])([A-Z]) measures (\d+)°\. What does angle ([A-Z])([A-Z])([A-Z]) measure, in degrees\?$/))) {
        const [A, B, C] = [m[1], m[2], m[3]];
        const givenAt = m[5];
        const x = Number(m[7]);
        const askedAt = m[9];
        if (![A, B].includes(givenAt)) return "the given angle is not at an end of the diameter";
        const angleAt: Record<string, number> = { [C]: 90, [givenAt]: x, [givenAt === A ? B : A]: 90 - x };
        if (!(askedAt in angleAt)) return "the asked angle is not in the triangle";
        return expectAnswer(p, angleAt[askedAt]);
      }
      // Tangent and radius: the distance to the center, or the tangent segment.
      const TAN = "A straight path \\(line t\\) just touches a round fountain at P, which makes the path a tangent\\. ";
      if ((m = t.match(new RegExp(`^${TAN}The fountain's radius is (\\d+) (\\w+)\\. A bench Q on the path is (\\d+) \\2 from P\\. How far is Q from the center O\\?$`)))) {
        return expectAnswer(p, Math.hypot(Number(m[1]), Number(m[3])));
      }
      if ((m = t.match(new RegExp(`^${TAN}The fountain's radius is (\\d+) (\\w+)\\. A bench Q on the path is (\\d+) \\2 from the center O\\. How far is Q from P\\?$`)))) {
        const [hyp, r] = [Number(m[3]), Number(m[1])];
        if (hyp <= r) return "Q would be inside the circle";
        return expectAnswer(p, Math.sqrt(hyp * hyp - r * r));
      }
      if ((m = t.match(new RegExp(`^${TAN}O is the fountain's center and Q is on the path\\. Angle POQ is (\\d+)°\\. What is angle PQO, in degrees\\?$`)))) {
        return expectAnswer(p, 90 - Number(m[1]));
      }
      // Opposite angles of an inscribed quadrilateral.
      if ((m = t.match(/^A garden bed ([A-Z]{4}) has its four corners on the edge of a round pond \(an inscribed quadrilateral\)\. Angle ([A-Z]) is (\d+)° and angle ([A-Z]) is (\d+)°\. What is angle ([A-Z])\?$/))) {
        const L = m[1].split("");
        const known: Record<string, number> = { [m[2]]: Number(m[3]), [m[4]]: Number(m[5]) };
        const idx = L.indexOf(m[6]);
        if (idx < 0) return "the asked angle is not a corner";
        const opposite = L[(idx + 2) % 4];
        if (!(opposite in known)) return "the opposite angle is not given";
        return degChoice(p, 180 - known[opposite]);
      }
      return "unread";
    },

    "geo-arcs-sectors": (p) => {
      const t = p.prompt as string;
      let m;
      const D314 = " Use 3\\.14 for π and round to the nearest tenth\\.";
      const PIE = " Leave your answer in terms of π\\.";
      /** The radius and angle of an arc-length question, whichever situation it is set in. */
      const arcFacts = (tail: string): [number, number] | null => {
        const forms: [string, number, number][] = [
          ["A circle has a radius of (\\d+) \\w+\\. How long is the arc \\(a piece of its edge\\) cut off by a central angle \\(corner at the center\\) of (\\d+)°\\?", 1, 2],
          ["A round pizza has a radius of (\\d+) inches\\. A slice has a (\\d+)° point at the center\\. How long is the crust edge of the slice \\(its arc\\), in inches\\?", 1, 2],
          ["A Ferris wheel has a radius of (\\d+) feet\\. A rider goes around through (\\d+)° of the circle \\(a central angle\\)\\. How far does the rider travel, in feet\\?", 1, 2],
          ["A curve of a circular running track has a radius of (\\d+) meters and spans a central angle \\(corner at the center\\) of (\\d+)°\\. How long is the curve, in meters\\?", 1, 2],
        ];
        for (const [f, ri, ai] of forms) {
          const k = t.match(new RegExp(`^${f}${tail}$`));
          if (k) return [Number(k[ri]), Number(k[ai])];
        }
        return null;
      };
      /** The radius and angle of a sector-area question, whichever situation it is set in. */
      const areaFacts = (tail: string): [number, number] | null => {
        const forms: [string, number, number][] = [
          ["A circle has a radius of (\\d+) \\w+\\. What is the area of the sector \\(a slice of the circle\\) with a central angle \\(corner at the center\\) of (\\d+)°\\?", 1, 2],
          ["A round pizza has a radius of (\\d+) inches\\. [A-Z][a-z]+ cuts a slice with a (\\d+)° angle at the center\\. What is the area of the slice, in square inches\\?", 1, 2],
          ["A lawn sprinkler sprays water (\\d+) feet out and turns through (\\d+)°\\. How much lawn does it water, in square feet\\?", 1, 2],
          ["A round garden has a radius of (\\d+) feet\\. A path splits it so one bed has a (\\d+)° angle at the center\\. What is that bed's area, in square feet\\?", 1, 2],
        ];
        for (const [f, ri, ai] of forms) {
          const k = t.match(new RegExp(`^${f}${tail}$`));
          if (k) return [Number(k[ri]), Number(k[ai])];
        }
        return null;
      };
      let f: [number, number] | null;
      if ((f = arcFacts(D314))) return rounded(p, 1, (f[1] / 360) * 2 * 3.14 * f[0]);
      if ((f = areaFacts(D314))) return rounded(p, 1, (f[1] / 360) * 3.14 * f[0] ** 2);
      if ((f = arcFacts(PIE))) return piChoice(p, (f[1] / 360) * 2 * f[0]);
      if ((f = areaFacts(PIE))) return piChoice(p, (f[1] / 360) * f[0] ** 2);
      if ((m = t.match(/^The minute hand of a clock is (\d+) cm long\. How far does its tip travel in (\d+) minutes\? Use 3\.14 for π and round to the nearest tenth\.$/))) {
        // 60 minutes is one full turn.
        return rounded(p, 1, (Number(m[2]) / 60) * 2 * 3.14 * Number(m[1]));
      }
      // The central angle back from an arc length.
      const arcBack = [
        /^An arc \(a piece of a circle's edge\) of a circle with a radius of (\d+) \w+ is (\S+) \w+ long\. What central angle \(corner at the center\) cuts it off, in degrees\?$/,
        /^A pizza has a radius of (\d+) inches\. One slice's crust edge \(its arc\) is (\S+) inches long\. What angle does the slice make at the center, in degrees\?$/,
        /^A Ferris wheel has a radius of (\d+) feet\. A rider travels (\S+) feet along the circle\. Through how many degrees at the center did the rider turn\?$/,
      ];
      for (const re of arcBack) {
        if ((m = t.match(re))) {
          const k = piCoef(m[2]);
          if (k === null) return "could not read the arc length";
          return expectAnswer(p, (k / (2 * Number(m[1]))) * 360);
        }
      }
      // The central angle back from a sector area.
      const areaBack = [
        /^A sector \(a slice of a circle\) of a circle with a radius of (\d+) \w+ has an area of (\S+) square \w+\. What is its central angle \(corner at the center\), in degrees\?$/,
        /^A pizza has a radius of (\d+) inches\. One slice covers (\S+) square inches\. What angle does the slice make at the center, in degrees\?$/,
        /^A lawn sprinkler sprays water (\d+) feet out and waters (\S+) square feet of lawn\. Through how many degrees does it turn\?$/,
      ];
      for (const re of areaBack) {
        if ((m = t.match(re))) {
          const k = piCoef(m[2]);
          if (k === null) return "could not read the area";
          return expectAnswer(p, (k / Number(m[1]) ** 2) * 360);
        }
      }
      // The radius back from an arc length: arc = (angle/360) · 2πr.
      const radiusBack = [
        /^A sector \(a slice of a circle\) has a central angle of (\d+)° and an arc length of (\S+) \w+\. What is the radius of the circle, in \w+\?$/,
        /^A pizza slice has a (\d+)° angle at the center and a crust edge \(its arc\) (\S+) inches long\. What is the pizza's radius, in inches\?$/,
        /^A curve of a circular running track spans a central angle of (\d+)° and is (\S+) meters long\. What is the track's radius, in meters\?$/,
      ];
      for (const re of radiusBack) {
        if ((m = t.match(re))) {
          const k = piCoef(m[2]);
          if (k === null) return "could not read the arc length";
          return expectAnswer(p, (k * 360) / (2 * Number(m[1])));
        }
      }
      return "unread";
    },

    "geo-radians": (p) => {
      const t = p.prompt as string;
      let m;
      const HALF = "A half turn is 180°, which is π radians\\.";
      const HALF2 = "A half turn is π radians, which is 180°\\.";
      if ((m = t.match(new RegExp(`^Convert (\\d+)° to radians, another unit for angles\\. ${HALF} Leave your answer in terms of π\\.$`)))) return piChoice(p, Number(m[1]) / 180);
      if ((m = t.match(new RegExp(`^Convert (\\d+)° to radians\\. ${HALF} Use 3\\.14 for π and round to the nearest hundredth\\.$`)))) return rounded(p, 2, (Number(m[1]) * 3.14) / 180);
      if ((m = t.match(new RegExp(`^Convert (\\d+(?:\\.\\d+)?) radians to degrees\\. ${HALF2} Use 3\\.14 for π and round to the nearest tenth\\.$`)))) return rounded(p, 1, (Number(m[1]) * 180) / 3.14);
      if ((m = t.match(new RegExp(`^Convert (\\S+) radians to degrees\\. ${HALF2}$`)))) {
        const k = piCoef(m[1]);
        if (k === null) return "could not read the angle";
        return expectAnswer(p, k * 180);
      }
      const DEC = "( Write it as a decimal\\.)?";
      // The angle as arc length over radius.
      if ((m = t.match(new RegExp(`^A pizza has a radius of (\\d+) inches\\. A slice's crust edge \\(its arc\\) is (\\d+) inches long\\. What is the slice's angle at the center, in radians \\(how many radius lengths the arc is\\)\\?${DEC}$`)))) {
        return exact(p, m[3], Number(m[2]) / Number(m[1]));
      }
      if ((m = t.match(new RegExp(`^A Ferris wheel has a radius of (\\d+) feet\\. A rider travels (\\d+) feet along the circle\\. What angle at the center did the rider turn through, in radians \\(how many radius lengths the arc is\\)\\?${DEC}$`)))) {
        return exact(p, m[3], Number(m[2]) / Number(m[1]));
      }
      // Arc length from a radian angle.
      if ((m = t.match(new RegExp(`^A Ferris wheel has a radius of (\\d+) feet\\. A rider turns through (\\d+(?:\\.\\d+)?) radians around the center\\. How far does the rider travel, in feet\\?${DEC}$`)))) {
        return exact(p, m[3], Number(m[1]) * Number(m[2]));
      }
      if ((m = t.match(new RegExp(`^A runner goes around a circular track with a radius of (\\d+) meters, turning (\\d+(?:\\.\\d+)?) radians around the center\\. How far does she run, in meters\\?${DEC}$`)))) {
        return exact(p, m[3], Number(m[1]) * Number(m[2]));
      }
      // The radius back from an arc and a radian angle.
      if ((m = t.match(/^A rider on a Ferris wheel turns through (\d+(?:\.\d+)?) radians around the center and travels (\d+(?:\.\d+)?) feet along the circle\. What is the wheel's radius, in feet\?$/))) {
        return exact(p, undefined, Number(m[2]) / Number(m[1]));
      }
      if ((m = t.match(/^A runner turns (\d+(?:\.\d+)?) radians around the center of a circular track and runs (\d+(?:\.\d+)?) meters\. What is the track's radius, in meters\?$/))) {
        return exact(p, undefined, Number(m[2]) / Number(m[1]));
      }
      // Arc length with the angle a multiple of π.
      if ((m = t.match(/^A Ferris wheel has a radius of (\d+) feet\. A rider turns through (\S+) radians around the center\. How far does the rider travel, in feet\? Leave your answer in terms of π\.$/))) {
        const k = piCoef(m[2]);
        if (k === null) return "could not read the angle";
        return piChoice(p, Number(m[1]) * k);
      }
      if ((m = t.match(/^The minute hand of a clock is (\d+) cm long\. Its tip sweeps through (\S+) radians\. How far does the tip travel, in cm\? Leave your answer in terms of π\.$/))) {
        const k = piCoef(m[2]);
        if (k === null) return "could not read the angle";
        return piChoice(p, Number(m[1]) * k);
      }
      // Sector area, (1/2) r² θ.
      if ((m = t.match(new RegExp(`^A lawn sprinkler sprays water (\\d+) feet out and sweeps through (\\d+(?:\\.\\d+)?) radians\\. How much lawn does it water, in square feet\\?${DEC}$`)))) {
        return exact(p, m[3], 0.5 * Number(m[1]) ** 2 * Number(m[2]));
      }
      if ((m = t.match(new RegExp(`^A pizza has a radius of (\\d+) inches\\. A slice has a central angle of (\\d+(?:\\.\\d+)?) radians\\. What is the slice's area, in square inches\\?${DEC}$`)))) {
        return exact(p, m[3], 0.5 * Number(m[1]) ** 2 * Number(m[2]));
      }
      return "unread";
    },
  };
}
