import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-ratio-language": [
    { id: "p6-ratio-language-v1", title: "Introduction to ratios", channel: "Khan Academy", duration: "3:58", youtubeId: "bIKmw0aTmYc", covers: "Writing the ratio of apples to oranges as 6 to 9, reducing it to 2 to 3, and seeing that switching the order switches the numbers." },
  ],
  "p6-equivalent-ratios": [
    { id: "p6-equivalent-ratios-v1", title: "Equivalent Ratios | How to Find Equivalent Ratios", channel: "Math with Mr. J", duration: "8:14", youtubeId: "GBifZt91ZKQ", covers: "Making equivalent ratios by multiplying or dividing both numbers by the same number, like 8 to 12 as 24 to 36, and simplifying it to 2 to 3." },
  ],
  "p6-ratio-tables": [
    { id: "p6-ratio-tables-v1", title: "Ratio Tables with Missing Values", channel: "The Math Review", duration: "6:49", youtubeId: "S-rk0UsDPQ0", covers: "Filling in a ratio table where every row keeps the same ratio, using a known row and multiplying across to find the missing values." },
  ],
};
