import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-unit-conversion": [
    { id: "p6-unit-conversion-v1", title: "How to Convert Units using Ratios and Rates", channel: "SimpLEEfied", duration: "8:01", youtubeId: "WkovbqxIIQw", covers: "Writing conversion factors as ratios equal to 1 so the units cancel, for days to hours, pints to quarts, miles to yards and pounds to ounces." },
  ],
  "p6-unit-rates": [
    { id: "p6-unit-rates-v1", title: "Unit Rates | Solving Unit Rate Problems", channel: "Math with Mr. J", duration: "4:13", youtubeId: "VrsDrMsPb8g", covers: "A unit rate is an amount per 1: 30 miles in 2 hours becomes 15 miles per hour by dividing both numbers by 2, then more rate problems." },
  ],
  "p6-percentages": [
    { id: "p6-percentages-v1", title: "Finding A Percent Of A Number", channel: "Math Antics", duration: "7:32", youtubeId: "rR95Cbcjzus", covers: "Finding a percent of a number by turning of into times and using the fraction or decimal form, like 25% of 20 and 120% of 400." },
  ],
};
