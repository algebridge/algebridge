/**
 * Online play for the arcade: a friends room without the code. Each game has
 * public rooms anyone can step into, and the games page shows which games
 * have players in them right now.
 *
 * Two things make that work without a server:
 *
 * - Rounds come from the clock. Every device works out the same round from the
 *   time of day, so nobody has to start one and nobody can restart one on the
 *   others. Each score carries the round it was made in, so a device whose
 *   clock is off never mixes two rounds on a board.
 * - One lobby channel, `arcade-online`, where every player in an online room
 *   says which game and room they are in. The games page listens to it for its
 *   counts, and a player joining listens for a moment to pick a room.
 *
 * Like the friends rooms, nothing is stored and the channels carry first names
 * and scores only. There is no chat.
 */

export const ONLINE_TOPIC = "arcade-online";
export const ONLINE_ROUND_SECONDS = 180;
/** The board holds still between rounds so everyone can read who won. */
export const ONLINE_BREAK_SECONDS = 20;
/** Players a room takes before the next one opens (the board itself shows up to ROOM_MAX). */
export const ONLINE_ROOM_SIZE = 10;
/** How long a joining player listens to the lobby before picking a room. */
export const ONLINE_PICK_MS = 1200;
/** Lobby seats kept at once; more than the site has ever had online, and a lid on a flood. */
const LOBBY_MAX = 600;

export interface OnlineRound {
  index: number;
  phase: "play" | "break";
  playEndsAt: number;
  nextAt: number;
}

/** The round every device is in at `now`: three minutes of play, then a short break on the results. */
export function onlineRound(now: number): OnlineRound {
  const cycle = (ONLINE_ROUND_SECONDS + ONLINE_BREAK_SECONDS) * 1000;
  const index = Math.floor(now / cycle);
  const playEndsAt = index * cycle + ONLINE_ROUND_SECONDS * 1000;
  return { index, phase: now < playEndsAt ? "play" : "break", playEndsAt, nextAt: (index + 1) * cycle };
}

/** The room part of an online room's channel. Lower case with a digit, so it can never be a friends code. */
export const onlineRoomCode = (room: number) => `online-${room}`;

/** A first name as an online room shows it: one word of letters, or "Player". */
export function onlineName(first: string | null | undefined): string {
  const word = (first ?? "").trim().split(/\s+/)[0] ?? "";
  return word.replace(/[^\p{L}'-]/gu, "").slice(0, 14) || "Player";
}

export type LobbyMessage = { t: "here"; id: string; slug: string; room: number } | { t: "ask" } | { t: "gone"; id: string };

export interface LobbySeat {
  slug: string;
  room: number;
  seen: number;
}

export type Lobby = Map<string, LobbySeat>;

const SLUG = /^[a-z0-9-]{1,40}$/;

/**
 * Take one lobby message into the seat list. Returns "ask" when someone wants
 * to hear who is here, true when the list changed, false otherwise.
 */
export function hearLobby(lobby: Lobby, m: unknown, now: number): boolean | "ask" {
  if (!m || typeof m !== "object") return false;
  const msg = m as Record<string, unknown>;
  if (msg.t === "ask") return "ask";
  if (typeof msg.id !== "string" || msg.id.length === 0 || msg.id.length > 16) return false;
  if (msg.t === "gone") return lobby.delete(msg.id);
  if (msg.t !== "here") return false;
  const { slug, room } = msg;
  if (typeof slug !== "string" || !SLUG.test(slug)) return false;
  if (typeof room !== "number" || !Number.isInteger(room) || room < 1 || room > 99) return false;
  const had = lobby.get(msg.id);
  if (!had && lobby.size >= LOBBY_MAX) return false;
  lobby.set(msg.id, { slug, room, seen: now });
  return !had || had.slug !== slug || had.room !== room;
}

/** Drop everyone who has been quiet for `quietMs`. True when someone was dropped. */
export function pruneLobby(lobby: Lobby, now: number, quietMs: number): boolean {
  let dropped = false;
  for (const [id, seat] of lobby) {
    if (now - seat.seen > quietMs) {
      lobby.delete(id);
      dropped = true;
    }
  }
  return dropped;
}

/** Players online per game. */
export function onlineCounts(lobby: Lobby): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const seat of lobby.values()) counts[seat.slug] = (counts[seat.slug] ?? 0) + 1;
  return counts;
}

/**
 * The room a new player joins: the fullest room of that game with a seat
 * left, so people end up together, or the first room with space when every
 * started room is full or nobody is on.
 */
export function pickOnlineRoom(lobby: Lobby, slug: string): number {
  const rooms = new Map<number, number>();
  for (const seat of lobby.values()) if (seat.slug === slug) rooms.set(seat.room, (rooms.get(seat.room) ?? 0) + 1);
  let best = 0;
  for (const [room, n] of rooms) {
    if (n >= ONLINE_ROOM_SIZE) continue;
    const bestN = rooms.get(best) ?? 0;
    if (n > bestN || (n === bestN && room < best)) best = room;
  }
  if (best) return best;
  for (let room = 1; ; room += 1) if ((rooms.get(room) ?? 0) < ONLINE_ROOM_SIZE) return room;
}
