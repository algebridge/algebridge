import { getSkill, getUnit } from "@/data/curriculum";
import { REQUIRED_CORRECT } from "@/lib/gamification";
import { solvedCount } from "@/lib/progress";
import type { ClassAssignment, UserProgress } from "@/types";

/** Every skill an assignment covers (one skill, or the whole unit). */
export function assignmentSkillIds(assignment: ClassAssignment): string[] {
  const unit = getUnit(assignment.unitId);
  if (!unit) return [];
  if (assignment.skillId) {
    return unit.skills.some((s) => s.id === assignment.skillId) ? [assignment.skillId] : [];
  }
  return unit.skills.map((s) => s.id);
}

/** Display title, the teacher's own wording wins, otherwise the curriculum's. */
export function assignmentTitle(assignment: ClassAssignment): string {
  if (assignment.title) return assignment.title;
  if (assignment.skillId) {
    const skill = getSkill(assignment.unitId, assignment.skillId);
    if (skill) return skill.title;
  }
  const unit = getUnit(assignment.unitId);
  return unit ? `Unit ${unit.number}: ${unit.title}` : "Assigned work";
}

export function assignmentSubtitle(assignment: ClassAssignment): string {
  const unit = getUnit(assignment.unitId);
  if (!unit) return "";
  if (assignment.skillId) return `Unit ${unit.number} · ${unit.title}`;
  return `${unit.skills.length} skills`;
}

/** Where "Start" should send the student. */
export function assignmentHref(assignment: ClassAssignment): string {
  if (assignment.skillId) return `/learn/${assignment.unitId}/${assignment.skillId}`;
  return `/unit/${assignment.unitId}`;
}

const DONE_LEVELS = new Set(["proficient", "mastered"]);

/** How much of an assignment a given progress blob has finished. */
/**
 * When the student finished every skill of an assignment: the latest finish
 * among its skills. Null while unfinished. Saves from before finish times were
 * kept fall back to the skill's last practice.
 */
export function assignmentCompletedAt(progress: UserProgress | null, assignment: ClassAssignment): string | null {
  if (!assignmentProgress(progress, assignment).complete) return null;
  let latest: string | null = null;
  for (const id of assignmentSkillIds(assignment)) {
    const s = progress?.skills[id];
    const at = s?.completedAt ?? s?.lastPracticed ?? null;
    if (at && (!latest || at > latest)) latest = at;
  }
  return latest;
}

export function assignmentProgress(
  progress: UserProgress | null,
  assignment: ClassAssignment
): { done: number; total: number; percent: number; complete: boolean } {
  const skillIds = assignmentSkillIds(assignment);
  const total = skillIds.length;
  if (total === 0) return { done: 0, total: 0, percent: 0, complete: false };
  const done = progress
    ? skillIds.filter((id) => DONE_LEVELS.has(progress.skills[id]?.level ?? "locked")).length
    : 0;
  return {
    done,
    total,
    percent: Math.round((done / total) * 100),
    complete: done === total,
  };
}

export interface AssignmentWork {
  /** First-try right answers that count toward finishing, across the assignment's skills. */
  solved: number;
  /** How many of those finish it: 5 for each skill. */
  needed: number;
  /** 0 to 100, how far along. A finished skill is all of its share. */
  percent: number;
  /** Every answer given on these skills, and how many were right. */
  attempted: number;
  correct: number;
  /** The last time any of these skills was practiced. */
  lastPracticed: string | null;
  complete: boolean;
}

/**
 * How far a student is inside an assignment, not only whether it is finished:
 * a one-skill assignment used to read 0/1 until the fifth right answer.
 */
export function assignmentWork(progress: UserProgress | null, assignment: ClassAssignment): AssignmentWork {
  const skillIds = assignmentSkillIds(assignment);
  const needed = skillIds.length * REQUIRED_CORRECT;
  let solved = 0;
  let attempted = 0;
  let correct = 0;
  let lastPracticed: string | null = null;
  let done = 0;
  for (const id of skillIds) {
    const s = progress?.skills[id];
    if (!s) continue;
    const finished = DONE_LEVELS.has(s.level);
    if (finished) done += 1;
    solved += finished ? REQUIRED_CORRECT : Math.min(solvedCount(s), REQUIRED_CORRECT);
    attempted += s.problemsAttempted ?? 0;
    correct += s.problemsCorrect ?? 0;
    if (s.lastPracticed && (!lastPracticed || s.lastPracticed > lastPracticed)) lastPracticed = s.lastPracticed;
  }
  correct = Math.min(correct, attempted);
  return {
    solved,
    needed,
    percent: needed ? Math.round((solved / needed) * 100) : 0,
    attempted,
    correct,
    lastPracticed,
    complete: skillIds.length > 0 && done === skillIds.length,
  };
}

export type DueTone = "overdue" | "today" | "soon" | "later" | "none";

/**
 * Human due-date label. Compares calendar days in the viewer's own timezone,
 * so "today" means today for the student looking at it.
 */
export function dueLabel(dueDate: string | null): { text: string; tone: DueTone } {
  if (!dueDate) return { text: "No due date", tone: "none" };
  const [y, m, d] = dueDate.split("-").map(Number);
  if (!y || !m || !d) return { text: "No due date", tone: "none" };

  const due = new Date(y, m - 1, d);
  const today = new Date();
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((due.getTime() - startOfToday.getTime()) / 86_400_000);

  const pretty = due.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  if (days < 0) return { text: `Overdue · due ${pretty}`, tone: "overdue" };
  if (days === 0) return { text: "Due today", tone: "today" };
  if (days === 1) return { text: "Due tomorrow", tone: "soon" };
  if (days <= 7) return { text: `Due ${pretty} · in ${days} days`, tone: "soon" };
  return { text: `Due ${pretty}`, tone: "later" };
}
