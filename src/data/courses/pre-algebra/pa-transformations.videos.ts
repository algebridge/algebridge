import type { CourseVideos } from "@/data/courses/shared";

/**
 * Pre-Algebra unit 1 (scope of IM Grade 8 Unit 1, written in our own words).
 * Videos checked November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: trusted channel, oEmbed 200 with that author, the watch page
 * "playableInEmbed":true and a length between 1:00 and 15:00, and an id used
 * nowhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "pa-transform-points": {
    id: "pa-transform-points-v",
    title: "Rotation Rules in Geometry 90, 180, 270",
    channel: "Mario's Math Tutoring",
    duration: "8:57",
    youtubeId: "ZFNSuEl13Xs",
  },
  "pa-angle-relationships": {
    id: "pa-angle-relationships-v",
    title: "Parallel Lines Cut by a Transversal & Angle Relationships!",
    channel: "Mashup Math",
    duration: "9:35",
    youtubeId: "5PcMbN46NMA",
  },
  "pa-triangle-angles": {
    id: "pa-triangle-angles-v",
    title: "Triangle angle example 1",
    channel: "Khan Academy",
    duration: "6:03",
    youtubeId: "hmj3_zbz2eg",
  },
};
