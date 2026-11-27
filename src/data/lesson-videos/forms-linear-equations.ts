import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "slope-intercept": [
    { id: "slope-intercept-v1", title: "Slope-intercept form", channel: "Khan Academy", duration: "8:59", youtubeId: "IL3UCuXrUzE", covers: "Reading the slope and y-intercept straight from y = mx + b and writing an equation from them.", start: 453, end: 539 },
    { id: "slope-intercept-v2", title: "Slope-intercept equation from two solutions example", channel: "Khan Academy", duration: "6:41", youtubeId: "XMJ72mtMn4Y", covers: "Finding the slope-intercept equation of a line from two points on it, then solving for b.", start: 0, end: 365 },
  ],
  "point-slope": [
    { id: "point-slope-v1", title: "Introduction to point-slope form", channel: "Khan Academy", duration: "6:07", youtubeId: "K_OI9LA54AA", covers: "Writing point-slope form from a point and a slope, and reading them back from the equation.", start: 216, end: 367 },
    { id: "point-slope-v2", title: "Point-slope and slope-intercept form from two points", channel: "Khan Academy", duration: "7:06", youtubeId: "LtpXvUCrgrM", covers: "Finding the slope from two points and writing point-slope form with one of them.", start: 98, end: 334 },
  ],
  "standard-form": [
    { id: "standard-form-v1", title: "Converting linear equations to slope-intercept form", channel: "Khan Academy", duration: "5:07", youtubeId: "V6Xynlqc_tc", covers: "Rearranging an equation such as 4x + 2y = negative 8 into slope-intercept form to read the slope.", start: 0, end: 127 },
    { id: "standard-form-v2", title: "Converting from slope-intercept to standard form", channel: "Khan Academy", duration: "5:08", youtubeId: "XOIhNVeLfWs", covers: "Rewriting a slope-intercept equation with fractions in standard form with whole numbers.", start: 0, end: 274 },
  ],
  "parallel-perpendicular": [
    { id: "parallel-perpendicular-v1", title: "Finding Slopes of Parallel and Perpendicular Lines (and Graphing)!", channel: "Mashup Math", duration: "5:07", youtubeId: "acsR7w0I__w", covers: "Parallel lines share a slope and perpendicular slopes are negative reciprocals, with a line built through a point.", start: 35, end: 273 },
    { id: "parallel-perpendicular-v2", title: "Equations of parallel and perpendicular lines", channel: "Khan Academy", duration: "9:13", youtubeId: "9hryH94KFJA", covers: "Writing the equation of the line perpendicular to a given line through a point like (2, 8).", start: 455, end: 553 },
  ],
};
