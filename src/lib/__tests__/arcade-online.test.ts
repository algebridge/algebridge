/** Online rooms for the arcade (lib/arcade/online.ts): run with `npm run test:arcade-online`. */
import assert from "node:assert/strict";
import { ONLINE_BREAK_SECONDS, ONLINE_ROOM_SIZE, ONLINE_ROUND_SECONDS, hearLobby, onlineCounts, onlineName, onlineRoomCode, onlineRound, pickOnlineRoom, pruneLobby, type Lobby } from "../arcade/online.ts";

const CYCLE = (ONLINE_ROUND_SECONDS + ONLINE_BREAK_SECONDS) * 1000;

// Rounds: every device gets the same round from the same clock.
{
  const t0 = 9_000_000 * CYCLE;
  const a = onlineRound(t0);
  assert.equal(a.phase, "play");
  assert.equal(a.playEndsAt - t0, ONLINE_ROUND_SECONDS * 1000);
  assert.equal(a.nextAt - t0, CYCLE);
  assert.deepEqual(onlineRound(t0 + 1234), a, "the same round a second later");
  const last = onlineRound(a.playEndsAt - 1);
  assert.equal(last.phase, "play");
  const brk = onlineRound(a.playEndsAt);
  assert.equal(brk.phase, "break");
  assert.equal(brk.index, a.index, "the break belongs to the round that just ended");
  assert.equal(onlineRound(a.nextAt).index, a.index + 1);
  assert.equal(onlineRound(a.nextAt).phase, "play");
}

// Names: one word of letters, never empty.
assert.equal(onlineName("Maya"), "Maya");
assert.equal(onlineName("  Mary Ann  "), "Mary");
assert.equal(onlineName("José"), "José");
assert.equal(onlineName("x<b>1 2"), "xb");
assert.equal(onlineName(""), "Player");
assert.equal(onlineName(null), "Player");
assert.equal(onlineName("12345"), "Player");
assert.ok(onlineName("A".repeat(40)).length <= 14);

// An online room code can never be a friends code (six capital letters).
assert.ok(!/^[A-Z]{6}$/.test(onlineRoomCode(1)));
assert.notEqual(onlineRoomCode(1), onlineRoomCode(2));

// The lobby.
{
  const lobby: Lobby = new Map();
  const here = (id: string, slug: string, room: number, now = 1000) => hearLobby(lobby, { t: "here", id, slug, room }, now);
  assert.equal(hearLobby(lobby, { t: "ask" }, 0), "ask");
  assert.equal(here("a", "hoop-duel", 1), true);
  assert.equal(here("a", "hoop-duel", 1, 2000), false, "a heartbeat changes nothing on the board");
  assert.equal(lobby.get("a")?.seen, 2000, "but it is remembered");
  assert.equal(here("b", "hoop-duel", 1), true);
  assert.equal(here("c", "bridge-run", 1), true);
  assert.deepEqual(onlineCounts(lobby), { "hoop-duel": 2, "bridge-run": 1 });
  assert.equal(here("a", "bridge-run", 1, 3000), true, "moving to another game");
  assert.deepEqual(onlineCounts(lobby), { "hoop-duel": 1, "bridge-run": 2 });

  // Junk is refused.
  for (const bad of [null, 7, "here", {}, { t: "here" }, { t: "here", id: "", slug: "x", room: 1 }, { t: "here", id: "z", slug: "Bad Slug", room: 1 }, { t: "here", id: "z", slug: "x", room: 0 }, { t: "here", id: "z", slug: "x", room: 1.5 }, { t: "here", id: "z", slug: "x", room: 100 }, { t: "here", id: "y".repeat(17), slug: "x", room: 1 }, { t: "what", id: "z" }])
    assert.equal(hearLobby(lobby, bad, 0), false, JSON.stringify(bad));
  assert.equal(lobby.size, 3);

  assert.equal(hearLobby(lobby, { t: "gone", id: "c" }, 0), true);
  assert.equal(hearLobby(lobby, { t: "gone", id: "c" }, 0), false);
  assert.deepEqual(onlineCounts(lobby), { "hoop-duel": 1, "bridge-run": 1 });

  // b was last heard at 1000, a at 3000.
  assert.equal(pruneLobby(lobby, 22_000, 20_000), true);
  assert.deepEqual(onlineCounts(lobby), { "bridge-run": 1 });
  assert.equal(pruneLobby(lobby, 22_000, 20_000), false);

  // A flood cannot grow the list without end.
  const flood: Lobby = new Map();
  for (let i = 0; i < 5000; i += 1) hearLobby(flood, { t: "here", id: `f${i}`, slug: "x", room: 1 }, 0);
  assert.ok(flood.size <= 600);
}

// Picking a room: go where the players are, and open a new room only when the others are full.
{
  const lobby: Lobby = new Map();
  let n = 0;
  const seat = (slug: string, room: number, count = 1) => {
    for (let i = 0; i < count; i += 1) lobby.set(`p${(n += 1)}`, { slug, room, seen: 0 });
  };
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 1, "nobody on: room 1");
  seat("bridge-run", 3, 4);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 1, "another game's rooms do not count");
  seat("hoop-duel", 1, 2);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 1);
  seat("hoop-duel", 2, 5);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 2, "the fuller room");
  seat("hoop-duel", 2, ONLINE_ROOM_SIZE - 5);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 1, "a full room is skipped");
  seat("hoop-duel", 1, ONLINE_ROOM_SIZE - 2);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 3, "every started room full: the next one opens");
  seat("hoop-duel", 4, 3);
  seat("hoop-duel", 5, 3);
  assert.equal(pickOnlineRoom(lobby, "hoop-duel"), 4, "a tie goes to the lower room");
}

console.log("arcade-online: ok");
