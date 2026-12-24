import type { CourseVideos } from "@/data/courses/shared";

/**
 * Sourced November 23, 2026 the same way as src/data/algebra2/videos.ts: live
 * YouTube search, trusted channel only, oEmbed 200 with that author, and the
 * watch page showing "playableInEmbed":true with lengthSeconds from 60 to 900.
 * Titles are YouTube's own minus the channel name and course breadcrumb.
 */
export const VIDEOS: CourseVideos = {
  "pa-exponent-rules": {
    id: "pa-exponent-rules-v",
    title: "Exponent rules part 1",
    channel: "Khan Academy",
    duration: "9:43",
    youtubeId: "kITJ6qH7jS0",
  },
  "pa-scientific-notation": {
    id: "pa-scientific-notation-v",
    title: "Scientific notation examples",
    channel: "Khan Academy",
    duration: "11:26",
    youtubeId: "i6lfVUp5RW8",
  },
  "pa-sci-notation-operations": {
    id: "pa-sci-notation-operations-v",
    title: "Multiplying and dividing in scientific notation (example)",
    channel: "Khan Academy",
    duration: "2:53",
    youtubeId: "497oIjqRPco",
  },
};
