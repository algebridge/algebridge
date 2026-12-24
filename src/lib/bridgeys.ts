import { getOrnament, getUnplacedOrnamentIds } from "@/data/ornament-catalog";
import { cityById, MAX_PLOTS, sanitizePlots } from "@/lib/world";
import { sanitizeAvatar } from "@/lib/avatar";
import { clampToYard } from "@/lib/dollhouse";
import {
  canHang,
  getBestOwnedFurniture,
  getFurnitureItem,
  getHouseStyle,
  getUnplacedFurnitureIds,
  migrateSlotPlacements,
  STARTER_HOUSE_ID,
} from "@/data/house-catalog";
import { getDisplayTitle } from "@/data/titles-catalog";
import { getRinkItem } from "@/data/rink-catalog";
import { getRinkSlot, RINK_DAILY_CAP, rinkPayFor, rinkRemainingToday } from "@/lib/rink-board";
import { getUnitPrize, UNIT_PRIZES } from "@/data/house-catalog";
import { units } from "@/data/curriculum";
import { getSwatch, USABLE } from "@/data/furniture-art";
import { currentSeason } from "@/lib/season";
import { BRIDGEY_REWARDS, bridgeysForSkill } from "@/lib/gamification";
import { getProgress, PROGRESS_UPDATED_EVENT, saveProgress, tallyDaily, touchActivity } from "@/lib/progress";
import { pieceUse } from "@/lib/house-functions";
import type { AvatarSpec, HouseFloor, HouseSurface, PlacedFurnitureEntry, UserProgress } from "@/types";

export type PurchaseResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

/* ── The founder's allowance ─────────────────────────────────────────
   Some accounts are charged nothing in the shop. Which ones is decided in
   the database (profiles.unlimited_bridgeys, admin-set and trigger-guarded)
   and handed to the app with the profile; it is never written into progress,
   so it cannot be copied from one save to another or switched on by editing
   local storage. The balance itself is untouched: earning still counts. */

let unlimited = false;

/** Set from the signed-in profile by AuthProvider. */
export function setUnlimitedBridgeys(on: boolean): void {
  if (unlimited === on) return;
  unlimited = on;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(PROGRESS_UPDATED_EVENT));
}

export function hasUnlimitedBridgeys(): boolean {
  return unlimited;
}

/* ── Where the economy reads and writes ──────────────────────────────
   Every purchase, placement and repaint below loads the student's progress,
   changes it and saves it. The /demo pages run the same house and shop on a
   progress that lives only in memory, so the load and the save go through
   this pair, which a demo swaps for its own while it is on screen
   (src/lib/progress-sandbox.ts) and puts back when it leaves. */

export interface ProgressStore {
  get: () => UserProgress;
  save: (progress: UserProgress) => void;
}

/** The student's own save: localStorage, and the cloud behind it. */
const SAVED: ProgressStore = { get: () => getProgress(), save: (progress) => saveProgress(progress) };
let store: ProgressStore = SAVED;

/** Point the economy at another progress, or back at the student's save with null. */
export function setProgressStore(next: ProgressStore | null): void {
  store = next ?? SAVED;
}

/** What the shop can spend: the balance, or no limit at all. */
export function spendable(progress: UserProgress): number {
  return unlimited ? Infinity : progress.bridgeys ?? 0;
}

