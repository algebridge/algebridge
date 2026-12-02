"use client";

import { useEffect } from "react";
import { getProgress, saveProgress } from "@/lib/progress";
import { addActiveSeconds } from "@/lib/wrapped";
import { isBareRoute } from "@/lib/bare-route";

const TICK_MS = 5000;
const IDLE_MS = 60_000;
const FLUSH_MS = 60_000;

/**
 * Counts time a student is actually on Algebridge: the tab is visible and
 * they touched, typed or scrolled within the last minute. Saved into progress
 * once a minute and when the tab hides, so it follows the account. Feeds Wrapped.
 */
export function ActiveTimeTracker() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isBareRoute(window.location.pathname)) return;
    let pending = 0;
    let lastTouch = Date.now();
    let lastFlush = Date.now();

    const flush = () => {
      lastFlush = Date.now();
      if (pending < 1) return;
      const s = pending;
      pending = 0;
      try {
        saveProgress(addActiveSeconds(getProgress(), s));
      } catch {
        /* storage full or blocked: drop this minute */
      }
    };
    const touch = () => {
      lastTouch = Date.now();
    };
    const tick = () => {
      if (document.visibilityState === "visible" && Date.now() - lastTouch <= IDLE_MS) {
        pending += TICK_MS / 1000;
      }
      if (Date.now() - lastFlush >= FLUSH_MS) flush();
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else touch();
    };

    const timer = window.setInterval(tick, TICK_MS);
    const opts = { passive: true } as const;
    window.addEventListener("pointerdown", touch, opts);
    window.addEventListener("pointermove", touch, opts);
    window.addEventListener("keydown", touch, opts);
    window.addEventListener("scroll", touch, opts);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", touch);
      window.removeEventListener("pointermove", touch);
      window.removeEventListener("keydown", touch);
      window.removeEventListener("scroll", touch);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
    };
  }, []);
  return null;
}
