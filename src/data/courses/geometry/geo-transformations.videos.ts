import type { CourseVideos } from "@/data/courses/shared";

/**
 * Geometry Unit 1, Constructions & Rigid Transformations: worked examples,
 * ideas, rules, standards and videos for its three skills.
 *
 * Videos sourced November 23, 2026 the way src/data/algebra2/videos.ts
 * describes: a live YouTube search, a trusted channel, oEmbed answering 200
 * with that channel as author, and a watch page with "playableInEmbed":true
 * and a length between 1:00 and 15:00. No id is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "geo-rigid-motions": {
    id: "geo-rigid-motions-v",
    title: "Rotation & Reflection Rules",
    channel: "Mario's Math Tutoring",
    duration: "6:22",
    youtubeId: "zyHyhf78T4Y",
  },
  "geo-symmetry": {
    id: "geo-symmetry-v",
    title: "How to Identify and Calculate Rotational Symmetry",
    channel: "Mario's Math Tutoring",
    duration: "2:55",
    youtubeId: "ygB9QbbaM-I",
  },
  "geo-angle-proofs": {
    id: "geo-angle-proofs-v",
    title: "Parallel Lines Cut by a Transversal, Solve for Angles",
    channel: "Mario's Math Tutoring",
    duration: "8:23",
    youtubeId: "RaQAhtdV7Pk",
  },
};
