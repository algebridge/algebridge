import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-transformations.extras";

/** IM Geometry Unit 1: constructions and rigid transformations, practiced in words and coordinates. */
export const unit: Unit = {
  id: "geo-transformations",
  number: 1,
  title: "Constructions & Rigid Transformations",
  description: "Move points with slides, flips and turns, find the symmetries of shapes, and use angle facts about lines and polygons to find unknown angles.",
  icon: "",
  skills: [
    {
      id: "geo-rigid-motions",
      title: "Rigid Motions on the Plane",
      description: "Use coordinate rules for translations, reflections and rotations about the origin, follow two moves in a row, and find one move that does the same job.",
      learningGoal: "Find the image of a point under a translation, a reflection over an axis or y = ±x, or a rotation of 90°, 180° or 270°, and combine two moves into one.",
      keyIdea: "Each rigid motion has a rule: a translation adds to x and y, a reflection or rotation swaps coordinates or flips their signs. Lengths and angles never change.",
      video: videoFor(VIDEOS, "geo-rigid-motions"),
      problems: [
        {
          id: "geo-transformations-p1",
          type: "multiple-choice",
          prompt: "Point A(4, -3) is rotated 90° counterclockwise about the origin (0, 0). Where does it land? That spot is A′ (its image).",
          hint: "A rotation of 90° counterclockwise sends (x, y) to (-y, x).",
          answer: "(3, 4)",
          choices: ["(3, 4)", "(-3, -4)", "(-4, 3)", "(4, 3)"],
          traps: [
            { value: "(-3, -4)", why: "That is a turn of 90° clockwise. Counterclockwise sends (x, y) to (-y, x).", step: 0 },
            { value: "(-4, 3)", why: "That is a half turn of 180°, which flips both signs.", step: 0 },
            { value: "(4, 3)", why: "That is a reflection over the x-axis, not a rotation.", step: 0 },
          ],
          explanation: "a rotation of 90° counterclockwise about the origin sends (x, y) to (-y, x) → with x = 4 and y = -3, the first coordinate is the opposite of y, 3, and the second is x = 4 → A′ = (3, 4)",
        },
        {
          id: "geo-transformations-p2",
          type: "numeric",
          prompt: "Segment PQ has endpoints P(1, 2) and Q(4, 6). It is reflected over the y-axis. How long is the image segment P′Q′?",
          hint: "A reflection is a rigid motion, so the image is as long as PQ. Use the distance formula on PQ.",
          answer: 5,
          traps: [
            { value: 7, why: "Distance is not the two changes added. Square them, add, then take the square root.", step: 2 },
            { value: 25, why: "That is the length squared. Take the square root.", step: 3 },
          ],
          explanation: "a rigid motion keeps every length, so P′Q′ is as long as PQ → from P to Q, x changes by 3 and y changes by 4 → PQ = √(3² + 4²) = √25 → √25 = 5, so P′Q′ = 5",
        },
      ],
    },
    {
      id: "geo-symmetry",
      title: "Symmetry",
      description: "Find the turns and the fold lines that carry a shape onto itself, from regular polygons to rectangles, kites and trapezoids.",
      learningGoal: "Find the smallest rotation and the number of rotations that map a regular polygon onto itself, and count the lines of symmetry of common shapes.",
      keyIdea: "A regular polygon with n sides lands on itself after every turn of 360° ÷ n, so it has n rotations counting the full turn, and it has n lines of symmetry.",
      video: videoFor(VIDEOS, "geo-symmetry"),
      problems: [
        {
          id: "geo-transformations-p3",
          type: "numeric",
          prompt: "A pentagon-shaped patio (a regular pentagon) is turned about its center. What is the smallest turn, more than 0°, that makes it look exactly as it did before? Give the angle in degrees.",
          hint: "The pentagon lands on itself when each vertex moves to the next one. Share 360° among the 5 vertices.",
          answer: 72,
          traps: [
            { value: 108, why: "That is the size of each interior angle. The turn is measured at the center, from one vertex to the next.", step: 0 },
            { value: 5, why: "That is how many rotations work. The question asks for the smallest angle.", step: 2 },
            { value: 36, why: "A full turn is 360°, not 180°.", step: 1 },
          ],
          explanation: "a regular pentagon has 5 equal sides and 5 equal angles, so a turn that moves each vertex to the next one carries it onto itself → a full turn of 360° is shared equally by the 5 vertices → 360° ÷ 5 = 72°",
        },
        {
          id: "geo-transformations-p4",
          type: "multiple-choice",
          prompt: "Which of these shapes has exactly 2 lines of symmetry (fold lines where the two halves match exactly)?",
          hint: "For each shape, picture every fold that makes the halves match exactly, and count them.",
          answer: "a rectangle that is not a square",
          choices: ["a rectangle that is not a square", "a square", "an isosceles trapezoid", "a parallelogram with no right angles and two different side lengths"],
          traps: [
            { value: "a square", why: "A square has 4 lines of symmetry: its two diagonals fold it onto itself too.", step: 1 },
            { value: "an isosceles trapezoid", why: "An isosceles trapezoid has only 1 line of symmetry, through the midpoints of its parallel sides.", step: 1 },
            { value: "a parallelogram with no right angles and two different side lengths", why: "This parallelogram has no line of symmetry. A half turn maps it onto itself, and that is a rotation, not a fold.", step: 1 },
          ],
          explanation: "a line of symmetry is a fold where the two halves match exactly → for a rectangle that is not a square, the two lines through the midpoints of opposite sides work, and the diagonals do not → that is exactly 2",
        },
      ],
    },
    {
      id: "geo-angle-proofs",
      title: "Angles, Lines and Polygons",
      description: "Use vertical angles, linear pairs, parallel lines cut by a transversal, triangle and polygon angle sums, and perpendicular bisectors to find unknowns.",
      learningGoal: "Set up and solve an equation from an angle fact (equal angles, angles adding to 180°, polygon angle sums) and find the angles of regular polygons.",
      keyIdea: "Name the angle fact first: equal angles give one expression = the other, a straight line gives a sum of 180°, and a polygon with n sides has interior angles adding to (n − 2) × 180°.",
      video: videoFor(VIDEOS, "geo-angle-proofs"),
      problems: [
        {
          id: "geo-transformations-p5",
          type: "numeric",
          prompt: "Two streets cross at a corner. Two angles directly across from each other (vertical angles) measure (4x + 12)° and (6x − 20)°. What is x?",
          hint: "Vertical angles are equal. Set the two expressions equal and solve for x.",
          answer: 16,
          traps: [
            { value: -16, why: "When a term moves across the equals sign, its sign changes. Check the signs.", step: 1 },
            { value: 76, why: "That is the measure of each angle. The question asks for x.", step: 2 },
          ],
          explanation: "vertical angles are equal, so 4x + 12 = 6x − 20 → move the x-terms to one side and the numbers to the other: 2x = 32 → x = 32 ÷ 2 = 16",
        },
        {
          id: "geo-transformations-p6",
          type: "numeric",
          prompt: "A floor tile is a regular polygon (all sides and angles equal) with 10 sides. What is each angle inside the tile (each interior angle), in degrees?",
          hint: "Find the sum of the interior angles, (n − 2) × 180°, then share it equally among the angles.",
          answer: 144,
          traps: [
            { value: 36, why: "That is each exterior angle. Each interior angle makes a straight line with it.", step: 1 },
            { value: 1440, why: "That is the sum of all the interior angles. Share it equally among them.", step: 1 },
          ],
          explanation: "the interior angles add up to (10 − 2) × 180° = 1440° → a regular polygon's 10 angles are all equal, so each is 1440° ÷ 10 → 1440° ÷ 10 = 144°",
        },
      ],
    },
  ],
};
