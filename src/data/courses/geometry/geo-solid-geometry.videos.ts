import type { CourseVideos } from "@/data/courses/shared";

/**
 * One lesson video per skill, sourced November 23, 2026 the same way as
 * src/data/algebra2/videos.ts: a live YouTube search, a trusted channel,
 * oEmbed 200 with that author, "playableInEmbed":true and lengthSeconds
 * between 60 and 900 on the watch page, and an id used nowhere else.
 */
export const VIDEOS: CourseVideos = {
  "geo-cross-sections": {
    id: "geo-cross-sections-v",
    title: "Rotating 2D shapes in 3D",
    channel: "Khan Academy",
    duration: "4:11",
    youtubeId: "vdpyWeiHXmU",
  },
  "geo-volume": {
    id: "geo-volume-v",
    title: "Volume of a Cone and Pyramid, How to Find (Formula)",
    channel: "Mario's Math Tutoring",
    duration: "2:59",
    youtubeId: "TDXSE4s9b84",
  },
  "geo-spheres-density": {
    id: "geo-spheres-density-v",
    title: "Volume of a sphere",
    channel: "Khan Academy",
    duration: "2:34",
    youtubeId: "IelS2vg7JO8",
  },
};
