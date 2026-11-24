import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-coordinate-geometry.extras";

/** IM Geometry Unit 6: coordinate geometry. Problems and words are our own. */
export const unit: Unit = {
  id: "geo-coordinate-geometry",
  number: 6,
  title: "Coordinate Geometry",
  description: "Use coordinates to measure segments, test lines for parallel and perpendicular, and write the equation of a circle.",
  icon: "",
  skills: [
    {
      id: "geo-distance-midpoint",
      title: "Distance, Midpoint and Partitions",
      description: "Find the distance between two points, the midpoint of a segment, the point that splits a segment in a given ratio, and the perimeter of a shape from its corners.",
      learningGoal: "Use the changes in x and y to find a distance, a midpoint, a point that splits a segment in a ratio, and a perimeter.",
      keyIdea: "Every segment on a grid is the slanted side of a right triangle: its length is √((change in x)² + (change in y)²). To find a point part of the way along, take that fraction of each change and add it to the start.",
      video: videoFor(VIDEOS, "geo-distance-midpoint"),
      problems: [
        {
          id: "geo-coordinate-geometry-p1",
          type: "numeric",
          prompt: "Find the distance between A(-2, 1) and B(4, 9).",
          hint: "Find how far apart the points are across and up, then use the Pythagorean theorem: d = √((change in x)² + (change in y)²).",
          answer: 10,
          traps: [
            { value: 14, why: "The straight path is the slanted side of a right triangle, not the trip across plus the trip up. Square the changes, add, then take the square root.", step: 2 },
            { value: 100, why: "That is d², the sum of the squares. Take its square root to get the distance.", step: 3 },
          ],
          explanation: "horizontal change: 4 − (-2) = 6 → vertical change: 9 − 1 = 8 → d² = 6² + 8² = 36 + 64 = 100 → d = √100 = 10",
        },
        {
          id: "geo-coordinate-geometry-p2",
          type: "multiple-choice",
          prompt: "A cable runs straight from a pole at A(1, 2) to a pole at B(10, -4) on a map. A sensor P sits on it so that AP : PB = 2 : 1 (AP is 2 parts and PB is 1 part). What are the coordinates of P?",
          hint: "The ratio 2 : 1 splits AB into 3 equal parts. P is 2 of those parts from A, so move 2/3 of the way from A toward B.",
          answer: "(7, -2)",
          choices: ["(7, -2)", "(4, 0)", "(6, -4)", "(5.5, -1)"],
          traps: [
            { value: "(4, 0)", why: "AP is the first number in the ratio, so P is 2 parts from A. Measuring those parts from B puts P on the wrong side.", step: 0 },
            { value: "(6, -4)", why: "That is how far P is from A. Add it to A's coordinates to get the point.", step: 3 },
            { value: "(5.5, -1)", why: "That is the midpoint. P splits AB in the given ratio, which is not 1 : 1.", step: 0 },
          ],
          explanation: "AP : PB = 2 : 1 cuts AB into 2 + 1 = 3 equal parts, and P is 2 of them from A, so P is 2/3 of the way → change from A to B: x changes by 9, y changes by -6 → 2/3 of each change: 6 and -4 → start at A and add: (1 + 6, 2 + (-4)) = (7, -2)",
        },
      ],
    },
    {
      id: "geo-parallel-perpendicular",
      title: "Parallel and Perpendicular Lines",
      description: "Use slopes to tell parallel and perpendicular lines apart, write the line through a point parallel or perpendicular to another, and name a quadrilateral by its slopes.",
      learningGoal: "Find parallel and perpendicular slopes, write the line through a point with one of them, and use slopes to show a shape is a parallelogram or a rectangle.",
      keyIdea: "Parallel lines have the same slope. Perpendicular lines have opposite reciprocal slopes, so their slopes multiply to -1: flip the fraction and change the sign.",
      video: videoFor(VIDEOS, "geo-parallel-perpendicular"),
      problems: [
        {
          id: "geo-coordinate-geometry-p3",
          type: "multiple-choice",
          prompt: "What is the slope of a line perpendicular to the line 2x + 5y = 10? (Perpendicular lines cross at a right angle.)",
          hint: "Find the slope of the given line first. A perpendicular slope is its opposite reciprocal: flip the fraction and change the sign.",
          answer: "5/2",
          choices: ["5/2", "-2/5", "-5/2", "2/5"],
          traps: [
            { value: "-2/5", why: "Lines with the same slope are parallel. A perpendicular slope is flipped and has the opposite sign.", step: 1 },
            { value: "-5/2", why: "Flipping is half of it. A perpendicular slope also has the opposite sign.", step: 1 },
            { value: "2/5", why: "Changing the sign is half of it. A perpendicular slope is also flipped.", step: 1 },
          ],
          explanation: "2x + 5y = 10 has slope −A ÷ B = −2 ÷ 5 = -2/5 → a perpendicular slope is the opposite reciprocal: flip -2/5 and change its sign → the slope is 5/2",
        },
        {
          id: "geo-coordinate-geometry-p4",
          type: "multiple-choice",
          prompt: "A road on a map is the line y = 3x − 4. A bike path never meets it (it is parallel) and passes through the park at (2, 7). Which line is the bike path?",
          hint: "A parallel line keeps the same slope. Put the point into y = mx + b with that slope to find b.",
          answer: "y = 3x + 1",
          choices: ["y = 3x + 1", "y = 3x − 4", "y = 3x + 13", "y = 3x + 7"],
          traps: [
            { value: "y = 3x − 4", why: "That is the given line itself. The new line has the same slope and must pass through the point, so find its own b.", step: 2 },
            { value: "y = 3x + 13", why: "To get b alone, subtract m times x from y. Check the sign.", step: 2 },
            { value: "y = 3x + 7", why: "b is where the line crosses the y-axis, at x = 0. The point's y-value is not b unless its x is 0.", step: 1 },
          ],
          explanation: "the given line has slope 3, so the new line has slope 3 → put in the point: 7 = 3 × 2 + b → 7 = 6 + b, so b = 7 − 6 = 1 → y = 3x + 1",
        },
      ],
    },
    {
      id: "geo-circle-equations",
      title: "Equations of Circles",
      description: "Read the center and radius from (x − h)² + (y − k)² = r², write a circle's equation, and complete the square to find the center and radius.",
      learningGoal: "Read and write the equation of a circle, and complete the square to put a circle's equation in center-radius form.",
      keyIdea: "A circle is every point at distance r from its center (h, k), so by the Pythagorean theorem (x − h)² + (y − k)² = r². The signs in the brackets are the opposite of the center's, and the right side is the radius squared.",
      video: videoFor(VIDEOS, "geo-circle-equations"),
      problems: [
        {
          id: "geo-coordinate-geometry-p5",
          type: "multiple-choice",
          prompt: "What is the center of the circle (x + 4)² + (y − 1)² = 16?",
          hint: "In (x − h)² + (y − k)² = r², the center is (h, k). The numbers in the brackets show up with the opposite sign.",
          answer: "(-4, 1)",
          choices: ["(-4, 1)", "(4, -1)", "(4, 1)", "(-4, -1)"],
          traps: [
            { value: "(4, -1)", why: "The form subtracts h and k. A plus sign in the bracket means a negative coordinate, and a minus sign means a positive one.", step: 1 },
            { value: "(4, 1)", why: "Check the x-coordinate: the form is x − h, so read the sign carefully.", step: 1 },
            { value: "(-4, -1)", why: "Check the y-coordinate: the form is y − k, so read the sign carefully.", step: 2 },
          ],
          explanation: "match the form (x − h)² + (y − k)² = r²; the center is (h, k) → (x + 4)² is (x − (-4))², so h = -4 → (y − 1)² matches (y − k)² with k = 1 → center (-4, 1)",
        },
        {
          id: "geo-coordinate-geometry-p6",
          type: "numeric",
          prompt: "What is the radius of the circle x² − 2x + y² + 6y = 15?",
          hint: "Complete the square for x and for y, adding the same amounts to the right side. The right side is then r².",
          answer: 5,
          traps: [
            { value: 25, why: "After completing the square the right side is r². Take its square root.", step: 3 },
            { value: 4, why: "The center does not give the radius. Complete the square and read r² on the right.", step: 3 },
          ],
          explanation: "group the x terms and the y terms, constant on the right: (x² − 2x) + (y² + 6y) = 15 → half of -2 is -1, squared is 1; half of 6 is 3, squared is 9 → add both to each side: (x − 1)² + (y + 3)² = 15 + 1 + 9 = 25 → center (1, -3), radius √25 = 5",
        },
      ],
    },
  ],
};
