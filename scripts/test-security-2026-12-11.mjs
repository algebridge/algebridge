// End-to-end test of supabase/schema-2026-12-11-security.sql in PGlite, the
// way scripts/test-hardening-2026-11-03.mjs proved the Nov 3 file: every live
// schema file in order with the Supabase pieces stubbed, then the new file
// TWICE, then each rule checked as the roles the app uses.
//
//   (mkdir -p ~/pglite && cd ~/pglite && npm i @electric-sql/pglite@0.3.15)
//   PGLITE_DIR=~/pglite/node_modules node scripts/test-security-2026-12-11.mjs
// Nothing here talks to the live project.

import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SUPA = path.join(ROOT, "supabase");

let PGlite;
try {
  const dir = process.env.PGLITE_DIR;
  ({ PGlite } = dir
    ? await import(pathToFileURL(path.join(dir, "@electric-sql/pglite/dist/index.js")).href)
    : await import("@electric-sql/pglite"));
} catch {
  console.error("PGlite not found. See the comment at the top of this file.");
  process.exit(2);
}

// The stubs and the list of live files are the Nov 3 test's, read from it so
// the two cannot drift.
const prior = readFileSync(path.join(ROOT, "scripts/test-hardening-2026-11-03.mjs"), "utf8");
const STUBS = prior.match(/const STUBS = `([\s\S]*?)`;/)[1];
const LIVE = [
  ...[...prior.match(/const LIVE = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+\.sql)"/g)].map((m) => m[1]),
  "schema-2026-11-03-hardening.sql",
  "schema-2026-11-04-announcements.sql",
  "schema-2026-11-04-tutors-see-students.sql",
  "schema-2026-11-15-mood-why.sql",
  "schema-2026-11-22-tutor-test.sql",
];
const NEW = "schema-2026-12-11-security.sql";

const db = new PGlite();
let passed = 0;
let failed = 0;
function check(name, ok, detail = "") {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${!ok && detail ? `  (${detail})` : ""}`);
}
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
async function reset() {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); select set_config('realtime.topic', '', false);`);
}
async function as(uid, sql, params = [], topic = null) {
  await reset();
  await db.exec(
    `select set_config('request.jwt.claim.sub', ${q(uid ?? "")}, false);` +
      (topic ? `select set_config('realtime.topic', ${q(topic)}, false);` : "") +
      `set role ${uid ? "authenticated" : "anon"};`,
  );
  try {
    return await db.query(sql, params);
  } finally {
    await reset();
  }
}
async function asRole(role, sql, params = []) {
  await reset();
  await db.exec(`set role ${role};`);
  try {
    return await db.query(sql, params);
  } finally {
    await reset();
  }
}
async function refused(promise) {
  try {
    await promise;
    return { ok: false, message: "no error" };
  } catch (e) {
    return { ok: /permission denied|row-level security/i.test(e.message), message: e.message };
  }
}
const val = async (sql, params = []) => Object.values((await db.query(sql, params)).rows[0] ?? {})[0];

await db.exec(STUBS);
// The real storage.buckets has these two columns.
await db.exec(`alter table storage.buckets add column file_size_limit bigint, add column allowed_mime_types text[];`);
for (const f of LIVE) {
  const sql = readFileSync(path.join(SUPA, f), "utf8").replace(/create extension if not exists pgcrypto;/gi, "");
  try {
    await db.exec(sql);
  } catch (e) {
    console.error(`Loading ${f} failed: ${e.message}`);
    process.exit(1);
  }
}
console.log(`Loaded ${LIVE.length} live schema files.`);

