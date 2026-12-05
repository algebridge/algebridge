/**
 * Night Shift: a hidden-role game over quick math.
 *
 * A crew builds a bridge overnight. Every right answer is a bolt of energy,
 * and the crew spends bolts on planks. One or two players are imposters:
 * they look like crew, but their bolts cut cables. After each shift the crew
 * meets, reads the shift report, makes claims and votes somebody home. The
 * crew wins by finishing the bridge or sending every imposter home; the
 * imposters win when the night runs out or they match the crew in number.
 *
 * The host's tab is the referee (as in lib/arena-live.ts): it owns this
 * state, every player only sends small requests, and each screen is drawn
 * from the view the host sends back. Everything here is pure and takes its
 * clock and its random source as arguments, so the tests and the balance
 * check (src/lib/__tests__/night-shift.test.ts) can replay whole nights.
 */

export type Rng = () => number;
export type Role = "crew" | "imposter";
export type Phase = "lobby" | "reveal" | "work" | "meeting" | "eject" | "end";

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 12;
export const REVEAL_MS = 7000;
export const EJECT_MS = 7000;

/**
 * What the host can change before a night (the lobby's settings panel).
 * The bridge grows with the shifts and their length, so a short night is
 * about as hard to win as a long one.
 */
export interface Settings {
  rounds: number;
  workSec: number;
  meetingSec: number;
  /** 0 lets the table size decide. */
  imposters: number;
  bridge: "short" | "normal" | "long";
  /** After a vote, show who voted for whom. */
  openVotes: boolean;
  /** The extra shop items: brace and alarm for the crew, frame and blackout for imposters. */
  extras: boolean;
}
export const SETTING_CHOICES = { rounds: [3, 5, 7], workSec: [30, 40, 60], meetingSec: [30, 45, 60, 90], imposters: [0, 1, 2, 3], bridge: ["short", "normal", "long"] } as const;
export const DEFAULT_SETTINGS: Settings = { rounds: 5, workSec: 40, meetingSec: 45, imposters: 0, bridge: "normal", openVotes: true, extras: true };
/** Planks the bridge needs, per crew member, on a default night. */
export const PLANKS_PER_CREW: Record<Settings["bridge"], number> = { short: 15, normal: 17, long: 19 };

export function cleanSettings(patch: Partial<Settings>, base: Settings = DEFAULT_SETTINGS): Settings {
  const one = <T,>(xs: readonly T[], v: unknown, d: T): T => (xs.includes(v as T) ? (v as T) : d);
  return {
    rounds: one(SETTING_CHOICES.rounds, patch.rounds, base.rounds),
    workSec: one(SETTING_CHOICES.workSec, patch.workSec, base.workSec),
    meetingSec: one(SETTING_CHOICES.meetingSec, patch.meetingSec, base.meetingSec),
    imposters: one(SETTING_CHOICES.imposters, patch.imposters, base.imposters),
    bridge: one(SETTING_CHOICES.bridge, patch.bridge, base.bridge),
    openVotes: typeof patch.openVotes === "boolean" ? patch.openVotes : base.openVotes,
    extras: typeof patch.extras === "boolean" ? patch.extras : base.extras,
  };
}

export function bridgeTarget(crew: number, s: Settings): number {
  return Math.max(4, Math.round(crew * PLANKS_PER_CREW[s.bridge] * (s.rounds / 5) * (s.workSec / 40)));
}
export const BUILD_COST = 1;
export const SCAN_COST = 3;
export const CUT_COST = 2;
/**
 * Planks one cut cable drops into the river. It grows with the crew each
 * imposter is up against, so one imposter at a table of six matters as much
 * as one at a table of four.
 */
export function cutDamage(crew: number, imposters: number): number {
  return Math.max(2, Math.min(5, Math.round((CUT_SHARE * crew) / Math.max(1, imposters))));
}
const CUT_SHARE = 0.75;
export const JAM_COST = 2;
/** The crew braces the cables: the next cut drops nothing. */
export const BRACE_COST = 2;
/** After a cut, anyone can pull the alarm and end the shift on the spot. Once a night each. */
export const ALARM_COST = 3;
/** An imposter frames a player: the next scan on them reads "imposter". */
export const FRAME_COST = 3;
/** An imposter kills the lights: the crew cannot answer for a few seconds. */
export const DARK_COST = 3;
export const DARK_MS = 6000;
/** Every third right answer in a row is worth a bonus bolt. */
export const STREAK_EVERY = 3;
export const CLAIMS_PER_MEETING = 2;
/** A wrong answer locks your card this long (the screen enforces it). */
export const WRONG_LOCK_MS = 2000;

