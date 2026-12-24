import type { Video } from "@/types";
import type { WorkedExamples } from "@/data/worked-examples/types";
import type { SkillIdeas } from "@/data/skill-ideas/types";

/** A rule to remember (same shape as skill-rules.ts, kept here so unit files need no import cycle). */
export interface CourseRule {
  rule: string;
  example?: string;
}

/**
 * Everything a Pre-Algebra or Geometry unit adds to the shared per-skill
 * registries, keyed by its own skill ids. One file per unit, so a unit can
 * be built alone; src/data/courses/index.ts merges them.
 */
export interface CourseExtras {
  /** "See it done": worked examples, one per kind of practice card (worked-examples/types.ts). */
  examples: WorkedExamples;
  /** "Get the idea" (skill-ideas/types.ts). */
  ideas: SkillIdeas;
  /** Rules to remember, 2 to 4 per skill, each under 140 characters. */
  rules: Record<string, CourseRule[]>;
  /** CCSS-M codes each skill teaches ("8.G.B.7", "HSG-SRT.C.8"). */
  standards: Record<string, string[]>;
  /** [code, our short paraphrase] for every code above that standards.ts does not define yet. */
  standardDefs: [string, string][];
  /** Skills whose practice always or never offers the calculator (see problem-banks.ts). */
  calculator: { offered?: string[]; withheld?: string[] };
}

/** One verified lesson video per skill, keyed by skill id (exported as VIDEOS from each unit's .videos.ts, apart from its extras so that a page listing the lessons does not download them). */
export type CourseVideos = Record<string, Video>;

/**
 * The placeholder for a lesson with no verified video yet: an empty
 * youtubeId tells the lesson page to show the key idea instead of a player.
 */
export const NO_VIDEO: Video = { id: "course-no-video", title: "", channel: "", duration: "0:00", youtubeId: "" };

export function videoFor(videos: Record<string, Video>, skillId: string): Video {
  return videos[skillId] ?? NO_VIDEO;
}
