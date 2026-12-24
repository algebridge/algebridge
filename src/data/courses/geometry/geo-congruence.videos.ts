import type { CourseVideos } from "@/data/courses/shared";

/**
 * Sourced November 23, 2026 the same way as src/data/algebra2/videos.ts: a
 * live YouTube search, trusted channels only, oEmbed 200 with this author, and
 * the watch page showing "playableInEmbed":true with lengthSeconds between
 * 60 and 900. Titles are YouTube's own, minus the channel name and Khan
 * Academy's breadcrumb, with no dashes.
 */
export const VIDEOS: CourseVideos = {
  "geo-congruence-criteria": {
    id: "geo-congruence-criteria-v",
    title: "Other triangle congruence postulates",
    channel: "Khan Academy",
    duration: "13:28",
    youtubeId: "8Ld8Csu4sEs",
  },
  "geo-triangle-properties": {
    id: "geo-triangle-properties-v",
    title: "ISOSCELES TRIANGLE THEOREMS EXPLAINED!",
    channel: "Mashup Math",
    duration: "7:54",
    youtubeId: "AzJs36FqkGU",
  },
  "geo-quadrilaterals": {
    id: "geo-quadrilaterals-v",
    title: "Quadrilaterals: Trapezoids, Parallelograms, Rectangles, Squares, and Rhombuses!",
    channel: "The Organic Chemistry Tutor",
    duration: "11:02",
    youtubeId: "WxqNG1E_pi8",
  },
};
