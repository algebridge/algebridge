// Checks supabase/schema-2026-12-21-teacher-approval.sql in PGlite: no code
// makes a teacher, only an admin does; the tutor code and its five-wrong
// limit still work; and "Not a teacher" clears the waiting list for admins only.
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-teacher-approval-2026-12-21.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.env.PGLITE_DIR;
const { PGlite } = await (dir
  ? import(pathToFileURL(path.join(dir, "@electric-sql/pglite/dist/index.js")).href)
  : import("@electric-sql/pglite"));

const read = (f) => readFileSync(path.join(ROOT, "supabase", f), "utf8");
const between = (s, from, to) => s.slice(s.indexOf(from), s.indexOf(to, s.indexOf(from)));
const uid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const db = new PGlite();
await db.exec(`
  create role authenticated; create role anon;
  create schema auth;
  create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
  create table public.profiles (id uuid primary key references auth.users(id), role text not null default 'student');
  create table public.role_codes (role text primary key, code text);
  create table public.admins (user_id uuid primary key);
  create table public.groups (id uuid primary key, kind text);
  create table public.group_members (group_id uuid, user_id uuid, primary key (group_id, user_id));
  create table public.me (id uuid);
  grant usage on schema auth to authenticated;
  grant select on public.me to authenticated;
  grant select, update on public.profiles to authenticated;
  create function auth.uid() returns uuid language sql stable as $$ select id from public.me $$;
  create function public.is_admin() returns boolean language sql stable security definer as
    $$ select exists (select 1 from public.admins a join public.me m on m.id = a.user_id) $$;
  create function public.join_all_tutors_group() returns void language sql as $$ select $$;
  insert into auth.users values
    ('${uid(1)}', '{"signed_up_as":"student"}'), ('${uid(2)}', '{"signed_up_as":"teacher","school_name":"Lincoln MS"}'),
    ('${uid(3)}', '{"signed_up_as":"teacher"}'), ('${uid(4)}', null), ('${uid(5)}', '{"signed_up_as":"parent"}');
  insert into public.profiles values ('${uid(1)}', 'student'), ('${uid(2)}', 'student'), ('${uid(3)}', 'teacher'), ('${uid(4)}', 'student'), ('${uid(5)}', 'student');
  insert into public.role_codes values ('teacher', 'TEACH'), ('tutor', 'TUTOR');
  insert into public.admins values ('${uid(1)}');
`);
// The live versions first, from their own files, then the update twice.
await db.exec(between(read("schema-hardening.sql"), "create or replace function public.guard_profile_role()", "-- Belt-and-suspenders"));
await db.exec(between(read("schema-2026-11-03-hardening.sql"), "create table if not exists public.role_code_attempts", "-- ============"));
await db.exec(between(read("schema-safety-2026-09.sql"), "create or replace function public.set_user_role", "-- ---- 4."));

let fails = 0;
const ok = (cond, name, detail = "") => {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}${cond ? "" : ` ${detail}`}`);
  if (!cond) fails++;
};
const as = async (n, sql, params) => {
  await db.exec(`reset role; delete from public.me; insert into public.me values ('${uid(n)}'); set role authenticated;`);
  try {
    return { rows: (await db.query(sql, params)).rows };
  } catch (e) {
    return { error: e.message };
  } finally {
    await db.exec("reset role");
  }
};
const role = async (n) => (await db.query("select role from public.profiles where id = $1", [uid(n)])).rows[0].role;
const said = async (n) => (await db.query("select raw_user_meta_data as m from auth.users where id = $1", [uid(n)])).rows[0].m;
const claim = (n, r, code) => as(n, "select public.claim_role($1, $2) as r", [r, code]);

await claim(4, "teacher", "TEACH");
ok((await role(4)) === "teacher", "before the update, the shared code makes a teacher (the hole)");
await claim(4, "student", null);

const SQL = read("schema-2026-12-21-teacher-approval.sql");
await db.exec(SQL);
await db.exec(SQL);

for (const code of ["TEACH", "", null, "nope"]) {
  const r = await claim(2, "teacher", code);
  ok(/approves each teacher account/.test(r.error ?? "") && (await role(2)) === "student", `teacher with code ${JSON.stringify(code)} is refused in plain words`, JSON.stringify(r));
}
const direct = await as(2, "update public.profiles set role = 'teacher' where id = $1", [uid(2)]);
ok(!!direct.error && (await role(2)) === "student", "writing the role straight to the profile is refused");
ok(/Admins only/.test((await as(2, "select public.set_user_role($1, 'teacher')", [uid(2)])).error ?? ""), "a waiting teacher cannot approve themselves");
ok(/Admins only/.test((await as(5, "select public.decline_teacher($1)", [uid(2)])).error ?? ""), "only an admin can decline");
ok((await role(3)) === "teacher", "a teacher from before keeps the role");

const wrong = await claim(5, "tutor", "bad");
ok(/not valid for the tutor role/.test(JSON.stringify(wrong.rows)) && (await role(5)) === "student", "a wrong tutor code is still refused");
ok((await claim(5, "tutor", "TUTOR")).rows?.[0].r === "tutor" && (await role(5)) === "tutor", "the tutor code still works");
for (let i = 0; i < 5; i++) await claim(4, "tutor", "bad");
ok(/Too many wrong access codes/.test((await claim(4, "tutor", "TUTOR")).error ?? ""), "the sixth try in an hour is stopped");
ok((await claim(5, "student", null)).rows?.[0].r === "student", "anyone can go back to student");

ok(!(await as(1, "select public.decline_teacher($1)", [uid(2)])).error && (await said(2)).signed_up_as === "student" && (await said(2)).school_name === "Lincoln MS", "an admin declines: off the list, the rest kept");
await as(1, "select public.decline_teacher($1)", [uid(5)]);
await as(1, "select public.decline_teacher($1)", [uid(4)]);
ok((await said(5)).signed_up_as === "parent" && (await said(4)) === null, "declining touches nobody who was not asking");
ok(!(await as(1, "select public.set_user_role($1, 'teacher')", [uid(2)])).error && (await role(2)) === "teacher", "an admin approves a teacher");
ok((await claim(1, "teacher", null)).rows?.[0].r === "teacher", "an admin can still take the role");
const anon = await db.query("select has_function_privilege('anon', 'public.claim_role(text, text)', 'execute') a, has_function_privilege('anon', 'public.decline_teacher(uuid)', 'execute') b");
ok(!anon.rows[0].a && !anon.rows[0].b, "a signed-out visitor can call neither");

console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
