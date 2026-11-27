import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-dilations": [
    { id: "pa-dilations-v1", title: "Dilating points example", channel: "Khan Academy", duration: "3:07", youtubeId: "N0_HfmxdbCg", covers: "Plotting the image of a point under a dilation about a center with a scale factor, including a factor below 1." },
    { id: "pa-dilations-v2", title: "Dilation scale factor examples", channel: "Khan Academy", duration: "4:59", youtubeId: "b4ORXN7a0-w", end: 216, covers: "Finding the scale factor by comparing corresponding side lengths, and using a scale factor to find the length of the image." },
  ],
  "pa-similar-triangles": [
    { id: "pa-similar-triangles-v1", title: "Similar triangles", channel: "Khan Academy", duration: "9:34", youtubeId: "BI-rtfZVXy0", start: 158, end: 570, covers: "Matching angles make triangles similar, the sides are in one ratio, and a missing side comes from setting up that ratio, including a line parallel to one side." },
  ],
  "pa-slope-intro": [
    { id: "pa-slope-intro-v1", title: "Introduction to slope", channel: "Khan Academy", duration: "6:55", youtubeId: "MeU-KzdCBps", start: 33, end: 216, covers: "Slope as rise over run, how steep a line is, and why the same ratio holds anywhere on the line." },
    { id: "pa-slope-intro-v2", title: "Slope from two ordered pairs example 1", channel: "Khan Academy", duration: "7:12", youtubeId: "WkspBxrzuZo", start: 60, end: 274, covers: "Finding the slope of the line through two points as change in y over change in x, with a negative result." },
  ],
};