export type ActionKind = "build" | "scan" | "brace" | "alarm" | "cut" | "jam" | "frame" | "dark";
export type ClaimKind = "caught" | "clean" | "sus" | "trust";

export interface Intel {
  target: string;
  verdict: Role;
  round: number;
}

export interface Claim {
  n: number;
  by: string;
  kind: ClaimKind;
  target: string;
  round: number;
}

export interface FeedItem {
  n: number;
  /** A plank bolted on (by a named player); the rest name nobody: a cable cut, a brace put on, a cut the brace held, the lights going out. */
  kind: "build" | "cut" | "brace" | "held" | "dark";
  by?: string;
}

interface BotMind {
  nextAt: number;
  plan: ActionKind;
  voteAt: number;
  claimAt: number;
  /** A crew member an imposter bot has decided to blame this meeting. */
  frame?: string;
}

export interface Player {
  id: string;
  name: string;
  color: number;
  bot?: BotMind;
  role: Role;
  alive: boolean;
  energy: number;
  /** Planks this shift, on the public report. */
  built: number;
  builtTotal: number;
  right: number;
  cuts: number;
  /** The next scan on this player reads "crew". */
  jammed: boolean;
  /** The next scan on this player reads "imposter". */
  framed: boolean;
  streak: number;
  bestStreak: number;
  alarmUsed: boolean;
  vote?: string;
  claimsLeft: number;
  intel: Intel[];
}

export interface ShiftReport {
  built: number;
  cuts: number;
  lost: number;
  /** Cuts a brace stopped. */
  held: number;
}

export interface Ballot {
  by: string;
  target: string;
}

export type Ejection = { kind: "out"; id: string; name: string; role: Role; votes: number } | { kind: "none"; reason: "tie" | "skip" };

export interface Game {
  phase: Phase;
  round: number;
  planks: number;
  target: number;
  cutDamage: number;
  endsAt: number;
  hostId: string;
  settings: Settings;
  players: Player[];
  /** The cables are braced: the next cut drops nothing. */
  braced: boolean;
  /** The lights are out until this time. */
  darkUntil: number;
  /** Who pulled the alarm that ended this shift. */
  alarmBy: string | null;
  ballots: Ballot[];
  shift: ShiftReport;
  claims: Claim[];
  feed: FeedItem[];
  ejection: Ejection | null;
  winner: Role | null;
  /** Why the night ended, for the last screen. */
  ending: "bridge" | "caught" | "outnumbered" | "sunrise" | null;
  seq: number;
}

export function newGame(hostId: string): Game {
  return { phase: "lobby", round: 0, planks: 0, target: 0, cutDamage: 3, endsAt: 0, hostId, settings: { ...DEFAULT_SETTINGS }, players: [], braced: false, darkUntil: 0, alarmBy: null, ballots: [], shift: { built: 0, cuts: 0, lost: 0, held: 0 }, claims: [], feed: [], ejection: null, winner: null, ending: null, seq: 0 };
}

/** The host changes the night's settings, between nights only. */
export function setSettings(g: Game, patch: Partial<Settings>): boolean {
  if (g.phase !== "lobby" && g.phase !== "end") return false;
  g.settings = cleanSettings(patch, g.settings);
  return true;
}

/** Back to the lobby after a night, same crew, so the host can change the settings. */
export function toLobby(g: Game): boolean {
  if (g.phase !== "end") return false;
  g.phase = "lobby";
  g.round = 0;
  g.planks = 0;
  g.endsAt = 0;
  g.claims = [];
  g.feed = [];
  g.ballots = [];
  g.ejection = null;
  g.winner = null;
  g.ending = null;
  for (const p of g.players) p.alive = true;
  return true;
}

// ---------------------------------------------------------------------------
// The lobby
// ---------------------------------------------------------------------------

export const BOT_NAMES = ["Rivet", "Truss", "Girder", "Pylon", "Winch", "Strut", "Anchor", "Hinge", "Span", "Beam", "Cable", "Brace"] as const;

function freshPlayer(id: string, name: string, color: number): Player {
  return { id, name, color, role: "crew", alive: true, energy: 0, built: 0, builtTotal: 0, right: 0, cuts: 0, jammed: false, framed: false, streak: 0, bestStreak: 0, alarmUsed: false, claimsLeft: 0, intel: [] };
}

