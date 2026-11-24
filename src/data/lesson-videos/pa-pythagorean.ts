import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-roots-irrationals": [
    { id: "pa-roots-irrationals-v1", title: "Introduction to rational and irrational numbers", channel: "Khan Academy", duration: "5:54", youtubeId: "cLP7INqs3JM", covers: "Telling rational numbers, including fractions and terminating decimals, from irrational ones such as square roots of non-squares." },
    { id: "pa-roots-irrationals-v2", title: "How to approximate square roots", channel: "Khan Academy", duration: "4:47", youtubeId: "Lh7NMBPFVZw", covers: "Placing a square root between two whole numbers by comparing it with nearby perfect squares." },
    { id: "pa-roots-irrationals-v3", title: "Converting repeating decimals to fractions 1", channel: "Khan Academy", duration: "4:03", youtubeId: "FPNhCVZlbJs", covers: "Writing a repeating decimal as a fraction by multiplying by a power of 10 and subtracting." },
    { id: "pa-roots-irrationals-v4", title: "Dimensions of a cube from its volume", channel: "Khan Academy", duration: "3:34", youtubeId: "GpOxsRF1Cjc", covers: "Finding the edge of a cube from its volume by taking the cube root, using prime factors." },
  ],
  "pa-pythagorean-theorem": [
    { id: "pa-pythagorean-theorem-v1", title: "The Pythagorean Theorem", channel: "Math Antics", duration: "12:55", youtubeId: "WqhlG3Vakw8", covers: "The theorem a squared plus b squared equals c squared and finding the hypotenuse." },
    { id: "pa-pythagorean-theorem-v2", title: "Pythagorean Theorem: Finding the Length of a Missing Leg", channel: "Math with Mr. J", duration: "7:35", youtubeId: "Z0AF2UHLVJ0", covers: "Finding a missing leg when the hypotenuse and the other leg are known." },
  ],
  "pa-pythagorean-applications": [
    { id: "pa-pythagorean-applications-v1", title: "Example finding distance with Pythagorean theorem", channel: "Khan Academy", duration: "3:40", youtubeId: "apkT6rVE8qo", covers: "Using the theorem to find the distance between two points on a grid." },
    { id: "pa-pythagorean-applications-v2", title: "Pythagorean theorem in 3D", channel: "Khan Academy", duration: "5:55", youtubeId: "1UQ5IbihJNI", covers: "Finding the diagonal of a box with the theorem used twice." },
    { id: "pa-pythagorean-applications-v3", title: "Converse of the Pythagorean Theorem", channel: "Mario's Math Tutoring", duration: "2:19", youtubeId: "7Id065L0xhU", covers: "Testing whether three side lengths make a right triangle by checking a squared plus b squared against c squared." },
  ],
};
