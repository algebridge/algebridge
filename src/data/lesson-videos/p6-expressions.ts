import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: one main lesson each. Checked Dec 9 2026: oEmbed 200, playable embedded, covers written from the transcript. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "p6-one-step-equations": [
    { id: "p6-one-step-equations-v1", title: "How to solve one-step equations with fractions and decimals", channel: "Khan Academy", duration: "4:31", youtubeId: "XD-FDGdWnR8", covers: "Solving one-step equations with fractions and decimals, like 1/3 + a = 5/3 and k minus 8 = 11.8, by doing the same thing to both sides." },
  ],
  "p6-equivalent-expressions": [
    { id: "p6-equivalent-expressions-v1", title: "How to use the distributive property with variables", channel: "Khan Academy", duration: "6:28", youtubeId: "Jp25LHI9wII", covers: "Distributing a number across a sum with variables to expand it, then factoring out the greatest common factor to write it the other way." },
  ],
  "p6-exponents-expressions": [
    { id: "p6-exponents-expressions-v1", title: "Evaluating Algebraic Expressions with Exponents", channel: "Math with Mr. J", duration: "4:58", youtubeId: "Fu_TstXlHsE", covers: "Substituting x = 3 into expressions with exponents, doing the exponent first as repeated multiplication, then the rest in order." },
  ],
};
