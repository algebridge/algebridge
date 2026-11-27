import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "coordinate-plane": [
    { id: "coordinate-plane-v1", title: "Algebra Basics: Graphing On The Coordinate Plane", channel: "Math Antics", duration: "10:14", youtubeId: "9Uc62CuQjc4", covers: "Plotting a point by moving from the origin by each coordinate, and naming the four quadrants.", start: 420, end: 573 },
    { id: "coordinate-plane-v2", title: "Midpoint formula", channel: "Khan Academy", duration: "6:41", youtubeId: "Ez_-RwV9WVo", covers: "Finding the midpoint of two points by averaging the x values and the y values.", start: 95, end: 272 },
    { id: "coordinate-plane-v3", title: "Distances in the coordinate plane (between reflected points)", channel: "Khan Academy", duration: "5:29", youtubeId: "-GI96_8q2OE", covers: "Reflecting a point across an axis and finding the distance between the two points.", start: 0, end: 125 },
  ],
  "slope": [
    { id: "slope-v1", title: "Algebra Basics: Slope And Distance", channel: "Math Antics", duration: "12:00", youtubeId: "rpMu98yRk40", covers: "What slope is as change in y over change in x, and how to find it from two points.", start: 90, end: 304 },
    { id: "slope-v2", title: "Calculating slope from tables", channel: "Khan Academy", duration: "2:39", youtubeId: "pGsicLglzY8", covers: "Finding the slope, the change per step, from the numbers in a table." },
  ],
  "graphing-lines": [
    { id: "graphing-lines-v1", title: "Basic Linear Functions", channel: "Math Antics", duration: "13:23", youtubeId: "MXV65i9g1Xg", covers: "How b in y = mx + b shifts a line up or down and sets its y-intercept.", start: 458, end: 631 },
    { id: "graphing-lines-v2", title: "Graph from slope-intercept equation example", channel: "Khan Academy", duration: "3:01", youtubeId: "uk7gS3cZVp4", covers: "Graphing y = 1/3 x minus 2 by plotting the y-intercept and following the slope." },
  ],
  "intercepts": [
    { id: "intercepts-v1", title: "Finding intercepts from an equation", channel: "Khan Academy", duration: "4:08", youtubeId: "xGmef7lFc5w", covers: "Finding the x-intercept and y-intercept of an equation like negative 5x + 4y = 20 by setting each variable to 0.", start: 0, end: 212 },
    { id: "intercepts-v2", title: "Slope, x-intercept, y-intercept meaning in context", channel: "Khan Academy", duration: "3:59", youtubeId: "XQlaZuh7E8w", covers: "Reading what the slope and both intercepts mean in a draining bathtub story." },
  ],
};