async function user(email, fullName) {
  return val(`insert into auth.users (email, raw_user_meta_data) values ($1, $2::jsonb) returning id`, [email, JSON.stringify({ full_name: fullName })]);
}
const T = await user("tia@example.test", "Tia Teacher");
const S1 = await user("cara@example.test", "Cara Brook"); // class with messages, groups and calls off
const S2 = await user("ben@example.test", "Ben Carter"); // class with nothing off
const E = await user("eve@example.test", "Eve Hacker"); // no class, no relation to anyone
await db.exec(`update public.profiles set role = 'teacher' where id = ${q(T)};`);
const quiet = await val(`insert into public.classes (teacher_id, name) values ($1, 'Quiet') returning id`, [T]);
const open = await val(`insert into public.classes (teacher_id, name) values ($1, 'Open') returning id`, [T]);
await db.query(`insert into public.class_members (class_id, student_id) values ($1, $2), ($3, $4)`, [quiet, S1, open, S2]);
await db.query(`insert into public.class_controls (class_id, blocked_features) values ($1, '{messages,groups,calls}'), ($2, '{}')`, [quiet, open]);
const group = await val(`insert into public.groups (name, kind) values ('Study', 'algegroup') returning id`);
await db.query(`insert into public.group_members (group_id, user_id) values ($1, $2), ($1, $3), ($1, $4)`, [group, S1, S2, T]);
await db.query(`insert into public.push_subscriptions (endpoint, user_id, p256dh, auth) values ('https://push.example/t', $1, 'k', 'a'), ('https://push.example/s2', $2, 'k', 'a')`, [T, S2]);

// Before the new file: the hole is there (this is what the audit found).
const dmBefore = await as(S2, `insert into public.direct_messages (sender_id, recipient_id, body) values ($1, $2, 'hi') returning id`, [S2, T]);
const leak = await as(S2, `select endpoint from public.push_targets_for_message($1)`, [dmBefore.rows[0].id]);
check("before: an account reads its recipient's device endpoint", leak.rows.length === 1);

const sql = readFileSync(path.join(SUPA, NEW), "utf8");
for (const round of [1, 2]) {
  try {
    await db.exec(sql);
    check(`the new file runs (time ${round})`, true);
  } catch (e) {
    check(`the new file runs (time ${round})`, false, e.message);
    process.exit(1);
  }
}

// ---- 1. Push lookups ------------------------------------------------------
const dm = await as(S2, `insert into public.direct_messages (sender_id, recipient_id, body) values ($1, $2, 'hello') returning id`, [S2, T]);
const dmId = dm.rows[0].id;
let r = await refused(as(S2, `select * from public.push_targets_for_message($1)`, [dmId]));
check("an account can no longer call push_targets_for_message", r.ok, r.message);
r = await refused(as(S2, `select * from public.push_targets_for_ring($1, $2)`, [T, [S2, T].sort().join("--")]));
check("an account can no longer call push_targets_for_ring", r.ok, r.message);
r = await refused(as(S2, `select * from public.push_targets_for_message_as($1, $2)`, [S2, dmId]));
check("an account cannot call the service-only message lookup", r.ok, r.message);
r = await refused(as(S2, `select * from public.push_targets_for_ring_as($1, $2, $3)`, [S2, T, [S2, T].sort().join("--")]));
check("an account cannot call the service-only ring lookup", r.ok, r.message);
r = await refused(as(E, `select public.forget_dead_push_endpoint('https://push.example/t')`));
check("an account cannot forget someone else's device", r.ok, r.message);
r = await refused(as(null, `select * from public.push_targets_for_message_as($1, $2)`, [S2, dmId]));
check("a signed-out caller cannot call the service-only lookup", r.ok, r.message);

