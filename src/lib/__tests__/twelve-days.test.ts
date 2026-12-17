// The Twelve Days of Christmas: every step accepts its own answer, traps are
// never the answer, the song adds up, and the calendar opens and pays right.
//
//   npm run test:twelve-days

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { dispatchEvent: () => true, addEventListener() {}, removeEventListener() {}, location: { search: "" } },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const TD = await import("../twelve-days.ts");
const { getProgress } = await import("../progress.ts");
const { ALL_CHRISTMAS_LINES } = await import("../archie-christmas.ts");
const { seasonFor, seasonKey } = await import("../season.ts");
const CAT = await import("../../data/house-catalog.ts");
const { hasModel } = await import("../house3d/registry.ts");
const { furnitureSvg, PRIMARY } = await import("../../data/furniture-art.ts");
const { pieceUse, USES } = await import("../house-functions.ts");

let pass = 0;
let fail = 0;
function ok(name: string, cond: boolean) {
  if (cond) pass++;
  else {
    fail++;
    console.log("FAIL", name);
  }
}

/** How a student would type the step's answer. */
function typed(a: import("../twelve-days.ts").StepAnswer): string {
  if (a.kind === "number") return String(Math.round(a.value * 10000) / 10000);
  if (a.kind === "point") return `(${a.x}, ${a.y})`;
  return a.values.join(", ");
}

ok("twelve days", TD.TWELVE_DAYS.length === 12 && TD.TWELVE_DAYS.every((d, i) => d.day === i + 1));
for (const d of TD.TWELVE_DAYS) {
  ok(`day ${d.day}: takes exactly ${d.day} tool(s), like the song (has ${d.tools.length})`, d.tools.length === d.day);
  ok(`day ${d.day}: tool names are distinct`, new Set(d.tools.map((t) => t.name)).size === d.tools.length);
  ok(`day ${d.day}: every step names its tools`, d.steps.every((s) => s.tools.length > 0));
  ok(`day ${d.day}: at least three steps`, d.steps.length >= 3);
  for (const [i, s] of d.steps.entries()) {
    ok(`day ${d.day} step ${i + 1}: its own answer is right`, TD.checkStep(s, typed(s.answer)).right);
    for (const t of s.traps ?? []) ok(`day ${d.day} step ${i + 1}: a trap is never the answer`, !TD.matches(s.answer, typed(t.match)));
    const text = [s.prompt, s.hint, s.why, ...(s.traps ?? []).map((t) => t.message)].join(" ");
    ok(`day ${d.day} step ${i + 1}: no em dashes`, !text.includes("—"));
  }
  ok(`day ${d.day}: no em dashes in the story`, ![d.story, d.solved, d.title].join(" ").includes("—"));
}

// The math, worked again independently of the data.
const pear = (t: number) => -16 * t * t + 8 * t + 24;
ok("day 1: discriminant 1600, lands at 1.5", 8 * 8 - 4 * -16 * 24 === 1600 && pear(1.5) === 0 && pear(-1) === 0);
ok("day 2: (3, 4) is on both", 9 - 12 + 7 === 4 && 2 * 3 - 2 === 4);
ok("day 3: month 9", 3 * 1.5 ** 8 < 100 && 3 * 1.5 ** 9 > 100);
ok("day 3: t = 8.65", Math.abs(Math.log(100 / 3) / Math.log(1.5) - 8.65) < 0.005);
ok("day 4: 8 minutes, 80 dB", 5 * 8 + 40 === 80 && 2 * 8 + 64 === 80);
ok("day 5: 1.005^12 = 1.0617", Math.abs(1.005 ** 12 - 1.0617) < 0.00005);
ok("day 5: 11.58 years, 139 months", Math.abs(Math.log(2) / Math.log(1.005 ** 12) - 11.58) < 0.005 && Math.round((Math.log(2) / Math.log(1.005)) * 1) === 139);
ok("day 5: continuous 11.55", Math.abs(Math.log(2) / 0.06 - 11.55) < 0.005);
ok("day 6: 6 and 12 hours", Math.abs(1 / 6 + 1 / 12 - 1 / 4) < 1e-12 && 6 * 6 - 2 * 6 - 24 === 0 && 16 + 8 - 24 === 0);
ok("day 7: 9 works, 2 does not", Math.sqrt(16) + 5 === 9 && Math.sqrt(9) + 5 !== 2 && 121 - 72 === 49);
const V = (x: number) => x ** 3 - 8 * x ** 2 + 19 * x - 12;
ok("day 8: roots 1, 3, 4", V(1) === 0 && V(3) === 0 && V(4) === 0 && Math.abs(V(3.5) + 0.625) < 1e-9);
ok("day 9: circle, tangent", (0 - 3) ** 2 + (0 + 4) ** 2 === 25 && (6 - 3) ** 2 + (-8 + 4) ** 2 === 25 && 0.75 * 6 - 12.5 === -8);
const H = (x: number) => -0.5 * x * x + 4 * x + 10;
ok("day 10: peak 18, lands at 10, mirror 7", H(4) === 18 && H(10) === 0 && H(-2) === 0 && H(1) === 13.5 && H(7) === 13.5 && (H(4) - H(0)) / 4 === 2);
ok("day 11: bills", 1.25 * (20 * 10 + 40) === 300 && 25 * 14 + 50 === 400 && 25 * 8.4 + 50 === 260 && 20 * 12.5 + 40 === 290 && 25 * 6 + 50 === 30 * 6 + 20);
let gifts = 0;
const running: number[] = [];
for (let n = 1; n <= 12; n++) {
  gifts += (n * (n + 1)) / 2;
  running.push(gifts);
}
let squares = 0;
for (let n = 1; n <= 12; n++) squares += n * n;
ok("day 12: 364 gifts", gifts === 364 && squares === 650 && (650 + 78) / 2 === 364);
ok("day 12: geese and swans 42, first past 100 on day 8", 6 * 7 === 42 && running[6] === 84 && running[7] === 120 && Math.abs((42 / 364) * 100 - 11.5) < 0.05);

