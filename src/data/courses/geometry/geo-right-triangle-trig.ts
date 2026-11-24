import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-right-triangle-trig.extras";

/** IM Geometry Unit 4: Right Triangle Trigonometry. */
export const unit: Unit = {
  id: "geo-right-triangle-trig",
  number: 4,
  title: "Right Triangle Trigonometry",
  description: "Use the fixed side ratios of right triangles, sine, cosine and tangent, to find missing sides and angles.",
  icon: "",
  skills: [
    {
      id: "geo-special-right-triangles",
      title: "Special Right Triangles",
      description: "Find missing sides of 45-45-90 and 30-60-90 triangles from one side, with exact answers.",
      learningGoal: "Use the side ratios 1 : 1 : √2 and 1 : √3 : 2 to find any side of a special right triangle from one side.",
      keyIdea: "Every 45-45-90 triangle has sides in the ratio 1 : 1 : √2, and every 30-60-90 triangle has sides in the ratio 1 : √3 : 2, shortest side first.",
      video: videoFor(VIDEOS, "geo-special-right-triangles"),
      problems: [
        {
          id: "geo-right-triangle-trig-p1",
          type: "multiple-choice",
          prompt: "A right triangle has two 45° angles, and each leg is 4 cm long. How long is the hypotenuse (the longest side), in cm?",
          hint: "A 45-45-90 triangle has sides in the ratio 1 : 1 : √2. Multiply a leg by √2.",
          answer: "4√2",
          choices: ["4√2", "8", "4√3", "4"],
          traps: [
            { value: "8", why: "Doubling a side is the 30-60-90 rule for the hypotenuse. With two 45° angles the multiplier is √2.", step: 1 },
            { value: "4√3", why: "√3 belongs to the 30-60-90 triangle. A 45-45-90 triangle uses √2.", step: 1 },
            { value: "4", why: "The hypotenuse is the longest side, so it is longer than a leg.", step: 2 },
          ],
          explanation: "the two 45° angles make the legs equal, both 4 cm → in a 45-45-90 triangle, hypotenuse = leg × √2 → hypotenuse = 4 × √2 = 4√2 cm",
        },
        {
          id: "geo-right-triangle-trig-p2",
          type: "numeric",
          prompt: "In a 30-60-90 triangle, the hypotenuse (the longest side) is 18 ft long. How long is the shorter leg (across from the 30° angle), in ft?",
          hint: "The hypotenuse is twice the shorter leg, so halve it.",
          answer: 9,
          traps: [
            { value: 36, why: "The shorter leg is smaller than the hypotenuse. Halve it instead of doubling.", step: 1 },
            { value: 18, why: "The hypotenuse is the longest side, so the shorter leg must be less.", step: 1 },
          ],
          explanation: "a 30-60-90 triangle has sides in the ratio 1 : √3 : 2 → the shorter leg is half the hypotenuse → shorter leg = 18 ÷ 2 = 9 ft",
        },
      ],
    },
    {
      id: "geo-trig-ratios",
      title: "Sine, Cosine and Tangent",
      description: "Name the opposite, adjacent and hypotenuse from an angle and write sine, cosine and tangent as fractions.",
      learningGoal: "Write sin, cos and tan of an acute angle from the sides of a right triangle, and use sin A = cos B for the two acute angles.",
      keyIdea: "From an acute angle: sin = opposite / hypotenuse, cos = adjacent / hypotenuse, tan = opposite / adjacent. The side opposite one acute angle is adjacent to the other, so sin A = cos B.",
      video: videoFor(VIDEOS, "geo-trig-ratios"),
      problems: [
        {
          id: "geo-right-triangle-trig-p3",
          type: "multiple-choice",
          prompt: "Ladder AB leans on a wall, foot A, top B. C is the ground below B. AC = 8, BC = 6, AB = 10 (ft). What is sin A (side across from A ÷ hypotenuse, the longest side)?",
          hint: "Stand at angle A. sin A = opposite / hypotenuse. The hypotenuse is across from the right angle.",
          answer: "3/5",
          choices: ["3/5", "4/5", "3/4", "5/3"],
          traps: [
            { value: "4/5", why: "That is cos A, which is adjacent / hypotenuse. sin is opposite / hypotenuse.", step: 2 },
            { value: "3/4", why: "That is tan A, which is opposite / adjacent. sin is opposite / hypotenuse.", step: 2 },
            { value: "5/3", why: "The fraction is upside down. sin A = opposite / hypotenuse.", step: 2 },
          ],
          explanation: "the hypotenuse is AB = 10, the side across from the right angle C → from angle A: the opposite side is BC = 6 and the adjacent side is AC = 8 → sin A = opposite / hypotenuse = 6/10 → 6/10 = 3/5 in lowest terms",
        },
        {
          id: "geo-right-triangle-trig-p4",
          type: "numeric",
          prompt: "sin 20° = cos x°, where x is between 0 and 90 (sine and cosine are side ratios in a right triangle). What is x?",
          hint: "The sine of an angle equals the cosine of its complement. The two acute angles of a right triangle add to 90°.",
          answer: 70,
          traps: [
            { value: 20, why: "sin and cos are different ratios, so the same angle only works at 45°.", step: 1 },
            { value: 160, why: "Complementary angles add to 90°, not 180°.", step: 2 },
          ],
          explanation: "in a right triangle with acute angles 20° and x°, the side opposite one angle is adjacent to the other → so sin 20° = cos of the other acute angle → the two acute angles add to 90°: x = 90 − 20 = 70",
        },
      ],
    },
    {
      id: "geo-solving-right-triangles",
      title: "Solving Right Triangles",
      description: "Find missing sides with sine, cosine or tangent and missing angles with the inverse keys, including angle of elevation and depression stories.",
      learningGoal: "Pick the ratio that links what you know to what you want, solve for a side to the nearest tenth or an angle to the nearest degree.",
      keyIdea: "Name the two sides you care about from the angle, pick the ratio that uses both, then multiply or divide for a side, or use sin⁻¹, cos⁻¹ or tan⁻¹ for an angle.",
      video: videoFor(VIDEOS, "geo-solving-right-triangles"),
      problems: [
        {
          id: "geo-right-triangle-trig-p5",
          type: "numeric",
          prompt: "In right triangle ABC with the right angle at C, angle A = 30° and AB = 14. Find BC. Round to the nearest tenth.",
          hint: "From angle A, BC is opposite and AB is the hypotenuse. Use sine.",
          answer: 7,
          decimalPlaces: 1,
          traps: [
            { value: 12.1, why: "From angle A, BC is the opposite side, so the ratio is sin.", step: 0 },
            { value: 28, why: "BC is a leg, so it is shorter than the hypotenuse. Multiply by sin 30° instead of dividing.", step: 2 },
          ],
          explanation: "from angle A: BC is the opposite side and AB = 14 is the hypotenuse, so use sin → sin 30° = BC / 14 → BC = 14 × sin 30° = 14 × 0.5 = 7 → rounded to the nearest tenth, BC = 7.0",
        },
        {
          id: "geo-right-triangle-trig-p6",
          type: "numeric",
          prompt: "A ramp rises 2 feet over a level distance of 24 feet. What angle does the ramp make with the ground? Round to the nearest degree.",
          hint: "The rise is opposite the angle and the level distance is adjacent, so use the inverse tangent.",
          answer: 5,
          decimalPlaces: 0,
          traps: [
            { value: 85, why: "That is the angle at the top of the ramp. The question asks for the angle with the ground.", step: 0 },
          ],
          explanation: "the rise 2 ft is opposite the angle and the level distance 24 ft is adjacent → tan θ = 2/24 → θ = tan⁻¹(2/24) ≈ 4.76° → rounded to the nearest degree, about 5°",
        },
      ],
    },
  ],
};
