// Makes an account for a student who signs up with a school address.
//
//   { email, password, name }
//
// The project keeps "Confirm email" on, so a public sign-up has to click a
// link in an email first. District mail (k12.de.us and the like, Christina
// School District included) turns away outside senders, so that email never
// arrives. For those addresses only, this function makes the account with
// the admin API, already confirmed. Every other address is refused here and
// goes through the ordinary sign-up and its confirmation email.
//
// The rule for a school address is the one in src/lib/school-email.ts. Keep
// the two in step.
//
// Anyone may call this (a new student has no session yet), so it is held by
// two limits: 150 accounts per address per hour on this instance, and a daily
// ceiling for the whole site kept in the database (take_write_budget). A
// school shares one address, so the first limit has to fit several classes
// signing up in the same hour; it is there to slow a script.
import { createClient } from "npm:@supabase/supabase-js@2";

const SCHOOL_PATTERNS: RegExp[] = [/@([a-z0-9-]+\.)*k12\.[a-z]{2}\.us$/];
const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;
const DAILY_CAP = 2000;
const PER_ADDRESS = 150;
const HOUR = 60 * 60 * 1000;

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const hits = new Map<string, number[]>();
function allow(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= PER_ADDRESS) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "post only" }, 405);

  let body: { email?: unknown; password?: unknown; name?: unknown };
  try {
    body = await req.json();
  } catch {
    return reply({ error: "Bad request." }, 400);
  }
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const name = typeof body.name === "string" ? body.name.replace(/\s+/g, " ").trim() : "";

  if (!EMAIL.test(email) || email.length > 200 || !SCHOOL_PATTERNS.some((p) => p.test(email))) {
    return reply({ error: "not-school" }, 400);
  }
  if (password.length < 6 || password.length > 72) return reply({ error: "Password should be at least 6 characters." }, 400);
  if (name.length < 3 || name.length > 80 || !name.includes(" ")) return reply({ error: "Give a first and last name." }, 400);

  // cf-connecting-ip is written by the network in front of this function. The
  // first entry of x-forwarded-for can be sent by the caller, so it is only
  // the backup: a made-up one there would step around the limit.
  const from = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!allow(from)) return reply({ error: "Too many new accounts from here. Try again in an hour." }, 429);

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // The site-wide ceiling. If the budget function is missing or fails, the
  // per-address limit above still holds, so a sign-up is not turned away.
  const day = new Date().toISOString().slice(0, 10);
  const { data: inBudget, error: budgetError } = await admin.rpc("take_write_budget", { p_bucket: "school_signup", p_day: day, p_cap: DAILY_CAP });
  if (!budgetError && inBudget === false) return reply({ error: "Sign-ups are paused for today. Try again tomorrow." }, 429);

  const { data: made, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: name },
  });
  if (error || !made.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    const weak = /password/i.test(error?.message ?? "");
    return reply({
      error: taken
        ? "That email can't start a new account. If it's yours, sign in instead."
        : weak
          ? "Pick a longer password."
          : "The account could not be made. Try again in a moment.",
    });
  }
  return reply({ error: null });
});
