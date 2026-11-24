import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "arithmetic-sequences": [
    { id: "arithmetic-sequences-v1", title: "How To Find The Nth Term of an Arithmetic Sequence", channel: "The Organic Chemistry Tutor", duration: "6:12", youtubeId: "PStn9zHgXHU", covers: "Using the first term and common difference to find the nth term, and finding the difference from two given terms." },
    { id: "arithmetic-sequences-v2", title: "Sequences word problems", channel: "Khan Academy", duration: "5:42", youtubeId: "yYGf7xn7TyM", covers: "Deciding from a story whether a pattern adds a fixed amount or multiplies, and writing the rule for the nth term." },
  ],
  "geometric-sequences": [
    { id: "geometric-sequences-v1", title: "Geometric Sequence Formula", channel: "Mario's Math Tutoring", duration: "5:48", youtubeId: "3xbormMmuK4", covers: "Finding the common ratio and the nth term of a geometric sequence, including from two given terms." },
    { id: "geometric-sequences-v2", title: "Geometric Sequences & Exponential Growth Problems", channel: "The Organic Chemistry Tutor", duration: "5:44", youtubeId: "aPXT8Ibqe9I", covers: "Word problems where a count doubles or triples every period, such as bacteria after several hours." },
  ],
};
