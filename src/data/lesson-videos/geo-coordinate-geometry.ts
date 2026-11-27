import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-distance-midpoint": [
    { id: "geo-distance-midpoint-v1", title: "Find the perimeter of a triangle on a coordinate plane", channel: "Brian McLogan", duration: "6:03", youtubeId: "M5OzJuVgItc", start: 180, end: 363, covers: "The distance formula with positive and negative coordinates, then adding the side lengths of a triangle to get its perimeter." },
    { id: "geo-distance-midpoint-v2", title: "Find Endpoint Given Midpoint and One Endpoint", channel: "Mario's Math Tutoring", duration: "5:26", youtubeId: "ZBkVGZwjElY", start: 0, end: 128, covers: "Using the midpoint formula to find a missing endpoint when the midpoint and the other endpoint are known." },
    { id: "geo-distance-midpoint-v3", title: "Dividing line segments according to ratio", channel: "Khan Academy", duration: "3:56", youtubeId: "Cx-_PxD4DJM", start: 94, end: 236, covers: "Finding the point that splits a segment in a ratio such as 3 to 5 by moving that fraction of the way in x and in y." },
  ],
  "geo-parallel-perpendicular": [
    { id: "geo-parallel-perpendicular-v1", title: "Parallel and Perpendicular Lines: Writing Equations Through a Point (Algebra 1 / Geometry)", channel: "Mario's Math Tutoring", duration: "12:37", youtubeId: "xw22VahNnEs", start: 92, end: 331, covers: "Writing the equation of a line through a point: same slope for parallel, flipped slope for perpendicular, from standard form." },
    { id: "geo-parallel-perpendicular-v3", title: "How To Tell If Two Lines Are Parallel, Perpendicular, or Neither?", channel: "The Organic Chemistry Tutor", duration: "3:59", youtubeId: "Uq8pSFaXPmQ", start: 0, end: 218, covers: "Reading the slopes of two equations: equal means parallel, opposite reciprocals means perpendicular, anything else is neither." },
  ],
  "geo-circle-equations": [
    { id: "geo-circle-equations-v1", title: "Graphing Circles and Writing Equations of Circles In Standard Form", channel: "The Organic Chemistry Tutor", duration: "10:04", youtubeId: "u_39J-syjB0", start: 188, end: 335, covers: "Completing the square on x and y to turn a circle equation into standard form and read off the center and radius." },
    { id: "geo-circle-equations-v2", title: "Points inside/outside/on a circle", channel: "Khan Academy", duration: "3:52", youtubeId: "S6BHQMk8C_A", start: 66, end: 232, covers: "Deciding whether a point is inside, on or outside a circle by comparing its distance from the center with the radius." },
    { id: "geo-circle-equations-v3", title: "Write the equation of a circle given the center and a point it passes through", channel: "Brian McLogan", duration: "3:27", youtubeId: "5dtdupxyQK0", start: 61, end: 207, covers: "Putting a point on the circle into (x minus h) squared plus (y minus k) squared to find r squared, then writing the equation." },
  ],
};