function ensureBridgeyFields(progress: UserProgress): void {
  if (progress.bridgeys == null) progress.bridgeys = 25;
  if (progress.bridgeysLifetime == null) progress.bridgeysLifetime = progress.bridgeys;
  if (!progress.houseStyleId) progress.houseStyleId = STARTER_HOUSE_ID;
  if (!progress.ownedHouseStyles?.length) progress.ownedHouseStyles = [STARTER_HOUSE_ID];
  if (!progress.ownedFurniture) progress.ownedFurniture = [];
  if (!progress.placedFurniture) progress.placedFurniture = {};
  if (!progress.placedFurnitureItems) progress.placedFurnitureItems = [];
  if (!progress.ownedTitles) progress.ownedTitles = [];
  if (!progress.bridgeyRewardsClaimed) {
    progress.bridgeyRewardsClaimed = { complete: [] };
  }
  if (!progress.bridgeyRewardsClaimed.units) progress.bridgeyRewardsClaimed.units = [];
  if (progress.leaderboardOptIn == null) progress.leaderboardOptIn = true;
  // The board is opt-in from 3 Oct 2026. Every save made before then was put
  // on it by default (22 Sep), so each one comes off once, here; the
  // checkbox on the leaderboard page is the way on from then on.
  const defaults = progress as UserProgress & { leaderboardOffByDefault?: boolean };
  if (!defaults.leaderboardOffByDefault) {
    progress.leaderboardOptIn = false;
    progress.leaderboardDefaultV2 = true;
    defaults.leaderboardOffByDefault = true;
  }
  // On by default again from 11 Oct 2026 (Ivan): every student agrees at
  // sign-up to be shown unless they hide themselves, so each save goes back
  // on the board once, here. The checkbox on the leaderboard page hides it.
  // The flag must never be in the defaults, or old saves would skip this.
  if (!progress.leaderboardDefaultV3) {
    progress.leaderboardOptIn = true;
    progress.leaderboardDefaultV3 = true;
  }
  if (!progress.ownedRinkItems) progress.ownedRinkItems = [];
  if (!progress.rinkDecor) progress.rinkDecor = {};

  if (!progress.housePlacementMigratedV2 && Object.keys(progress.placedFurniture).length > 0) {
    const migrated = migrateSlotPlacements(progress.placedFurniture);
    const existing = new Set(progress.placedFurnitureItems.map((p) => p.itemId));
    for (const entry of migrated) {
      if (!existing.has(entry.itemId)) {
        progress.placedFurnitureItems.push(entry);
      }
    }
    progress.housePlacementMigratedV2 = true;
  }
}

/** Call after loading progress to fill in Bridgey economy defaults. */
export function normalizeBridgeyProgress(progress: UserProgress): UserProgress {
  ensureBridgeyFields(progress);
  // Prizes for units finished before prizes existed, or on another device.
  // Only here, at load: during an answer the grant happens in
  // recordProblemAttempt, which needs to be the one to see it.
  for (const unit of units) {
    const done = unit.skills.every((s) => {
      const lvl = progress.skills[s.id]?.level;
      return lvl === "proficient" || lvl === "mastered";
    });
    if (done) grantUnitPrize(progress, unit.id);
  }
  return progress;
}

export function awardBridgeys(progress: UserProgress, amount: number): number {
  ensureBridgeyFields(progress);
  if (amount <= 0) return 0;
  progress.bridgeys += amount;
  progress.bridgeysLifetime = (progress.bridgeysLifetime ?? 0) + amount;
  return amount;
}

/** Bridgeys for completing a skill (once per skill); see bridgeysForSkill for how much. */
export function tryAwardSkillCompleteBridgeys(progress: UserProgress, skillId: string): number {
  ensureBridgeyFields(progress);
  const claimed = progress.bridgeyRewardsClaimed!;
  if (claimed.complete.includes(skillId)) return 0;
  claimed.complete.push(skillId);
  return awardBridgeys(progress, bridgeysForSkill(skillId));
}

/**
 * The prize for finishing a unit, into the student's furniture, once. Returns
 * the prize's id when it was just granted, so the moment can be celebrated.
 */
export function grantUnitPrize(progress: UserProgress, unitId: string): string | null {
  const prize = getUnitPrize(unitId);
  if (!prize) return null;
  if (!progress.ownedFurniture) progress.ownedFurniture = [];
  if (progress.ownedFurniture.includes(prize.id)) return null;
  progress.ownedFurniture.push(prize.id);
  return prize.id;
}

