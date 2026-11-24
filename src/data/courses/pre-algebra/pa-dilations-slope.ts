import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/pre-algebra/pa-dilations-slope.extras";

/** IM Grade 8 Unit 2: dilations, similarity and the first look at slope. */
export const unit: Unit = {
  id: "pa-dilations-slope",
  number: 2,
  title: "Dilations, Similarity & Slope",
  description: "Stretch and shrink figures with a scale factor, spot similar triangles by their angles, and measure how steep a line is with rise over run.",
  icon: "",
  skills: [
    {
      id: "pa-dilations",
      title: "Dilations and Scale Factor",
      description: "Dilate points from the origin, find a scale factor from a side and its image, and tell an enlargement from a reduction.",
      learningGoal: "Multiply coordinates by a scale factor to dilate from the origin, and divide matching lengths to find the scale factor.",
      keyIdea: "A dilation multiplies every distance from the center by the same scale factor. From the origin, that means multiplying both coordinates by it. More than 1 stretches, less than 1 shrinks.",
      video: videoFor(VIDEOS, "pa-dilations"),
      problems: [
        {
          id: "pa-dilations-slope-p1",
          type: "multiple-choice",
          prompt: "Point A(3, -2) is dilated using the origin (0, 0) as the center and a scale factor of 4 (every distance from the center is multiplied by 4). What are the coordinates of its image A′ (the new point)?",
          hint: "With the origin as the center, multiply each coordinate by 4.",
          answer: "(12, -8)",
          choices: ["(12, -8)", "(7, 2)", "(12, -2)", "(-8, 12)"],
          traps: [
            { value: "(7, 2)", why: "A dilation multiplies the coordinates by the scale factor. Adding it only slides the point.", step: 0 },
            { value: "(12, -2)", why: "Both coordinates are multiplied by the scale factor, not just x.", step: 2 },
            { value: "(-8, 12)", why: "Keep the order of the coordinates: x first, then y.", step: 3 },
          ],
          explanation: "a dilation from the origin multiplies both coordinates by the scale factor 4 → x: 3 × 4 = 12 → y: -2 × 4 = -8 → A′ = (12, -8)",
        },
        {
          id: "pa-dilations-slope-p2",
          type: "numeric",
          prompt: "A photo is 8 cm wide. It is resized (a dilation), and the new copy is 20 cm wide. What is the scale factor, the number every length is multiplied by? Write it as a decimal.",
          hint: "Divide the image's side by the original side: new ÷ old.",
          answer: 2.5,
          traps: [
            { value: 0.4, why: "Divide the image's length by the original length, not the other way round.", step: 0 },
            { value: 12, why: "A dilation multiplies lengths. The scale factor is a quotient, not a difference.", step: 0 },
          ],
          explanation: "scale factor = image length ÷ original length → 20 ÷ 8 = 2.5 → 2.5 is greater than 1, and the image side is longer, so it fits",
        },
      ],
    },
    {
      id: "pa-similar-triangles",
      title: "Similar Triangles",
      description: "Show triangles are similar from two pairs of equal angles, then use a scale factor to find missing sides, heights and shadows.",
      learningGoal: "Decide similarity by angle-angle and find a missing side of similar triangles with a scale factor or a proportion.",
      keyIdea: "If two angles of one triangle equal two angles of another, the triangles are similar: one is a scaled copy of the other, so every pair of matching sides has the same ratio.",
      video: videoFor(VIDEOS, "pa-similar-triangles"),
      problems: [
        {
          id: "pa-dilations-slope-p3",
          type: "numeric",
          prompt: "At the same time of day, a 6-foot-tall person casts a shadow 4 feet long, and a flagpole casts a shadow 14 feet long. How tall is the flagpole, in feet?",
          hint: "The person and their shadow make a small triangle shaped like the flagpole's. Height ÷ shadow is the same for both.",
          answer: 21,
          traps: [
            { value: 9.3333, why: "Height goes with height and shadow with shadow. The ratio was set up upside down.", step: 1 },
            { value: 16, why: "Similar triangles scale by multiplying. Adding the same difference does not keep the shape.", step: 2 },
            { value: 84, why: "Multiply the flagpole's shadow by 6 and divide by 4. The division was left out.", step: 2 },
          ],
          explanation: "the sun's rays hit both at the same angle, so the two right triangles are similar: height ÷ shadow is the same for both → person: 6 ÷ 4; flagpole: height ÷ 14 → height = 14 × 6 ÷ 4 = 21 feet",
        },
        {
          id: "pa-dilations-slope-p4",
          type: "multiple-choice",
          prompt: "Triangle ABC has angles of 50° and 60°. Triangle DEF has angles of 70° and 50°. Are the two triangles similar (the same shape, maybe a different size)?",
          hint: "The angles in a triangle add to 180°. Find each third angle, then compare the full sets of angles.",
          answer: "Yes, they are similar by angle-angle.",
          choices: ["Yes, they are similar by angle-angle.", "No, their angles do not all match.", "There is no way to tell without side lengths."],
          traps: [
            { value: "No, their angles do not all match.", why: "Find each triangle's third angle first. The angles add to 180°, so a missing angle can still be one that matches.", step: 0 },
            { value: "There is no way to tell without side lengths.", why: "Angles are enough to decide: two pairs of matching angles make triangles similar, and anything else does not.", step: 3 },
          ],
          explanation: "third angle of triangle ABC: 180° − 50° − 60° = 70° → third angle of triangle DEF: 180° − 70° − 50° = 60° → ABC has 50°, 60°, 70°; DEF has 70°, 50°, 60° → all three angles match, so the triangles are similar (two matching angles are enough)",
        },
      ],
    },
    {
      id: "pa-slope-intro",
      title: "Slope from Two Points",
      description: "Find the slope of a line as rise over run between two points, including negative, zero and fraction slopes, and use slope triangles.",
      learningGoal: "Compute slope as (change in y) ÷ (change in x) from two points or a slope triangle, and read its sign.",
      keyIdea: "Every slope triangle on a line is similar to every other, so rise ÷ run comes out the same wherever you measure. That one number is the slope.",
      video: videoFor(VIDEOS, "pa-slope-intro"),
      problems: [
        {
          id: "pa-dilations-slope-p5",
          type: "numeric",
          prompt: "A hiking trail, drawn on a grid in meters, passes through (1, 2) and (4, 11). What is its slope (meters up for each meter across, negative if it goes down)?",
          hint: "Slope is rise over run: the change in y divided by the change in x, subtracting in the same order both times.",
          answer: 3,
          traps: [
            { value: 0.3333, why: "Slope is rise over run: the change in y goes on top.", step: 2 },
            { value: -3, why: "Subtract in the same order for y and for x. Mixing the order flips the sign.", step: 1 },
            { value: 9, why: "Divide the rise by the run to get the slope.", step: 2 },
          ],
          explanation: "rise = change in y: 11 − 2 = 9 → run = change in x: 4 − 1 = 3 → slope = rise ÷ run = 9 ÷ 3 = 3",
        },
        {
          id: "pa-dilations-slope-p6",
          type: "multiple-choice",
          prompt: "A zip line, drawn on a grid in meters, passes through (-1, 3) and (5, -1). What is its slope (meters up for each meter across, negative if it goes down)? Choose the fraction in lowest terms.",
          hint: "Slope is rise over run: the change in y divided by the change in x. Then simplify the fraction.",
          answer: "-2/3",
          choices: ["-2/3", "-3/2", "2/3", "1/2"],
          traps: [
            { value: "-3/2", why: "Slope is rise over run: the change in y goes on top.", step: 2 },
            { value: "2/3", why: "Subtract in the same order for y and for x. Mixing the order flips the sign.", step: 1 },
            { value: "1/2", why: "Slope uses the differences between the coordinates, not their sums.", step: 0 },
          ],
          explanation: "rise = change in y: -1 − 3 = -4 → run = change in x: 5 − (-1) = 6 → slope = rise ÷ run = -4 ÷ 6 = -2/3",
        },
      ],
    },
  ],
};
