import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-congruence.extras";

/** IM Geometry Unit 2: Congruence. */
export const unit: Unit = {
  id: "geo-congruence",
  number: 2,
  title: "Congruence",
  description: "Prove triangles congruent from a few matching parts, then use those facts to find angles and sides in triangles and parallelograms.",
  icon: "",
  skills: [
    {
      id: "geo-congruence-criteria",
      title: "Triangle Congruence Criteria",
      description: "Decide which matching parts prove two triangles congruent (SSS, SAS, ASA, AAS, HL) and read matching parts from a congruence statement.",
      learningGoal: "Name the criterion that proves two triangles congruent, spot when the parts are not enough, and use △ABC ≅ △DEF to match sides and angles.",
      keyIdea: "Three well-chosen matching parts fix a triangle: SSS, SAS, ASA, AAS, or HL for right triangles. Where the angle sits matters, and SSA or AAA prove nothing. In △ABC ≅ △DEF the letters match in order.",
      video: videoFor(VIDEOS, "geo-congruence-criteria"),
      problems: [
        {
          id: "geo-congruence-p1",
          type: "multiple-choice",
          prompt: "Two roof braces are △ABC and △DEF. Measured parts: AB = DE, ∠A = ∠D, and AC = DF. Which criterion, if any, proves the braces congruent (same size and shape)?",
          hint: "Two sides and one angle are given. Check whether the angle sits between the two sides.",
          answer: "SAS",
          choices: ["SAS", "SSS", "ASA", "Not enough information"],
          traps: [
            { value: "SSS", why: "Only two pairs of sides are given. The third part is an angle.", step: 0 },
            { value: "ASA", why: "Only one pair of angles is given, and ASA needs two.", step: 0 },
            { value: "Not enough information", why: "Look at where ∠A sits. An angle between the two given sides is enough.", step: 1 },
          ],
          explanation: "the matching parts: AB = DE, ∠A = ∠D, and AC = DF → ∠A is made by the sides AB and AC, so the angle sits between the two given sides → so the criterion is SAS",
        },
        {
          id: "geo-congruence-p2",
          type: "numeric",
          prompt: "△JKL ≅ △PMN means the triangles are congruent, and the letters match up in order. ∠J = 52° and ∠K = 71°. What is the measure of ∠N, in degrees?",
          hint: "Line up the letters in order: J with P, K with M, L with N. Matching angles are equal, and a triangle's angles add to 180°.",
          answer: 57,
          traps: [
            { value: 52, why: "∠J matches ∠P, a different angle than ∠N. Line up the letters by position.", step: 1 },
            { value: 71, why: "∠K matches ∠M, a different angle than ∠N. Line up the letters by position.", step: 1 },
            { value: 128, why: "All three angles of the triangle add to 180°, so subtract both known angles.", step: 2 },
          ],
          explanation: "J ↔ P, K ↔ M, L ↔ N → ∠N matches ∠L, the angle left over in △JKL → ∠L = 180° − 52° − 71° = 57°, so ∠N = 57°",
        },
      ],
    },
    {
      id: "geo-triangle-properties",
      title: "Properties of Triangles",
      description: "Use isosceles base angles, the triangle inequality, and the exterior angle theorem to find angles, sides and x.",
      learningGoal: "Find angles in isosceles triangles, decide which third sides can close a triangle, and use an exterior angle to solve for unknowns.",
      keyIdea: "Equal sides sit across from equal angles. Any side must be shorter than the other two added and longer than their difference. An exterior angle equals the two far inside angles added together.",
      video: videoFor(VIDEOS, "geo-triangle-properties"),
      problems: [
        {
          id: "geo-congruence-p3",
          type: "numeric",
          prompt: "A sail is shaped like isosceles △ABC (two equal sides). AB = AC and ∠A = 36°. What is the measure of ∠B, in degrees?",
          hint: "AB = AC, so the angles across from them, ∠C and ∠B, are equal. They share what is left of 180° after ∠A.",
          answer: 72,
          traps: [
            { value: 144, why: "Those degrees are shared by two equal base angles. Split them in half.", step: 2 },
            { value: 36, why: "∠B matches the other base angle, ∠C, and ∠A is the odd one out.", step: 0 },
          ],
          explanation: "AB = AC, so the angles across from these sides, ∠C and ∠B, are equal → ∠B + ∠C = 180° − 36° = 144° → ∠B = 144° ÷ 2 = 72°",
        },
        {
          id: "geo-congruence-p4",
          type: "multiple-choice",
          prompt: "Two sides of a triangle are 4 and 10 units long. Which could be the length of the third side?",
          hint: "The third side must be longer than the difference of the two sides and shorter than their sum.",
          answer: "9",
          choices: ["9", "6", "14", "15"],
          traps: [
            { value: "6", why: "With 6, the shorter sides only just reach along the longest one, so the triangle would lie flat.", step: 0 },
            { value: "14", why: "With 14, the two given sides only just reach across, so the triangle would lie flat.", step: 1 },
            { value: "15", why: "15 is longer than the other two sides put together, so they cannot reach across it.", step: 1 },
          ],
          explanation: "the third side must be longer than 10 − 4 = 6 → and shorter than 10 + 4 = 14 → so it must be between 6 and 14, and equal to neither",
        },
      ],
    },
    {
      id: "geo-quadrilaterals",
      title: "Parallelograms and Other Quadrilaterals",
      description: "Use the side, angle and diagonal facts of parallelograms, rectangles, rhombuses and squares to find measures and name shapes.",
      learningGoal: "Solve for sides, angles and x in parallelograms, rectangles and rhombuses, and tell which shape always has a given property.",
      keyIdea: "Every parallelogram has equal opposite sides and angles, consecutive angles adding to 180°, and diagonals that bisect each other. A rectangle adds equal diagonals, a rhombus adds perpendicular diagonals, and a square has it all.",
      video: videoFor(VIDEOS, "geo-quadrilaterals"),
      problems: [
        {
          id: "geo-congruence-p5",
          type: "numeric",
          prompt: "A folding gate panel is shaped like parallelogram ABCD (opposite sides parallel). ∠A = (2x + 30)° and ∠B = (4x + 6)°. Find x.",
          hint: "∠A and ∠B are next to each other, so they add to 180°.",
          answer: 24,
          traps: [
            { value: 12, why: "∠A and ∠B are next to each other, so they add to 180°.", step: 0 },
            { value: 36, why: "A number that moves across the equals sign changes sign. Subtract it from both sides.", step: 2 },
          ],
          explanation: "∠A and ∠B are consecutive angles, so they add to 180°: (2x + 30) + (4x + 6) = 180 → combine like terms: 6x + 36 = 180 → collect the x terms on one side: 6x = 144, so x = 144 ÷ 6 = 24",
        },
        {
          id: "geo-congruence-p6",
          type: "multiple-choice",
          prompt: "Which statement is always true for every rhombus?",
          hint: "A rhombus is a parallelogram with four equal sides, so it has every parallelogram property plus perpendicular diagonals that bisect its angles.",
          answer: "The diagonals are perpendicular.",
          choices: ["The diagonals are perpendicular.", "The diagonals are equal in length.", "All four angles are right angles.", "Exactly one pair of sides is parallel."],
          traps: [
            { value: "The diagonals are equal in length.", why: "That is always true only for a rectangle and a square. A rhombus can be drawn where it fails.", step: 1 },
            { value: "All four angles are right angles.", why: "That is always true only for a rectangle and a square. A rhombus can be drawn where it fails.", step: 1 },
            { value: "Exactly one pair of sides is parallel.", why: "A rhombus has two pairs of parallel sides.", step: 1 },
          ],
          explanation: "a rhombus is a parallelogram with four equal sides, so it also has perpendicular diagonals that bisect its angles → check each statement against that list → the one that always holds: The diagonals are perpendicular.",
        },
      ],
    },
  ],
};