/** Bridgeys for finishing every skill in a unit, once per unit. */
export function tryAwardUnitCompleteBridgeys(progress: UserProgress, unitId: string): number {
  ensureBridgeyFields(progress);
  const claimed = progress.bridgeyRewardsClaimed!;
  if (claimed.units!.includes(unitId)) return 0;
  claimed.units!.push(unitId);
  return awardBridgeys(progress, BRIDGEY_REWARDS.unitComplete);
}

/** Every unit prize, with whether this student has earned it. */
export function unitPrizeStatus(progress: UserProgress): { prize: (typeof UNIT_PRIZES)[number]; earned: boolean }[] {
  return UNIT_PRIZES.map((prize) => ({ prize, earned: (progress.ownedFurniture ?? []).includes(prize.id) }));
}

function spendBridgeys(progress: UserProgress, price: number): PurchaseResult | null {
  ensureBridgeyFields(progress);
  if (unlimited) return null;
  if (price > progress.bridgeys) {
    return {
      ok: false,
      message: `You need ${price} Bridgeys but only have ${progress.bridgeys}. Keep learning to earn more!`,
    };
  }
  progress.bridgeys -= price;
  return null;
}

/**
 * Class rewards (src/lib/class-rewards.ts): the cost comes off when a student
 * asks for one, before the request is sent. `charged` is false for an account
 * with the unlimited allowance, so the database knows nothing is owed back.
 */
export function payForClassReward(cost: number, title: string): PurchaseResult & { charged: boolean } {
  const progress = store.get();
  const charged = !unlimited;
  const cantAfford = spendBridgeys(progress, cost);
  if (cantAfford) return { ...cantAfford, charged };
  store.save(progress);
  return { ok: true, message: `You asked for ${title}.`, charged };
}

/** A declined or cancelled class reward, or a request that never reached the teacher. */
export function giveBackBridgeys(amount: number): void {
  if (!(amount > 0)) return;
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.bridgeys += Math.floor(amount);
  store.save(progress);
}

export function buyHouseStyle(styleId: string): PurchaseResult {
  const style = getHouseStyle(styleId);
  if (!style) return { ok: false, message: "That house style doesn't exist." };

  const progress = store.get();
  ensureBridgeyFields(progress);
  if (progress.ownedHouseStyles.includes(styleId)) {
    progress.houseStyleId = styleId;
    store.save(progress);
    return { ok: true, message: `Moved into your ${style.name}!` };
  }

  const cantAfford = spendBridgeys(progress, style.price);
  if (cantAfford) return cantAfford;

  progress.ownedHouseStyles.push(styleId);
  progress.houseStyleId = styleId;
  store.save(progress);
  return { ok: true, message: `Welcome to your new ${style.name}! ${style.emoji}` };
}

export function buyFurniture(itemId: string, color?: string | null): PurchaseResult {
  const item = getFurnitureItem(itemId);
  if (!item) return { ok: false, message: "That furniture item doesn't exist." };
  if (item.earnedBy) return { ok: false, message: `${item.name} is a prize for finishing a unit, so it is earned rather than bought.` };
  if (item.twelveDay) return { ok: false, message: `${item.name} is the gift for day ${item.twelveDay} of the Twelve Days of Christmas, so it is earned rather than bought.` };
  if (item.season && currentSeason() !== item.season) return { ok: false, message: `${item.name} comes back to the shop next ${item.season === "christmas" ? "December" : "October"}.` };

  const progress = store.get();
  ensureBridgeyFields(progress);
  if (progress.ownedFurniture.includes(itemId)) {
    return { ok: false, message: `You already own the ${item.name}. Place it in your house!` };
  }

  const cantAfford = spendBridgeys(progress, item.price);
  if (cantAfford) return cantAfford;

  progress.ownedFurniture.push(itemId);
  // The colour it was chosen in comes home with it.
  if (getSwatch(color)) progress.itemColors = { ...(progress.itemColors ?? {}), [itemId]: color as string };
  store.save(progress);
  return {
    ok: true,
    message: `${item.name} is yours. Enter your house to place it.`,
  };
}

