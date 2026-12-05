/** Night Shift rules (lib/night-shift/engine.ts): run with `npm run test:night-shift`. */
import assert from "node:assert/strict";
import { act, addBot, answer, claim, join, newGame, privateView, publicView, SKIP, start, tallyVotes, tick, vote, bridgeTarget, cleanSettings, imposterCount, setSettings, toLobby, DARK_MS, DEFAULT_SETTINGS, REVEAL_MS, type Game, type Rng, type Settings } from "../night-shift/engine.ts";

const WORK_MS = DEFAULT_SETTINGS.workSec * 1000;
const MEETING_MS = DEFAULT_SETTINGS.meetingSec * 1000;

function seeded(seed: number): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function table(humans: number, bots: number): Game {
  const g = newGame("h0");
  for (let i = 0; i < humans; i += 1) assert.ok(join(g, `h${i}`, `Kid ${i}`));
  for (let i = 0; i < bots; i += 1) assert.ok(addBot(g));
  return g;
}

// Roles, the reveal and what each screen is told.
{
  const g = table(5, 0);
  assert.equal(start(table(3, 0), 0), false, "three is too few");
  assert.ok(start(g, 0, seeded(1)));
  assert.equal(g.players.filter((p) => p.role === "imposter").length, 1);
  assert.equal(g.target, bridgeTarget(4, DEFAULT_SETTINGS));
  const pub = publicView(g, 0);
  assert.ok(pub.players.every((p) => p.role === undefined), "no role is public while everyone is in");
  const imp = g.players.find((p) => p.role === "imposter")!;
  const crew = g.players.filter((p) => p.role === "crew");
  assert.equal(privateView(g, imp.id)!.role, "imposter");
  assert.deepEqual(privateView(g, crew[0].id)!.mates, []);
  tick(g, REVEAL_MS, seeded(2));
  assert.equal(g.phase, "work");

  // Bolts, planks, cuts, scans and the jam.
  assert.equal(act(g, crew[0].id, "build", undefined, 0).ok, false, "no bolts yet");
  for (let i = 0; i < 4; i += 1) answer(g, crew[0].id, true, 0);
  answer(g, crew[0].id, false, 0);
  assert.equal(crew[0].energy, 5, "four right in a row: the third pays a bonus bolt");
  assert.equal(privateView(g, crew[0].id)!.streak, 0, "a miss ends the streak");
  assert.ok(act(g, crew[0].id, "build", undefined, 0).ok);
  assert.equal(g.planks, 1);
  assert.equal(act(g, crew[0].id, "cut", undefined, 0).ok, false, "crew cannot cut");
  const scan = act(g, crew[0].id, "scan", imp.id, 0);
  assert.ok(scan.ok && scan.intel?.verdict === "imposter");
  for (let i = 0; i < 6; i += 1) answer(g, imp.id, true, 0);
  assert.ok(act(g, imp.id, "jam", undefined, 0).ok);
  for (let i = 0; i < 3; i += 1) answer(g, crew[1].id, true, 0);
  const fooled = act(g, crew[1].id, "scan", imp.id, 0);
  assert.ok(fooled.ok && fooled.intel?.verdict === "crew", "a jam fools one scan");
  for (let i = 0; i < 3; i += 1) answer(g, crew[1].id, true, 0);
  const again = act(g, crew[1].id, "scan", imp.id, 0);
  assert.ok(again.ok && again.intel?.verdict === "imposter", "and only one");
  for (let i = 0; i < 5; i += 1) answer(g, crew[2].id, true, 0);
  for (let i = 0; i < 5; i += 1) act(g, crew[2].id, "build", undefined, 0);
  const before = g.planks;
  assert.ok(act(g, imp.id, "cut", undefined, 0).ok);
  assert.equal(g.planks, before - g.cutDamage);
  assert.equal(publicView(g, 0).feed.at(-1)?.by, undefined, "a cut names nobody");

  // The meeting: claims from a fixed list, one vote each, the most votes goes home.
  tick(g, REVEAL_MS + WORK_MS, seeded(3));
  assert.equal(g.phase, "meeting");
  assert.ok(claim(g, crew[0].id, "caught", imp.id));
  assert.equal(claim(g, crew[0].id, "caught", imp.id), false, "not the same line twice");
  assert.ok(claim(g, imp.id, "caught", crew[0].id), "an imposter may lie");
  assert.equal(vote(g, crew[0].id, crew[0].id), false, "not yourself");
  for (const p of crew) assert.ok(vote(g, p.id, imp.id));
  assert.equal(vote(g, crew[0].id, SKIP), false, "one vote");
  assert.ok(vote(g, imp.id, crew[0].id));
  const t0 = REVEAL_MS + WORK_MS + 100;
  tick(g, t0, seeded(4));
  tick(g, t0 + 1600, seeded(4));
  assert.equal(g.phase, "eject");
  assert.ok(g.ejection?.kind === "out" && g.ejection.role === "imposter");
  assert.equal(publicView(g, 0).ballots.length, 5, "open votes show who voted for whom");
  tick(g, t0 + 1600 + 8000, seeded(4));
  assert.equal(g.phase, "end");
  assert.equal(g.winner, "crew");
  assert.equal(g.ending, "caught");
  assert.ok(publicView(g, 0).players.every((p) => p.role !== undefined), "all roles show at the end");
}

