import type { CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos for Geometry Unit 7, sourced November 23, 2026 the same way
 * as src/data/algebra2/videos.ts: found by a live YouTube search, channel on
 * the trusted list, oEmbed returned 200 with that author, and the watch page
 * carried "playableInEmbed":true with lengthSeconds between 60 and 900.
 * Titles are YouTube's own minus the channel name and Khan Academy's
 * breadcrumb. No id is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "geo-circle-angles": {
    id: "geo-circle-angles-v",
    title: "Circle Theorems involving Angle Measures, Inscribed Angles, Intersecting Chords, Secants & Tangents",
    channel: "Mario's Math Tutoring",
    duration: "5:30",
    youtubeId: "XckhcRlr4w8",
  },
  "geo-arcs-sectors": {
    id: "geo-arcs-sectors-v",
    title: "Arc Length and Area of a Sector Given Central Angle (Using Proportions)",
    channel: "Mario's Math Tutoring",
    duration: "6:46",
    youtubeId: "4nG0LCZsci0",
  },
  "geo-radians": {
    id: "geo-radians-v",
    title: "Radians as ratio of arc length to radius",
    channel: "Khan Academy",
    duration: "6:40",
    youtubeId: "9qrx0aqyhS8",
  },
};