/** Is this an item the student owns, in any of the House's catalogs? */
function ownsItem(progress: UserProgress, itemId: string): boolean {
  return (progress.ownedFurniture ?? []).includes(itemId) || (progress.ownedRinkItems ?? []).includes(itemId);
}

/**
 * Paint a piece the student owns in one of the swatches, or hand it back its
 * own colour with null. Furniture and rink pieces alike.
 */
export function setItemColor(itemId: string, swatch: string | null): PurchaseResult {
  const item = getFurnitureItem(itemId) ?? getRinkItem(itemId);
  if (!item) return { ok: false, message: "That piece doesn't exist." };
  const progress = store.get();
  ensureBridgeyFields(progress);
  if (!ownsItem(progress, itemId)) return { ok: false, message: `Buy the ${item.name} first, then paint it.` };
  if (swatch !== null && !getSwatch(swatch)) return { ok: false, message: "That colour is not on the card." };
  const colors = { ...(progress.itemColors ?? {}) };
  if (swatch === null) delete colors[itemId];
  else colors[itemId] = swatch;
  progress.itemColors = colors;
  store.save(progress);
  return { ok: true, message: swatch === null ? `${item.name}, back in its own colour.` : `${item.name}, now in ${getSwatch(swatch)!.name.toLowerCase()}.` };
}

/** The floor a placed piece stands on; older saves have no floor and are downstairs. */
export function floorOf(entry: PlacedFurnitureEntry): HouseFloor {
  return entry.floor === "up" ? "up" : "down";
}

/** The surface a placed piece is on; older saves have none and are on the floor. */
export function surfaceOf(entry: PlacedFurnitureEntry): HouseSurface {
  return entry.surface === "wall" ? "wall" : "floor";
}

/** A wall piece's position is clamped a little differently: it may reach the edges of the wall. */
function clampPlacement(x: number, y: number, surface: HouseSurface): { x: number; y: number } {
  if (surface === "wall") return { x: Math.max(0, Math.min(100, x)), y: Math.max(0, Math.min(100, y)) };
  return { x: Math.max(5, Math.min(95, x)), y: Math.max(10, Math.min(92, y)) };
}

function describePlace(name: string, floor: HouseFloor, surface: HouseSurface): string {
  if (surface === "wall") return `${name} is on the wall ${floor === "up" ? "upstairs" : "downstairs"}.`;
  return floor === "up" ? `${name} placed upstairs.` : `${name} placed!`;
}

export function placeFurnitureAt(
  itemId: string,
  x: number,
  y: number,
  floor: HouseFloor = "down",
  surface: HouseSurface = "floor"
): PurchaseResult {
  const item = getFurnitureItem(itemId);
  if (!item) return { ok: false, message: "That furniture item doesn't exist." };
  if (surface === "wall" && !canHang(itemId)) return { ok: false, message: `The ${item.name} stands on the floor. Click a floor to put it down.` };

  const progress = store.get();
  ensureBridgeyFields(progress);
  if (!progress.ownedFurniture.includes(itemId)) {
    return { ok: false, message: "You don't own that item yet. Buy it in the shop!" };
  }

  const alreadyPlaced = progress.placedFurnitureItems!.some((p) => p.itemId === itemId);
  if (alreadyPlaced) {
    return { ok: false, message: "That item is already placed. Click it in the room to pick it up first." };
  }

  const at = clampPlacement(x, y, surface);
  progress.placedFurnitureItems!.push({
    instanceId: `${itemId}-${Date.now()}`,
    itemId,
    x: at.x,
    y: at.y,
    floor,
    surface,
  });
  store.save(progress);
  return { ok: true, message: describePlace(item.name, floor, surface) };
}

