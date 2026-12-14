// Checks supabase/schema-2026-12-14-class-rewards.sql in PGlite: every class
// starts with the ideas on, only the teacher changes them, only members ask,
// 3 waiting at most, the teacher decides, refunds pay once, leaving the class
// gives Bridgeys back, and class goals fill, wait and give gifts back.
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
  create table public.class_controls (class_id uuid primary key, blocked_features text[]);
  create table public.class_members (class_id uuid references public.classes(id) on delete cascade, student_id uuid, primary key (class_id, student_id));
  create function public.is_class_teacher(cid uuid) returns boolean language sql stable as
    $$ select exists (select 1 from public.classes c where c.id = cid and c.teacher_id = auth.uid()) $$;
  create function public.is_class_member(cid uuid) returns boolean language sql stable as
    $$ select exists (select 1 from public.class_members m where m.class_id = cid and m.student_id = auth.uid()) $$;
  insert into auth.users values ('${id(1)}'), ('${id(2)}'), ('${id(3)}'), ('${id(4)}');
  insert into public.profiles values ('${id(1)}', 'Ms Reed'), ('${id(2)}', 'Maria Lopez'), ('${id(3)}', 'Sam'), ('${id(4)}', 'Mr Cole');
  insert into public.classes values ('${C1}', '${id(1)}', 'Period 2'), ('${C2}', '${id(4)}', 'Period 5');
  insert into auth.users values ('${id(5)}');
  insert into public.profiles values ('${id(5)}', 'Jay');
  insert into public.class_members values ('${C1}', '${id(2)}'), ('${C2}', '${id(3)}'), ('${C1}', '${id(5)}');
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

// Every class starts with the ideas on.
const IDEAS = 49;
await as(1);
const start = await rows(`select * from public.class_rewards_for('${C1}')`);
ok(start.length === IDEAS && start.every((r) => r.active && !r.custom), `a new class starts with all ${IDEAS} ideas on`);
ok(start[0].kind === "class" && start.filter((r) => r.kind === "class").length === 11, "class goals come first, 11 of them");
await db.query(`select * from public.class_rewards_for('${C1}')`);
ok((await one(`select count(*)::int as n from public.class_rewards where class_id = '${C1}'`)).n === IDEAS, "seeded once only");
const byTitle = (t) => start.find((r) => r.title === t).id;
const seat = byTitle("Pick your seat for a day");
const pass = byTitle("Homework pass");
const music = byTitle("Music while you work");
const pizza = byTitle("Pizza party");
ok((await one(`select cost from public.class_rewards where id = '${pass}'`)).cost === 350, "homework pass costs 350");
// The seed must match REWARD_IDEAS in src/lib/class-rewards.ts.
const ts = readFileSync(path.join(ROOT, "src/lib/class-rewards.ts"), "utf8");
const tsIdeas = [...ts.matchAll(/\{ title: "([^"]+)", cost: (\d+), art: "[a-z]+", group: "[^"]+"(, kind: "class")? \}/g)]
  .map((m) => `${m[1]}|${m[2]}|${m[3] ? "class" : "student"}`).sort();
const dbIdeas = start.map((r) => `${r.title}|${r.cost}|${r.kind}`).sort();
ok(JSON.stringify(tsIdeas) === JSON.stringify(dbIdeas), "database starting list matches the app's list");

// The teacher turns some off and changes prices in one save.
ok((await one(`select public.set_class_rewards('${C1}', '[{"id":"${music}","active":false},{"id":"${seat}","cost":175},{"id":"${pizza}","cost":3000}]'::jsonb) as n`)).n === 3, "three changes saved at once");
ok((await one(`select active from public.class_rewards where id = '${music}'`)).active === false, "music turned off");
const own = (await one(`select public.save_class_reward('${C1}', null, '  Pick the class playlist ', 115, true) as id`)).id;
ok((await one(`select title from public.class_rewards where id = '${own}'`)).title === "Pick the class playlist", "own reward added, name trimmed");
await throws(`select public.save_class_reward('${C1}', null, '', 100, true)`, /name/, "empty name refused");
await throws(`select public.save_class_reward('${C1}', null, 'Free A', 0, true)`, /price/, "price 0 refused");
await throws(`select public.save_class_reward('${C1}', null, 'Free A', 30000, true)`, /price/, "price over 20000 refused");
ok((await one(`select public.save_class_reward('${C1}', '${seat}', 'Hacked name', 175, true, true) as id`)).id === seat, "removing a starting idea only keeps it");
ok((await one(`select removed, title from public.class_rewards where id = '${seat}'`)).removed === false, "a starting idea is never removed or renamed");
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === IDEAS + 1, "teacher sees all, off one included");

