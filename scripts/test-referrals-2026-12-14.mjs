// Checks supabase/schema-2026-12-14-referrals.sql in PGlite: invite codes,
// who may record a referral, payouts only after the friend's first skill,
// the 5-a-week cap, paying once, and the admin list's new columns.
//   (mkdir -p ~/pglite && cd ~/pglite && npm i @electric-sql/pglite@0.3.15)
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-referrals-2026-12-14.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.env.PGLITE_DIR;
const { PGlite } = await (dir
  ? import(pathToFileURL(path.join(dir, "@electric-sql/pglite/dist/index.js")).href)
  : import("@electric-sql/pglite"));

const db = new PGlite();
const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
await db.exec(`
  create role authenticated; create role anon;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}', created_at timestamptz default now());
  create table public.me (id uuid);
  create function auth.uid() returns uuid language sql stable as $$ select id from public.me limit 1 $$;
  create table public.profiles (id uuid primary key, email text, display_name text, role text, avatar_url text,
    created_at timestamptz default now(), last_seen_at timestamptz, unlimited_bridgeys boolean default false);
  create table public.admins (user_id uuid primary key);
  create function public.is_admin() returns boolean language sql stable as
    $$ select exists (select 1 from public.admins a join public.me m on m.id = a.user_id) $$;
  create table public.leaderboard_stats (user_id uuid primary key, completed_skills int not null default 0);
`);
// 1 = inviter (old account), 2..9 = friends made today, 10 = old account, 11 = admin
await db.exec(`
  insert into auth.users (id, email, created_at, raw_user_meta_data) values
    ('${id(1)}', 'a@x.org', now() - interval '30 days', '{"signup_source":"facebook.com"}'),
    ('${id(10)}', 'old@x.org', now() - interval '10 days', '{"signup_source":"BAD SOURCE!"}'),
    ('${id(11)}', 'admin@x.org', now() - interval '90 days', '{}');
  insert into auth.users (id, email, raw_user_meta_data)
    select ('00000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid, 'f' || g || '@x.org', '{"signup_source":"ref.invite"}'
    from generate_series(2, 9) g;
  insert into public.profiles (id, email, display_name, role)
    select id, email, case when id = '${id(1)}' then 'Maria Lopez' else 'Friend' end, 'student' from auth.users;
  insert into public.admins values ('${id(11)}');
`);
await db.exec(readFileSync(path.join(ROOT, "supabase/schema-2026-12-14-referrals.sql"), "utf8"));

let fails = 0;
const ok = (cond, name) => {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}`);
  if (!cond) fails++;
};
const as = (n) => db.exec(`delete from public.me; ${n ? `insert into public.me values ('${id(n)}');` : ""}`);
const one = async (sql) => (await db.query(sql)).rows[0];

await as(0);
try {
  await db.query("select public.my_referral_code()");
  ok(false, "signed out cannot get a code");
} catch (e) {
  ok(/Sign in first/.test(e.message), "signed out cannot get a code");
}

await as(1);
const code = (await one("select public.my_referral_code() as c")).c;
ok(/^[a-f0-9]{8}$/.test(code), "code is 8 characters");
ok((await one("select public.my_referral_code() as c")).c === code, "same code every time");

ok((await one(`select public.record_referral('${code}') as r`)).r === false, "cannot invite yourself");

await as(10);
ok((await one(`select public.record_referral('${code}') as r`)).r === false, "an old account cannot claim an inviter");

await as(2);
ok((await one(`select public.record_referral('nope!!') as r`)).r === false, "junk code refused");
ok((await one(`select public.record_referral('zzzzzzzz') as r`)).r === false, "unknown code refused");
ok((await one(`select public.record_referral('${code}') as r`)).r === true, "new friend recorded");
ok((await one(`select public.record_referral('${code}') as r`)).r === false, "recorded only once");

for (let n = 3; n <= 9; n++) {
  await as(n);
  await db.query(`select public.record_referral('${code}')`);
}

await as(1);
let s = (await one("select public.referral_status() as s")).s;
ok(s.joined === 8 && s.counted === 0 && s.paid === 0 && s.code === code, "status: 8 joined, none counted yet");
let c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.bridgeys === 0 && c.friends === 0, "nothing paid before a friend finishes a skill");

// Friends 2..8 finish a skill; friend 9 never does.
await db.exec(`insert into public.leaderboard_stats select ('00000000-0000-0000-0000-' || lpad(g::text, 12, '0'))::uuid, 1 from generate_series(2, 8) g;
               insert into public.leaderboard_stats values ('${id(9)}', 0);`);
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.friends === 5 && c.bridgeys === 500, "pays 100 each, 5 friends a week");
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.bridgeys === 0, "the other 2 wait for next week");
await db.exec(`update public.referrals set referrer_paid_at = referrer_paid_at - interval '8 days' where referrer_paid_at is not null`);
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.friends === 2 && c.bridgeys === 200, "a week later the waiting 2 pay");
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.bridgeys === 0, "each referral pays the inviter once");

await as(2);
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.welcome === true && c.bridgeys === 50, "friend gets 50 after their first skill");
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.bridgeys === 0, "welcome paid once");
await as(9);
c = (await one("select public.claim_referral_rewards() as c")).c;
ok(c.bridgeys === 0, "friend without a finished skill gets nothing yet");

await as(1);
try {
  await db.query("select * from public.admin_user_rows()");
  ok(false, "admin list refuses non-admins");
} catch (e) {
  ok(/Admins only/.test(e.message), "admin list refuses non-admins");
}
await as(11);
const rows = (await db.query("select * from public.admin_user_rows()")).rows;
const by = Object.fromEntries(rows.map((r) => [r.email, r]));
ok(by["a@x.org"].invites_joined === 8 && by["a@x.org"].invites_counted === 7, "admin sees 8 joined, 7 counted");
ok(by["a@x.org"].signup_source === "facebook.com", "admin sees the source");
ok(by["old@x.org"].signup_source === null, "junk source dropped");
ok(by["f2@x.org"].referred_by === "Maria Lopez" && by["f2@x.org"].signup_source === "ref.invite", "admin sees who invited a friend");
ok("signed_up_as" in by["a@x.org"] && "school_name" in by["a@x.org"], "older columns kept");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