/** Slides a placed piece to a new spot: the same floor or the other, the floor or the wall. */
export function moveFurniture(instanceId: string, x: number, y: number, floor?: HouseFloor, surface?: HouseSurface): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const entry = progress.placedFurnitureItems!.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That piece is not in the house." };
  const item = getFurnitureItem(entry.itemId);
  const to = floor ?? floorOf(entry);
  const onto = surface ?? surfaceOf(entry);
  if (onto === "wall" && !canHang(entry.itemId)) return { ok: false, message: `The ${item?.name ?? "piece"} stands on the floor.` };
  const at = clampPlacement(x, y, onto);
  const moved: PlacedFurnitureEntry = { ...entry, x: at.x, y: at.y, floor: to, surface: onto };
  progress.placedFurnitureItems = progress.placedFurnitureItems!.map((p) => (p.instanceId === instanceId ? moved : p));
  store.save(progress);
  const name = item?.name ?? "It";
  if (onto !== surfaceOf(entry)) return { ok: true, message: onto === "wall" ? `${name} is on the wall.` : `${name} is on the floor.` };
  if (to !== floorOf(entry)) return { ok: true, message: `${name} is ${to === "up" ? "upstairs" : "downstairs"} now.` };
  return { ok: true, message: `${name} moved.` };
}

/** Hangs a placed piece on the wall of its floor, or sets it back down. */
export function moveFurnitureToSurface(instanceId: string, surface: HouseSurface): PurchaseResult {
  const progress = store.get();
  const entry = (progress.placedFurnitureItems ?? []).find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That piece is not in the house." };
  // The middle of the wall, or the middle of the floor: a fresh spot either way.
  return moveFurniture(instanceId, entry.x, 50, floorOf(entry), surface);
}

/** Sends a placed piece to the other floor, keeping its spot in the room. */
export function moveFurnitureToFloor(instanceId: string, floor: HouseFloor): PurchaseResult {
  const progress = store.get();
  const entry = (progress.placedFurnitureItems ?? []).find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That piece is not in the house." };
  return moveFurniture(instanceId, entry.x, entry.y, floor);
}

/** Flips a lamp, a screen, a sign: on to off and back. Only pieces with a switch. */
export function toggleFurniture(instanceId: string): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const entry = progress.placedFurnitureItems!.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That piece is not in the house." };
  if (!USABLE.has(entry.itemId)) return { ok: false, message: "That one has no switch." };
  const item = getFurnitureItem(entry.itemId);
  const off = !entry.off;
  progress.placedFurnitureItems = progress.placedFurnitureItems!.map((p) => (p.instanceId === instanceId ? { ...p, off } : p));
  store.save(progress);
  return { ok: true, message: `${item?.name ?? "It"} is ${off ? "off" : "on"}.` };
}

/** The next way round for a turn: a quarter of a quarter turn (45 degrees) at a time, in either direction. */
export function nextTurn(turn: number | undefined, by: number): number {
  return ((((turn ?? 0) + by) % 360) + 360) % 360;
}

/** Turns a placed piece round where it stands. Hung pieces face out of the wall and stay that way. */
export function turnFurniture(instanceId: string, by = 45): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const entry = progress.placedFurnitureItems!.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That piece is not in the house." };
  const item = getFurnitureItem(entry.itemId);
  if (surfaceOf(entry) === "wall") return { ok: false, message: `The ${item?.name ?? "piece"} faces out of the wall.` };
  const turn = nextTurn(entry.turn, by);
  progress.placedFurnitureItems = progress.placedFurnitureItems!.map((p) => (p.instanceId === instanceId ? { ...p, turn } : p));
  store.save(progress);
  return { ok: true, message: `${item?.name ?? "It"} turned.` };
}

/** Night falls on the house, or morning comes. */
export function setHouseNight(night: boolean): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.houseNight = night;
  store.save(progress);
}

export function removePlacedFurniture(instanceId: string): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.placedFurnitureItems = progress.placedFurnitureItems!.filter(
    (p) => p.instanceId !== instanceId
  );
  store.save(progress);
}