// Reading answers.
ok("read: fractions", TD.readNumbers("100/3")[0] === 100 / 3);
ok("read: unicode minus", TD.readNumbers("−4")[0] === -4 || TD.readNumbers("−4")[0] === -4);
ok("read: point", TD.readNumbers("(3,-4)").join() === "3,-4");
ok("read: words around it", TD.readNumbers("t = 1.5 seconds").join() === "1.5");
ok("set: any order", TD.matches({ kind: "set", values: [1, 3, 4] }, "4, 1, 3"));
ok("set: missing one is wrong", !TD.matches({ kind: "set", values: [1, 3, 4] }, "1, 3"));
ok("set: extra one is wrong", !TD.matches({ kind: "set", values: [9] }, "9, 2"));
ok("point: order matters", !TD.matches({ kind: "point", x: 3, y: 4 }, "(4, 3)"));
ok("empty: asks for a number", !TD.checkStep(TD.TWELVE_DAYS[0].steps[0], "abc").right);

// The song.
ok("verse 1", TD.verse(1).gifts.join("|") === "a partridge in a pear tree");
ok("verse 3", TD.verse(3).gifts.join("|") === "three French hens|two turtle doves|and a partridge in a pear tree");
ok("verse 12 opening", TD.verse(12).opening === "On the twelfth day of Christmas, Archie gave to me");

// The calendar.
const d = (y: number, m: number, day: number) => new Date(y, m - 1, day, 12);
ok("calendar: Dec 24 is before day 1", TD.songDay(d(2026, 12, 24)) === 0);
ok("calendar: Dec 25 is day 1", TD.songDay(d(2026, 12, 25)) === 1);
ok("calendar: Dec 31 is day 7", TD.songDay(d(2026, 12, 31)) === 7);
ok("calendar: Jan 5 is day 12", TD.songDay(d(2027, 1, 5)) === 12);
ok("calendar: Jan 6 is past the twelve", TD.songDay(d(2027, 1, 6)) === 13);
ok("calendar: day 3 closed Dec 26", !TD.dayOpen(3, d(2026, 12, 26)));
ok("calendar: day 3 open Dec 27", TD.dayOpen(3, d(2026, 12, 27)));
ok("calendar: missed days stay open Jan 6", TD.dayOpen(1, d(2027, 1, 6)));
ok("calendar: closed Jan 7", !TD.dayOpen(1, d(2027, 1, 7)));
ok("calendar: preview opens all", TD.dayOpen(12, d(2026, 12, 14), true));
ok("calendar: opens on", TD.opensOn(12, d(2026, 12, 14)).getDate() === 5 && TD.opensOn(12, d(2026, 12, 14)).getMonth() === 0);
ok("calendar: countdown", TD.daysUntilStart(d(2026, 12, 14)) === 11);
ok("season: Dec 1 christmas", seasonFor(d(2026, 12, 1)) === "christmas");
ok("season: Jan 6 christmas", seasonFor(d(2027, 1, 6)) === "christmas");
ok("season: Jan 7 none", seasonFor(d(2027, 1, 7)) === null);
ok("season: Nov 30 none", seasonFor(d(2026, 11, 30)) === null);
ok("season: Oct still halloween", seasonFor(d(2026, 10, 15)) === "halloween");
ok("season key: January counts to the December", seasonKey(d(2027, 1, 3)) === "christmas-2026");

// The board.
const stepValues = (x: TD.TwelveDay) =>
  x.steps.flatMap((s) => (s.answer.kind === "number" ? [s.answer.value] : s.answer.kind === "set" ? s.answer.values : [s.answer.x, s.answer.y]));
