import type { Unit } from "@/types";
import { videoFor } from "@/data/courses/shared";
import { VIDEOS } from "@/data/courses/geometry/geo-similarity.extras";

/** IM Geometry Unit 3: dilations, similar triangles, and how scaling changes area and volume. */
export const unit: Unit = {
  id: "geo-similarity",
  number: 3,
  title: "Similarity",
  description: "Stretch and shrink figures with dilations, spot similar triangles and use their proportions, and see how a scale factor changes area and volume.",
  icon: "",
  skills: [
    {
      id: "geo-dilations",
      title: "Dilations from a Center",
      description: "Dilate a point from any center, find the scale factor or the center from a point and its image, and see what a dilation does to a segment.",
      learningGoal: "Find the image of a point under a dilation with any center, work backwards to the scale factor or the center, and describe a dilated segment.",
      keyIdea: "Measure from the center: the image is k times as far from the center along the same ray. A dilated segment is parallel to the original and k times as long.",
      video: videoFor(VIDEOS, "geo-dilations"),
      problems: [
        {
          id: "geo-similarity-p1",
          type: "multiple-choice",
          prompt: "Point P(5, 1) is dilated from center C(1, -1) with scale factor 3, so every distance from C is multiplied by 3. What are the coordinates of the image P′ (the new point)?",
          hint: "Find how far P is from C in x and in y, multiply both by 3, then add the results to the coordinates of C.",
          answer: "(13, 5)",
          choices: ["(13, 5)", "(15, 3)", "(12, 6)", "(17, 7)"],
          traps: [
            { value: "(15, 3)", why: "That dilates from the origin. Here the center is C, so measure from C.", step: 0 },
            { value: "(12, 6)", why: "That is only the stretched move from C. Add it to the coordinates of C.", step: 2 },
            { value: "(17, 7)", why: "The stretched move starts at the center C, not at P.", step: 2 },
          ],
          explanation: "from C to P: x changes by 5 − 1 = 4, y changes by 1 − (-1) = 2 → multiply each change by 3: 4 × 3 = 12 and 2 × 3 = 6 → start at C and add: (1 + 12, -1 + 6) = (13, 5)",
        },
        {
          id: "geo-similarity-p2",
          type: "numeric",
          prompt: "A dilation from center C(2, 3) multiplies every distance from C by the scale factor. It takes P(6, 1) to P′(12, -2). What is the scale factor? If it is not a whole number, write it as a decimal.",
          hint: "Compare distances from the center: how far P′ is from C, divided by how far P is from C. Use the x changes, then check with the y changes.",
          answer: 2.5,
          traps: [
            { value: 0.4, why: "The scale factor is image over original: the distance to the image divided by the distance to the original point.", step: 2 },
            { value: 2, why: "Distances are measured from the center C, not from the origin.", step: 0 },
            { value: 6, why: "A scale factor is a multiple, so divide the two distances. Subtracting them gives how far the point moved.", step: 2 },
          ],
          explanation: "from C to P: x changes by 4, y changes by -2 → from C to P′: x changes by 10, y changes by -5 → scale factor = 10 ÷ 4 = 2.5 → check with y: -5 ÷ (-2) = 2.5 too",
        },
      ],
    },
    {
      id: "geo-similar-triangles",
      title: "Similar Triangles and Proportions",
      description: "Show triangles are similar with AA, SAS or SSS, then use matching sides, the side splitter and the altitude to the hypotenuse to find missing lengths.",
      learningGoal: "Decide whether two triangles are similar and use proportions between matching sides to find unknown lengths.",
      keyIdea: "Similar triangles have equal matching angles and one scale factor for every pair of matching sides. Two equal angles are enough to know it.",
      video: videoFor(VIDEOS, "geo-similar-triangles"),
      problems: [
        {
          id: "geo-similarity-p3",
          type: "multiple-choice",
          prompt: "A flag is cut as triangle ABC, with angle A = 40° and angle B = 75°. A second flag is triangle DEF, with angle D = 40° and angle F = 65°. Are the flags similar (same shape, different size)?",
          hint: "Find the third angle of each triangle (the three angles add to 180°), then compare the two lists of angles.",
          answer: "Yes, by AA similarity",
          choices: ["Yes, by AA similarity", "No, they are not similar", "Yes, by SSS similarity", "Yes, by SAS similarity"],
          traps: [
            { value: "No, they are not similar", why: "The matching angles can sit at different letters. Find each third angle and compare the full lists.", step: 2 },
            { value: "Yes, by SSS similarity", why: "SSS needs three side lengths, and no sides are given here.", step: 3 },
            { value: "Yes, by SAS similarity", why: "SAS needs two sides, and no sides are given here.", step: 3 },
          ],
          explanation: "third angle of triangle ABC: 180 − 40 − 75 = 65° → third angle of triangle DEF: 180 − 40 − 65 = 75° → triangle ABC has 40°, 65°, 75°; triangle DEF has 40°, 65°, 75° → all three angles match, so the triangles are similar by AA",
        },
        {
          id: "geo-similarity-p4",
          type: "numeric",
          prompt: "A roof frame is triangle ABC. A crossbeam DE joins point D on side AB to point E on side AC, parallel to the base BC. Lengths are in feet. AD = 6, DB = 9 and AE = 8. Find EC.",
          hint: "A segment parallel to one side splits the other two sides in the same ratio: AD ÷ DB = AE ÷ EC.",
          answer: 12,
          traps: [
            { value: 5.33, why: "Keep the pieces in the same order on both sides: AD ÷ DB = AE ÷ EC.", step: 0 },
            { value: 11, why: "The pieces are in proportion, so multiply by a ratio. Adding the same amount does not keep the proportion.", step: 1 },
            { value: 20, why: "That is the whole side AC. The question asks only for the piece EC.", step: 2 },
          ],
          explanation: "DE ∥ BC, so AD ÷ DB = AE ÷ EC → 6 ÷ 9 = 8 ÷ EC → EC = 8 × 9 ÷ 6 = 12",
        },
      ],
    },
    {
      id: "geo-scale-area-volume",
      title: "Scale Factor, Area and Volume",
      description: "See how a scale factor k changes lengths by k, areas by k² and volumes by k³, and work back to k from an area or volume ratio.",
      learningGoal: "Find a new area or volume after scaling, and find the scale factor from the ratio of two areas or two volumes.",
      keyIdea: "Count the lengths a measure multiplies: a length uses k once, an area uses it twice (k²), and a volume uses it three times (k³).",
      video: videoFor(VIDEOS, "geo-scale-area-volume"),
      problems: [
        {
          id: "geo-similarity-p5",
          type: "numeric",
          prompt: "A photo print covers 18 square cm. A copy is made with scale factor 3 (every length is multiplied by 3). How much area does the copy cover, in square cm?",
          hint: "Area multiplies two lengths, and each length is multiplied by the scale factor. So area is multiplied by the scale factor squared.",
          answer: 162,
          traps: [
            { value: 54, why: "Area is length times length, and both lengths change, so use the scale factor twice.", step: 0 },
            { value: 486, why: "Cubing the scale factor is for volume. Area uses two lengths, so square it.", step: 0 },
            { value: 108, why: "Squaring 3 means 3 × 3, not 2 × 3.", step: 1 },
          ],
          explanation: "every length is multiplied by the scale factor, and area multiplies two lengths, so area is multiplied by the scale factor squared → (3)² = 3 × 3 = 9 → new area = 18 × 9 = 162",
        },
        {
          id: "geo-similarity-p6",
          type: "multiple-choice",
          prompt: "A water tank is rebuilt with every length multiplied by 2. The new volume is how many times the old volume?",
          hint: "Count how many lengths the measure multiplies together: one for a length, two for an area, three for a volume. Use the scale factor that many times.",
          answer: "8 times",
          choices: ["8 times", "4 times", "2 times", "6 times"],
          traps: [
            { value: "4 times", why: "Squaring the scale factor is for areas, which use two lengths.", step: 0 },
            { value: "2 times", why: "Only lengths grow by the scale factor itself. Areas and volumes use it more than once.", step: 0 },
            { value: "6 times", why: "Using 2 three times means 2 × 2 × 2, not 3 × 2.", step: 1 },
          ],
          explanation: "the volume uses three lengths, so the scale factor 2 is used three times → 2 × 2 × 2 = 8, so the new volume is 8 times the old",
        },
      ],
    },
  ],
};