export function buyTitle(titleId: string): PurchaseResult {
  const title = getDisplayTitle(titleId);
  if (!title) return { ok: false, message: "That title doesn't exist." };

  const progress = store.get();
  ensureBridgeyFields(progress);
  if (progress.ownedTitles.includes(titleId)) {
    progress.equippedTitleId = titleId;
    store.save(progress);
    return { ok: true, message: `Equipped: ${title.name}!` };
  }
  if (title.earnedBy) return { ok: false, message: `${title.name} is earned, never sold.` };

  const cantAfford = spendBridgeys(progress, title.price);
  if (cantAfford) return cantAfford;

  progress.ownedTitles.push(titleId);
  progress.equippedTitleId = titleId;
  store.save(progress);
  return { ok: true, message: `${title.name} is yours, and you are wearing it.` };
}

export function equipTitle(titleId: string): PurchaseResult {
  const title = getDisplayTitle(titleId);
  if (!title) return { ok: false, message: "That title doesn't exist." };

  const progress = store.get();
  ensureBridgeyFields(progress);
  if (!progress.ownedTitles.includes(titleId)) {
    return { ok: false, message: "Buy this title first in the shop." };
  }

  progress.equippedTitleId = titleId;
  store.save(progress);
  return { ok: true, message: `Now wearing ${title.name}.` };
}

export function setLeaderboardOptIn(optIn: boolean): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.leaderboardOptIn = optIn;
  store.save(progress);
}

/** Takes the worn title off; it stays owned and can be worn again any time. */
export function unequipTitle(): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.equippedTitleId = undefined;
  store.save(progress);
  return { ok: true, message: "Title off. It stays in your collection." };
}

export function getEquippedTitleLabel(progress: UserProgress): string | null {
  if (!progress.equippedTitleId) return null;
  const title = getDisplayTitle(progress.equippedTitleId);
  return title ? title.name : null;
}

export function getLeaderboardSnapshot(progress: UserProgress) {
  ensureBridgeyFields(progress);
  const best = getBestOwnedFurniture(progress.ownedFurniture);
  let completedSkills = 0;
  for (const skill of Object.values(progress.skills)) {
    if (skill.level === "proficient" || skill.level === "mastered") completedSkills += 1;
  }
  return {
    bridgeys: progress.bridgeysLifetime ?? progress.bridgeys,
    completedSkills,
    bestFurnitureValue: best?.prestige ?? 0,
    bestFurnitureName: best?.name ?? null,
    equippedTitle: getEquippedTitleLabel(progress),
    leaderboardOptIn: progress.leaderboardOptIn === true,
    // The house others see on their street, and the character on its porch (lib/leaderboard.ts fetchNeighbours).
    houseStyle: progress.houseStyleId ?? null,
    avatar: progress.avatar ? sanitizeAvatar(progress.avatar) : null,
    cityPlots: sanitizePlots(progress.cityPlots),
  };
}

/** The student's character, checked against the choices in lib/avatar.ts and saved. */
export function setAvatar(spec: AvatarSpec): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  progress.avatar = sanitizeAvatar(spec);
  store.save(progress);
}

export { getUnplacedFurnitureIds };

/** Buys a plot in a real city (lib/world.ts): the city's price, once; your house stands there from then on. */
export function buyCityPlot(cityId: string, plotId: string): PurchaseResult {
  const city = cityById(cityId);
  if (!city || !/^p\d{2}$/.test(plotId)) return { ok: false, message: "That plot is not for sale." };
  const progress = store.get();
  ensureBridgeyFields(progress);
  const plots = sanitizePlots(progress.cityPlots);
  if (plots.some((p) => p.city === cityId && p.plot === plotId)) return { ok: true, message: `This plot in ${city.name} is already yours.` };
  if (plots.length >= MAX_PLOTS) return { ok: false, message: `You own ${MAX_PLOTS} plots, the most there are room for.` };
  const cantAfford = spendBridgeys(progress, city.price);
  if (cantAfford) return cantAfford;
  progress.cityPlots = [...plots, { city: cityId, plot: plotId }];
  store.save(progress);
  return { ok: true, message: `Your house now stands in ${city.name}.` };
}

/* ── Garden ornaments ───────────────────────────────────────────
   The outdoor half of the House. Unlike furniture, ornaments can be owned
   more than once, a picket fence is only useful in multiples, so buying is
   an append rather than a membership test, and placement is matched against
   the owned list by count. */