for (const x of TD.TWELVE_DAYS) {
  const board = TD.parseBoard(x.quick);
  ok(`board day ${x.day}: has a line`, typeof x.quick === "string" && x.quick.length > 0);
  ok(`board day ${x.day}: at least 2 tiles`, board.digits.length >= 2);
  ok(`board day ${x.day}: no em dashes`, !x.quick.includes("—"));
  const nums = [...x.quick.matchAll(/\{([^}]*)\}/g)].map((m) => Number(m[1]));
  for (const n of nums) {
    // Day 3's hen count is the one number not in a step: 3(1.5)^9, rounded down.
    const fromSteps = stepValues(x).some((v) => Math.abs(v - n) < 1e-9) || (x.day === 3 && n === Math.floor(3 * 1.5 ** 9));
    ok(`board day ${x.day}: ${n} is a worked answer`, fromSteps);
  }
}
ok("board: parse marks and tiles", TD.parseBoard("a {-1.5} b").digits === "15" && TD.parseBoard("a {-1.5} b").parts[1].map((p) => p.kind).join() === "mark,tile,mark,tile");
ok("board: score all right", TD.scoreGuess("364", "364").every((m) => m === "right"));
ok("board: score near and out", TD.scoreGuess("436", "364").join() === "near,near,near" && TD.scoreGuess("999", "364").every((m) => m === "out"));
ok("board: a repeat digit is near once", TD.scoreGuess("33", "13").join() === "out,right" && TD.scoreGuess("31", "13").join() === "near,near");
ok("board: extra copies are out", TD.scoreGuess("1110", "1023").join() === "right,out,out,near");

// Paying.
ok("pay: 100 a day, 1,200 in all", TD.TWELVE_DAYS.every((x) => TD.bridgeysForDay(x.day) === 100));
const before = getProgress().bridgeys;
ok("pay: not before the day opens", TD.recordDaySolved(2, d(2026, 12, 25)).bridgeys === 0);
ok("gift: not before the day opens", !getProgress().ownedFurniture.includes("gift-turtle-doves"));
const first = TD.recordDaySolved(1, d(2026, 12, 25));
ok("pay: day 1 pays 100", first.bridgeys === 100 && getProgress().bridgeys === before + 100);
ok("gift: day 1 puts the pear tree in the house", first.gift === "gift-pear-tree" && getProgress().ownedFurniture.includes("gift-pear-tree"));
const again = TD.recordDaySolved(1, d(2026, 12, 26));
ok("pay: once only", again.bridgeys === 0);
ok("gift: once only", again.gift === null && getProgress().ownedFurniture.filter((id) => id === "gift-pear-tree").length === 1);
let title = false;
const given: (string | null)[] = [];
for (let n = 2; n <= 12; n++) {
  const r = TD.recordDaySolved(n, d(2027, 1, 6));
  title = r.title || title;
  given.push(r.gift);
}
ok("gift: every day gives its own piece", given.every((g, i) => g === CAT.getTwelveDaysGift(i + 2)?.id));
ok("gift: all twelve in the house", CAT.TWELVE_DAYS_GIFTS.every((p) => getProgress().ownedFurniture.includes(p.id)));
ok("title: all twelve give it", title && getProgress().ownedTitles.includes(TD.TWELVE_DAYS_TITLE));
ok("title: recorded under 2026", (getProgress().twelveDays?.["2026"]?.solved.length ?? 0) === 12);
ok("pay: nothing after the season", TD.recordDaySolved(1, d(2027, 2, 1)).bridgeys === 0);

// The gifts as house pieces.
ok("gifts: twelve, one per day, in order", CAT.TWELVE_DAYS_GIFTS.length === 12 && CAT.TWELVE_DAYS_GIFTS.every((p, i) => p.twelveDay === i + 1));
ok("gifts: never in the shop", CAT.TWELVE_DAYS_GIFTS.every((p) => p.price === 0 && !CAT.SHOP_ITEMS.includes(p) && !CAT.UNIT_PRIZES.includes(p)));
ok("gifts: each has a line under its name", CAT.TWELVE_DAYS_GIFTS.every((p) => (p.blurb?.length ?? 0) > 10));
for (const p of CAT.TWELVE_DAYS_GIFTS) {
  ok(`gift ${p.id}: 3D model, drawing, colour, job`, hasModel(p.id) && !!furnitureSvg(p.id) && !!PRIMARY[p.id] && !!USES[pieceUse(p.id)]);
  ok(`gift ${p.id}: no em dashes`, !`${p.name} ${p.blurb}`.includes("—"));
}

// Archie's lines.
ok("archie: no em dashes", ALL_CHRISTMAS_LINES.every((l) => !l.includes("—")));
ok("archie: no emoji", ALL_CHRISTMAS_LINES.every((l) => !/\p{Extended_Pictographic}/u.test(l)));

console.log(`${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
