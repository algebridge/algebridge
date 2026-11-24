import type { Video } from "@/types";

/** Lesson videos for this unit, keyed by skill id: the first is the main lesson, the rest cover what it leaves out. */
export const LESSON_VIDEOS: Record<string, Video[]> = {
  "pa-dilations": [
    { id: "pa-dilations-v1", title: "Dilating points example", channel: "Khan Academy", duration: "3:07", youtubeId: "N0_HfmxdbCg", covers: "Multiplying a point's coordinates by a scale factor from the origin." },
    { id: "pa-dilations-v2", title: "Dilations: Geometry Transformations Explained!", channel: "Mashup Math", duration: "6:30", youtubeId: "BCllaARDOWI", covers: "What a dilation and scale factor are, how a figure grows or shrinks, and how to find the scale factor." },
  ],
  "pa-similar-triangles": [
    { id: "pa-similar-triangles-v1", title: "Similar triangles", channel: "Khan Academy", duration: "9:34", youtubeId: "BI-rtfZVXy0", covers: "What makes triangles similar: matching angles and sides in the same ratio." },
  ],
  "pa-slope-intro": [
    { id: "pa-slope-intro-v1", title: "Introduction to slope", channel: "Khan Academy", duration: "6:55", youtubeId: "MeU-KzdCBps", covers: "Slope as rise over run, how steep a line is, and positive and negative slope." },
    { id: "pa-slope-intro-v2", title: "Slope from two ordered pairs example 1", channel: "Khan Academy", duration: "7:12", youtubeId: "WkspBxrzuZo", covers: "Finding the slope of the line through two points." },
    { id: "pa-slope-intro-v3", title: "How to Find Slope from Two Points", channel: "Math with Mr. J", duration: "6:01", youtubeId: "asPVL-nVwHc", covers: "Using the slope formula with two points, including negative slopes." },
  ],
};
