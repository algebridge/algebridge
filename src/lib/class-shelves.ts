/**
 * What a student's classes put in the shop (/shop): each class's rewards and
 * what this student asked for. A class whose teacher turned every reward off,
 * and that owes the student nothing, has no shelf.
 */

import { getClassRewards, getMyRewardRequests, type ClassReward, type RewardRequest } from "@/lib/class-rewards";
import { getMyClassesAsStudent } from "@/lib/teacher";

export interface ClassShelf {
  id: string;
  name: string;
  period: string | null;
  rewards: ClassReward[];
  mine: RewardRequest[];
}

export interface ClassShelves {
  /** In a class at all, so the shop does not ask them to join one. */
  inClass: boolean;
  shelves: ClassShelf[];
}

export const NO_SHELVES: ClassShelves = { inClass: false, shelves: [] };

/** Shelves with something on them, in the order the classes came. */
export function stockedShelves(shelves: ClassShelf[]): ClassShelf[] {
  return shelves.filter((s) => s.rewards.length > 0 || s.mine.length > 0);
}

export async function getClassShelves(): Promise<ClassShelves> {
  const classes = await getMyClassesAsStudent();
  const shelves = await Promise.all(
    classes.map(async (c) => {
      const [r, mine] = await Promise.all([getClassRewards(c.id), getMyRewardRequests(c.id)]);
      return { id: c.id, name: c.name, period: c.period, rewards: r.rewards, mine };
    })
  );
  return { inClass: classes.length > 0, shelves: stockedShelves(shelves) };
}