function freeColor(g: Game): number {
  for (let c = 0; c < MAX_PLAYERS; c += 1) if (!g.players.some((p) => p.color === c)) return c;
  return 0;
}

/** A player walks in. Only in the lobby; false when the room is full or the night has begun. */
export function join(g: Game, id: string, name: string): boolean {
  if (g.players.some((p) => p.id === id)) return true;
  if (g.phase !== "lobby" || g.players.length >= MAX_PLAYERS) return false;
  const taken = g.players.map((p) => p.name);
  let n = name || "Player";
  for (let i = 2; taken.includes(n); i += 1) n = `${name || "Player"} ${i}`;
  g.players.push(freshPlayer(id, n, freeColor(g)));
  return true;
}

export function addBot(g: Game): boolean {
  if (g.phase !== "lobby" || g.players.length >= MAX_PLAYERS) return false;
  const name = BOT_NAMES.find((n) => !g.players.some((p) => p.name === n));
  if (!name) return false;
  const p = freshPlayer(`bot-${name.toLowerCase()}`, name, freeColor(g));
  p.bot = { nextAt: 0, plan: "build", voteAt: 0, claimAt: 0 };
  g.players.push(p);
  return true;
}

export function removeBot(g: Game): boolean {
  if (g.phase !== "lobby") return false;
  for (let i = g.players.length - 1; i >= 0; i -= 1) {
    if (g.players[i].bot) {
      g.players.splice(i, 1);
      return true;
    }
  }
  return false;
}

/** Somebody closed their tab. In the lobby they are gone; mid-game they are sent home so the count stays honest. */
export function leave(g: Game, id: string, now: number): void {
  const p = g.players.find((x) => x.id === id);
  if (!p) return;
  if (g.phase === "lobby" || g.phase === "end") {
    g.players = g.players.filter((x) => x.id !== id);
    return;
  }
  p.alive = false;
  p.vote = undefined;
  checkWin(g, now);
}

/** The most imposters a table can carry and still be a game. */
export function maxImposters(players: number): number {
  return Math.max(1, Math.floor((players - 1) / 3));
}

/** Two at seven or more, unless the host asked for a number the table can carry. */
export function imposterCount(players: number, wanted = 0): number {
  if (wanted > 0) return Math.min(wanted, maxImposters(players));
  return players >= 7 ? 2 : 1;
}

// ---------------------------------------------------------------------------
// The night
// ---------------------------------------------------------------------------

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const pick = <T,>(xs: readonly T[], rng: Rng): T | undefined => xs[Math.floor(rng() * xs.length)];

export function start(g: Game, now: number, rng: Rng = Math.random): boolean {
  if ((g.phase !== "lobby" && g.phase !== "end") || g.players.length < MIN_PLAYERS) return false;
  const imposters = new Set(shuffle(g.players, rng).slice(0, imposterCount(g.players.length, g.settings.imposters)).map((p) => p.id));
  for (const p of g.players) {
    const bot = p.bot ? { nextAt: 0, plan: "build" as ActionKind, voteAt: 0, claimAt: 0 } : undefined;
    Object.assign(p, freshPlayer(p.id, p.name, p.color), { bot, role: imposters.has(p.id) ? "imposter" : "crew" });
  }
  g.round = 0;
  g.planks = 0;
  g.target = bridgeTarget(g.players.length - imposters.size, g.settings);
  g.braced = false;
  g.darkUntil = 0;
  g.alarmBy = null;
  g.ballots = [];
  g.cutDamage = cutDamage(g.players.length - imposters.size, imposters.size);
  g.claims = [];
  g.feed = [];
  g.ejection = null;
  g.winner = null;
  g.ending = null;
  g.phase = "reveal";
  g.endsAt = now + REVEAL_MS;
  return true;
}

function beginWork(g: Game, now: number, rng: Rng): void {
  g.round += 1;
  g.phase = "work";
  g.endsAt = now + g.settings.workSec * 1000;
  g.shift = { built: 0, cuts: 0, lost: 0, held: 0 };
  g.ejection = null;
  g.alarmBy = null;
  g.darkUntil = 0;
  g.ballots = [];
  for (const p of g.players) {
    p.built = 0;
    p.vote = undefined;
    if (p.bot) {
      p.bot.nextAt = now + 2500 + rng() * 4000;
      p.bot.plan = botPlan(g, p, rng);
      p.bot.frame = undefined;
    }
  }
}

