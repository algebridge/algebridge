"use client";

import { useEffect } from "react";

/**
 * On pigames.algebridge.org the front door is "/", and next.config.ts sends it
 * to /competition, where the page lives. This puts the short address back in
 * the bar. It goes around the router on purpose: the app's own pages treat "/"
 * as the home page, and the router should go on knowing this is /competition.
 */
export function CleanAddress() {
  useEffect(() => {
    const { hostname, pathname, search, hash } = window.location;
    if (!hostname.startsWith("pigames.") || pathname !== "/competition") return;
    History.prototype.replaceState.call(window.history, null, "", `/${search}${hash}`);
  }, []);
  return null;
}
