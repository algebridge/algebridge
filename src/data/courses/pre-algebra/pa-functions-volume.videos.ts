import type { CourseVideos } from "@/data/courses/shared";

/**
 * Lesson videos, sourced November 23, 2026 from live YouTube searches, kept
 * only from the trusted channel list, then checked live: oEmbed returned 200
 * with the channel written here, and the watch page had "playableInEmbed":true
 * with the lengthSeconds written here as the duration. Titles are YouTube's
 * own, minus the channel name and Khan Academy's course breadcrumb. None of
 * these ids is used anywhere else in src/data.
 */
export const VIDEOS: CourseVideos = {
  "pa-function-basics": {
    id: "pa-function-basics-v",
    title: "What is a function?",
    channel: "Khan Academy",
    duration: "7:56",
    youtubeId: "kvGsIo1TmsM",
  },
  "pa-comparing-functions": {
    id: "pa-comparing-functions-v",
    title: "Comparing linear functions 1",
    channel: "Khan Academy",
    duration: "2:22",
    youtubeId: "fZO-JylMFqY",
  },
  "pa-volume": {
    id: "pa-volume-v",
    title: "Volume",
    channel: "The Organic Chemistry Tutor",
    duration: "12:10",
    youtubeId: "VYGrZZEPq5Y",
  },
};