function beginMeeting(g: Game, now: number, rng: Rng): void {
  g.phase = "meeting";
  const ms = g.settings.meetingSec * 1000;
  g.endsAt = now + ms;
  g.darkUntil = 0;
  for (const p of g.players) {
    p.vote = undefined;
    p.streak = 0;
    p.claimsLeft = p.alive ? CLAIMS_PER_MEETING : 0;
    if (p.bot) {
      p.bot.claimAt = now + 3000 + rng() * 9000;
      p.bot.voteAt = now + ms * (0.3 + rng() * 0.32);
    }
  }
}

function feed(g: Game, item: Omit<FeedItem, "n">): void {
  g.seq += 1;
  g.feed.push({ ...item, n: g.seq });
  if (g.feed.length > 6) g.feed.shift();
}

/** A player answered a question on their own screen. Right answers are bolts; ghosts of the crew bolt planks straight on. */
export function answer(g: Game, id: string, correct: boolean, now: number): void {
  if (g.phase !== "work") return;
  const p = g.players.find((x) => x.id === id);
  if (!p) return;
  if (!correct) {
    p.streak = 0;
    return;
  }
  // Lights out: the crew's cards are dark, so nothing of theirs counts.
  if (p.role === "crew" && now < g.darkUntil) return;
  p.right += 1;
  p.streak += 1;
  if (p.streak > p.bestStreak) p.bestStreak = p.streak;
  const bolts = p.streak % STREAK_EVERY === 0 ? 2 : 1;
  if (p.alive) p.energy += bolts;
  else if (p.role === "crew") for (let i = 0; i < bolts && g.phase === "work"; i += 1) addPlank(g, p, now);
}

function addPlank(g: Game, p: Player, now: number): void {
  g.planks += 1;
  g.shift.built += 1;
  p.built += 1;
  p.builtTotal += 1;
  feed(g, { kind: "build", by: p.id });
  checkWin(g, now);
}

export type ActResult = { ok: true; intel?: Intel } | { ok: false };

/** Spend bolts. The crew builds and scans; an imposter builds for cover, cuts and jams. */
export function act(g: Game, id: string, kind: ActionKind, target: string | undefined, now: number, rng: Rng = Math.random): ActResult {
  if (g.phase !== "work") return { ok: false };
  const p = g.players.find((x) => x.id === id);
  if (!p || !p.alive) return { ok: false };
  const extra = kind === "brace" || kind === "alarm" || kind === "frame" || kind === "dark";
  if (extra && !g.settings.extras) return { ok: false };
  if (kind === "alarm") {
    if (p.alarmUsed || p.energy < ALARM_COST || g.shift.cuts + g.shift.held <= 0) return { ok: false };
    p.energy -= ALARM_COST;
    p.alarmUsed = true;
    beginMeeting(g, now, rng);
    g.alarmBy = p.id;
    return { ok: true };
  }
  if (kind === "brace") {
    if (p.role !== "crew" || g.braced || p.energy < BRACE_COST) return { ok: false };
    p.energy -= BRACE_COST;
    g.braced = true;
    feed(g, { kind: "brace" });
    return { ok: true };
  }
  if (kind === "build") {
    if (p.energy < BUILD_COST) return { ok: false };
    p.energy -= BUILD_COST;
    addPlank(g, p, now);
    return { ok: true };
  }
  if (kind === "scan") {
    const t = g.players.find((x) => x.id === target);
    if (p.role !== "crew" || p.energy < SCAN_COST || !t || !t.alive || t.id === p.id) return { ok: false };
    p.energy -= SCAN_COST;
    const verdict: Role = t.jammed ? "crew" : t.framed ? "imposter" : t.role;
    t.jammed = false;
    t.framed = false;
    const intel: Intel = { target: t.id, verdict, round: g.round };
    p.intel = [...p.intel.filter((i) => i.target !== t.id), intel];
    return { ok: true, intel };
  }
  if (p.role !== "imposter") return { ok: false };
  if (kind === "cut") {
    if (p.energy < CUT_COST || g.planks <= 0) return { ok: false };
    p.energy -= CUT_COST;
    p.cuts += 1;
    if (g.braced) {
      g.braced = false;
      g.shift.held += 1;
      feed(g, { kind: "held" });
      return { ok: true };
    }
    const lost = Math.min(g.cutDamage, g.planks);
    g.planks -= lost;
    g.shift.cuts += 1;
    g.shift.lost += lost;
    feed(g, { kind: "cut" });
    return { ok: true };
  }
  if (kind === "jam") {
    if (p.energy < JAM_COST || p.jammed) return { ok: false };
    p.energy -= JAM_COST;
    p.jammed = true;
    return { ok: true };
  }
  if (kind === "frame") {
    const t = g.players.find((x) => x.id === target);
    if (p.energy < FRAME_COST || !t || !t.alive || t.id === p.id || t.role !== "crew" || t.framed) return { ok: false };
    p.energy -= FRAME_COST;
    t.framed = true;
    return { ok: true };
  }
  if (kind === "dark") {
    if (p.energy < DARK_COST || now < g.darkUntil) return { ok: false };
    p.energy -= DARK_COST;
    g.darkUntil = now + DARK_MS;
    feed(g, { kind: "dark" });
    return { ok: true };
  }
  return { ok: false };
}

