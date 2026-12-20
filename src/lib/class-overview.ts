/**
 * One class at a glance, for the teacher's command screen.
 *
 * Everything here is worked out from what the roster already carries: each
 * student's saved progress and their latest practice tries. Nothing new is
 * stored or fetched. The functions are pure so they can be tested and so the
 * sample page can feed them made-up students.
 */

import type { ClassAssignment, ProblemLogEntry, RosterStudent } from "@/types";
import { assignmentProgress, assignmentSkillIds, assignmentTitle } from "@/lib/assignments";

const DAY = 86_400_000;

export type CellState = "none" | "started" | "struggling" | "done" | "mastered";

export interface MapCell {
  state: CellState;
  attempted: number;
  correct: number;
}

export interface MapRow {
  studentId: string;
  name: string;
  cells: MapCell[];
}

export interface DayBar {
  /** yyyy-mm-dd, local. */
  day: string;
  tries: number;
  right: number;
  students: number;
}

export type NeedKind = "stuck" | "quiet" | "never" | "overdue";

export interface Need {
  key: string;
  kind: NeedKind;
  /** Short line a teacher can act on. */
  title: string;
  detail: string;
  studentId?: string;
  skillId?: string;
  assignmentId?: string;
}

export interface FeedItem {
  studentId: string;
  name: string;
  entry: ProblemLogEntry;
}

export interface ClassOverview {
  students: number;
  /** Practiced in the last 15 minutes. */
  now: string[];
  /** Practiced in the last 7 days. */
  activeWeek: string[];
  quietWeek: string[];
  /** Having a hard time this week: stuck on a skill, or under half of five or more first tries right. */
  hardTime: string[];
  /** First tries this week and the week before. */
  week: { tries: number; right: number; solved: number; minutes: number };
  lastWeek: { tries: number; right: number; solved: number };
  /** The last 14 days, oldest first. */
  days: DayBar[];
  /** Assigned work: student-by-assignment pairs finished, of all pairs. */
  assigned: { done: number; total: number; perAssignment: { id: string; title: string; done: number; total: number; due: string | null }[] };
  /** Skill ids across the top of the map, in course order. */
  mapSkills: string[];
  map: MapRow[];
  needs: Need[];
  feed: FeedItem[];
}

