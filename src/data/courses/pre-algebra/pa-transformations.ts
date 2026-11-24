import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-transformations.extras";

/** IM Grade 8 Unit 1: rigid transformations and congruence, in our own words. */
export const unit: Unit = {
  id: "pa-transformations",
  number: 1,
  title: "Rigid Transformations & Congruence",
  description: "Slide, flip and turn points on the coordinate plane, then use the angles that lines and triangles make to find missing measures.",
  icon: "",
  skills: [
    {
      id: "pa-transform-points",
      title: "Translations, Reflections & Rotations",
      description: "Find where a point lands after a slide, a flip over an axis, or a quarter or half turn about the origin, and name the move that got it there.",
      learningGoal: "Find the image of a point under a translation, a reflection over the x- or y-axis, or a 90° or 180° rotation about the origin, and know that these moves keep lengths and angles.",
      keyIdea: "A slide adds to x and y. A flip over an axis changes the sign of one coordinate. A half turn changes both signs, and a quarter turn swaps the coordinates and changes one sign. None of them change a length or an angle.",
      video: videoFor(VIDEOS, "pa-transform-points"),
      problems: [
        {
          id: "pa-transformations-p1",
          type: "multiple-choice",
          prompt: "Point A at (4, -3) is reflected (flipped) over the y-axis. Where is its image A′ (the point after the move)?",
          hint: "Over the y-axis, y stays and x changes sign.",
          answer: "(-4, -3)",
          choices: ["(-4, -3)", "(4, 3)", "(-4, 3)", "(-3, 4)"],
          traps: [
            { value: "(4, 3)", why: "That flips across the other axis. Over the y-axis, the y-coordinate stays the same.", step: 0 },
            { value: "(-4, 3)", why: "A reflection over one axis changes the sign of only one coordinate. Changing both is a 180° turn.", step: 1 },
            { value: "(-3, 4)", why: "A reflection over an axis never swaps the two coordinates. One keeps its value and the other changes sign.", step: 0 },
          ],
          explanation: "a reflection over the y-axis flips the point left or right: y stays the same and x changes sign → x = 4 becomes -4 and y stays -3, so (4, -3) goes to (-4, -3) → A′ is (-4, -3)",
        },
        {
          id: "pa-transformations-p2",
          type: "numeric",
          prompt: "Point B at (2, 5) is rotated (turned) 90° counterclockwise about the origin (0, 0). What is the x-coordinate of its image B′ (the point after the move)?",
          hint: "Find the whole image point first. 90° counterclockwise sends (x, y) to (-y, x).",
          answer: -5,
          traps: [
            { value: 5, why: "That comes from turning the other way. Use the counterclockwise rule.", step: 0 },
            { value: 2, why: "In a quarter turn the coordinates swap places, so the new value comes from the other coordinate.", step: 1 },
          ],
          explanation: "a 90° counterclockwise turn about the origin sends (x, y) to (-y, x) → swap to get (5, 2), then change the first sign: (2, 5) goes to (-5, 2) → the x-coordinate of B′ is -5",
        },
      ],
    },
    {
      id: "pa-angle-relationships",
      title: "Angles and Parallel Lines",
      description: "Use vertical, supplementary and complementary angles, and the angle pairs a transversal makes with parallel lines, to find a missing angle or x.",
      learningGoal: "Find a missing angle, or solve for x, using vertical angles, angles on a straight line, complementary angles, and the angle pairs formed when a transversal crosses parallel lines.",
      keyIdea: "Vertical angles are equal and angles on a straight line add to 180°. When a transversal crosses parallel lines, corresponding and alternate angles are equal, and same-side interior angles add to 180°.",
      video: videoFor(VIDEOS, "pa-angle-relationships"),
      problems: [
        {
          id: "pa-transformations-p3",
          type: "numeric",
          prompt: "Oak and Pine Streets are parallel. Elm Road crosses both (a transversal). Angles 3 and 6 are alternate interior angles: between the streets, on opposite sides of Elm. Angle 3 is 72°. What is angle 6?",
          hint: "With parallel lines, alternate interior angles are equal.",
          answer: 72,
          traps: [
            { value: 108, why: "With parallel lines, alternate interior angles are equal. The pairs that add to 180° are the same-side interior ones.", step: 1 },
            { value: 18, why: "No pair of angles made by a transversal adds to 90°. They are equal or they add to 180°.", step: 1 },
          ],
          explanation: "alternate interior angles sit between the parallel lines on opposite sides of the transversal → when the lines are parallel, alternate interior angles are equal → angle 6 = 72°",
        },
        {
          id: "pa-transformations-p4",
          type: "numeric",
          prompt: "Two angles are a linear pair (side by side on a straight line). One measures (3x + 20)° and the other measures (2x + 10)°. Find x.",
          hint: "These two angles add to 180°. Add the expressions, set the sum equal to 180, and solve.",
          answer: 30,
          traps: [
            { value: 10, why: "These angles add to 180°. They are not equal to each other.", step: 0 },
            { value: 42, why: "When the number term moves to the other side, its sign changes.", step: 2 },
            { value: 110, why: "That is the size of an angle. The question asks for x.", step: 3 },
          ],
          explanation: "these angles add to 180°, so (3x + 20) + (2x + 10) = 180 → combine like terms: 5x + 30 = 180 → 5x = 180 − 30 = 150 → divide by 5: x = 30",
        },
      ],
    },
    {
      id: "pa-triangle-angles",
      title: "Angles in a Triangle",
      description: "Use the 180° angle sum and the exterior angle rule to find missing angles in a triangle, including angles written with x.",
      learningGoal: "Find a missing angle of a triangle from the 180° angle sum, find an exterior angle from the two far inside angles, and solve for x.",
      keyIdea: "The three angles inside a triangle always add to 180°. An exterior angle equals the two inside angles far from it, added together.",
      video: videoFor(VIDEOS, "pa-triangle-angles"),
      problems: [
        {
          id: "pa-transformations-p5",
          type: "numeric",
          prompt: "A triangular sail has two corners that measure 48° and 67°. What does its third corner measure?",
          hint: "The three angles inside any triangle add to 180°.",
          answer: 65,
          traps: [
            { value: 245, why: "The angles of a triangle add to 180°. 360° is a full turn.", step: 0 },
            { value: 115, why: "That is the two known angles together. Subtract it from 180°.", step: 2 },
          ],
          explanation: "the three angles of a triangle add to 180° → the two known angles: 48 + 67 = 115 → 180 − 115 = 65",
        },
        {
          id: "pa-transformations-p6",
          type: "multiple-choice",
          prompt: "A triangular pennant has one corner of 64°. Which pair could be its other two corners?",
          hint: "All three angles add to 180°. Find what the other two must add to, then check each pair.",
          answer: "50° and 66°",
          choices: ["50° and 66°", "64° and 116°", "50° and 76°", "40° and 66°"],
          traps: [
            { value: "64° and 116°", why: "These two add to 180° on their own, leaving no room for the 64° angle.", step: 0 },
            { value: "50° and 76°", why: "These two add to 126°. With the 64° angle, all three must add to exactly 180°.", step: 1 },
            { value: "40° and 66°", why: "These two add to 106°. With the 64° angle, all three must add to exactly 180°.", step: 1 },
          ],
          explanation: "the three angles of a triangle add to 180° → so the other two angles add to 180 − 64 = 116 → 50 + 66 = 116, so the pair is 50° and 66°",
        },
      ],
    },
  ],
};
