import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-division-meanings": [
    { id: "p6-division-meanings-v1", title: "Modeling Fractions Divided by Fractions", channel: "Math with Mr. J", duration: "6:21", youtubeId: "IOkNB2KlfJQ", covers: "Drawing area models to see how many groups of the divisor fit into a fraction, for 3/4 divided by 1/2 and 2/3 divided by 3/5." },
  ],
  "p6-dividing-fractions": [
    { id: "p6-dividing-fractions-v1", title: "Understanding division of fractions", channel: "Khan Academy", duration: "5:41", youtubeId: "f3ySpxX9oeM", covers: "Counting jumps on a number line to see why dividing by a fraction is the same as multiplying by its reciprocal." },
  ],
  "p6-fraction-measurement": [
    { id: "p6-fraction-measurement-v1", title: "Volume of a rectangular prism: fractional dimensions", channel: "Khan Academy", duration: "4:14", youtubeId: "EJTPGyWqhqc", covers: "Finding the volume of a box with fraction and mixed number edges by multiplying length, width and height, then simplifying." },
  ],
};
