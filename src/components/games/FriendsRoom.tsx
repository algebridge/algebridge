"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useAuth } from "@/lib/auth";
import { splitName } from "@/lib/name";
import { getProgress } from "@/lib/progress";
import { cleanCode, cleanName, isCode, makeCode } from "@/lib/arena-live";
import { HEARTBEAT_MS, QUIET_MS, ROOM_MAX, ROUND_SECONDS, arcadeSocket, betterScore, friendStandings, roomTopic, type ArcadeChannel, type FriendMessage, type FriendState } from "@/lib/arcade/friends";
import { ONLINE_PICK_MS, ONLINE_TOPIC, hearLobby, onlineName, onlineRoomCode, onlineRound, pickOnlineRoom, pruneLobby, type Lobby, type LobbyMessage } from "@/lib/arcade/online";

/** A friends room has a code to share. The online room is the game's public one. */
type Room = { kind: "friends"; code: string } | { kind: "online" };

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const newId = () => Math.random().toString(36).slice(2, 10);
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Play with others, for any arcade game. Everyone plays the same game on their
 * own screen with one shared scoreboard, either online with whoever is on the
 * game right now (no code, rounds by the clock) or in a friends room opened
 * with a code and a link. Scores come from the messages every game already
 * posts to this page.
 */
export function FriendsRoom({ slug, gameName }: { slug: string; gameName: string }) {
  const { profile } = useAuth();
  const first = splitName(profile?.displayName).first;
  const myName = cleanName(first) || "Player";

  const [room, setRoom] = useState<Room | null>(null);
  const code = room?.kind === "friends" ? room.code : null;
  const online = room?.kind === "online";
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"idle" | "joining" | "in" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const [, redraw] = useState(0);
  const paint = useCallback(() => redraw((n) => n + 1), []);

  const me = useRef<FriendState>({ id: newId(), name: myName, live: null, best: null, runs: 0 });
  const others = useRef(new Map<string, { p: FriendState; seen: number }>());
  const endsAt = useRef<number | null>(null);
  const hib = useRef(true);
  const transport = useRef<ArcadeChannel<FriendMessage> | null>(null);
  // Online, strangers see the name: one word, and "Player" for a student who hides from the leaderboard.
  const nameIn = (isOnline: boolean) => (!isOnline ? myName : getProgress().leaderboardOptIn === false ? "Player" : onlineName(first));
  if (room) me.current.name = nameIn(!!online);

  /** True while finished runs count: before the first round and during a round; online, while the clock's round is on. */
  const counting = () => (online ? onlineRound(Date.now()).phase === "play" : endsAt.current == null || Date.now() < endsAt.current);

  /** Online only: when the clock moves to a new round, my board starts clean. True when it did. */
  const roll = () => {
    const index = onlineRound(Date.now()).index;
    if (me.current.r === index) return false;
    me.current = { ...me.current, best: null, runs: 0, r: index };
    return true;
  };

  // A link with ?room=CODE joins that room straight away, and ?online=1 the online one.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const c = cleanCode(q.get("room") ?? "");
    if (isCode(c)) setRoom({ kind: "friends", code: c });
    else if (q.get("online") === "1") setRoom({ kind: "online" });
  }, []);

  // The room itself.
  useEffect(() => {
    if (!room) return;
    const isOnline = room.kind === "online";
    setStatus("joining");
    me.current = { id: me.current.id, name: nameIn(isOnline), live: null, best: null, runs: 0, ...(isOnline ? { r: onlineRound(Date.now()).index } : {}) };
    others.current.clear();
    endsAt.current = null;
    const sock = arcadeSocket();
    let open = true;
    let t: ArcadeChannel<FriendMessage> | null = null;
    let lobby: ArcadeChannel<LobbyMessage> | null = null;
    let seat: LobbyMessage | null = null;
    let picking = 0;

    const hear = (m: FriendMessage) => {
      if (!t || !m || typeof m !== "object") return;
      if (m.t === "bye") others.current.delete(String(m.id));
      else if (m.t === "round") {
        // Online rounds come from the clock, so nobody can restart one on the others.
        if (isOnline) return;
        const at = num(m.endsAt);
        if (at == null || at > Date.now() + (ROUND_SECONDS + 30) * 1000) return;
        startRound(at);
      } else if (m.t === "hi" || m.t === "score") {
        const p = m.p;
        if (!p || typeof p.id !== "string" || p.id === me.current.id) return;
        if (!others.current.has(p.id) && others.current.size >= ROOM_MAX - 1) return;
        const name = isOnline ? onlineName(String(p.name ?? "")) : cleanName(String(p.name ?? "")) || "Player";
        others.current.set(p.id, { p: { id: p.id, name, live: num(p.live), best: num(p.best), runs: num(p.runs) ?? 0, ...(isOnline ? { r: num(p.r) ?? -1 } : {}) }, seen: Date.now() });
        if (m.t === "hi") {
          // Someone new: tell them who is here and whether a round is on.
          const r = num(m.round);
          if (!isOnline && r != null && endsAt.current == null && r > Date.now()) endsAt.current = r;
          if (m.ask) t.send({ t: "hi", p: me.current, ask: false, round: endsAt.current });
        }
      }
      paint();
    };

    const enter = (roomCode: string) => {
      const ch = sock.channel<FriendMessage>(roomTopic(slug, roomCode));
      t = ch;
      transport.current = ch;
      ch.on(hear);
      ch.ready.then(
        () => {
          if (!open) return;
          setStatus("in");
          ch.send({ t: "hi", p: me.current, ask: true, round: null });
        },
        () => open && setStatus("failed"),
      );
    };

    if (room.kind === "friends") enter(room.code);
    else {
      // Online: listen to the lobby for a moment, then take a seat where the players are.
      const seats: Lobby = new Map();
      const l = sock.channel<LobbyMessage>(ONLINE_TOPIC);
      lobby = l;
      l.on((m) => {
        // Spread the answers out, so one question is not met by everyone at once.
        if (hearLobby(seats, m, Date.now()) === "ask" && seat) window.setTimeout(() => open && seat && l.send(seat), Math.random() * 400);
      });
      l.ready.then(
        () => {
          if (!open) return;
          l.send({ t: "ask" });
          picking = window.setTimeout(() => {
            if (!open) return;
            pruneLobby(seats, Date.now(), QUIET_MS);
            const n = pickOnlineRoom(seats, slug);
            seat = { t: "here", id: me.current.id, slug, room: n };
            l.send(seat);
            enter(onlineRoomCode(n));
          }, ONLINE_PICK_MS);
        },
        () => open && setStatus("failed"),
      );
    }

    const beat = window.setInterval(() => {
      t?.send({ t: "hi", p: me.current, ask: false, round: endsAt.current });
      if (seat) lobby?.send(seat);
      const now = Date.now();
      for (const [id, o] of others.current) if (now - o.seen > QUIET_MS) others.current.delete(id);
    }, HEARTBEAT_MS);
    const tick = window.setInterval(() => {
      if (isOnline && roll()) t?.send({ t: "score", p: me.current });
      paint();
    }, 500);
    const bye = () => {
      t?.send({ t: "bye", id: me.current.id });
      if (seat) lobby?.send({ t: "gone", id: me.current.id });
    };
    window.addEventListener("pagehide", bye);

    const url = new URL(window.location.href);
    if (room.kind === "friends") url.searchParams.set("room", room.code);
    else url.searchParams.set("online", "1");
    window.history.replaceState(null, "", url);

    return () => {
      open = false;
      window.clearTimeout(picking);
      window.clearInterval(beat);
      window.clearInterval(tick);
      window.removeEventListener("pagehide", bye);
      bye();
      // After the goodbye has gone out.
      window.setTimeout(() => sock.close(), 150);
      transport.current = null;
      const u = new URL(window.location.href);
      u.searchParams.delete("room");
      u.searchParams.delete("online");
      window.history.replaceState(null, "", u);
    };
    // startRound, roll and nameIn only touch refs and the saved progress
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, slug, paint]);

  function startRound(at: number) {
    endsAt.current = at;
    me.current = { ...me.current, best: null, runs: 0 };
    for (const o of others.current.values()) o.p = { ...o.p, best: null, runs: 0 };
  }

  // Scores from the game in the frame.
  useEffect(() => {
    if (!room) return;
    const onMessage = (e: MessageEvent) => {
      const d = e.data;
      if (e.origin !== window.location.origin || d?.source !== "algebridge-arcade" || d.slug !== slug) return;
      if (d.type === "score") {
        const s = num(d.score);
        if (s === me.current.live) return;
        me.current = { ...me.current, live: s };
      } else if (d.type === "over") {
        const s = num(d.score);
        if (d.higherIsBetter === false) hib.current = false;
        if (online) roll();
        me.current = counting() && s != null ? { ...me.current, live: null, best: betterScore(me.current.best, s, hib.current), runs: me.current.runs + 1 } : { ...me.current, live: null };
      } else return;
      transport.current?.send({ t: "score", p: me.current });
      paint();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
    // counting and roll read refs and the clock
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, slug, paint]);

  const begin = () => {
    const at = Date.now() + ROUND_SECONDS * 1000;
    startRound(at);
    transport.current?.send({ t: "round", endsAt: at });
    paint();
  };

  const link = () => {
    const u = new URL(window.location.href);
    u.searchParams.set("room", code ?? "");
    return u.toString();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      /* the code is on screen to read out */
    }
  };

  if (!room) {
    return (
      <section aria-label="Play with others" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel">
        <div className="min-w-0 max-w-xl">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Icon name="groups" size={18} /> Play with others
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Play online with whoever is on {gameName} right now, or open a room for friends and send the link. Everyone plays on their own screen with one live scoreboard.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (isCode(typed)) setRoom({ kind: "friends", code: typed });
            }}
          >
            <input className="field w-32 text-center font-mono uppercase tracking-widest" value={typed} onChange={(e) => setTyped(cleanCode(e.target.value))} placeholder="CODE" aria-label="Room code" autoComplete="off" />
            <button type="submit" className="btn-secondary btn-sm" disabled={!isCode(typed)}>
              Join
            </button>
          </form>
          <button type="button" className="btn-secondary btn-sm" onClick={() => setRoom({ kind: "friends", code: makeCode() })}>
            Open a room
          </button>
          <button type="button" className="btn-primary btn-sm" onClick={() => setRoom({ kind: "online" })}>
            <Icon name="globe" size={14} /> Play online
          </button>
        </div>
      </section>
    );
  }

  const now = Date.now();
  const round = online ? onlineRound(now) : null;
  const end = round ? round.playEndsAt : endsAt.current;
  const running = end != null && now < end;
  const finished = end != null && now >= end;
  // Online, a score counts only in the round it was made in.
  const inRound = (p: FriendState) => (!round || p.r === round.index ? p : { ...p, best: null, runs: 0 });
  const rows = friendStandings([inRound(me.current), ...[...others.current.values()].map((o) => inRound(o.p))], me.current.id, hib.current);
  const winner = finished && rows[0]?.best != null ? rows.filter((r) => r.rank === 1) : [];
  const lonely = online && rows.length === 1;

  return (
    <section aria-label={online ? "Online room" : "Friends room"} className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Icon name={online ? "globe" : "groups"} size={18} /> {online ? `${gameName} online` : "Friends room"}
          </h2>
          {online && status === "in" && (
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
              {rows.length} here
            </span>
          )}
          {code && (
            <>
              <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-lg font-bold tracking-[0.3em] text-slate-900" aria-label={`Room code ${code.split("").join(" ")}`}>
                {code}
              </span>
              <button type="button" className="btn-secondary btn-sm" onClick={copy}>
                <Icon name={copied ? "check" : "copy"} size={14} /> {copied ? "Link copied" : "Copy invite link"}
              </button>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {running && status === "in" && (
            <span className="rounded-full bg-bridge-600 px-3 py-1 font-mono text-sm font-bold text-white" role="timer" aria-label="Time left in the round">
              {clock(end - now)}
            </span>
          )}
          {round && !running && status === "in" && (
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-bold text-slate-700" role="timer">
              Next round in {clock(round.nextAt - now)}
            </span>
          )}
          {!online && !running && status === "in" && (
            <button type="button" className="btn-primary btn-sm" onClick={begin}>
              <Icon name="play" size={14} /> {finished ? "New round" : `Start a ${ROUND_SECONDS / 60}-minute round`}
            </button>
          )}
          <button type="button" className="btn-ghost btn-sm" onClick={() => setRoom(null)}>
            Leave
          </button>
        </div>
      </div>

      <p className="mt-2 text-sm text-slate-600" aria-live="polite">
        {status === "joining" && (online ? "Finding players..." : "Opening the room...")}
        {status === "failed" && "The room could not open. Check the connection and try again."}
        {status === "in" && lonely && `Nobody else is on ${gameName} right now. Play a run: anyone who presses Play online lands here with you.`}
        {status === "in" && !lonely && winner.length > 0 && (
          <b className="text-slate-900">
            {winner.map((w) => (w.me ? "You" : w.name)).join(" and ")} {winner.length === 1 && !winner[0].me ? "wins" : "win"} the round with {winner[0].best}.
          </b>
        )}
        {status === "in" && !lonely && finished && winner.length === 0 && "Round over. Nobody finished a run."}
        {status === "in" && !lonely && running && `Round on. Best run before the clock runs out wins${hib.current ? "" : " (lowest score)"}.`}
        {status === "in" && end == null && (rows.length === 1 ? "Just you so far. Send the link, then start a round when everyone is in." : "Everyone plays on their own screen. Start a round when you are ready.")}
      </p>

      <ol className="mt-3 divide-y divide-slate-100">
        {rows.map((r) => (
          <li key={r.id} className={`flex items-center gap-3 py-2 text-sm ${r.me ? "font-bold" : ""}`}>
            <span className="w-6 text-center font-mono text-slate-500">{r.best != null ? r.rank : "-"}</span>
            <span className="min-w-0 flex-1 truncate text-slate-900">
              {r.name}
              {r.me && <span className="ml-1 font-normal text-slate-500">(you)</span>}
            </span>
            {r.live != null && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">playing: {r.live}</span>}
            <span className="w-20 text-right font-mono text-slate-900">{r.best ?? "no run yet"}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
