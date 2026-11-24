import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "geo-distance-midpoint": [
    { id: "geo-distance-midpoint-v1", title: "Find the perimeter of a triangle on a coordinate plane", channel: "Brian McLogan", duration: "6:03", youtubeId: "M5OzJuVgItc", covers: "Using the distance formula on each side of a triangle from its corner coordinates and adding the lengths to get the perimeter." },
    { id: "geo-distance-midpoint-v2", title: "Find Endpoint Given Midpoint and One Endpoint", channel: "Mario's Math Tutoring", duration: "5:26", youtubeId: "ZBkVGZwjElY", covers: "Using the midpoint formula to find a missing endpoint when the midpoint and the other endpoint are known." },
    { id: "geo-distance-midpoint-v3", title: "Dividing line segments according to ratio", channel: "Khan Academy", duration: "3:56", youtubeId: "Cx-_PxD4DJM", covers: "Finding the point that splits a segment in a ratio such as 3 to 2 by moving that fraction of the way in x and in y." },
  ],
  "geo-parallel-perpendicular": [
    { id: "geo-parallel-perpendicular-v1", title: "Parallel and Perpendicular Lines: Writing Equations Through a Point (Algebra 1 / Geometry)", channel: "Mario's Math Tutoring", duration: "12:37", youtubeId: "xw22VahNnEs", covers: "Same slope for parallel, opposite reciprocal slope for perpendicular, then writing the equation of the new line through a given point, from an equation or a graph." },
    { id: "geo-parallel-perpendicular-v2", title: "Classifying a quadrilateral on the coordinate plane", channel: "Khan Academy", duration: "5:08", youtubeId: "vsgrWDLEzcQ", covers: "Finding the slope of each side of a quadrilateral from its corners to check for parallel sides and decide what shape it is." },
    { id: "geo-parallel-perpendicular-v3", title: "How To Tell If Two Lines Are Parallel, Perpendicular, or Neither?", channel: "The Organic Chemistry Tutor", duration: "3:59", youtubeId: "Uq8pSFaXPmQ", covers: "Reading the slopes of two equations: equal means parallel, opposite reciprocals means perpendicular, anything else is neither." },
    { id: "geo-parallel-perpendicular-v4", title: "Determine the slope and y intercept from an equation in standard form", channel: "Brian McLogan", duration: "2:44", youtubeId: "RZAMCkaw8Nw", covers: "Solving an equation in standard form for y to read the slope." },
  ],
  "geo-circle-equations": [
    { id: "geo-circle-equations-v1", title: "Graphing Circles and Writing Equations of Circles In Standard Form", channel: "The Organic Chemistry Tutor", duration: "10:04", youtubeId: "u_39J-syjB0", covers: "Reading the center and radius from (x minus h) squared plus (y minus k) squared, completing the square, and writing the equation from a center and radius." },
    { id: "geo-circle-equations-v2", title: "Points inside/outside/on a circle", channel: "Khan Academy", duration: "3:52", youtubeId: "S6BHQMk8C_A", covers: "Deciding whether a point is inside, on or outside a circle by comparing its distance from the center with the radius." },
    { id: "geo-circle-equations-v3", title: "Write the equation of a circle given the center and a point it passes through", channel: "Brian McLogan", duration: "3:27", youtubeId: "5dtdupxyQK0", covers: "Putting the point into (x minus h) squared plus (y minus k) squared to find r squared, then writing the equation." },
  ],
};
