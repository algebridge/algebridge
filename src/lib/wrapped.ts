/**
 * Algebridge Wrapped: a student's totals, read from their saved progress.
 * Everything here comes from what the save already records; time on the
 * platform is counted only from `activeSince`, and the page says so.
 */
import { allUnits, COURSES } from "@/data/curriculum";
import { localDay } from "@/lib/traffic";
import type { UserProgress } from "@/types";

export const ACTIVE_DAYS_MAX = 400;

/** Adds active seconds to the save (mutates and returns it). */
export function addActiveSeconds(progress: UserProgress, seconds: number, now = new Date()): UserProgress {
  if (!(seconds > 0)) return progress;
  progress.activeSeconds = Math.round((progress.activeSeconds ?? 0) + seconds);
  if (!progress.activeSince) progress.activeSince = now.toISOString();
  const day = localDay(now);
  const days = progress.activeDays ?? [];
  if (days[days.length - 1] !== day && !days.includes(day)) {
    progress.activeDays = [...days, day].slice(-ACTIVE_DAYS_MAX);
  }
  return progress;
}

export interface WrappedSkill {
  id: string;
  title: string;
  unitTitle: string;
  attempted: number;
}

export interface WrappedStats {
  activeSeconds: number;
  activeSince: string | null;
  activeDays: number;
  bridgeysEarned: number;
  bridgeysNow: number;
  problemsSolved: number;
  problemsAttempted: number;
  problemsCorrect: number;
  accuracy: number | null;
  skillsComplete: number;
  totalSkills: number;
  unitsComplete: number;
  totalUnits: number;
  coursesStarted: string[];
  videosWatched: number;
  xp: number;
  streak: number;
  badges: number;
  goalDays: number;
  bossesBeaten: number;
  furnitureOwned: number;
  titlesOwned: number;
  topSkill: WrappedSkill | null;
}

export function computeWrapped(progress: UserProgress): WrappedStats {
  const units = allUnits();
  let skillsComplete = 0;
  let totalSkills = 0;
  let problemsAttempted = 0;
  let problemsCorrect = 0;
  let videosWatched = 0;
  let topSkill: WrappedSkill | null = null;
  const started = new Set<string>();

  for (const unit of units) {
    for (const skill of unit.skills) {
      totalSkills += 1;
      const sp = progress.skills[skill.id];
      if (!sp) continue;
      if (sp.level === "proficient" || sp.level === "mastered") skillsComplete += 1;
      problemsAttempted += sp.problemsAttempted ?? 0;
      problemsCorrect += sp.problemsCorrect ?? 0;
      if (sp.videoWatched) videosWatched += 1;
      if ((sp.problemsAttempted ?? 0) > 0) {
        const course = COURSES.find((c) => c.units.includes(unit));
        if (course) started.add(course.name);
        if (!topSkill || sp.problemsAttempted > topSkill.attempted) {
          topSkill = { id: skill.id, title: skill.title, unitTitle: unit.title, attempted: sp.problemsAttempted };
        }
      }
    }
  }

  const unitsComplete = units.filter(
    (u) =>
      u.skills.length > 0 &&
      u.skills.every((s) => {
        const level = progress.skills[s.id]?.level;
        return level === "proficient" || level === "mastered";
      }),
  ).length;

  return {
    activeSeconds: progress.activeSeconds ?? 0,
    activeSince: progress.activeSince ?? null,
    activeDays: progress.activeDays?.length ?? 0,
    bridgeysEarned: progress.bridgeysLifetime ?? progress.bridgeys ?? 0,
    bridgeysNow: progress.bridgeys ?? 0,
    problemsSolved: progress.totalProblemsSolved ?? 0,
    problemsAttempted,
    problemsCorrect,
    accuracy: problemsAttempted > 0 ? Math.round((problemsCorrect / problemsAttempted) * 100) : null,
    skillsComplete,
    totalSkills,
    unitsComplete,
    totalUnits: units.length,
    coursesStarted: [...started],
    videosWatched,
    xp: progress.xp ?? 0,
    streak: progress.streak ?? 0,
    badges: progress.badges?.length ?? 0,
    goalDays: progress.goalDays?.length ?? 0,
    bossesBeaten: progress.arena?.beaten?.length ?? 0,
    furnitureOwned: progress.ownedFurniture?.length ?? 0,
    titlesOwned: progress.ownedTitles?.length ?? 0,
    topSkill,
  };
}

/** "3 h 12 min", "14 min", "under a minute". */
export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  if (mins < 1) return "under a minute";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} h` : `${h} h ${m} min`;
}

export interface WrappedPersona {
  name: string;
  line: string;
}

/** The one title a student's numbers earn. First match wins, so the order is the ranking. */
export function wrappedPersona(s: WrappedStats): WrappedPersona {
  if (s.accuracy != null && s.accuracy >= 85 && s.problemsAttempted >= 20) {
    return { name: "The Sharpshooter", line: `${s.accuracy}% of your answers hit the mark.` };
  }
  if (s.streak >= 7) {
    return { name: "The Streak Keeper", line: `${s.streak} days in a row. You keep showing up.` };
  }
  if (s.problemsAttempted >= 100) {
    return { name: "The Grinder", line: `${s.problemsAttempted.toLocaleString("en-US")} answers given. You do the reps.` };
  }
  if (s.unitsComplete >= 2) {
    return { name: "The Bridge Builder", line: `${s.unitsComplete} units finished, one skill at a time.` };
  }
  if (s.bridgeysEarned >= 500) {
    return { name: "The Collector", line: `${s.bridgeysEarned.toLocaleString("en-US")} Bridgeys earned the honest way.` };
  }
  return { name: "The Explorer", line: "Every expert started exactly where you are." };
}
