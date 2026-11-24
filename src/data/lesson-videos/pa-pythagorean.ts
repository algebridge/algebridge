import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-roots-irrationals": [
    { id: "pa-roots-irrationals-v1", title: "Introduction to rational and irrational numbers", channel: "Khan Academy", duration: "5:54", youtubeId: "cLP7INqs3JM", covers: "Telling rational numbers, including repeating decimals, from irrational ones." },
    { id: "pa-roots-irrationals-v2", title: "Introduction to square roots", channel: "Khan Academy", duration: "5:23", youtubeId: "mbc3_e5lWw0", covers: "What a square root is and how to find square roots of perfect squares." },
    { id: "pa-roots-irrationals-v3", title: "Cube root of a negative number (example)", channel: "Khan Academy", duration: "4:17", youtubeId: "DKh16Th8x6o", covers: "Finding cube roots, including negative ones." },
  ],
  "pa-pythagorean-theorem": [
    { id: "pa-pythagorean-theorem-v1", title: "The Pythagorean Theorem", channel: "Math Antics", duration: "12:55", youtubeId: "WqhlG3Vakw8", covers: "The theorem a squared plus b squared equals c squared and finding the hypotenuse." },
    { id: "pa-pythagorean-theorem-v2", title: "Pythagorean Theorem: Finding the Length of a Missing Leg", channel: "Math with Mr. J", duration: "7:35", youtubeId: "Z0AF2UHLVJ0", covers: "Finding a missing leg when the hypotenuse and the other leg are known." },
  ],
  "pa-pythagorean-applications": [
    { id: "pa-pythagorean-applications-v1", title: "Example finding distance with Pythagorean theorem", channel: "Khan Academy", duration: "3:40", youtubeId: "apkT6rVE8qo", covers: "Using the theorem to find the distance between two points on a grid." },
    { id: "pa-pythagorean-applications-v2", title: "Pythagorean theorem in 3D", channel: "Khan Academy", duration: "5:55", youtubeId: "1UQ5IbihJNI", covers: "Finding the diagonal of a box with the theorem used twice." },
  ],
};
