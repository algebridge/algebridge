/**
 * Which pages keep a live (Realtime) inbox subscription.
 *
 * Supabase Free allows about 200 concurrent Realtime connections, so the DM
 * inbox channel opens only where live updates matter: the messages pages,
 * group call rooms and the multiplayer games (which open their own channels
 * anyway). Every other page polls the unread count instead
 * (UNREAD_POLL_MS, paused while the tab is hidden).
 */

export const UNREAD_POLL_MS = 45_000;

const LIVE_PREFIXES = [
  "/messages", // inbox and /messages/[otherId]
  "/room/", // /room/[roomId] calls
  "/games/play/", // arcade games with friends and online rooms
  "/games/carts",
  "/games/night-shift",
  "/arena",
];

export function wantsLiveInbox(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return LIVE_PREFIXES.some((p) =>
    p.endsWith("/") ? pathname.startsWith(p) : pathname === p || pathname.startsWith(p + "/")
  );
}

/**
 * Whether the call-ring channel (src/components/IncomingCall.tsx) is live.
 * Staff (tutors, teachers, admins) are few and place the calls, so they keep
 * it on every page, which also brings them the "declined" notice. A student
 * hears the ring live on the same pages as the inbox; on every other page the
 * call arrives as a push notification (ringUser sends both).
 */
export function wantsLiveRing(pathname: string | null | undefined, isStaff: boolean): boolean {
  return isStaff || wantsLiveInbox(pathname);
}
