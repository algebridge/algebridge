import type { CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos, sourced November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: a live YouTube search, trusted channels only, oEmbed 200 with the
 * channel named here, "playableInEmbed":true, and a lengthSeconds between 1:00
 * and 15:00 (the duration written here). No id is used anywhere else.
 */
export const VIDEOS: CourseVideos = {
  "geo-special-right-triangles": {
    id: "geo-special-right-triangles-v",
    title: "Special Right Triangles 30-60-90 & 45-45-90 (3 Easy Methods Explained)",
    channel: "Mario's Math Tutoring",
    duration: "9:42",
    youtubeId: "-l1xwn7zNZ4",
  },
  "geo-trig-ratios": {
    id: "geo-trig-ratios-v",
    title: "Basic trigonometry",
    channel: "Khan Academy",
    duration: "9:17",
    youtubeId: "Jsiy4TxgIME",
  },
  "geo-solving-right-triangles": {
    id: "geo-solving-right-triangles-v",
    title: "Solve a Right Triangle by Finding Missing Sides and Angles",
    channel: "Mario's Math Tutoring",
    duration: "9:52",
    youtubeId: "Fq76aHgp_uk",
  },
};