/** A line for the meeting, from a fixed list (no typing, so nothing to moderate). Lying is allowed; that is the game. */
export function claim(g: Game, id: string, kind: ClaimKind, target: string): boolean {
  if (g.phase !== "meeting") return false;
  const p = g.players.find((x) => x.id === id);
  const t = g.players.find((x) => x.id === target);
  if (!p || !p.alive || p.claimsLeft <= 0 || !t || t.id === p.id) return false;
  if (g.claims.some((c) => c.round === g.round && c.by === id && c.kind === kind && c.target === target)) return false;
  p.claimsLeft -= 1;
  g.seq += 1;
  g.claims.push({ n: g.seq, by: id, kind, target, round: g.round });
  return true;
}

export const SKIP = "skip";

export function vote(g: Game, id: string, target: string): boolean {
  if (g.phase !== "meeting") return false;
  const p = g.players.find((x) => x.id === id);
  if (!p || !p.alive || p.vote !== undefined) return false;
  if (target !== SKIP) {
    const t = g.players.find((x) => x.id === target);
    if (!t || !t.alive || t.id === id) return false;
  }
  p.vote = target;
  return true;
}

/** The most votes goes home; a tie, or "skip" on top, sends nobody. */
export function tallyVotes(players: readonly Player[]): Ejection {
  const counts = new Map<string, number>();
  for (const p of players) if (p.alive && p.vote !== undefined) counts.set(p.vote, (counts.get(p.vote) ?? 0) + 1);
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!ranked.length) return { kind: "none", reason: "skip" };
  if (ranked.length > 1 && ranked[0][1] === ranked[1][1]) return { kind: "none", reason: "tie" };
  if (ranked[0][0] === SKIP) return { kind: "none", reason: "skip" };
  const out = players.find((p) => p.id === ranked[0][0]);
  if (!out) return { kind: "none", reason: "skip" };
  return { kind: "out", id: out.id, name: out.name, role: out.role, votes: ranked[0][1] };
}

function closeMeeting(g: Game, now: number): void {
  const e = tallyVotes(g.players);
  g.ejection = e;
  g.ballots = g.players.filter((p) => p.alive && p.vote !== undefined).map((p) => ({ by: p.id, target: p.vote as string }));
  if (e.kind === "out") {
    const p = g.players.find((x) => x.id === e.id);
    if (p) {
      p.alive = false;
      p.energy = 0;
    }
  }
  g.phase = "eject";
  g.endsAt = now + EJECT_MS;
}

function finish(g: Game, winner: Role, ending: Game["ending"]): void {
  g.winner = winner;
  g.ending = ending;
  g.phase = "end";
  g.endsAt = 0;
}

/** Ends the night when somebody has won. Sunrise (out of shifts) is checked after the last meeting, in tick. */
function checkWin(g: Game, _now: number): boolean {
  if (g.phase === "lobby" || g.phase === "end" || g.phase === "reveal") return false;
  const imposters = g.players.filter((p) => p.alive && p.role === "imposter").length;
  const crew = g.players.filter((p) => p.alive && p.role === "crew").length;
  if (g.planks >= g.target) finish(g, "crew", "bridge");
  else if (imposters === 0) finish(g, "crew", "caught");
  else if (imposters >= crew) finish(g, "imposter", "outnumbered");
  else return false;
  return true;
}

