import type { Skill } from "@/types";

/**
 * The line a search result or an AI assistant shows for a lesson: what it
 * teaches, in the lesson's own words, then what is on the page. Long goals
 * drop the second part rather than run past what a result shows.
 */
export function lessonDescription(skill: Skill, course: string): string {
  const full = `${skill.learningGoal} Free ${course} lesson: the key idea, a worked example and practice problems.`;
  return full.length <= 200 ? full : `${skill.learningGoal} Free ${course} lesson.`;
}