await as(4);
await throws(`select public.save_class_reward('${C1}', null, 'Hack', 1, true)`, /teacher/, "another teacher cannot add");
await throws(`select public.set_class_rewards('${C1}', '[]'::jsonb)`, /teacher/, "another teacher cannot switch");
ok((await rows(`select * from public.class_rewards_for('${C2}')`)).length === IDEAS, "other teacher's class gets its own list");

// Students.
await as(2);
const seen = await rows(`select * from public.class_rewards_for('${C1}')`);
ok(seen.length === IDEAS && !seen.some((r) => r.title === "Music while you work"), "student sees the ones that are on");
await throws(`select public.request_class_reward('${music}')`, /no longer/, "cannot ask for one that is off");
const r1 = (await one(`select public.request_class_reward('${seat}') as j`)).j;
ok(r1.cost === 175 && r1.title === "Pick your seat for a day", "student asks for a seat at the new price");
await throws(`select public.request_class_reward('${pizza}')`, /no longer/, "a class goal is chipped into, not asked for");
const r2 = (await one(`select public.request_class_reward('${pass}') as j`)).j;
await db.query(`select public.request_class_reward('${seat}')`);
await throws(`select public.request_class_reward('${seat}')`, /3 rewards waiting/, "a fourth waiting request refused");
ok((await rows(`select * from public.my_class_reward_requests('${C1}')`)).length === 3, "student sees own 3 requests");

await as(3);
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 0, "student of another class sees nothing");
await throws(`select public.chip_in_class_goal('${pizza}', 10)`, /no longer/, "student of another class cannot chip in");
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
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 350, "declined pass gives 350 back");
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 0, "only once");
const third = (await rows(`select * from public.my_class_reward_requests('${C1}') where status = 'pending'`))[0];
ok((await one(`select public.cancel_class_reward('${third.id}') as c`)).c === true, "student cancels a waiting one");
ok((await one(`select public.cancel_class_reward('${r1.id}') as c`)).c === false, "cannot cancel one already given");
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 175, "cancelled one gives 175 back");

// Unlimited accounts are never charged, so never refunded.
const free = (await one(`select public.request_class_reward('${seat}', false) as j`)).j;
await db.query(`select public.cancel_class_reward('${free.id}')`);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 0, "an uncharged request refunds nothing");

