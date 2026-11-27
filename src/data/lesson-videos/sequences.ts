import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "arithmetic-sequences": [
    { id: "arithmetic-sequences-v1", title: "How To Find The Nth Term of an Arithmetic Sequence", channel: "The Organic Chemistry Tutor", duration: "6:12", youtubeId: "PStn9zHgXHU", covers: "Using the first term and common difference to find the nth term, and finding the difference from two given terms." },
  ],
  "geometric-sequences": [
    { id: "geometric-sequences-v1", title: "Geometric Sequence Formula", channel: "Mario's Math Tutoring", duration: "5:48", youtubeId: "3xbormMmuK4", covers: "Finding the common ratio and the nth term of a geometric sequence, with the 10th term worked from the formula.", start: 0, end: 210 },
    { id: "geometric-sequences-v2", title: "Geometric Sequences & Exponential Growth Problems", channel: "The Organic Chemistry Tutor", duration: "5:44", youtubeId: "aPXT8Ibqe9I", covers: "A count that doubles every hour, such as bacteria over seven hours, written as a geometric sequence and solved with the formula.", start: 0, end: 157 },
  ],
};