export function buyOrnament(itemId: string): PurchaseResult {
  const item = getOrnament(itemId);
  if (!item) return { ok: false, message: "That ornament doesn't exist." };

  const progress = store.get();
  ensureBridgeyFields(progress);

  const cantAfford = spendBridgeys(progress, item.price);
  if (cantAfford) return cantAfford;

  progress.ownedOrnaments = [...(progress.ownedOrnaments ?? []), itemId];
  store.save(progress);
  return { ok: true, message: `${item.name} delivered! Place it out in your yard.` };
}

export function placeOrnamentAt(itemId: string, x: number, z: number): PurchaseResult {
  const item = getOrnament(itemId);
  if (!item) return { ok: false, message: "That ornament doesn't exist." };

  const progress = store.get();
  ensureBridgeyFields(progress);
  const owned = progress.ownedOrnaments ?? [];
  const placed = progress.placedOrnaments ?? [];

  if (!getUnplacedOrnamentIds(owned, placed).includes(itemId)) {
    return { ok: false, message: `You have no spare ${item.name} to put down.` };
  }

  const spot = clampToYard({ x, z });
  progress.placedOrnaments = [
    ...placed,
    { instanceId: `orn-${Date.now()}-${placed.length}`, itemId, x: spot.x, z: spot.z },
  ];
  store.save(progress);
  return { ok: true, message: `${item.name} placed.` };
}

/** Moves a placed ornament, keeping it the same ornament. */
export function moveOrnament(instanceId: string, x: number, z: number): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const placed = progress.placedOrnaments ?? [];
  if (!placed.some((p) => p.instanceId === instanceId)) return { ok: false, message: "Nothing to move there." };
  const spot = clampToYard({ x, z });
  progress.placedOrnaments = placed.map((p) => (p.instanceId === instanceId ? { ...p, x: spot.x, z: spot.z } : p));
  store.save(progress);
  return { ok: true, message: "Moved." };
}

/** Turns a yard ornament round where it stands. */
export function turnOrnament(instanceId: string, by = 45): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const placed = progress.placedOrnaments ?? [];
  const entry = placed.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That ornament is not in the garden." };
  const turn = nextTurn(entry.turn, by);
  progress.placedOrnaments = placed.map((p) => (p.instanceId === instanceId ? { ...p, turn } : p));
  store.save(progress);
  return { ok: true, message: `${getOrnament(entry.itemId)?.name ?? "It"} turned.` };
}

/** The lamp post's switch. */
export function toggleOrnament(instanceId: string): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const placed = progress.placedOrnaments ?? [];
  const entry = placed.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "That ornament is not in the garden." };
  if (pieceUse(entry.itemId, "ornament") !== "light") return { ok: false, message: "That one has no switch." };
  const off = !entry.off;
  progress.placedOrnaments = placed.map((p) => (p.instanceId === instanceId ? { ...p, off } : p));
  store.save(progress);
  return { ok: true, message: `${getOrnament(entry.itemId)?.name ?? "It"} is ${off ? "off" : "on"}.` };
}

export function removePlacedOrnament(instanceId: string): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const placed = progress.placedOrnaments ?? [];
  const entry = placed.find((p) => p.instanceId === instanceId);
  if (!entry) return { ok: false, message: "Nothing to pick up there." };

  progress.placedOrnaments = placed.filter((p) => p.instanceId !== instanceId);
  store.save(progress);
  const item = getOrnament(entry.itemId);
  return { ok: true, message: `${item?.name ?? "Ornament"} picked up.` };
}

/* ── The rink ───────────────────────────────────────────────────────── */

