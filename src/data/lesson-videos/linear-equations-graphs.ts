import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "coordinate-plane": [
    { id: "coordinate-plane-v1", title: "Algebra Basics: Graphing On The Coordinate Plane", channel: "Math Antics", duration: "10:14", youtubeId: "9Uc62CuQjc4", covers: "Plotting points and naming quadrants on the coordinate plane." },
    { id: "coordinate-plane-v2", title: "Midpoint formula", channel: "Khan Academy", duration: "6:41", youtubeId: "Ez_-RwV9WVo", covers: "Finding the midpoint between two points on a coordinate grid." },
  ],
  "slope": [
    { id: "slope-v1", title: "Algebra Basics: Slope And Distance", channel: "Math Antics", duration: "12:00", youtubeId: "rpMu98yRk40", covers: "What slope is as rise over run and how to find it from two points." },
    { id: "slope-v2", title: "Calculating slope from tables", channel: "Khan Academy", duration: "2:39", youtubeId: "pGsicLglzY8", covers: "Finding the slope, the change per step, from the numbers in a table." },
  ],
  "graphing-lines": [
    { id: "graphing-lines-v1", title: "Basic Linear Functions", channel: "Math Antics", duration: "13:23", youtubeId: "MXV65i9g1Xg", covers: "Graphing a linear equation using its slope and y-intercept and finding points on the line." },
  ],
  "intercepts": [
    { id: "intercepts-v1", title: "Finding intercepts from an equation", channel: "Khan Academy", duration: "4:08", youtubeId: "xGmef7lFc5w", covers: "Finding the x-intercept and y-intercept of a line from its equation." },
  ],
};
