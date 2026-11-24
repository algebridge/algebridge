import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-pythagorean.extras";

/** IM Grade 8 Unit 8: Pythagorean Theorem and Irrational Numbers (scope and order only; every problem is our own). */
export const unit: Unit = {
  id: "pa-pythagorean",
  number: 8,
  title: "Pythagorean Theorem & Irrational Numbers",
  description: "Meet square roots, cube roots and irrational numbers, then use a² + b² = c² to find lengths, distances and right angles.",
  icon: "",
  skills: [
    {
      id: "pa-roots-irrationals",
      title: "Square Roots, Cube Roots & Irrationals",
      description: "Find square and cube roots, solve x² = p and x³ = p, estimate a root between two whole numbers, and tell rational from irrational.",
      learningGoal: "Evaluate square and cube roots, solve x² = p and x³ = p, place √n between two whole numbers, and write a repeating decimal as a fraction.",
      keyIdea: "√n is the positive number whose square is n, and ∛n is the number whose cube is n. When n is not a perfect square, √n is irrational: its decimal never stops or repeats.",
      video: videoFor(VIDEOS, "pa-roots-irrationals"),
      problems: [
        {
          id: "pa-pythagorean-p1",
          type: "multiple-choice",
          prompt: "√40 is between which two whole numbers?",
          hint: "Find the perfect squares just below and just above 40.",
          answer: "6 and 7",
          choices: ["5 and 6", "6 and 7", "20 and 21", "7 and 8"],
          traps: [
            { value: "5 and 6", why: "6² = 36, which is still less than 40, so √40 is more than 6.", step: 1 },
            { value: "7 and 8", why: "7² = 49, which is already more than 40, so √40 is less than 7.", step: 1 },
            { value: "20 and 21", why: "A square root is not half the number. Compare the number with perfect squares.", step: 0 },
          ],
          explanation: "perfect squares near 40: 6² = 36 and 7² = 49 → 36 < 40 < 49 → so 6 < √40 < 7",
        },
        {
          id: "pa-pythagorean-p2",
          type: "multiple-choice",
          prompt: "The decimal 0.181818... repeats 18 forever. Write it as a fraction in lowest terms.",
          hint: "Call it x. Multiply by 100 to shift one full repeat, then subtract x so the endless part cancels.",
          answer: "2/11",
          choices: ["2/11", "9/50", "2/111", "1/18"],
          traps: [
            { value: "9/50", why: "9/50 is a decimal that stops. A repeating decimal ends up over 9s, not over 10s.", step: 2 },
            { value: "2/111", why: "18 repeats in a block of 2 digits, so shift by 100, which leaves 99x.", step: 1 },
            { value: "1/18", why: "The repeating digits go on top of the fraction, over the 9s.", step: 3 },
          ],
          explanation: "let x = 0.181818... → 100x = 18.1818..., moving the point past one full repeat → 100x − x = 18, because the repeating tails cancel, so 99x = 18 → x = 18/99 = 2/11",
        },
      ],
    },
    {
      id: "pa-pythagorean-theorem",
      title: "The Pythagorean Theorem",
      description: "Use a² + b² = c² to find a missing side of a right triangle, in plain triangles and in ladders, screens and ramps.",
      learningGoal: "Find the hypotenuse or a leg of a right triangle, as an exact root, a whole number, or rounded to a tenth.",
      keyIdea: "In a right triangle the squares on the two legs add up to the square on the hypotenuse: a² + b² = c². Add the squares to find the hypotenuse, subtract them to find a leg, then take the square root.",
      video: videoFor(VIDEOS, "pa-pythagorean-theorem"),
      problems: [
        {
          id: "pa-pythagorean-p3",
          type: "numeric",
          prompt: "A rectangular garden is 6 m long and 8 m wide. How long is the path straight across it, corner to corner?",
          hint: "Square the two sides that meet at the right angle, add the squares, then take the square root of the sum.",
          answer: 10,
          traps: [
            { value: 14, why: "The legs are not added. Their squares are added, and then you take the square root.", step: 0 },
            { value: 100, why: "100 is the hypotenuse squared. Take its square root.", step: 2 },
            { value: 5.3, why: "The squares of the legs are added to make the hypotenuse squared, not subtracted.", step: 1 },
          ],
          explanation: "a² + b² = c², with c the longest side, across from the right angle → 6² + 8² = 36 + 64 = 100 → c² = 100, so c = √100 = 10",
        },
        {
          id: "pa-pythagorean-p4",
          type: "numeric",
          prompt: "A 13-foot ladder leans against a wall with its base 5 feet from the wall. How high up the wall does the ladder reach?",
          hint: "The wall, the ground and the ladder make a right triangle. The ladder is the hypotenuse.",
          answer: 12,
          traps: [
            { value: 8, why: "The lengths are not subtracted. Subtract their squares, then take the square root.", step: 2 },
            { value: 13.9, why: "The ladder is the longest side, so the height must be shorter than it. Subtract the squares.", step: 2 },
            { value: 144, why: "144 is the height squared. Take its square root.", step: 3 },
          ],
          explanation: "the ladder (13 ft) is the hypotenuse; the ground distance (5 ft) and the height h are the legs → 5² + h² = 13² → h² = 169 − 25 = 144 → h = √144 = 12 feet",
        },
      ],
    },
    {
      id: "pa-pythagorean-applications",
      title: "Distance and the Converse",
      description: "Find the distance between two points, test whether three sides make a right triangle, and find the diagonal of a box.",
      learningGoal: "Use the Pythagorean Theorem for the distance between points on a grid, for straight-line trips and box diagonals, and use its converse to spot right triangles.",
      keyIdea: "Any slanted distance is the hypotenuse of a right triangle whose legs run straight across and straight up. And the theorem works backwards: if a² + b² = c² for the longest side c, the triangle has a right angle.",
      video: videoFor(VIDEOS, "pa-pythagorean-applications"),
      problems: [
        {
          id: "pa-pythagorean-p5",
          type: "numeric",
          prompt: "On a map grid where 1 unit is 1 km, a library is at (1, 2) and a park is at (4, 6). How far apart are they in a straight line, in km?",
          hint: "Find how far apart the x-coordinates are and how far apart the y-coordinates are. Those are the legs of a right triangle.",
          answer: 5,
          traps: [
            { value: 7, why: "That is the distance along the grid lines. The straight-line distance is the hypotenuse.", step: 2 },
            { value: 25, why: "25 is the distance squared. Take its square root.", step: 3 },
          ],
          explanation: "draw a right triangle with a horizontal leg and a vertical leg → horizontal leg: from x = 1 to x = 4 is 3 units; vertical leg: from y = 2 to y = 6 is 4 units → 3² + 4² = 9 + 16 = 25 → distance = √25 = 5",
        },
        {
          id: "pa-pythagorean-p6",
          type: "multiple-choice",
          prompt: "A triangle has sides of 8, 15 and 16 units. Is it a right triangle?",
          hint: "Square the two shorter sides and add. If that equals the square of the longest side, the triangle is right.",
          answer: "No, because 8² + 15² ≠ 16²",
          choices: ["Yes, because 8² + 15² = 16²", "No, because 8² + 15² ≠ 16²", "Yes, because 8 + 15 > 16"],
          traps: [
            { value: "Yes, because 8² + 15² = 16²", why: "Work out both sides: 8² + 15² and 16². Compare them carefully.", step: 3 },
            { value: "Yes, because 8 + 15 > 16", why: "Every triangle has two sides that add to more than the third. Only comparing the squares tests for a right angle.", step: 1 },
          ],
          explanation: "the longest side, 16, is the only side that could be the hypotenuse → 8² + 15² = 64 + 225 = 289 → 16² = 256 → 289 ≠ 256, so it is not a right triangle",
        },
      ],
    },
  ],
};
