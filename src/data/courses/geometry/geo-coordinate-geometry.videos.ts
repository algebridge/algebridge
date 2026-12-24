import type { CourseVideos } from "@/data/courses/shared";

/**
 * IM Geometry Unit 6 (coordinate geometry): worked examples, ideas, rules,
 * standards and videos. Every worked example's card is written exactly the
 * way the generator writes that kind of problem, so the course checker
 * solves it.
 *
 * Videos checked Nov 23 2026: oEmbed author matches the channel, the watch
 * page says playableInEmbed true, and the length is 60 to 900 seconds.
 */
export const VIDEOS: CourseVideos = {
  "geo-distance-midpoint": {
    id: "geo-distance-midpoint-v",
    title: "Distance formula | Analytic geometry | Geometry",
    channel: "Khan Academy",
    duration: "9:39",
    youtubeId: "nyZuite17Pc",
  },
  "geo-parallel-perpendicular": {
    id: "geo-parallel-perpendicular-v",
    title: "Parallel and Perpendicular Lines: Writing Equations Through a Point (Algebra 1 / Geometry)",
    channel: "Mario's Math Tutoring",
    duration: "12:37",
    youtubeId: "xw22VahNnEs",
  },
  "geo-circle-equations": {
    id: "geo-circle-equations-v",
    title: "How To Find The Center and Radius of a Circle",
    channel: "The Organic Chemistry Tutor",
    duration: "6:37",
    youtubeId: "vSw9VAM8hfY",
  },
};
