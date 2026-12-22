// Checks supabase/schema-2026-12-21-class-weeks.sql in PGlite: the 10-student
// line, week edges in New York time, a student in two classes, damaged saves,
// and that only an admin can read it.
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-class-weeks-2026-12-21.mjs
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
  create role authenticated; create role anon;
  create table public.profiles (id uuid primary key, display_name text);
  create table public.classes (id uuid primary key, teacher_id uuid, name text);
  create table public.class_members (class_id uuid, student_id uuid, primary key (class_id, student_id));
  create table public.user_progress (user_id uuid primary key, progress_json jsonb not null default '{}', updated_at timestamptz default now());
  create table public.me (admin boolean);
  insert into public.me values (false);
  create function public.is_admin() returns boolean language sql stable as $$ select admin from public.me $$;
`);
const SQL = readFileSync(path.join(ROOT, "supabase/schema-2026-12-21-class-weeks.sql"), "utf8");
await db.exec(SQL);
await db.exec(SQL); // twice is fine

let fails = 0;
const ok = (cond, name, detail = "") => {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}${cond ? "" : ` ${detail}`}`);
  if (!cond) fails++;
};
const uid = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const { rows: [{ monday }] } = await db.query(
  `select to_char(((date_trunc('week', now() at time zone 'America/New_York')) at time zone 'America/New_York') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS') as monday`
);
const start = Date.parse(`${monday}Z`);
const at = (ms) => new Date(start + ms).toISOString();
const MIN = 60_000;
const DAY = 24 * 60 * MIN;
const save = (n, log) =>
  db.query(`insert into public.user_progress (user_id, progress_json) values ($1, $2::jsonb) on conflict (user_id) do update set progress_json = excluded.progress_json`, [
    uid(n),
    JSON.stringify(log === null ? { problemLog: "broken" } : { problemLog: log }),
  ]);
const join = (c, n) => db.query(`insert into public.class_members values ($1, $2)`, [uid(c), uid(n)]);

await db.query(`insert into public.profiles values ($1, 'Pat Teacher')`, [uid(900)]);
for (const [c, name] of [[1, "Ten"], [2, "Nine"], [3, "Quiet"]]) await db.query(`insert into public.classes values ($1, $2, $3)`, [uid(c), uid(900), name]);

// Class Ten: ten students right this week, one of them only at the first minute of Monday.
for (let n = 101; n <= 110; n++) {
  await join(1, n);
  await save(n, [{ correct: true, at: at(n === 101 ? 0 : MIN) }, { correct: true, at: at(2 * MIN) }]);
}
// Class Nine: nine right, one only wrong this week, one right a minute before Monday.
for (let n = 201; n <= 209; n++) {
  await join(2, n);
  await save(n, [{ correct: true, at: at(MIN) }]);
}
await join(2, 210);
await save(210, [{ correct: false, at: at(MIN) }]);
await join(2, 211);
await save(211, [{ correct: true, at: at(-MIN) }]);
// Quiet: damaged and empty saves, and one student with no save at all.
await join(3, 301);
await save(301, null);
await join(3, 302);
await save(302, [null, 5, { correct: true, at: "2026-99-99T00:00:00" }, { correct: true }, { correct: true, at: 12 }]);
await join(3, 303);

try {
  await db.query("select public.admin_class_weeks()");
  ok(false, "non-admin refused");
} catch (e) {
  ok(/Admins only/.test(e.message), "non-admin refused");
}
await db.exec("update public.me set admin = true");
const read = async (...a) => (await db.query(`select public.admin_class_weeks(${a.join(",")}) as r`)).rows[0].r;
let r = await read();
const week = (k) => r.weeks[r.weeks.length - 1 - k];
ok(r.weeks.length === 8, "eight weeks, oldest first", JSON.stringify(r.weeks));
ok(week(0).classes === 1, "ten solvers counts, nine does not", JSON.stringify(week(0)));
ok(week(0).any === 2, "both classes had someone solving");
ok(week(1).classes === 0 && week(1).any === 1, "a minute before Monday is last week");
const by = Object.fromEntries(r.classes.map((c) => [c.name, c]));
ok(by.Ten.this_week === 10 && by.Ten.members === 10 && by.Ten.teacher === "Pat Teacher", "class row", JSON.stringify(by.Ten));
ok(by.Nine.this_week === 9 && by.Nine.last_week === 1 && by.Nine.members === 11, "wrong answers do not count", JSON.stringify(by.Nine));
ok(!by.Quiet, "damaged saves count as nothing and break nothing");
// A student already counted elsewhere tips the second class over.
await join(2, 101);
r = await read();
ok(week(0).classes === 2, "a student in two classes counts in both", JSON.stringify(week(0)));
ok((await read(4, 9)).weeks.length === 4, "span is adjustable");
ok((await read(500, 0)).weeks.length === 26, "span is capped");
console.log(fails ? `${fails} failed` : "all passed");
process.exit(fails ? 1 : 0);
