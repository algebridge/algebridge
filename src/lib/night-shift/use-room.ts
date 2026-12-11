"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cleanName, pickQuestions, type ArenaQuestion } from "@/lib/arena-live";
import { act, addBot, answer, claim, join, leave, newGame, privateView, publicView, removeBot, setSettings, start, tick, toLobby, vote, type ActionKind, type ClaimKind, type Game, type PrivateView, type PublicView, type Settings } from "@/lib/night-shift/engine";
import { openWire, type HostWire, type PlayerWire, type Wire } from "@/lib/night-shift/wire";

/**
 * One seat in a Night Shift room. The host's seat also runs the game
 * (lib/night-shift/engine.ts) and tells the room; every other seat sends
 * small requests and draws what comes back.
 */

export type RoomStatus = "connecting" | "ready" | "error" | "closed" | "late" | "lost";

/** Everything a seat can ask for; the id is filled in here. */
export type Ask =
  | { t: "answer"; correct: boolean }
  | { t: "act"; kind: ActionKind; target?: string }
  | { t: "claim"; kind: ClaimKind; target: string }
  | { t: "vote"; target: string };

export interface Room {
  status: RoomStatus;
  pub: PublicView | null;
  priv: PrivateView | null;
  /** This device's clock time when the phase ends. */
  endsAt: number;
  /** This device's clock time when a blackout ends (0 when the lights are on). */
  darkUntil: number;
  questions: ArenaQuestion[];
  ask(a: Ask): void;
  /** Only the host's seat has these. */
  host: { addBot(): void; removeBot(): void; start(unitCap: number): void; set(patch: Partial<Settings>): void; lobby(): void } | null;
}

const QUESTION_POOL = 60;
const TICK_MS = 400;
const SEND_GAP_MS = 140;
const HEARTBEAT_MS = 2000;
const HOST_QUIET_MS = 9000;

