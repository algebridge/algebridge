"use client";

import { useEffect, useState } from "react";
import { QUIET_MS, arcadeSocket } from "@/lib/arcade/friends";
import { ONLINE_TOPIC, hearLobby, onlineCounts, pruneLobby, type Lobby, type LobbyMessage } from "@/lib/arcade/online";

/**
 * Players in online rooms right now, per game, for the games page. It only
 * listens: it asks the lobby once who is here, then follows the heartbeats.
 * Null until the lobby has had a moment to answer.
 */
export function useOnlineCounts(): Record<string, number> | null {
  const [counts, setCounts] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    const lobby: Lobby = new Map();
    const sock = arcadeSocket();
    const ch = sock.channel<LobbyMessage>(ONLINE_TOPIC);
    let open = true;
    const show = () => open && setCounts(onlineCounts(lobby));
    const off = ch.on((m) => {
      if (hearLobby(lobby, m, Date.now()) === true) show();
    });
    let first = 0;
    ch.ready.then(
      () => {
        if (!open) return;
        ch.send({ t: "ask" });
        // Everyone answers within half a second; after that an empty list means nobody is on.
        first = window.setTimeout(show, 900);
      },
      () => show(),
    );
    const sweep = window.setInterval(() => pruneLobby(lobby, Date.now(), QUIET_MS) && show(), 4000);
    return () => {
      open = false;
      off();
      window.clearTimeout(first);
      window.clearInterval(sweep);
      sock.close();
    };
  }, []);
  return counts;
}
