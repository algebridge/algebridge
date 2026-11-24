import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-circles.extras";

/** IM Geometry Unit 7: Circles. Scope and order follow IM; every problem and explanation is our own. */
export const unit: Unit = {
  id: "geo-circles",
  number: 7,
  title: "Circles",
  description: "Find angles, arcs, sectors and radian measures in circles from how central angles, inscribed angles and tangents are linked.",
  icon: "",
  skills: [
    {
      id: "geo-circle-angles",
      title: "Central and Inscribed Angles",
      description: "Use central angles, inscribed angles, diameters, tangents and inscribed quadrilaterals to find missing angles and lengths.",
      learningGoal: "Find a missing angle or arc from the rule that links it to another one, and use a tangent's right angle to find a missing length.",
      keyIdea: "A central angle equals its arc, and an inscribed angle is half its arc. So an angle on a diameter is 90°, a tangent meets the radius at 90°, and opposite angles of an inscribed quadrilateral add to 180°.",
      video: videoFor(VIDEOS, "geo-circle-angles"),
      problems: [
        {
          id: "geo-circles-p1",
          type: "numeric",
          prompt: "Points A, B and C lie on a circle. Arc AC, the arc that does not contain B, measures 96°. What is the measure of inscribed angle ABC, in degrees?",
          hint: "The corner of angle ABC is on the circle, so it is an inscribed angle. It is half of the arc it opens onto.",
          answer: 48,
          traps: [
            { value: 96, why: "That is the arc itself. Only a central angle, with its corner at the center, equals its arc.", step: 1 },
            { value: 192, why: "Doubling goes the other way: the arc is twice the inscribed angle.", step: 1 },
            { value: 132, why: "That is half of the other arc, the one through B.", step: 0 },
          ],
          explanation: "inscribed angle ABC opens onto arc AC, which measures 96° → an inscribed angle is half of its arc: 96° ÷ 2 → angle ABC = 48°",
        },
        {
          id: "geo-circles-p2",
          type: "multiple-choice",
          prompt: "Quadrilateral ABCD is inscribed in a circle. Angle A measures 73° and angle B measures 104°. What is the measure of angle C?",
          hint: "Find the angle across from C. In a quadrilateral inscribed in a circle, opposite angles add to 180°.",
          answer: "107°",
          choices: ["107°", "73°", "76°", "183°"],
          traps: [
            { value: "73°", why: "Opposite angles of an inscribed quadrilateral are supplementary, not equal.", step: 1 },
            { value: "76°", why: "Angle C is across from angle A. Angle B is next to it, not its partner.", step: 0 },
            { value: "183°", why: "That is angles C and D together. Pair angle C with the angle opposite it.", step: 2 },
          ],
          explanation: "angle C is opposite angle A in quadrilateral ABCD → opposite angles of a quadrilateral inscribed in a circle add to 180° → angle C = 180° − 73° = 107°",
        },
      ],
    },
    {
      id: "geo-arcs-sectors",
      title: "Arc Length and Sector Area",
      description: "Find arc lengths and sector areas as a fraction of the whole circle, and work back to the angle or the radius.",
      learningGoal: "Find an arc length or a sector area from the radius and a central angle in degrees, in terms of π or with 3.14, and work back to the angle or radius.",
      keyIdea: "A central angle of n° takes n/360 of the circle. The arc is n/360 of the circumference 2πr, and the sector is n/360 of the area πr².",
      video: videoFor(VIDEOS, "geo-arcs-sectors"),
      problems: [
        {
          id: "geo-circles-p3",
          type: "multiple-choice",
          prompt: "A circle has a radius of 6 cm. What is the length of the arc cut off by a central angle of 80°? Leave your answer in terms of π.",
          hint: "The circumference is 2πr = 12π. The arc is 80/360 of it.",
          answer: "8π/3",
          choices: ["8π/3", "8π", "4π/3", "12π"],
          traps: [
            { value: "8π", why: "That uses πr², the area. An arc is part of the circumference, 2πr.", step: 1 },
            { value: "4π/3", why: "The circumference is 2πr. The 2 is missing.", step: 1 },
            { value: "12π", why: "That is the whole circumference. The arc is only 2/9 of it.", step: 2 },
          ],
          explanation: "the arc is 80/360 = 2/9 of the circle → circumference = 2π × 6 = 12π → arc = 2/9 × 12π = 8π/3",
        },
        {
          id: "geo-circles-p4",
          type: "numeric",
          prompt: "A circle has a radius of 10 cm. Find the area of a sector with a central angle of 72°. Use 3.14 for π and round to the nearest tenth.",
          hint: "The sector is 72/360 of the whole circle. Find the area πr², then take that fraction of it.",
          answer: 62.8,
          decimalPlaces: 1,
          traps: [
            { value: 12.6, why: "That uses 2πr, the circumference. Area uses πr².", step: 1 },
            { value: 314, why: "That is the area of the whole circle. The sector is only 1/5 of it.", step: 0 },
            { value: 251.2, why: "Square the radius, not the diameter.", step: 1 },
          ],
          explanation: "the sector is 72/360 = 1/5 of the circle → whole area: 3.14 × 10² = 314 → sector = 72/360 × 314 = 62.8 → rounded to the nearest tenth: 62.8 square cm",
        },
      ],
    },
    {
      id: "geo-radians",
      title: "Radian Measure",
      description: "Measure an angle in radians as arc length over radius, convert between degrees and radians, and use s = rθ and (1/2)r²θ.",
      learningGoal: "Convert between degrees and radians, find a radian measure as arc over radius, and find arc lengths and sector areas with the angle in radians.",
      keyIdea: "One radian is the angle whose arc is exactly one radius long, so θ = s/r. A half turn is π radians, the same as 180°.",
      video: videoFor(VIDEOS, "geo-radians"),
      problems: [
        {
          id: "geo-circles-p5",
          type: "multiple-choice",
          prompt: "Convert 150° to radians. Leave your answer in terms of π.",
          hint: "180° is π radians, so multiply by π/180 and reduce: 150π/180.",
          answer: "5π/6",
          choices: ["5π/6", "5π/12", "6π/5", "5π/3"],
          traps: [
            { value: "5π/12", why: "A half turn, 180°, is π radians. The full turn 360° is 2π.", step: 0 },
            { value: "6π/5", why: "That fraction is upside down. Degrees times π/180 puts the degrees on top.", step: 1 },
            { value: "5π/3", why: "π radians is 180°, so divide by 180 once, without doubling.", step: 0 },
          ],
          explanation: "180° = π radians, so multiply the degrees by π/180 → 150 × π/180 = 150π/180 → reduce the fraction: 5π/6",
        },
        {
          id: "geo-circles-p6",
          type: "numeric",
          prompt: "A central angle of 1.5 radians sits in a circle with a radius of 6 cm. How long is the arc it cuts off, in cm?",
          hint: "With the angle in radians, arc length is radius times angle: s = rθ.",
          answer: 9,
          traps: [
            { value: 28.3, why: "The angle is already in radians, so no π goes in: s = rθ.", step: 0 },
            { value: 4, why: "Multiply the radius by the angle; do not divide.", step: 1 },
            { value: 18, why: "s = rθ uses the radius, not the diameter.", step: 1 },
          ],
          explanation: "with θ in radians, arc length s = rθ → s = 6 × 1.5 → s = 9 cm",
        },
      ],
    },
  ],
};
