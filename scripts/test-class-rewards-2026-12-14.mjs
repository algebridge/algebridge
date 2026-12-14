// Checks supabase/schema-2026-12-14-class-rewards.sql in PGlite: only the
// teacher edits rewards, only members ask, 3 waiting at most, the teacher
// decides, refunds pay once, and leaving the class gives Bridgeys back.
//   (mkdir -p ~/pglite && cd ~/pglite && npm i @electric-sql/pglite@0.3.15)
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-class-rewards-2026-12-14.mjs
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
const C1 = "10000000-0000-0000-0000-000000000001";
const C2 = "10000000-0000-0000-0000-000000000002";
// 1 = teacher of C1, 2 = student in C1, 3 = student in C2 only, 4 = teacher of C2
await db.exec(`
  create role authenticated; create role anon;
  create schema auth;
  create table auth.users (id uuid primary key);
  create table public.me (id uuid);
  create function auth.uid() returns uuid language sql stable as $$ select id from public.me limit 1 $$;
  create table public.profiles (id uuid primary key, display_name text);
  create table public.classes (id uuid primary key, teacher_id uuid not null, name text);
  create table public.class_members (class_id uuid references public.classes(id) on delete cascade, student_id uuid, primary key (class_id, student_id));
  create function public.is_class_teacher(cid uuid) returns boolean language sql stable as
    $$ select exists (select 1 from public.classes c where c.id = cid and c.teacher_id = auth.uid()) $$;
  create function public.is_class_member(cid uuid) returns boolean language sql stable as
    $$ select exists (select 1 from public.class_members m where m.class_id = cid and m.student_id = auth.uid()) $$;
  insert into auth.users values ('${id(1)}'), ('${id(2)}'), ('${id(3)}'), ('${id(4)}');
  insert into public.profiles values ('${id(1)}', 'Ms Reed'), ('${id(2)}', 'Maria Lopez'), ('${id(3)}', 'Sam'), ('${id(4)}', 'Mr Cole');
  insert into public.classes values ('${C1}', '${id(1)}', 'Period 2'), ('${C2}', '${id(4)}', 'Period 5');
  insert into public.class_members values ('${C1}', '${id(2)}'), ('${C2}', '${id(3)}');
`);
await db.exec(readFileSync(path.join(ROOT, "supabase/schema-2026-12-14-class-rewards.sql"), "utf8"));

let fails = 0;
const ok = (cond, name) => {
  console.log(`${cond ? "ok  " : "FAIL"} ${name}`);
  if (!cond) fails++;
};
const as = (n) => db.exec(`delete from public.me; ${n ? `insert into public.me values ('${id(n)}');` : ""}`);
const one = async (sql) => (await db.query(sql)).rows[0];
const rows = async (sql) => (await db.query(sql)).rows;
const throws = async (sql, re, name) => {
  try {
    await db.query(sql);
    ok(false, name);
  } catch (e) {
    ok(re.test(e.message), `${name} (${e.message})`);
  }
};

// Teacher builds the list.
await as(1);
const pass = (await one(`select public.save_class_reward('${C1}', null, '  Homework pass ', 300, true) as id`)).id;
const seat = (await one(`select public.save_class_reward('${C1}', null, 'Pick your seat', 150, true) as id`)).id;
const music = (await one(`select public.save_class_reward('${C1}', null, 'Music while you work', 100, false) as id`)).id;
ok(Boolean(pass && seat && music), "teacher adds three rewards");
ok((await one(`select title from public.class_rewards where id = '${pass}'`)).title === "Homework pass", "title trimmed");
await throws(`select public.save_class_reward('${C1}', null, '', 100, true)`, /name/, "empty name refused");
await throws(`select public.save_class_reward('${C1}', null, 'Free A', 0, true)`, /price/, "price 0 refused");
await throws(`select public.save_class_reward('${C1}', null, 'Free A', 9999, true)`, /price/, "price over 5000 refused");
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 3, "teacher sees all three, off one included");

await as(4);
await throws(`select public.save_class_reward('${C1}', null, 'Hack', 1, true)`, /teacher/, "another teacher cannot add");
ok((await one(`select public.save_class_reward('${C2}', null, 'Line leader', 50, true) as id`)).id !== null, "other teacher adds to own class");
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 0, "another teacher sees nothing of C1");

