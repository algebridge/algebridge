/**
 * The rink without its problems: where it is, where things stand, what it
 * pays. The Bridgeys ledger reads this on every page, so it must not import
 * the problem generators the way rink.ts does.
 */

import { units } from "@/data/curriculum";
import { SCENE_W } from "@/lib/dollhouse";
import { bridgeysForSkill } from "@/lib/gamification";
import type { UserProgress } from "@/types";

/** The rink, as an ellipse in scene units. */
export const RINK = { cx: SCENE_W / 2, cy: 600, rx: 400, ry: 130 } as const;

/** The back of the house, which the backyard looks at. Two storeys, like the front. */
export const BACK_HOUSE = { left: 220, right: 980, wallTop: 118, base: 402, apex: 22 } as const;

/** Where the boards stand: the rink plus a little for the rail. */
export const BOARD = 14;

export interface RinkSlot {
  id: string;
  /** Scene units, at the object's feet. */
  x: number;
  y: number;
  /** Size multiplier: things behind the rink are further away. */
  scale: number;
  /** Paint order; larger draws later (in front). */
  depth: number;
  label: string;
}

/** Fixed places a decoration can stand, so the rink stays a rink. */
export const RINK_SLOTS: RinkSlot[] = [
  { id: "back-left", x: 330, y: 452, scale: 0.9, depth: 1, label: "back left" },
  { id: "back-center", x: 600, y: 446, scale: 0.9, depth: 1, label: "back centre" },
  { id: "back-right", x: 870, y: 452, scale: 0.9, depth: 1, label: "back right" },
  { id: "left", x: 112, y: 664, scale: 1.05, depth: 3, label: "left end" },
  { id: "right", x: 1088, y: 664, scale: 1.05, depth: 3, label: "right end" },
  { id: "front-left", x: 300, y: 792, scale: 1.15, depth: 5, label: "front left" },
  { id: "front-right", x: 900, y: 792, scale: 1.15, depth: 5, label: "front right" },
];

export function getRinkSlot(id: string): RinkSlot | undefined {
  return RINK_SLOTS.find((s) => s.id === id);
}

/** Is a point on the rink, kept `margin` units in from the boards? */
export function onRink(x: number, y: number, margin = 0): boolean {
  const dx = (x - RINK.cx) / (RINK.rx - margin);
  const dy = (y - RINK.cy) / (RINK.ry - margin);
  return dx * dx + dy * dy <= 1;
}

/** The nearest point on the rink to one that has left it. */
export function clampToRink(x: number, y: number, margin = 0): { x: number; y: number } {
  if (onRink(x, y, margin)) return { x, y };
  const rx = RINK.rx - margin;
  const ry = RINK.ry - margin;
  const a = Math.atan2((y - RINK.cy) / ry, (x - RINK.cx) / rx);
  return { x: RINK.cx + rx * Math.cos(a), y: RINK.cy + ry * Math.sin(a) };
}

/**
 * The unit a student is on: the one holding their first unfinished skill in
 * course order, or the last unit once everything is done.
 */
export function currentUnit(progress: UserProgress) {
  for (const u of units) {
    const unfinished = u.skills.some((s) => {
      const lvl = progress.skills[s.id]?.level;
      return lvl !== "proficient" && lvl !== "mastered";
    });
    if (unfinished) return u;
  }
  return units[units.length - 1];
}

/** What a rink problem pays: a slice of what the skill paid to finish. */
export function rinkPayFor(skillId: string): number {
  return Math.max(2, Math.round(bridgeysForSkill(skillId) / 4));
}

/** The most the rink pays in a day, so it is a place to review, never a mine. */
export const RINK_DAILY_CAP = 60;

export function rinkRemainingToday(progress: UserProgress, day: string): number {
  const r = progress.rink;
  if (!r || r.day !== day) return RINK_DAILY_CAP;
  return Math.max(0, RINK_DAILY_CAP - r.earned);
}
