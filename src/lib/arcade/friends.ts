/**
 * Friends rooms for the arcade: everyone opens the same game with the same
 * six-letter code and sees each other's scores as they play.
 *
 * Every game already tells the page around it its score (public/arcade/kit),
 * so a room needs nothing from the game itself. There is no host: each player
 * broadcasts their own name and scores on one Supabase Realtime channel,
 * `arcade-CODE`, and anyone may start a timed round. Nothing is stored. The
 * channel is public like the arena's, and carries first names and scores only.
 *
 * Without Supabase (local development) the same messages go over a
 * BroadcastChannel, so two tabs on one computer make a room.
 */

import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured } from "@/lib/supabase/client";

export const ROUND_SECONDS = 180;
export const ROOM_MAX = 12;
/** A player who has said nothing for this long has left. */
export const QUIET_MS = 20_000;
export const HEARTBEAT_MS = 7_000;

export interface FriendState {
  id: string;
  name: string;
  /** The score of the run in progress, if the game reports one. */
  live: number | null;
  /** Best finished run this round (or since joining, between rounds). */
  best: number | null;
  runs: number;
}

export type FriendMessage =
  | { t: "hi"; p: FriendState; ask: boolean; round: number | null }
  | { t: "score"; p: FriendState }
  | { t: "round"; endsAt: number }
  | { t: "bye"; id: string };

/** The better of two finished scores; lower wins in games that count deaths or seconds. */
export function betterScore(a: number | null, b: number | null, higherIsBetter: boolean): number | null {
  if (a == null) return b;
  if (b == null) return a;
  return higherIsBetter ? Math.max(a, b) : Math.min(a, b);
}

export interface FriendRow extends FriendState {
  rank: number;
  me: boolean;
}

/** Standings: best finished run first, ties share a rank, players with no finished run last. */
export function friendStandings(players: readonly FriendState[], myId: string, higherIsBetter: boolean): FriendRow[] {
  const sorted = [...players].sort((a, b) => {
    if (a.best == null && b.best == null) return (b.live ?? -Infinity) - (a.live ?? -Infinity) || a.name.localeCompare(b.name);
    if (a.best == null) return 1;
    if (b.best == null) return -1;
    return (higherIsBetter ? b.best - a.best : a.best - b.best) || a.name.localeCompare(b.name);
  });
  let rank = 0;
  return sorted.map((p, i) => {
    if (i === 0 || p.best == null || p.best !== sorted[i - 1].best) rank = i + 1;
    return { ...p, rank, me: p.id === myId };
  });
}

export interface FriendsTransport {
  ready: Promise<void>;
  send(m: FriendMessage): void;
  on(fn: (m: FriendMessage) => void): () => void;
  close(): void;
}

export function friendsTransport(slug: string, code: string): FriendsTransport {
  const fns = new Set<(m: FriendMessage) => void>();
  const on = (fn: (m: FriendMessage) => void) => {
    fns.add(fn);
    return () => fns.delete(fn);
  };
  const hear = (m: unknown) => {
    for (const fn of fns) fn(m as FriendMessage);
  };
  const topic = `arcade-${slug}-${code}`;

  if (!isSupabaseConfigured()) {
    const bc = new BroadcastChannel(topic);
    bc.onmessage = (e) => hear(e.data);
    return { ready: Promise.resolve(), send: (m) => bc.postMessage(m), on, close: () => bc.close() };
  }

  // Its own client: the app's shared one hands back the same channel object for a topic (see arena-transport).
  const supabase = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { isSingleton: false });
  const channel = supabase.channel(topic, { config: { broadcast: { self: false, ack: false } } });
  channel.on("broadcast", { event: "f" }, ({ payload }) => hear(payload));
  const ready = new Promise<void>((resolve, reject) => {
    channel.subscribe((status, err) => {
      if (status === "SUBSCRIBED") resolve();
      else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") reject(err ?? new Error(status));
    });
  });
  return {
    ready,
    send: (m) => void channel.send({ type: "broadcast", event: "f", payload: m }),
    on,
    close: () => void supabase.removeChannel(channel).then(() => supabase.realtime.disconnect()),
  };
}