// Ties and skips send nobody home.
{
  const g = table(4, 0);
  start(g, 0, seeded(5));
  const [a, b, c, d] = g.players;
  a.vote = b.id; b.vote = a.id; c.vote = SKIP; d.vote = undefined;
  assert.deepEqual(tallyVotes(g.players), { kind: "none", reason: "tie" });
  a.vote = SKIP; b.vote = SKIP; c.vote = a.id;
  assert.deepEqual(tallyVotes(g.players), { kind: "none", reason: "skip" });
}

// Seven or more play with two imposters, who know each other.
{
  const g = table(8, 0);
  start(g, 0, seeded(6));
  const imps = g.players.filter((p) => p.role === "imposter");
  assert.equal(imps.length, 2);
  assert.deepEqual(privateView(g, imps[0].id)!.mates, [imps[1].id]);
}

// The extra shop: brace, frame, blackout and the alarm.
{
  const g = table(5, 0);
  start(g, 0, seeded(7));
  tick(g, REVEAL_MS, seeded(7));
  const imp = g.players.find((p) => p.role === "imposter")!;
  const crew = g.players.filter((p) => p.role === "crew");
  for (const p of g.players) p.energy = 20;
  g.planks = 10;
  assert.equal(act(g, crew[0].id, "alarm", undefined, 0).ok, false, "no alarm before a cut");
  assert.equal(act(g, imp.id, "brace", undefined, 0).ok, false, "an imposter cannot brace");
  assert.ok(act(g, crew[0].id, "brace", undefined, 0).ok);
  assert.equal(act(g, crew[1].id, "brace", undefined, 0).ok, false, "one brace at a time");
  assert.ok(act(g, imp.id, "cut", undefined, 0).ok);
  assert.equal(g.planks, 10, "the brace held");
  assert.equal(g.shift.held, 1);
  assert.ok(act(g, imp.id, "cut", undefined, 0).ok);
  assert.equal(g.planks, 10 - g.cutDamage, "and only once");
  assert.equal(act(g, imp.id, "frame", imp.id, 0).ok, false);
  assert.ok(act(g, imp.id, "frame", crew[1].id, 0).ok);
  const framed = act(g, crew[0].id, "scan", crew[1].id, 0);
  assert.ok(framed.ok && framed.intel?.verdict === "imposter", "a framed crew member scans as an imposter");
  const fair = act(g, crew[2].id, "scan", crew[1].id, 0);
  assert.ok(fair.ok && fair.intel?.verdict === "crew", "once");
  assert.ok(act(g, imp.id, "dark", undefined, 1000).ok);
  assert.equal(publicView(g, 1000).darkLeft, DARK_MS);
  const had = crew[3].energy;
  answer(g, crew[3].id, true, 2000);
  assert.equal(crew[3].energy, had, "the crew cannot answer in the dark");
  answer(g, imp.id, true, 2000);
  assert.equal(imp.energy, 20 - 2 - 2 - 3 - 3 + 1, "the imposter can");
  answer(g, crew[3].id, true, 1000 + DARK_MS);
  assert.equal(crew[3].energy, had + 1);
  assert.ok(act(g, crew[3].id, "alarm", undefined, 9000, seeded(8)).ok);
  assert.equal(g.phase, "meeting");
  assert.equal(publicView(g, 9000).alarmBy, crew[3].id);
  assert.equal(setSettings(g, { rounds: 3 }), false, "no changing the night halfway");
}