function localDay(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function nameOf(s: RosterStudent): string {
  return s.displayName ?? s.email ?? "Unnamed student";
}

function cellOf(s: RosterStudent, skillId: string): MapCell {
  const p = s.progress?.skills?.[skillId];
  const attempted = p?.problemsAttempted ?? 0;
  const correct = Math.min(p?.problemsCorrect ?? 0, attempted);
  let state: CellState = "none";
  if (p?.level === "mastered") state = "mastered";
  else if (p?.level === "proficient") state = "done";
  else if (attempted >= 4 && correct / attempted < 0.5) state = "struggling";
  else if (attempted > 0) state = "started";
  return { state, attempted, correct };
}

export interface OverviewOptions {
  now?: Date;
  /** Every skill id of the course, in order, so the map reads left to right like the course. */
  courseOrder?: string[];
  /** Most skills across the map. Default 12. */
  maxSkills?: number;
  skillTitle?: (id: string) => string;
}

export function classOverview(roster: RosterStudent[], assignments: ClassAssignment[], opts: OverviewOptions = {}): ClassOverview {
  const now = (opts.now ?? new Date()).getTime();
  const maxSkills = opts.maxSkills ?? 12;
  const title = opts.skillTitle ?? ((id: string) => id);
  const weekStart = now - 7 * DAY;
  const lastWeekStart = now - 14 * DAY;

  const days: DayBar[] = [];
  const dayIndex = new Map<string, number>();
  const dayStudents: Set<string>[] = [];
  for (let i = 13; i >= 0; i--) {
    const day = localDay(now - i * DAY);
    dayIndex.set(day, days.length);
    days.push({ day, tries: 0, right: 0, students: 0 });
    dayStudents.push(new Set());
  }

  const week = { tries: 0, right: 0, solved: 0, minutes: 0 };
  const lastWeek = { tries: 0, right: 0, solved: 0 };
  let weekSeconds = 0;
  const nowIds: string[] = [];
  const activeWeek: string[] = [];
  const quietWeek: string[] = [];
  const hardTime = new Set<string>();
  const feed: FeedItem[] = [];
  const needs: Need[] = [];
  const skillHeat = new Map<string, number>();

  for (const s of roster) {
    const log = s.progress?.problemLog ?? [];
    let latest = s.lastActiveAt ? new Date(s.lastActiveAt).getTime() : 0;
    if (!Number.isFinite(latest)) latest = 0;
    const wrongBySkill = new Map<string, { wrong: number; total: number }>();
    let myTries = 0;
    let myRight = 0;

    for (const e of log) {
      const t = new Date(e.at).getTime();
      if (!Number.isFinite(t)) continue;
      if (t > latest) latest = t;
      const di = dayIndex.get(localDay(t));
      if (di !== undefined) {
        days[di].tries += 1;
        if (e.correct) days[di].right += 1;
        dayStudents[di].add(s.id);
        skillHeat.set(e.skillId, (skillHeat.get(e.skillId) ?? 0) + 1);
      }
      if (t >= weekStart) {
        if (e.attempt === 1) {
          week.tries += 1;
          myTries += 1;
          if (e.correct) {
            week.right += 1;
            myRight += 1;
          }
        }
        if (e.correct) week.solved += 1;
        weekSeconds += Math.min(e.seconds || 0, 600);
        const w = wrongBySkill.get(e.skillId) ?? { wrong: 0, total: 0 };
        w.total += 1;
        if (!e.correct) w.wrong += 1;
        wrongBySkill.set(e.skillId, w);
      } else if (t >= lastWeekStart) {
        if (e.attempt === 1) {
          lastWeek.tries += 1;
          if (e.correct) lastWeek.right += 1;
        }
        if (e.correct) lastWeek.solved += 1;
      }
      feed.push({ studentId: s.id, name: nameOf(s), entry: e });
    }

    if (latest >= now - 15 * 60_000) nowIds.push(s.id);
    if (latest >= weekStart) activeWeek.push(s.id);
    else quietWeek.push(s.id);
    if (myTries >= 5 && myRight * 2 < myTries) hardTime.add(s.id);

    // Stuck: a skill with four or more wrong answers this week, most of the
    // tries wrong, and still unfinished.
    for (const [skillId, w] of wrongBySkill) {
      const level = s.progress?.skills?.[skillId]?.level;
      if (w.wrong >= 4 && w.wrong / w.total > 0.5 && level !== "proficient" && level !== "mastered") {
        hardTime.add(s.id);
        needs.push({
          key: `stuck:${s.id}:${skillId}`,
          kind: "stuck",
          title: `${nameOf(s)} is stuck on ${title(skillId)}`,
          detail: "Getting most answers wrong this week",
          studentId: s.id,
          skillId,
        });
      }
    }

    const attemptedAny = Object.values(s.progress?.skills ?? {}).some((p) => (p?.problemsAttempted ?? 0) > 0);
    const joined = new Date(s.joinedAt).getTime();
    if (!attemptedAny && log.length === 0) {
      if (Number.isFinite(joined) && now - joined > 2 * DAY) {
        needs.push({ key: `never:${s.id}`, kind: "never", title: `${nameOf(s)} has not started`, detail: "No problems yet", studentId: s.id });
      }
    } else if (latest < weekStart) {
      const ago = latest ? Math.floor((now - latest) / DAY) : null;
      needs.push({
        key: `quiet:${s.id}`,
        kind: "quiet",
        title: `${nameOf(s)} has gone quiet`,
        detail: ago === null ? "No recent practice" : `Last practiced ${ago} days ago`,
        studentId: s.id,
      });
    }
  }

  days.forEach((d, i) => (d.students = dayStudents[i].size));
  week.minutes = Math.round(weekSeconds / 60);

  // Assigned work.
  const perAssignment = assignments.map((a) => {
    const done = roster.filter((s) => assignmentProgress(s.progress, a).complete).length;
    return { id: a.id, title: assignmentTitle(a), done, total: roster.length, due: a.dueDate };
  });
  const assigned = {
    done: perAssignment.reduce((n, a) => n + a.done, 0),
    total: perAssignment.reduce((n, a) => n + a.total, 0),
    perAssignment,
  };
  const today = localDay(now);
  for (const a of perAssignment) {
    if (a.due && a.due < today && a.done < a.total && a.total > 0) {
      needs.push({
        key: `overdue:${a.id}`,
        kind: "overdue",
        title: `${a.title} is past due`,
        detail: `${a.total - a.done} of ${a.total} students have not finished`,
        assignmentId: a.id,
      });
    }
  }

  // The map: assigned skills first, then the skills the class touched most
  // in the last two weeks, laid out in course order.
  const picked: string[] = [];
  for (const a of assignments) for (const id of assignmentSkillIds(a)) if (!picked.includes(id)) picked.push(id);
  const hot = [...skillHeat.entries()].sort((a, b) => b[1] - a[1]).map(([id]) => id);
  for (const id of hot) if (!picked.includes(id)) picked.push(id);
  let mapSkills = picked.slice(0, maxSkills);
  if (opts.courseOrder) {
    const at = new Map(opts.courseOrder.map((id, i) => [id, i]));
    mapSkills = [...mapSkills].sort((a, b) => (at.get(a) ?? 1e9) - (at.get(b) ?? 1e9));
  }
  const map: MapRow[] = roster.map((s) => ({ studentId: s.id, name: nameOf(s), cells: mapSkills.map((id) => cellOf(s, id)) }));

  feed.sort((a, b) => b.entry.at.localeCompare(a.entry.at));
  const order: Record<NeedKind, number> = { stuck: 0, overdue: 1, quiet: 2, never: 3 };
  needs.sort((a, b) => order[a.kind] - order[b.kind] || a.title.localeCompare(b.title));

  return { students: roster.length, now: nowIds, activeWeek, quietWeek, hardTime: [...hardTime], week, lastWeek, days, assigned, mapSkills, map, needs, feed: feed.slice(0, 40) };
}

export function percent(right: number, tries: number): number | null {
  return tries > 0 ? Math.round((right / tries) * 100) : null;
}
