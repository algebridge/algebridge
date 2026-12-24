import type { CourseVideos } from "@/data/courses/shared";

/**
 * Videos sourced November 23, 2026 the same way as src/data/algebra2/videos.ts:
 * found by a live YouTube search, trusted channel only, oEmbed returned 200
 * with this author, and the watch page carried "playableInEmbed":true with
 * lengthSeconds between 60 and 900 (the duration written here).
 */
export const VIDEOS: CourseVideos = {
  "pa-dilations": {
    id: "pa-dilations-v",
    title: "Dilating points example",
    channel: "Khan Academy",
    duration: "3:07",
    youtubeId: "N0_HfmxdbCg",
  },
  "pa-similar-triangles": {
    id: "pa-similar-triangles-v",
    title: "Similar triangles",
    channel: "Khan Academy",
    duration: "9:34",
    youtubeId: "BI-rtfZVXy0",
  },
  "pa-slope-intro": {
    id: "pa-slope-intro-v",
    title: "Slope from two ordered pairs example 1",
    channel: "Khan Academy",
    duration: "7:12",
    youtubeId: "WkspBxrzuZo",
  },
};
