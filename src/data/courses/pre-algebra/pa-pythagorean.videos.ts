import type { CourseVideos } from "@/data/courses/shared";

export const VIDEOS: CourseVideos = {
  // Verified Nov 23 2026: oEmbed 200 with the channel named, playableInEmbed true, length in range.
  "pa-roots-irrationals": { id: "pa-roots-irrationals-v", title: "Introduction to rational and irrational numbers", channel: "Khan Academy", duration: "5:54", youtubeId: "cLP7INqs3JM" },
  "pa-pythagorean-theorem": { id: "pa-pythagorean-theorem-v", title: "The Pythagorean Theorem", channel: "Math Antics", duration: "12:55", youtubeId: "WqhlG3Vakw8" },
  // Verified Nov 27 2026: oEmbed 200, Khan Academy; the same first video the skill's lesson list plays.
  "pa-pythagorean-applications": { id: "pa-pythagorean-applications-v", title: "Example finding distance with Pythagorean theorem", channel: "Khan Academy", duration: "3:40", youtubeId: "apkT6rVE8qo" },
};
