/**
 * Where a new account came from, and whose invite brought it.
 *
 * A label is host-shaped ([a-z0-9.-]) so it fits the same slot as a referrer
 * in the traffic counts (supabase/schema-2026-10-05-console.sql):
 *   "facebook.com"   the site that linked here
 *   "ref.fb-parent"  a tagged link: any ?ref=fb-parent we hand out
 *   "ref.invite"     a student's invite link (?r=<code>)
 *   "direct"         typed, a bookmark, or an app that sends no referrer
 * algebridge.org's buttons pass the visitor's own label along as ?from=, so a
 * Facebook visitor who reads the home page first still counts as Facebook.
 *
 * The browser keeps the first label that is not "direct" (localStorage), and
 * the app writes it to the account's metadata at sign-up (signup_source), which
 * the admin console reads back. An invite code is kept separately for 30 days.
 */

export const SOURCE_KEY = "ab-source";
export const INVITE_KEY = "ab-invite";
const INVITE_DAYS = 30;

const TAG = /^[a-z0-9-]{1,40}$/;
const LABEL = /^[a-z0-9.-]{1,80}$/;
const CODE = /^[a-z0-9]{6,12}$/;

export interface Landing {
  /** The page's query string, with or without the leading "?". */
  search: string;
  /** document.referrer */
  referrer: string;
  /** window.location.hostname */
  ownHost: string;
}

function strip(host: string): string {
  return host.toLowerCase().replace(/^(www|m|l|lm)\./, "");
}

/** The host of the linking page, or null for none or this same site. */
export function linkingHost(referrer: string, ownHost: string): string | null {
  if (!referrer) return null;
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return null;
  }
  host = strip(host);
  if (!host || host === strip(ownHost)) return null;
  return LABEL.test(host) ? host : null;
}

/** A ?ref= tag as a label ("ref.fb-parent"), or null. */
export function tagLabel(raw: string | null | undefined): string | null {
  const tag = (raw ?? "").trim().toLowerCase();
  return TAG.test(tag) ? `ref.${tag}` : null;
}

export function isInviteCode(raw: unknown): raw is string {
  return typeof raw === "string" && CODE.test(raw);
}

export function isSourceLabel(raw: unknown): raw is string {
  return typeof raw === "string" && LABEL.test(raw);
}

/** What one landing says: its label (or null when it says nothing new) and any invite code. */
export function readLanding({ search, referrer, ownHost }: Landing): { label: string | null; invite: string | null } {
  const q = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const code = (q.get("r") ?? "").trim().toLowerCase();
  const invite = isInviteCode(code) ? code : null;
  const from = (q.get("from") ?? "").trim().toLowerCase();
  const label =
    (invite ? "ref.invite" : null) ??
    tagLabel(q.get("ref")) ??
    (isSourceLabel(from) && from !== "direct" ? from : null) ??
    linkingHost(referrer, ownHost);
  return { label, invite };
}

interface Stored {
  s?: string;
  c?: string;
  at?: number;
}

function read(key: string): Stored | null {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null") as Stored | null;
    return v && typeof v === "object" ? v : null;
  } catch {
    return null;
  }
}

function write(key: string, value: Stored | null): void {
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value));
    else localStorage.removeItem(key);
  } catch {
    /* storage blocked: this visit just goes uncounted */
  }
}

/**
 * Remembers this landing. Run once per page load. A browser sending Global
 * Privacy Control keeps no source; an invite code is kept either way, since the
 * person clicked a friend's invite on purpose.
 */
export function captureLanding(landing: Landing, privacy: boolean, now = Date.now()): void {
  const { label, invite } = readLanding(landing);
  if (invite) write(INVITE_KEY, { c: invite, at: now });
  if (privacy) return;
  const have = read(SOURCE_KEY)?.s;
  if (label && (!have || have === "direct")) write(SOURCE_KEY, { s: label, at: now });
  else if (!have) write(SOURCE_KEY, { s: "direct", at: now });
}

/** The label to write at sign-up, or null when this browser kept none. */
export function storedSource(): string | null {
  const s = read(SOURCE_KEY)?.s;
  return isSourceLabel(s) ? s : null;
}

/** A friend's invite code from the last 30 days, or null. */
export function storedInvite(now = Date.now()): string | null {
  const v = read(INVITE_KEY);
  if (!v || !isInviteCode(v.c) || typeof v.at !== "number") return null;
  return now - v.at < INVITE_DAYS * 864e5 ? v.c : null;
}

export function forgetInvite(): void {
  write(INVITE_KEY, null);
}

/** The label the traffic count should use for this page view, or null to use the referrer. */
export function trafficLabel(search: string): string | null {
  const { label } = readLanding({ search, referrer: "", ownHost: "" });
  return label;
}

/** How the admin console names a label. */
export function describeSource(label: string | null | undefined): string {
  if (!label) return "Unknown";
  if (label === "direct") return "Direct or a bookmark";
  if (label === "ref.invite") return "A friend's invite";
  if (label.startsWith("ref.")) return `Tagged link: ${label.slice(4)}`;
  return label;
}

/** The link a student shares. */
export function inviteUrl(origin: string, code: string): string {
  return `${origin.replace(/\/$/, "")}/?r=${code}`;
}