export function buyRinkItem(itemId: string, color?: string | null): PurchaseResult {
  const item = getRinkItem(itemId);
  if (!item) return { ok: false, message: "That rink piece doesn't exist." };
  const progress = store.get();
  ensureBridgeyFields(progress);
  if (progress.ownedRinkItems!.includes(itemId)) {
    return { ok: false, message: `You already own the ${item.name}. Place it in the backyard.` };
  }
  const cantAfford = spendBridgeys(progress, item.price);
  if (cantAfford) return cantAfford;
  progress.ownedRinkItems!.push(itemId);
  if (getSwatch(color)) progress.itemColors = { ...(progress.itemColors ?? {}), [itemId]: color as string };
  store.save(progress);
  return { ok: true, message: `${item.name} is yours. It goes by Veronica's rink, in Games.` };
}

/** Stands a rink piece on a slot. A piece already standing elsewhere moves. */
export function placeRinkItem(slotId: string, itemId: string): PurchaseResult {
  const item = getRinkItem(itemId);
  const slot = getRinkSlot(slotId);
  if (!item || !slot) return { ok: false, message: "That spot is off the plan." };
  const progress = store.get();
  ensureBridgeyFields(progress);
  if (!progress.ownedRinkItems!.includes(itemId)) return { ok: false, message: `You do not own the ${item.name} yet.` };
  const decor = { ...progress.rinkDecor };
  for (const [s, id] of Object.entries(decor)) if (id === itemId) delete decor[s];
  const displaced = decor[slotId];
  decor[slotId] = itemId;
  progress.rinkDecor = decor;
  store.save(progress);
  return {
    ok: true,
    message: displaced ? `${item.name} takes the ${slot.label} spot; the ${getRinkItem(displaced)?.name ?? "other piece"} is back in the tray.` : `${item.name} stands at the ${slot.label}.`,
  };
}

export function clearRinkSlot(slotId: string): PurchaseResult {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const id = progress.rinkDecor?.[slotId];
  if (!id) return { ok: false, message: "Nothing stands there." };
  const decor = { ...progress.rinkDecor };
  delete decor[slotId];
  progress.rinkDecor = decor;
  store.save(progress);
  return { ok: true, message: `${getRinkItem(id)?.name ?? "It"} is back in the tray.` };
}

/** Rink decorations bought and standing nowhere. */
export function unplacedRinkItems(progress: UserProgress): string[] {
  const standing = new Set(Object.values(progress.rinkDecor ?? {}));
  return (progress.ownedRinkItems ?? []).filter((id) => !standing.has(id));
}

/**
 * Pays for a problem solved on the rink, within the day's cap. Returns what
 * was paid (0 once the cap is reached) and what is left for today.
 */
export function awardRinkBridgeys(
  skillId: string,
  day: string
): { paid: number; remaining: number; solved: number; dailyBonus: number } {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const r = progress.rink && progress.rink.day === day ? progress.rink : { day, earned: 0, solved: 0, best: progress.rink?.best ?? 0 };
  const remainingBefore = rinkRemainingToday({ ...progress, rink: r }, day);
  const paid = Math.min(rinkPayFor(skillId), remainingBefore);
  if (paid > 0) awardBridgeys(progress, paid);
  r.earned += paid;
  r.solved += 1;
  progress.rink = r;
  // Solving on the rink is a day of practice too, and counts toward the daily goal.
  touchActivity(progress);
  const dailyBonus = tallyDaily(progress);
  store.save(progress);
  return { paid, remaining: Math.max(0, RINK_DAILY_CAP - r.earned), solved: r.solved, dailyBonus };
}

/** Keeps a team game's best run of right answers in a row. */
export function recordGameRun(gameId: string, run: number): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const best = progress.gameBest?.[gameId] ?? 0;
  if (run <= best) return;
  progress.gameBest = { ...(progress.gameBest ?? {}), [gameId]: run };
  store.save(progress);
}

/** Keeps the best run of right answers in a row. */
export function recordRinkRun(run: number, day: string): void {
  const progress = store.get();
  ensureBridgeyFields(progress);
  const r = progress.rink && progress.rink.day === day ? progress.rink : { day, earned: 0, solved: 0, best: progress.rink?.best ?? 0 };
  if (run > (r.best ?? 0)) {
    r.best = run;
    progress.rink = r;
    store.save(progress);
  }
}
