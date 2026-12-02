"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import { useAuth } from "@/lib/auth";
import { splitName } from "@/lib/name";
import { cleanCode, cleanName, isCode, makeCode } from "@/lib/arena-live";
import { HEARTBEAT_MS, QUIET_MS, ROOM_MAX, ROUND_SECONDS, betterScore, friendStandings, friendsTransport, type FriendMessage, type FriendState, type FriendsTransport } from "@/lib/arcade/friends";

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);
const newId = () => Math.random().toString(36).slice(2, 10);
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * Play with friends, for any arcade game: open a room, send the link, and
 * everyone plays the same game on their own screen with one shared scoreboard.
 * Scores come from the messages every game already posts to this page.
 */
export function FriendsRoom({ slug, gameName }: { slug: string; gameName: string }) {
  const { profile } = useAuth();
  const myName = cleanName(splitName(profile?.displayName).first) || "Player";

  const [code, setCode] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [status, setStatus] = useState<"idle" | "joining" | "in" | "failed">("idle");
  const [copied, setCopied] = useState(false);
  const [, redraw] = useState(0);
  const paint = useCallback(() => redraw((n) => n + 1), []);

  const me = useRef<FriendState>({ id: newId(), name: myName, live: null, best: null, runs: 0 });
  const others = useRef(new Map<string, { p: FriendState; seen: number }>());
  const endsAt = useRef<number | null>(null);
  const hib = useRef(true);
  const transport = useRef<FriendsTransport | null>(null);
  me.current.name = myName;

  /** True while finished runs count: before the first round, and during a round. */
  const counting = () => endsAt.current == null || Date.now() < endsAt.current;

  // A link with ?room=CODE joins straight away.
  useEffect(() => {
    const c = cleanCode(new URLSearchParams(window.location.search).get("room") ?? "");
    if (isCode(c)) setCode(c);
  }, []);

  // The room itself.
  useEffect(() => {
    if (!code) return;
    setStatus("joining");
    me.current = { ...me.current, live: null, best: null, runs: 0 };
    others.current.clear();
    endsAt.current = null;
    const t = friendsTransport(slug, code);
    transport.current = t;
    let open = true;

    const off = t.on((m: FriendMessage) => {
      if (!m || typeof m !== "object") return;
      if (m.t === "bye") others.current.delete(String(m.id));
      else if (m.t === "round") {
        const at = num(m.endsAt);
        if (at == null || at > Date.now() + (ROUND_SECONDS + 30) * 1000) return;
        startRound(at);
      } else if (m.t === "hi" || m.t === "score") {
        const p = m.p;
        if (!p || typeof p.id !== "string" || p.id === me.current.id) return;
        if (!others.current.has(p.id) && others.current.size >= ROOM_MAX - 1) return;
        others.current.set(p.id, { p: { id: p.id, name: cleanName(String(p.name ?? "")) || "Player", live: num(p.live), best: num(p.best), runs: num(p.runs) ?? 0 }, seen: Date.now() });
        if (m.t === "hi") {
          // Someone new: tell them who is here and whether a round is on.
          const r = num(m.round);
          if (r != null && endsAt.current == null && r > Date.now()) endsAt.current = r;
          if (m.ask) t.send({ t: "hi", p: me.current, ask: false, round: endsAt.current });
        }
      }
      paint();
    });

    t.ready.then(
      () => {
        if (!open) return;
        setStatus("in");
        t.send({ t: "hi", p: me.current, ask: true, round: null });
      },
      () => open && setStatus("failed"),
    );

    const beat = window.setInterval(() => {
      t.send({ t: "hi", p: me.current, ask: false, round: endsAt.current });
      const now = Date.now();
      for (const [id, o] of others.current) if (now - o.seen > QUIET_MS) others.current.delete(id);
    }, HEARTBEAT_MS);
    const tick = window.setInterval(paint, 500);
    const bye = () => t.send({ t: "bye", id: me.current.id });
    window.addEventListener("pagehide", bye);

    const url = new URL(window.location.href);
    url.searchParams.set("room", code);
    window.history.replaceState(null, "", url);

    return () => {
      open = false;
      off();
      window.clearInterval(beat);
      window.clearInterval(tick);
      window.removeEventListener("pagehide", bye);
      bye();
      // After the goodbye has gone out.
      window.setTimeout(() => t.close(), 150);
      transport.current = null;
      const u = new URL(window.location.href);
      u.searchParams.delete("room");
      window.history.replaceState(null, "", u);
    };
    // startRound only touches refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, slug, paint]);

  function startRound(at: number) {
    endsAt.current = at;
    me.current = { ...me.current, best: null, runs: 0 };
    for (const o of others.current.values()) o.p = { ...o.p, best: null, runs: 0 };
  }

  // Scores from the game in the frame.
  useEffect(() => {
    if (!code) return;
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
        me.current = counting() && s != null ? { ...me.current, live: null, best: betterScore(me.current.best, s, hib.current), runs: me.current.runs + 1 } : { ...me.current, live: null };
      } else return;
      transport.current?.send({ t: "score", p: me.current });
      paint();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [code, slug, paint]);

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

  if (!code) {
    return (
      <section aria-label="Play with friends" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Icon name="groups" size={18} /> Play with friends
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">Open a room and send the link. Everyone plays {gameName} on their own screen with one live scoreboard.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (isCode(typed)) setCode(typed);
            }}
          >
            <input className="field w-32 text-center font-mono uppercase tracking-widest" value={typed} onChange={(e) => setTyped(cleanCode(e.target.value))} placeholder="CODE" aria-label="Room code" autoComplete="off" />
            <button type="submit" className="btn-secondary btn-sm" disabled={!isCode(typed)}>
              Join
            </button>
          </form>
          <button type="button" className="btn-primary btn-sm" onClick={() => setCode(makeCode())}>
            Open a room
          </button>
        </div>
      </section>
    );
  }

  const now = Date.now();
  const end = endsAt.current;
  const running = end != null && now < end;
  const finished = end != null && now >= end;
  const rows = friendStandings([me.current, ...[...others.current.values()].map((o) => o.p)], me.current.id, hib.current);
  const winner = finished && rows[0]?.best != null ? rows.filter((r) => r.rank === 1) : [];

  return (
    <section aria-label="Play with friends" className="rounded-2xl border border-slate-200 bg-surface p-4 shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <Icon name="groups" size={18} /> Friends room
          </h2>
          <span className="rounded-lg bg-slate-100 px-3 py-1 font-mono text-lg font-bold tracking-[0.3em] text-slate-900" aria-label={`Room code ${code.split("").join(" ")}`}>
            {code}
          </span>
          <button type="button" className="btn-secondary btn-sm" onClick={copy}>
            <Icon name={copied ? "check" : "copy"} size={14} /> {copied ? "Link copied" : "Copy invite link"}
          </button>
        </div>
        <div className="flex items-center gap-2">
          {running && (
            <span className="rounded-full bg-bridge-600 px-3 py-1 font-mono text-sm font-bold text-white" role="timer">
              {clock(end - now)}
            </span>
          )}
          {!running && status === "in" && (
            <button type="button" className="btn-primary btn-sm" onClick={begin}>
              <Icon name="play" size={14} /> {finished ? "New round" : `Start a ${ROUND_SECONDS / 60}-minute round`}
            </button>
          )}
          <button type="button" className="btn-ghost btn-sm" onClick={() => setCode(null)}>
            Leave
          </button>
        </div>
      </div>

      <p className="mt-2 text-sm text-slate-600" aria-live="polite">
        {status === "joining" && "Opening the room..."}
        {status === "failed" && "The room could not open. Check the connection and try again."}
        {status === "in" && winner.length > 0 && (
          <b className="text-slate-900">
            {winner.map((w) => (w.me ? "You" : w.name)).join(" and ")} {winner.length === 1 && !winner[0].me ? "wins" : "win"} the round with {winner[0].best}.
          </b>
        )}
        {status === "in" && finished && winner.length === 0 && "Round over. Nobody finished a run."}
        {status === "in" && running && `Round on. Best run before the clock runs out wins${hib.current ? "" : " (lowest score)"}.`}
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
