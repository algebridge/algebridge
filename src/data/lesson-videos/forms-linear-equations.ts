import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "slope-intercept": [
    { id: "slope-intercept-v1", title: "Slope-intercept form", channel: "Khan Academy", duration: "8:59", youtubeId: "IL3UCuXrUzE", covers: "Reading the slope and y-intercept from y = mx + b and writing the equation." },
    { id: "slope-intercept-v2", title: "Slope-intercept equation from two solutions example", channel: "Khan Academy", duration: "6:41", youtubeId: "XMJ72mtMn4Y", covers: "Finding the slope-intercept equation of a line from two points on it." },
  ],
  "point-slope": [
    { id: "point-slope-v1", title: "Introduction to point-slope form", channel: "Khan Academy", duration: "6:07", youtubeId: "K_OI9LA54AA", covers: "What point-slope form is and how to write it from a point and a slope." },
    { id: "point-slope-v2", title: "Point-slope and slope-intercept form from two points", channel: "Khan Academy", duration: "7:06", youtubeId: "LtpXvUCrgrM", covers: "Writing point-slope form from two points and changing it to slope-intercept form." },
  ],
  "standard-form": [
    { id: "standard-form-v1", title: "Converting linear equations to slope-intercept form", channel: "Khan Academy", duration: "5:07", youtubeId: "V6Xynlqc_tc", covers: "Rearranging an equation such as Ax + By = C into slope-intercept form to read the slope." },
    { id: "standard-form-v2", title: "Converting from slope-intercept to standard form", channel: "Khan Academy", duration: "5:08", youtubeId: "XOIhNVeLfWs", covers: "Rewriting a slope-intercept equation in standard form with whole numbers." },
  ],
  "parallel-perpendicular": [
    { id: "parallel-perpendicular-v1", title: "Finding Slopes of Parallel and Perpendicular Lines (and Graphing)!", channel: "Mashup Math", duration: "5:07", youtubeId: "acsR7w0I__w", covers: "Parallel lines share a slope and perpendicular slopes are negative reciprocals, with a line built through a point." },
    { id: "parallel-perpendicular-v2", title: "Equations of parallel and perpendicular lines", channel: "Khan Academy", duration: "9:13", youtubeId: "9hryH94KFJA", covers: "Telling parallel, perpendicular or neither from slopes and writing the line perpendicular through a point like (2, 8)." },
  ],
};