let rows = (await asRole("service_role", `select endpoint, body from public.push_targets_for_message_as($1, $2)`, [S2, dmId])).rows;
check("the service role gets the recipient's device for the sender's own message", rows.length === 1 && rows[0].endpoint === "https://push.example/t" && rows[0].body === "hello");
rows = (await asRole("service_role", `select endpoint from public.push_targets_for_message_as($1, $2)`, [E, dmId])).rows;
check("naming someone who did not send the message gets nothing", rows.length === 0);
rows = (await asRole("service_role", `select endpoint from public.push_targets_for_ring_as($1, $2, $3)`, [S2, T, [S2, T].sort().join("--")])).rows;
check("a student's ring to their teacher finds the teacher's device", rows.length === 1);
rows = (await asRole("service_role", `select endpoint from public.push_targets_for_ring_as($1, $2, $3)`, [E, S2, [E, S2].sort().join("--")])).rows;
check("a student's ring to another student finds nothing", rows.length === 0);
rows = (await asRole("service_role", `select endpoint from public.push_targets_for_ring_as($1, $2, $3)`, [S1, T, [S1, T].sort().join("--")])).rows;
check("a ring from a class with calls off finds nothing", rows.length === 0);
await asRole("service_role", `select public.forget_dead_push_endpoint('https://push.example/s2')`);
check("the service role forgets a dead device", (await val(`select count(*)::int from public.push_subscriptions where endpoint = 'https://push.example/s2'`)) === 0);

// ---- 2. Class controls ----------------------------------------------------
r = await refused(as(S1, `insert into public.direct_messages (sender_id, recipient_id, body) values ($1, $2, 'hi')`, [S1, T]));
check("messages off: the student's message to their teacher is refused", r.ok, r.message);
let ok = await as(S2, `insert into public.direct_messages (sender_id, recipient_id, body) values ($1, $2, 'hi') returning id`, [S2, T]).then(() => true, (e) => e.message);
check("nothing off: a student still messages their teacher", ok === true, String(ok));
ok = await as(T, `insert into public.direct_messages (sender_id, recipient_id, body) values ($1, $2, 'hi') returning id`, [T, S2]).then(() => true, (e) => e.message);
check("a teacher still messages their student", ok === true, String(ok));

r = await refused(as(S1, `insert into public.group_messages (group_id, sender_id, body) values ($1, $2, 'hi')`, [group, S1]));
check("group chats off: the student's group message is refused", r.ok, r.message);
ok = await as(S2, `insert into public.group_messages (group_id, sender_id, body) values ($1, $2, 'hi')`, [group, S2]).then(() => true, (e) => e.message);
check("nothing off: a student still posts in a group", ok === true, String(ok));

const ringT = `ring-${T}`;
r = await refused(as(S1, `insert into realtime.messages (topic, extension) values ($1, 'broadcast')`, [ringT], ringT));
check("calls off: the student's ring is refused", r.ok, r.message);
ok = await as(S2, `insert into realtime.messages (topic, extension) values ($1, 'broadcast')`, [ringT], ringT).then(() => true, (e) => e.message);
check("nothing off: a student still rings their teacher", ok === true, String(ok));
const room1 = `room-${[S1, T].sort().join("--")}`;
r = await refused(as(S1, `insert into realtime.messages (topic, extension) values ($1, 'broadcast')`, [room1], room1));
check("calls off: the student cannot send in a call room", r.ok, r.message);
ok = await as(S1, `insert into realtime.messages (topic, extension) values ('carts-lobbies', 'broadcast')`, [], "carts-lobbies").then(() => true, (e) => e.message);
check("calls off does not touch Alge Carts lobbies", ok === true, String(ok));

check("a student learns their own class's switch", (await as(S1, `select public.my_class_blocks('messages') as b`)).rows[0].b === true);
check("and only a blocked feature", (await as(S1, `select public.my_class_blocks('games') as b`)).rows[0].b === false);
r = await refused(as(E, `select public.class_blocks($1, 'messages')`, [S1]));
check("nobody can ask about another student's class", r.ok, r.message);
check("signed out, my_class_blocks is closed", (await refused(as(null, `select public.my_class_blocks('messages')`))).ok);

// ---- 3. Profile photos ----------------------------------------------------
const bucket = (await db.query(`select file_size_limit, allowed_mime_types from storage.buckets where id = 'avatars'`)).rows[0];
check("avatars: 5 MB limit", Number(bucket?.file_size_limit) === 5 * 1024 * 1024);
check("avatars: pictures only, no SVG", Array.isArray(bucket?.allowed_mime_types) && bucket.allowed_mime_types.includes("image/png") && !bucket.allowed_mime_types.some((m) => /svg|\*/.test(m)));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
