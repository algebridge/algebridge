import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-negatives-absolute-value": [
    { id: "p6-negatives-absolute-value-v1", title: "Absolute value and number lines", channel: "Khan Academy", duration: "5:39", youtubeId: "frBJEYvyd-8", covers: "Absolute value as distance from 0, shown by plotting the absolute values of negative and positive numbers on a number line." },
  ],
  "p6-inequalities": [
    { id: "p6-inequalities-v1", title: "Inequalities word problems", channel: "Khan Academy", duration: "2:56", youtubeId: "VEIf5TfceAw", covers: "Turning sentences into inequalities: shorter than 158 cm becomes e < 158, and warmer than 25 degrees becomes t > 25." },
  ],
  "p6-coordinate-plane": [
    { id: "p6-coordinate-plane-v1", title: "Plotting Points on a Coordinate Plane | All 4 Quadrants", channel: "Math with Mr. J", duration: "5:39", youtubeId: "pl9nSVzRWvA", covers: "Plotting points in all four quadrants from the origin: x first, left or right, then y, up or down, including negative coordinates and points on an axis." },
  ],
  "p6-factors-multiples": [
    { id: "p6-factors-multiples-v1", title: "Least Common Multiples vs. Greatest Common Factors (LCM vs. GCF)", channel: "Math with Mr. J", duration: "8:09", youtubeId: "Y7Xav-XAhXs", covers: "Listing multiples to find the least common multiple and listing factors to find the greatest common factor, for 12 and 9 and for 20 and 15." },
  ],
};