export function useRoom(code: string, me: { id: string; name: string }, isHost: boolean): Room {
  const [status, setStatus] = useState<RoomStatus>("connecting");
  const [view, setView] = useState<{ pub: PublicView; priv: PrivateView | null; endsAt: number; darkUntil: number } | null>(null);
  const [questions, setQuestions] = useState<ArenaQuestion[]>([]);
  const wireRef = useRef<Wire | null>(null);
  const gameRef = useRef<Game | null>(null);
  const hearRef = useRef<(m: PlayerWire) => void>(() => {});
  const hostRef = useRef<Room["host"]>(null);

  useEffect(() => {
    let wire: Wire;
    try {
      wire = openWire(code);
    } catch {
      setStatus("error");
      return;
    }
    wireRef.current = wire;
    let gone = false;
    const timers: number[] = [];

    if (isHost) {
      const g = newGame(me.id);
      gameRef.current = g;
      join(g, me.id, me.name);
      let qs: ArenaQuestion[] = [];
      let sendTimer = 0;
      let lastSent = 0;
      const broadcast = () => {
        sendTimer = 0;
        lastSent = Date.now();
        const now = Date.now();
        const priv: Record<string, PrivateView> = {};
        for (const p of g.players) {
          const v = p.bot ? null : privateView(g, p.id);
          if (v) priv[p.id] = v;
        }
        wire.sendHost({ t: "state", pub: publicView(g, now), priv });
      };
      const flush = () => {
        if (gone) return;
        const now = Date.now();
        const pub = publicView(g, now);
        setView({ pub, priv: privateView(g, me.id), endsAt: now + pub.left, darkUntil: pub.darkLeft ? now + pub.darkLeft : 0 });
        if (!sendTimer) sendTimer = window.setTimeout(broadcast, Math.max(0, SEND_GAP_MS - (Date.now() - lastSent)));
      };
      const hear = (m: PlayerWire) => {
        const now = Date.now();
        // The room's channel is public, so a message is only what its sender
        // says it is. Anything without a short id is dropped, and a name is
        // cleaned here, on the host, whatever the sender's own page did.
        if (!m || typeof m !== "object" || typeof m.id !== "string" || m.id.length === 0 || m.id.length > 64) return;
        if (m.t === "join") {
          const known = g.players.some((p) => p.id === m.id);
          join(g, m.id, cleanName(typeof m.name === "string" ? m.name : ""));
          // Somebody who refreshed mid-game needs the questions again.
          if (known && g.phase !== "lobby" && qs.length) wire.sendHost({ t: "questions", qs });
        } else if (m.t === "leave") leave(g, m.id, now);
        else if (m.t === "answer") answer(g, m.id, m.correct, now);
        else if (m.t === "act") act(g, m.id, m.kind, m.target, now);
        else if (m.t === "claim") claim(g, m.id, m.kind, m.target);
        else if (m.t === "vote") vote(g, m.id, m.target);
        flush();
      };
      hearRef.current = hear;
      const off = wire.onPlayer(hear);
      hostRef.current = {
        addBot() {
          if (addBot(g)) flush();
        },
        removeBot() {
          if (removeBot(g)) flush();
        },
        start(unitCap) {
          const picked = pickQuestions({ unitCap, count: QUESTION_POOL });
          if (!picked.length) return;
          qs = picked;
          setQuestions(picked);
          wire.sendHost({ t: "questions", qs });
          if (start(g, Date.now())) flush();
        },
        set(patch) {
          if (setSettings(g, patch)) flush();
        },
        lobby() {
          if (toLobby(g)) flush();
        },
      };
      wire.ready
        .then(() => {
          if (gone) return;
          setStatus("ready");
          flush();
          timers.push(window.setInterval(() => tick(g, Date.now()) && flush(), TICK_MS));
          timers.push(window.setInterval(() => !sendTimer && broadcast(), HEARTBEAT_MS));
        })
        .catch(() => setStatus("error"));
      return () => {
        gone = true;
        off();
        for (const t of timers) window.clearInterval(t);
        window.clearTimeout(sendTimer);
        wire.sendHost({ t: "closed" });
        wire.close();
        hostRef.current = null;
      };
    }

    // A guest's seat.
    let lastHeard = Date.now();
    let haveQuestions = false;
    let seated = false;
    const off = wire.onHost((m: HostWire) => {
      if (gone) return;
      lastHeard = Date.now();
      if (m.t === "closed") setStatus("closed");
      else if (m.t === "questions") {
        haveQuestions = true;
        setQuestions(m.qs);
      } else if (m.t === "state") {
        seated = m.pub.players.some((p) => p.id === me.id);
        if (!seated && m.pub.phase !== "lobby") setStatus("late");
        else setStatus((s) => (s === "closed" ? s : "ready"));
        setView({ pub: m.pub, priv: m.priv[me.id] ?? null, endsAt: Date.now() + m.pub.left, darkUntil: m.pub.darkLeft ? Date.now() + m.pub.darkLeft : 0 });
        if (m.pub.phase === "lobby") haveQuestions = false;
      }
    });
    hearRef.current = (m) => wire.sendPlayer(m);
    wire.ready
      .then(() => {
        if (gone) return;
        const hello = () => wire.sendPlayer({ t: "join", id: me.id, name: me.name });
        hello();
        // Say hello until the host has us, and again when a game is on and the questions never came.
        timers.push(
          window.setInterval(() => {
            if (!seated || (!haveQuestions && view0() !== "lobby")) hello();
            if (Date.now() - lastHeard > HOST_QUIET_MS) setStatus((s) => (s === "ready" ? "lost" : s));
          }, 2000)
        );
      })
      .catch(() => setStatus("error"));
    let phase0 = "lobby";
    const view0 = () => phase0;
    const offPhase = wire.onHost((m) => {
      if (m.t === "state") phase0 = m.pub.phase;
    });
    const bye = () => wire.sendPlayer({ t: "leave", id: me.id });
    window.addEventListener("pagehide", bye);
    return () => {
      gone = true;
      off();
      offPhase();
      window.removeEventListener("pagehide", bye);
      for (const t of timers) window.clearInterval(t);
      bye();
      wire.close();
    };
  }, [code, isHost, me.id, me.name]);

  const ask = useCallback(
    (a: Ask) => {
      hearRef.current({ ...a, id: me.id } as PlayerWire);
    },
    [me.id]
  );

  return { status, pub: view?.pub ?? null, priv: view?.priv ?? null, endsAt: view?.endsAt ?? 0, darkUntil: view?.darkUntil ?? 0, questions, ask, host: isHost ? hostRef.current : null };
}