/** The clock. Call it a few times a second on the host; true when anything changed. */
export function tick(g: Game, now: number, rng: Rng = Math.random): boolean {
  let changed = false;
  if (g.phase === "work" || g.phase === "meeting") changed = runBots(g, now, rng) || changed;
  if (g.phase === "meeting") {
    const voters = g.players.filter((p) => p.alive);
    const humans = voters.filter((p) => !p.bot);
    const humansIn = humans.length > 0 && humans.every((p) => p.vote !== undefined);
    // Nobody waits on a bot: once every person has voted, the bots vote at once.
    if (humansIn && voters.some((p) => p.bot && p.vote === undefined)) {
      for (const p of voters) if (p.bot && p.vote === undefined) botVote(g, p, rng);
      changed = true;
    }
    if (voters.every((p) => p.vote !== undefined) && g.endsAt - now > 1500) {
      g.endsAt = now + 1500;
      changed = true;
    }
  }
  if (g.phase === "lobby" || g.phase === "end" || now < g.endsAt) return changed;
  if (g.phase === "reveal") beginWork(g, now, rng);
  else if (g.phase === "work") beginMeeting(g, now, rng);
  else if (g.phase === "meeting") closeMeeting(g, now);
  else if (g.phase === "eject") {
    if (!checkWin(g, now)) {
      if (g.round >= g.settings.rounds) finish(g, "imposter", "sunrise");
      else beginWork(g, now, rng);
    }
  }
  return true;
}

// ---------------------------------------------------------------------------
// Bots: enough of a mind to fill a table, and to lie a little
// ---------------------------------------------------------------------------

/** How often a bot gets a question right, and how long one takes it. */
const BOT_ACCURACY = 0.7;
/** How readily a crew bot votes on what others say, short of a scan from someone it trusts. */
const FOLLOW = 0.4;
const BOT_PACE_MS: readonly [number, number] = [4200, 8200];

function botPlan(g: Game, p: Player, rng: Rng): ActionKind {
  const r = rng();
  const x = g.settings.extras;
  if (p.role === "imposter") return r < 0.42 ? "cut" : r < 0.7 ? "build" : r < 0.86 || !x ? "jam" : r < 0.93 ? "frame" : "dark";
  return r < 0.14 ? "scan" : x && r < 0.22 ? "brace" : "build";
}

function runBots(g: Game, now: number, rng: Rng): boolean {
  let changed = false;
  for (const p of g.players) {
    const mind = p.bot;
    if (!mind) continue;
    if (g.phase === "work" && now >= mind.nextAt) {
      mind.nextAt = now + BOT_PACE_MS[0] + rng() * (BOT_PACE_MS[1] - BOT_PACE_MS[0]);
      const right = rng() < BOT_ACCURACY;
      if (!right) answer(g, p.id, false, now);
      if (right) {
        answer(g, p.id, true, now);
        changed = true;
        if (g.phase !== "work") return true;
        // A bot that has bolts piling up spends them, the way a person would.
        for (let i = 0; i < 2 && p.alive && g.phase === "work" && p.energy > 0; i += 1) if (!botSpend(g, p, now, rng)) break;
        if (g.phase !== "work") return true;
      }
    }
    if (g.phase === "meeting" && p.alive) {
      if (p.claimsLeft === CLAIMS_PER_MEETING && now >= mind.claimAt) {
        botClaim(g, p, rng);
        // One line a meeting is plenty from a bot, said or not.
        p.claimsLeft = Math.min(p.claimsLeft, CLAIMS_PER_MEETING - 1);
        changed = true;
      }
      if (p.vote === undefined && now >= mind.voteAt) {
        botVote(g, p, rng);
        changed = true;
      }
    }
  }
  return changed;
}

/** One purchase toward the bot's plan; false while it is still saving up. */
function botSpend(g: Game, p: Player, now: number, rng: Rng): boolean {
  const mind = p.bot!;
  const others = g.players.filter((x) => x.alive && x.id !== p.id);
  const build = () => act(g, p.id, "build", undefined, now);
  if (mind.plan === "scan") {
    if (p.energy < SCAN_COST) return false;
    const fresh = others.filter((x) => !p.intel.some((i) => i.target === x.id));
    const t = pick(fresh.length ? fresh : others, rng);
    if (t) act(g, p.id, "scan", t.id, now);
  } else if (mind.plan === "brace") {
    if (g.braced) build();
    else if (p.energy < BRACE_COST) return false;
    else act(g, p.id, "brace", undefined, now);
  } else if (mind.plan === "cut") {
    if (g.planks <= 0) build();
    else if (p.energy < CUT_COST) return false;
    else act(g, p.id, "cut", undefined, now);
  } else if (mind.plan === "jam") {
    if (p.jammed) build();
    else if (p.energy < JAM_COST) return false;
    else act(g, p.id, "jam", undefined, now);
  } else if (mind.plan === "frame") {
    const t = pick(others.filter((x) => x.role === "crew" && !x.framed), rng);
    if (!t) build();
    else if (p.energy < FRAME_COST) return false;
    else act(g, p.id, "frame", t.id, now);
  } else if (mind.plan === "dark") {
    if (now < g.darkUntil) build();
    else if (p.energy < DARK_COST) return false;
    else act(g, p.id, "dark", undefined, now);
  } else build();
  mind.plan = botPlan(g, p, rng);
  return true;
}

