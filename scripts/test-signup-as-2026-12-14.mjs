// Checks supabase/schema-2026-12-14-signup-as.sql in PGlite: the admin list
// reads signed_up_as and school_name from auth metadata, drops junk values,
// and still refuses non-admins.
//   (mkdir -p ~/pglite && cd ~/pglite && npm i @electric-sql/pglite@0.3.15)
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-signup-as-2026-12-14.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.env.PGLITE_DIR;
const { PGlite } = await (dir
  ? import(pathToFileURL(path.join(dir, "@electric-sql/pglite/dist/index.js")).href)
  : import("@electric-sql/pglite"));

const db = new PGlite();
await db.exec(`
  create role authenticated;
  create schema auth;
  create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb);
  create table public.profiles (id uuid primary key, email text, display_name text, role text, avatar_url text,
    created_at timestamptz default now(), last_seen_at timestamptz, unlimited_bridgeys boolean default false);
  create table public.admins (user_id uuid primary key);
  create table public.me (id uuid);
  create function public.is_admin() returns boolean language sql stable as
    $$ select exists (select 1 from public.admins a join public.me m on m.id = a.user_id) $$;
  insert into auth.users values
    ('00000000-0000-0000-0000-000000000001', 'a@x.org', '{"signed_up_as":"teacher","school_name":"  Lincoln MS  "}'),
    ('00000000-0000-0000-0000-000000000002', 'b@x.org', '{"signed_up_as":"parent"}'),
    ('00000000-0000-0000-0000-000000000003', 'c@x.org', '{"signed_up_as":"admin","school_name":""}'),
    ('00000000-0000-0000-0000-000000000004', 'd@x.org', '{}');
  insert into public.profiles (id, email, display_name, role) values
    ('00000000-0000-0000-0000-000000000001', 'a@x.org', 'A', 'student'),
    ('00000000-0000-0000-0000-000000000002', 'b@x.org', 'B', 'student'),
    ('00000000-0000-0000-0000-000000000003', 'c@x.org', 'C', 'student'),
    ('00000000-0000-0000-0000-000000000004', 'd@x.org', 'D', 'teacher'),
    ('00000000-0000-0000-0000-000000000005', 'e@x.org', 'E', 'student');
`);
await db.exec(readFileSync(path.join(ROOT, "supabase/schema-2026-12-14-signup-as.sql"), "utf8"));

let fails = 0;
const ok = (cond, name) => {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}`);
  if (!cond) fails++;
};

try {
  await db.query("select * from public.admin_user_rows()");
  ok(false, "non-admin refused");
} catch (e) {
  ok(/Admins only/.test(e.message), "non-admin refused");
}

await db.exec(`
  insert into public.admins values ('00000000-0000-0000-0000-000000000004');
  insert into public.me values ('00000000-0000-0000-0000-000000000004');
`);
const { rows } = await db.query("select * from public.admin_user_rows()");
const by = Object.fromEntries(rows.map((r) => [r.display_name, r]));
ok(rows.length === 5, "every profile listed, auth row or not");
ok(by.A.signed_up_as === "teacher" && by.A.school_name === "Lincoln MS", "teacher answer and trimmed school");
ok(by.B.signed_up_as === "parent" && by.B.school_name === null, "parent answer");
ok(by.C.signed_up_as === null && by.C.school_name === null, "unknown value and empty school dropped");
ok(by.D.signed_up_as === null && by.D.is_admin === true, "old account has no answer");
ok(by.E.signed_up_as === null, "profile without an auth row");
ok("unlimited_bridgeys" in by.A, "older columns kept");
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