// Students.
await as(2);
const seen = await rows(`select * from public.class_rewards_for('${C1}')`);
ok(seen.length === 2 && seen[0].title === "Pick your seat", "student sees the 2 that are on, cheapest first");
await throws(`select public.request_class_reward('${music}')`, /no longer/, "cannot ask for one that is off");
const r1 = (await one(`select public.request_class_reward('${seat}') as j`)).j;
ok(r1.cost === 150 && r1.title === "Pick your seat", "student asks for a seat");
const r2 = (await one(`select public.request_class_reward('${pass}') as j`)).j;
await db.query(`select public.request_class_reward('${seat}')`);
await throws(`select public.request_class_reward('${seat}')`, /3 rewards waiting/, "a fourth waiting request refused");
ok((await rows(`select * from public.my_class_reward_requests('${C1}')`)).length === 3, "student sees own 3 requests");

await as(3);
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 0, "student of another class sees nothing");
await throws(`select public.request_class_reward('${pass}')`, /no longer/, "student of another class cannot ask");
ok((await rows(`select * from public.my_class_reward_requests('${C1}')`)).length === 0, "and sees none of Maria's requests");

// Teacher decides.
await as(4);
await throws(`select public.decide_class_reward('${r1.id}', 'given')`, /teacher/, "another teacher cannot decide");
await as(1);
const list = await rows(`select * from public.class_reward_requests_for('${C1}')`);
ok(list.length === 3 && list.every((q) => q.student_name === "Maria Lopez" && q.status === "pending"), "teacher sees 3 waiting with the name");
await throws(`select public.decide_class_reward('${r1.id}', 'refunded')`, /given or declined/, "unknown decision refused");
ok((await one(`select public.decide_class_reward('${r1.id}', 'given') as d`)).d === true, "teacher marks the seat given");
ok((await one(`select public.decide_class_reward('${r1.id}', 'declined') as d`)).d === false, "a given reward stays given");
ok((await one(`select public.decide_class_reward('${r2.id}', 'declined') as d`)).d === true, "teacher declines the pass");

// Refunds.
await as(2);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 300, "declined pass gives 300 back");
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 0, "only once");
const third = (await rows(`select * from public.my_class_reward_requests('${C1}') where status = 'pending'`))[0];
ok((await one(`select public.cancel_class_reward('${third.id}') as c`)).c === true, "student cancels a waiting one");
ok((await one(`select public.cancel_class_reward('${r1.id}') as c`)).c === false, "cannot cancel one already given");
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 150, "cancelled one gives 150 back");

// Unlimited accounts are never charged, so never refunded.
const free = (await one(`select public.request_class_reward('${seat}', false) as j`)).j;
await db.query(`select public.cancel_class_reward('${free.id}')`);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 0, "an uncharged request refunds nothing");

// Leaving with one waiting.
await db.query(`select public.request_class_reward('${pass}')`);
await db.exec(`delete from public.class_members where student_id = '${id(2)}'`);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 300, "leaving the class gives a waiting one back");
await as(1);
ok((await rows(`select * from public.class_reward_requests_for('${C1}')`)).every((q) => q.status !== "pending"), "teacher no longer sees a former student's request waiting");

// Removing and the cap.
ok((await one(`select public.save_class_reward('${C1}', '${music}', 'Music while you work', 100, false, true) as id`)).id === music, "teacher removes one");
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 2, "removed one is gone from the list");
for (let i = 0; i < 10; i++) await db.query(`select public.save_class_reward('${C1}', null, 'Extra ${i}', 10, true)`);
await throws(`select public.save_class_reward('${C1}', null, 'Thirteenth', 10, true)`, /12 rewards/, "12 rewards at most");

// Locked tables and signed out.
await as(0);
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 0, "signed out sees nothing");
await throws(`select public.request_class_reward('${pass}')`, /Sign in/, "signed out cannot ask");
const grants = await one(`select has_table_privilege('authenticated', 'public.class_rewards', 'select') as a,
  has_table_privilege('anon', 'public.class_reward_requests', 'select') as b,
  has_function_privilege('anon', 'public.request_class_reward(uuid, boolean)', 'execute') as c,
  has_function_privilege('authenticated', 'public.request_class_reward(uuid, boolean)', 'execute') as d`);
ok(!grants.a && !grants.b && !grants.c && grants.d, "tables locked, functions for signed-in only");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