function botClaim(g: Game, p: Player, rng: Rng): void {
  const alive = g.players.filter((x) => x.alive && x.id !== p.id);
  if (p.role === "crew") {
    const caught = p.intel.find((i) => i.verdict === "imposter" && alive.some((x) => x.id === i.target));
    if (caught) {
      claim(g, p.id, "caught", caught.target);
      return;
    }
    const clean = p.intel.filter((i) => i.round === g.round && i.verdict === "crew" && alive.some((x) => x.id === i.target));
    if (clean.length) {
      claim(g, p.id, "clean", clean[0].target);
      return;
    }
    // No scan to report: after a cut, point at whoever built least.
    if (g.shift.cuts > 0 && rng() < 0.25) {
      const idle = [...alive].sort((a, b) => a.built - b.built)[0];
      if (idle) claim(g, p.id, "sus", idle.id);
    }
    return;
  }
  // An imposter bot: back a teammate, or pin it on a crew member.
  const crew = alive.filter((x) => x.role === "crew");
  const accused = g.claims.find((c) => c.round === g.round && c.kind === "caught" && c.target === p.id);
  const r = rng();
  if (accused && r < 0.7) {
    // Turn it around on whoever caught them.
    const back = alive.find((x) => x.id === accused.by);
    if (back) {
      p.bot!.frame = back.id;
      claim(g, p.id, "caught", back.id);
    }
  } else if (r < 0.35) {
    const t = pick(crew, rng);
    if (t) {
      p.bot!.frame = t.id;
      claim(g, p.id, rng() < 0.5 ? "caught" : "sus", t.id);
    }
  } else if (r < 0.55) {
    const mate = alive.find((x) => x.role === "imposter");
    const t = mate ?? pick(crew, rng);
    if (t) claim(g, p.id, "clean", t.id);
  }
}

function botVote(g: Game, p: Player, rng: Rng): void {
  const alive = g.players.filter((x) => x.alive && x.id !== p.id);
  const now = g.claims.filter((c) => c.round === g.round);
  const accusations = now.filter((c) => c.kind === "caught" && alive.some((x) => x.id === c.target));
  if (p.role === "imposter") {
    const frame = p.bot?.frame && alive.some((x) => x.id === p.bot!.frame) ? p.bot!.frame : undefined;
    // Pile on a crew member somebody else accused; never vote a teammate out.
    const pile = accusations.map((c) => c.target).find((id) => alive.find((x) => x.id === id)?.role === "crew");
    const t = frame ?? pile ?? (rng() < 0.45 ? pick(alive.filter((x) => x.role === "crew"), rng)?.id : undefined);
    vote(g, p.id, t ?? SKIP);
    return;
  }
  const mine = p.intel.find((i) => i.verdict === "imposter" && alive.some((x) => x.id === i.target));
  if (mine) {
    vote(g, p.id, mine.target);
    return;
  }
  const trusted = (id: string) => p.intel.some((i) => i.target === id && i.verdict === "crew");
  // Weigh what was said: a scan claim counts double, more from someone I scanned clean,
  // and nothing against somebody I scanned clean myself.
  const weight = new Map<string, number>();
  const add = (id: string, w: number) => {
    if (id === p.id || trusted(id) || !alive.some((x) => x.id === id)) return;
    weight.set(id, (weight.get(id) ?? 0) + w);
  };
  for (const c of now) {
    if (c.kind === "caught") add(c.target, trusted(c.by) ? 4 : 2);
    else if (c.kind === "sus") add(c.target, trusted(c.by) ? 2 : 1);
    else if (c.kind === "trust" || c.kind === "clean") add(c.target, -1);
  }
  const ranked = [...weight.entries()].sort((a, b) => b[1] - a[1]);
  const top = ranked[0];
  // Two players accused just as hard: it is one word against another, so most bots hold back.
  const split = ranked[1] && ranked[1][1] === top[1] ? 0.5 : 1;
  if (top && top[1] >= 2 && rng() < (top[1] >= 4 ? 0.85 : FOLLOW) * split) {
    vote(g, p.id, top[0]);
    return;
  }
  // Someone accused me, and I know I am crew: they are lying.
  const liar = accusations.find((c) => c.target === p.id && alive.some((x) => x.id === c.by));
  if (liar && rng() < 0.75) {
    vote(g, p.id, liar.by);
    return;
  }
  vote(g, p.id, SKIP);
}