// The host's settings.
{
  const s: Settings = cleanSettings({ rounds: 7, workSec: 999, bridge: "long", openVotes: false } as Partial<Settings>);
  assert.deepEqual(s, { ...DEFAULT_SETTINGS, rounds: 7, bridge: "long", openVotes: false });
  assert.equal(imposterCount(4, 3), 1, "a table of four carries one imposter");
  assert.equal(imposterCount(10, 3), 3);
  assert.equal(imposterCount(8), 2);
  assert.ok(bridgeTarget(4, { ...DEFAULT_SETTINGS, rounds: 3 }) < bridgeTarget(4, DEFAULT_SETTINGS));
  const g = table(10, 0);
  assert.ok(setSettings(g, { imposters: 3, extras: false, openVotes: false, rounds: 3, meetingSec: 30 }));
  start(g, 0, seeded(9));
  assert.equal(g.players.filter((p) => p.role === "imposter").length, 3);
  tick(g, REVEAL_MS, seeded(9));
  const c = g.players.find((p) => p.role === "crew")!;
  c.energy = 9;
  assert.equal(act(g, c.id, "brace", undefined, 0).ok, false, "extras off");
  g.winner = "crew";
  g.phase = "end";
  assert.ok(toLobby(g));
  assert.equal(publicView(g, 0).phase, "lobby");
}

// Whole nights of bots: every one ends, and neither side owns the game.
function night(size: number, seed: number, settings: Partial<Settings> = {}): Game {
  const rng = seeded(seed);
  const g = table(0, size);
  g.hostId = g.players[0].id;
  setSettings(g, settings);
  start(g, 0, rng);
  let now = 0;
  for (let i = 0; i < 4000 && g.phase !== "end"; i += 1) {
    now += 400;
    tick(g, now, rng);
  }
  assert.equal(g.phase, "end", `a night of ${size} ended (seed ${seed})`);
  assert.ok(now < REVEAL_MS + g.settings.rounds * (g.settings.workSec * 1000 + g.settings.meetingSec * 1000 + 8000) + 1000);
  return g;
}

const lines: string[] = [];
for (const size of [4, 5, 6, 8, 10, 12]) {
  const N = 400;
  let crew = 0;
  const endings: Record<string, number> = {};
  for (let s = 0; s < N; s += 1) {
    const g = night(size, size * 1000 + s);
    if (g.winner === "crew") crew += 1;
    endings[g.ending ?? "?"] = (endings[g.ending ?? "?"] ?? 0) + 1;
  }
  const pct = Math.round((crew / N) * 100);
  lines.push(`${size} players: crew wins ${pct}%  ${JSON.stringify(endings)}`);
  if (!process.env.TUNE) assert.ok(pct >= 40 && pct <= 85, `balance at ${size} players: crew wins ${pct}%`);
}
// Other settings should still be a game, not a walkover.
const VARIANTS: [string, Partial<Settings>][] = [["3 short shifts", { rounds: 3, workSec: 30 }], ["7 long shifts", { rounds: 7, workSec: 60 }], ["basic shop", { extras: false }], ["short bridge", { bridge: "short" }], ["long bridge", { bridge: "long" }]];
for (const [name, settings] of VARIANTS) {
  for (const size of [5, 9]) {
    let crew = 0;
    const N = 200;
    for (let s = 0; s < N; s += 1) if (night(size, size * 7000 + s, settings).winner === "crew") crew += 1;
    const pct = Math.round((crew / N) * 100);
    lines.push(`${name}, ${size} players: crew wins ${pct}%`);
    if (!process.env.TUNE) assert.ok(pct >= 20 && pct <= 95, `${name} at ${size}: crew wins ${pct}%`);
  }
}
console.log(lines.join("\n"));
console.log("night-shift: ok");
