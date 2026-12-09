import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-add-subtract-decimals": [
    { id: "p6-add-subtract-decimals-v1", title: "Adding and Subtracting Decimals (How to)", channel: "Math with Mr. J", duration: "6:07", youtubeId: "PnwLv6khwk8", covers: "Writing decimal problems vertically, lining up the decimal points, filling in placeholder zeros, then adding or subtracting with regrouping." },
  ],
  "p6-multiply-decimals": [
    { id: "p6-multiply-decimals-v1", title: "Multiply a Decimal by a Decimal", channel: "Math with Mr. J", duration: "3:55", youtubeId: "Dm028SSei88", covers: "Multiply as if there were no decimals, then count the digits after the point in both factors to place it, as in 0.72 times 0.4 = 0.288." },
  ],
  "p6-divide-decimals": [
    { id: "p6-divide-decimals-v1", title: "Dividing decimals completely", channel: "Khan Academy", duration: "6:43", youtubeId: "7JPIX3odZrY", covers: "Dividing 6.3 by 0.25: move both decimal points until the divisor is whole, then long divide, adding zeros until it comes out even." },
  ],
};