// ---------------------------------------------------------------------------
// What each screen is told
// ---------------------------------------------------------------------------

export interface PublicPlayer {
  id: string;
  name: string;
  color: number;
  bot: boolean;
  alive: boolean;
  built: number;
  builtTotal: number;
  voted: boolean;
  /** Shown once it is public: sent home, or the night is over. */
  role?: Role;
  /** The end screen's numbers. */
  right?: number;
  cuts?: number;
  bestStreak?: number;
}

export interface PublicView {
  phase: Phase;
  round: number;
  rounds: number;
  planks: number;
  target: number;
  cutDamage: number;
  /** Milliseconds left in this phase when the view was made (clocks differ between devices). */
  left: number;
  hostId: string;
  settings: Settings;
  players: PublicPlayer[];
  braced: boolean;
  /** Milliseconds of blackout left when the view was made. */
  darkLeft: number;
  alarmBy: string | null;
  /** Who voted for whom, once the vote is in (when the host left votes open). */
  ballots: Ballot[];
  shift: ShiftReport;
  claims: Claim[];
  feed: FeedItem[];
  ejection: Ejection | null;
  winner: Role | null;
  ending: Game["ending"];
  imposters: number;
}

export interface PrivateView {
  role: Role;
  energy: number;
  jammed: boolean;
  intel: Intel[];
  /** An imposter knows the other one. */
  mates: string[];
  vote?: string;
  claimsLeft: number;
  streak: number;
  alarmUsed: boolean;
}

export function publicView(g: Game, now: number): PublicView {
  const over = g.phase === "end";
  return {
    phase: g.phase,
    round: g.round,
    rounds: g.settings.rounds,
    planks: g.planks,
    target: g.target,
    cutDamage: g.cutDamage,
    left: g.endsAt ? Math.max(0, g.endsAt - now) : 0,
    hostId: g.hostId,
    settings: g.settings,
    braced: g.braced,
    darkLeft: g.phase === "work" ? Math.max(0, g.darkUntil - now) : 0,
    alarmBy: g.phase === "meeting" || g.phase === "eject" ? g.alarmBy : null,
    ballots: g.settings.openVotes && (g.phase === "eject" || over) ? g.ballots : [],
    players: g.players.map((p) => ({
      id: p.id,
      name: p.name,
      color: p.color,
      bot: Boolean(p.bot),
      alive: p.alive,
      built: p.built,
      builtTotal: p.builtTotal,
      voted: g.phase === "meeting" && p.vote !== undefined,
      role: over || (!p.alive && g.phase !== "lobby") ? p.role : undefined,
      right: over ? p.right : undefined,
      cuts: over ? p.cuts : undefined,
      bestStreak: over ? p.bestStreak : undefined,
    })),
    shift: g.shift,
    claims: g.claims.filter((c) => c.round === g.round),
    feed: g.feed,
    ejection: g.phase === "eject" || over ? g.ejection : null,
    winner: g.winner,
    ending: g.ending,
    imposters: g.phase === "lobby" ? imposterCount(Math.max(MIN_PLAYERS, g.players.length), g.settings.imposters) : g.players.filter((p) => p.role === "imposter").length,
  };
}

export function privateView(g: Game, id: string): PrivateView | null {
  const p = g.players.find((x) => x.id === id);
  if (!p) return null;
  return {
    role: p.role,
    energy: p.energy,
    jammed: p.jammed,
    intel: p.intel,
    mates: p.role === "imposter" ? g.players.filter((x) => x.role === "imposter" && x.id !== id).map((x) => x.id) : [],
    vote: p.vote,
    claimsLeft: p.claimsLeft,
    streak: p.streak,
    alarmUsed: p.alarmUsed,
  };
}
