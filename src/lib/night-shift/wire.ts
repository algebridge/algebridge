/**
 * How a Night Shift room talks (lib/night-shift/engine.ts for the rules).
 *
 * One Supabase Realtime broadcast channel per room, `shift-CODE`, the same
 * kind the Live Arena uses (lib/arena-transport.ts): public, nothing stored,
 * and the room lives as long as the host's tab. Without Supabase (local
 * development) the same messages go over a BroadcastChannel, so a few tabs
 * on one computer make a room.
 *
 * The host sends one `state` message for the whole table. Each player's
 * private part (their role, their scans) rides in it under their id and the
 * screen only reads its own. That keeps roles off every other screen, not
 * off the wire: someone reading the network tab could find them. It is a
 * party game among friends, so that is the trade taken here.
 */

import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import type { ArenaQuestion } from "@/lib/arena-live";
import type { ActionKind, ClaimKind, PrivateView, PublicView } from "@/lib/night-shift/engine";

export type HostWire =
  | { t: "state"; pub: PublicView; priv: Record<string, PrivateView> }
  | { t: "questions"; qs: ArenaQuestion[] }
  | { t: "closed" };

export type PlayerWire =
  | { t: "join"; id: string; name: string }
  | { t: "leave"; id: string }
  | { t: "answer"; id: string; correct: boolean }
  | { t: "act"; id: string; kind: ActionKind; target?: string }
  | { t: "claim"; id: string; kind: ClaimKind; target: string }
  | { t: "vote"; id: string; target: string };

export interface Wire {
  ready: Promise<void>;
  sendHost(m: HostWire): void;
  sendPlayer(m: PlayerWire): void;
  onHost(fn: (m: HostWire) => void): () => void;
  onPlayer(fn: (m: PlayerWire) => void): () => void;
  close(): void;
}

export function openWire(code: string): Wire {
  const topic = `shift-${code}`;
  const hostFns = new Set<(m: HostWire) => void>();
  const playerFns = new Set<(m: PlayerWire) => void>();
  const hear = (event: string, payload: unknown) => {
    if (event === "host") for (const fn of hostFns) fn(payload as HostWire);
    else if (event === "player") for (const fn of playerFns) fn(payload as PlayerWire);
  };
  const listeners = {
    onHost(fn: (m: HostWire) => void) {
      hostFns.add(fn);
      return () => void hostFns.delete(fn);
    },
    onPlayer(fn: (m: PlayerWire) => void) {
      playerFns.add(fn);
      return () => void playerFns.delete(fn);
    },
  };

  if (!isSupabaseConfigured()) {
    const bc = new BroadcastChannel(topic);
    bc.onmessage = (e) => hear(e.data?.event, e.data?.payload);
    let open = true;
    const post = (event: string, payload: unknown) => {
      if (open) bc.postMessage({ event, payload });
    };
    return {
      ready: Promise.resolve(),
      sendHost: (m) => post("host", m),
      sendPlayer: (m) => post("player", m),
      ...listeners,
      close() {
        open = false;
        bc.close();
      },
    };
  }

  // Its own client: the app's shared one hands back the same channel object for a topic (see arena-transport).
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { isSingleton: false });
  const channel = supabase.channel(topic, { config: { broadcast: { self: false, ack: false } } });
  channel.on("broadcast", { event: "host" }, ({ payload }) => hear("host", payload)).on("broadcast", { event: "player" }, ({ payload }) => hear("player", payload));
  const ready = new Promise<void>((resolve, reject) => {
    channel.subscribe((status, err) => {
      if (status === "SUBSCRIBED") resolve();
      else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") reject(err ?? new Error(status));
    });
  });
  return {
    ready,
    sendHost: (m) => void channel.send({ type: "broadcast", event: "host", payload: m }),
    sendPlayer: (m) => void channel.send({ type: "broadcast", event: "player", payload: m }),
    ...listeners,
    close() {
      void supabase.removeChannel(channel).then(() => supabase.realtime.disconnect());
    },
  };
}