// Class goals: Maria and Jay chip in to the pizza party (3000).
const chip = async (n, amt) => (await one(`select public.chip_in_class_goal('${pizza}', ${amt}) as j`)).j;
await as(2);
let j = await chip(2, 1000);
ok(j.taken === 1000 && j.raised === 1000 && !j.reached, "Maria chips in 1000");
await throws(`select public.chip_in_class_goal('${pizza}', 0)`, /1 Bridgey/, "chipping in 0 refused");
let g = (await rows(`select * from public.class_rewards_for('${C1}')`)).find((r) => r.id === pizza);
ok(g.raised === 1000 && g.mine === 1000 && !g.waiting, "goal shows 1000 raised, 1000 hers");
await as(5);
j = await chip(5, 2500);
ok(j.taken === 2000 && j.reached && j.raised === 0, "Jay's gift is cut to the 2000 it needed and fills it");
g = (await rows(`select * from public.class_rewards_for('${C1}')`)).find((r) => r.id === pizza);
ok(g.raised === 0 && g.mine === 0 && g.waiting, "goal starts again, the filled one waits for the teacher");
ok((await rows(`select * from public.my_class_reward_requests('${C1}')`)).length === 0, "a goal is not in a student's own list");
ok((await one(`select public.cancel_class_reward((select id from public.class_reward_requests where for_class limit 1)) as c`)).c === false, "a student cannot cancel a class goal");
await as(1);
let wait = (await rows(`select * from public.class_reward_requests_for('${C1}')`)).filter((q) => q.for_class && q.status === "pending");
ok(wait.length === 1 && wait[0].student_name === "Whole class" && wait[0].title === "Pizza party", "teacher sees the whole class's pizza party waiting");
ok((await one(`select public.decide_class_reward('${wait[0].id}', 'declined') as d`)).d, "teacher declines it");
await as(2);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 1000, "Maria gets her 1000 back");
await as(5);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 2000, "Jay gets the 2000 taken back");
// A second round, then an own goal taken away mid-round.
await as(2);
await chip(2, 3000);
await as(1);
wait = (await rows(`select * from public.class_reward_requests_for('${C1}')`)).filter((q) => q.for_class && q.status === "pending");
ok((await one(`select public.decide_class_reward('${wait[0].id}', 'given') as d`)).d, "next round filled and given");
await as(2);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 0, "a given goal gives nothing back");
await as(1);
const ownGoal = (await one(`select public.save_class_reward('${C1}', null, 'Class trip to the library', 2000, true, false, 'class') as id`)).id;
await as(2);
await db.query(`select public.chip_in_class_goal('${ownGoal}', 300)`);
await as(1);
await db.query(`select public.save_class_reward('${C1}', '${ownGoal}', 'Class trip to the library', 2000, false, true)`);
await as(2);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 300, "taking an own goal away gives the gifts back");
await throws(`select public.chip_in_class_goal('${ownGoal}', 10)`, /no longer/, "and it takes no more");

// Leaving with one waiting.
await db.query(`select public.request_class_reward('${pass}')`);
await db.exec(`delete from public.class_members where student_id = '${id(2)}'`);
ok((await one(`select public.claim_class_reward_refunds() as n`)).n === 350, "leaving the class gives a waiting one back");
await as(1);
ok((await rows(`select * from public.class_reward_requests_for('${C1}')`)).filter((q) => !q.for_class).every((q) => q.status !== "pending"), "teacher no longer sees a former student's request waiting");

// Own rewards: removing and the cap.
ok((await one(`select public.save_class_reward('${C1}', '${own}', 'Pick the class playlist', 115, true, true) as id`)).id === own, "teacher removes an own reward");
ok(!(await rows(`select * from public.class_rewards_for('${C1}')`)).some((r) => r.id === own), "removed one is gone from the list");
for (let i = 0; i < 30; i++) await db.query(`select public.save_class_reward('${C1}', null, 'Extra ${i}', 10, true)`);
await throws(`select public.save_class_reward('${C1}', null, 'One more', 10, true)`, /30 rewards/, "30 own rewards at most");
ok((await one(`select count(*)::int as n from information_schema.columns where table_name = 'class_controls' and column_name = 'blocked_games'`)).n === 1, "class controls gain blocked games");

// Locked tables and signed out.
await as(0);
ok((await rows(`select * from public.class_rewards_for('${C1}')`)).length === 0, "signed out sees nothing");
await throws(`select public.request_class_reward('${pass}')`, /Sign in/, "signed out cannot ask");
const grants = await one(`select has_table_privilege('authenticated', 'public.class_rewards', 'select') as a,
  has_table_privilege('anon', 'public.class_reward_requests', 'select') as b,
  has_function_privilege('anon', 'public.request_class_reward(uuid, boolean)', 'execute') as c,
  has_function_privilege('authenticated', 'public.request_class_reward(uuid, boolean)', 'execute') as d,
  has_function_privilege('authenticated', 'public.seed_class_rewards(uuid)', 'execute') as e,
  has_table_privilege('authenticated', 'public.class_reward_gifts', 'select') as f`);
ok(!grants.a && !grants.b && !grants.c && grants.d && !grants.e && !grants.f, "tables locked, functions for signed-in only, seeding internal");

console.log(fails ? `\n${fails} failed` : "\nall passed");
process.exit(fails ? 1 : 0);
