/**
 * Algebra 2 is hidden from students and visitors (SHOW_ALGEBRA_2 in
 * src/data/curriculum.ts) but stays open to Ivan Dubovyi, on any of his
 * accounts: algebridge.org, personal, school and his Claude account email.
 * Everyone else who finds /algebra-2, or one of its unit, lesson or arena
 * pages, is sent home, the same as before.
 *
 * The allowed emails are kept as salted SHA-256 fingerprints, so the
 * addresses themselves are not readable in the site's JavaScript (the repo is
 * public). Google sign-in uses the same address, so it is covered too.
 *
 * To let in another account:
 *   printf '%s' "algebridge-a2:someone@example.com" | shasum -a 256
 * and add the hash below (email in lower case, no spaces).
 *
 * This is a gate in the app, not a vault: the lessons' code ships to every
 * browser like the rest of the site. It keeps the section out of sight.
 *
 * Undeployed Dec 14 2026: on the live site nobody gets in, Ivan included.
 * These accounts still open it on localhost (npm run dev). To put it back on
 * the live site for them, set OPEN_ON_LIVE_SITE to true.
 */
export const OPEN_ON_LIVE_SITE = false;

export const ALGEBRA2_ACCESS: readonly string[] = [
  "1613d3f69b99f668c55ba9588f67e7a2052b34ee53e30cdfa547a3ff649529fb",
  "8dc5bd9b7dadacb8900b5a6951bb20d3b20c5052542efc24fe6aa499dd579d70",
  "d9f0a586a62f3b37e9f6d2fa8d71939403c683e5c235fb18a06cf62d94d87678",
  "b045889ccfc7cd263df45cf2eef720ddab3b8883b8450e12f3e98feb3576b40c",
];

export async function fingerprint(email: string): Promise<string> {
  const data = new TextEncoder().encode(`algebridge-a2:${email.trim().toLowerCase()}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function hasAlgebra2Access(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  if (!OPEN_ON_LIVE_SITE && process.env.NODE_ENV === "production") return false;
  return ALGEBRA2_ACCESS.includes(await fingerprint(email));
}
