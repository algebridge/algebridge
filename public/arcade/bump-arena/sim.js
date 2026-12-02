// Bump Arena simulation: momentum physics for round characters, the computer players, and the round flow.
// No DOM in here. game.js draws it and feeds input; the test harness runs it bare. Everything advances in step(dt).
import { MAPS } from "./maps.js";

export const W = 960, H = 540, R = 19;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a), choose = (a) => a[(Math.random() * a.length) | 0];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

const NAMES = ["Maya", "Leo", "Nora", "Sam", "Ivy", "Theo", "Zoe", "Max", "Ruby", "Eli", "Kai", "Lena"];
export const PERKS = { double: "Double Jump", heavy: "Extra Heavy", quick: "Quick Feet" };
const IDLE = { mx: 0, up: false, heavy: false };

/** game.js fills these in: ev(type, data) for sound and juice, input(ch) for the human players. */
export const hooks = { ev() {}, input: () => IDLE };
export const S = {
  chars: [], arena: null, phase: "intro", phT: 0, fightT: 0, round: 0, kb: 1, tide: H + 70, winner: null, champ: null,
  cfg: { humans: 1, total: 4, target: 5, looks: [] }, bag: [], nextMap: 0, peace: false, auto: false, log: [], koLog: [], introLen: 0.9,
};

// ---------- arena ----------
function refresh(s, dt) {
  if (s.type === "cap") { const ca = Math.cos(s.a) * s.len, sa = Math.sin(s.a) * s.len; s.ax = s.cx - ca; s.ay = s.cy - sa; s.bx = s.cx + ca; s.by = s.cy + sa; }
  const kx = s.type === "cap" ? s.cx : s.x, ky = s.type === "cap" ? s.cy : s.y, ka = s.type === "cap" ? s.a : 0;
  if (dt > 0 && s.pkx != null && !s.noVel) { s.vx = (kx - s.pkx) / dt; s.vy = (ky - s.pky) / dt; s.av = (ka - s.pka) / dt; } else { s.vx = s.vy = s.av = 0; }
  s.pkx = kx; s.pky = ky; s.pka = ka;
}
export function loadMap(i) {
  const def = MAPS[i], b = def.build();
  const A = (S.arena = { idx: i, name: def.name, sky: def.sky, solids: b.solids, spawns: b.spawns, spawnFrom: b.spawnFrom, upd: b.upd || null, t: 0, flip: false });
  for (const s of A.solids) { s.upd?.(s, 0); refresh(s, 0); }
  A.upd?.(A, 0, false);
  return A;
}
function updateArena(dt, fighting) {
  const A = S.arena;
  A.upd?.(A, dt, fighting);
  if (A.flip) { A.flip = false; hooks.ev("belt"); }
  for (const s of A.solids) {
    if (s.upd) s.upd(s, A.t);
    if (s.seesaw && fighting) {
      let tq = 0;
      for (const ch of S.chars) if (ch.alive && ch.ground === s) tq += ch.mass * (ch.x - s.cx);
      s.sav = (s.sav || 0) + (tq * s.seesaw.k - s.a * 5 - (s.sav || 0) * 2.2) * dt;
      s.a = clamp(s.a + s.sav * dt, -s.seesaw.max, s.seesaw.max);
      if (Math.abs(s.a) >= s.seesaw.max) s.sav = 0;
    }
    if (s.crumble) {
      if (s.alive) {
        if (fighting && S.chars.some((ch) => ch.alive && ch.ground === s)) s.stood += dt;
        if (s.stood > 1.5 || s.fall > 0) {
          if (s.fall === 0) hooks.ev("crack", s);
          s.fall += dt;
          if (s.fall > 0.45) { s.alive = false; s.back = 3.6; hooks.ev("crumble", s); }
        }
      } else if (fighting && (s.back -= dt) <= 0 && !S.chars.some((ch) => ch.alive && Math.abs(ch.x - (s.x + s.w / 2)) < s.w / 2 + R && Math.abs(ch.y - (s.y + s.h / 2)) < s.h / 2 + R)) {
        s.alive = true; s.stood = 0; s.fall = 0; s.grow = 1;
      }
      if (s.grow > 0) s.grow = Math.max(0, s.grow - dt * 3);
    }
    if (s.pop > 0) s.pop = Math.max(0, s.pop - dt * 4);
    refresh(s, dt);
  }
}
/** Top of a piece at column x, or null. */
function topAt(s, x) {
  if (s.type === "box") return x >= s.x - 3 && x <= s.x + s.w + 3 ? s.y : null;
  if (s.type === "circ") { const dx = x - s.x; return Math.abs(dx) < s.r * 0.86 ? s.y - Math.sqrt(s.r * s.r - dx * dx) : null; }
  if (Math.abs(Math.sin(s.a)) > 0.8) return null;
  const lo = Math.min(s.ax, s.bx), hi = Math.max(s.ax, s.bx);
  if (x < lo - s.r * 0.5 || x > hi + s.r * 0.5) return null;
  return lerp(s.ay, s.by, clamp((x - s.ax) / (s.bx - s.ax), 0, 1)) - s.r / Math.abs(Math.cos(s.a));
}
/** The first surface below fromY at column x: { y, s } or null. */
export function probe(x, fromY = -999) {
  let by = 1e9, bs = null;
  for (const s of S.arena.solids) {
    if (!s.alive || s.wall) continue;
    const y = topAt(s, x);
    if (y != null && y > fromY && y < by) { by = y; bs = s; }
  }
  return bs ? { y: by, s: bs } : null;
}
/** Like probe, but only floor you can stand on: no hazards, nothing under the tide. */
export function safeY(x, fromY = -999) {
  const p = probe(x, fromY);
  return !p || p.s.hazard || p.y > S.tide - 26 ? null : p.y;
}
export function edgeDist(ch, dir, max = 170) {
  for (let d = 10; d <= max; d += 10) { const gy = safeY(ch.x + dir * d, ch.y - 50); if (gy == null || gy > ch.y + 110) return d; }
  return 999;
}

// ---------- characters ----------
export function newMatch(cfg) {
  Object.assign(S.cfg, cfg);
  const { humans, total, looks } = S.cfg;
  const names = shuffle([...NAMES]), nb = total - humans;
  const hi = cfg.skillHi ?? 0.95, skills = shuffle(Array.from({ length: nb }, (_, i) => 0.3 + ((hi - 0.3) * (i + 0.5)) / nb)); // one of each level, weakest to strongest
  S.chars = [];
  for (let i = 0; i < total; i++) {
    const human = i < humans ? i : -1;
    S.chars.push({ i, human, name: human >= 0 ? (humans === 1 ? "You" : human ? "Player 2" : "Player 1") : names[i], ...looks[i], wins: 0, kos: 0,
      skill: human >= 0 ? 0.7 : skills[i - humans], x: 0, y: 0, vx: 0, vy: 0, alive: true, pending: null, ai: {} });
  }
  S.round = 0; S.champ = null; S.log.length = 0; S.koLog.length = 0;
  S.bag = [];
  S.nextMap = cfg.firstMap ?? pickMap();
  startRound();
}
function pickMap() {
  if (!S.bag.length) { S.bag = shuffle(MAPS.map((_, i) => i)); if (S.arena && S.bag[S.bag.length - 1] === S.arena.idx) S.bag.reverse(); }
  return S.bag.pop();
}
export function startRound() {
  const A = loadMap(S.nextMap);
  const order = shuffle(A.spawns.map((_, i) => i));
  S.chars.forEach((ch, k) => {
    const x = A.spawns[order[k % order.length]] + (k >= order.length ? 14 : 0), p = probe(x, A.spawnFrom ?? -999);
    Object.assign(ch, { x, y: (p ? p.y : 380) - R - 0.5, vx: 0, vy: 0, alive: true, onGround: false, ground: null, gvx: 0, contact: 0, cnx: 0, cny: -1, cOther: null, jumpCd: 0, jumpHeld: false, upPrev: false,
      heavy: false, wasHeavy: false, heavyAt: -9, mass: 1, stun: 0, zap: false, perk: ch.pending, perkPop: ch.pending ? 1 : 0, pending: null, airJumps: 0, sq: 0, sqa: 0, face: x < W / 2 ? 1 : -1, hurtT: 0, happyT: 0, hitT: -9, lastHit: null, koT: 0, inp: IDLE,
      ai: { tick: rand(0, 0.2), mx: 0, jumpT: 0, heavyT: 0, wander: 0, wdir: 0, appr: false, will: false, lead: 0.1, sx: x, stT: 0, acc: 0, commit: 0, cdir: 0, cx: 0, last: null } });
  });
  S.phase = "intro"; S.phT = 0; S.fightT = 0; S.kb = 1; S.tide = H + 70; S.winner = null; S.sudden = false; S.tideSaid = false;
  S.introLen = S.round === 0 ? 0.8 : 1;
  hooks.ev("round", A);
}
export function givePerk(ch, kind = choose(Object.keys(PERKS))) {
  if (S.phase === "end") ch.pending = kind; else { ch.perk = kind; ch.perkPop = 1; }
  return kind;
}

// ---------- computer players ----------
function think(ch, dt) {
  const A = ch.ai, sk = ch.skill, C = S.chars;
  if (S.peace) return IDLE;
  A.heavyT -= dt; A.tick -= dt; A.wander -= dt; A.jumpT -= dt; A.commit -= dt; A.acc += dt;
  let near = null, nd = 1e9;
  for (const o of C) { if (o === ch || !o.alive) continue; const d = Math.hypot(o.x - ch.x, o.y - ch.y); if (d < nd) { nd = d; near = o; } }
  const below = safeY(ch.x, ch.y - 24);
  // heavy timing: decide once per approach, then press just before the bump (how close to the bump depends on skill)
  if (near && nd > 0) {
    const nx = (near.x - ch.x) / nd, ny = (near.y - ch.y) / nd, closing = (ch.vx - near.vx) * nx + (ch.vy - near.vy) * ny;
    const appr = nd < 150 && closing > 150;
    if (appr && !A.appr) { A.appr = true; A.will = Math.random() < 0.15 + sk * 0.8; A.lead = lerp(0.26, 0.07, sk) * rand(0.7, 1.3); }
    else if (!appr && (nd > 70 || closing < 0)) A.appr = false;
    if (A.appr && A.will && A.heavyT <= 0 && closing > 60 && (nd - 2 * R) / closing < A.lead && below != null) { A.heavyT = rand(0.16, 0.3); A.will = false; }
  }
  const out = { mx: A.mx, up: A.jumpT > 0, heavy: A.heavyT > 0 && below != null };
  if (A.tick > 0) return out;
  const el = A.acc; A.acc = 0;
  A.tick = lerp(0.2, 0.06, sk) * rand(0.8, 1.3);
  let mx = 0, jump = false;
  const solids = S.arena.solids;

  // off the floor with nothing below: get back to the nearest platform, wall-jumping if a wall is in reach
  if (!ch.onGround && (below == null || below > ch.y + 230)) {
    const px = ch.x + ch.vx * 0.3;
    let bx = W / 2, bc = 1e9;
    for (const s of solids) {
      if (!s.alive || s.hazard || s.wall) continue;
      let lo, hi, top;
      if (s.type === "box") { lo = s.x + 14; hi = s.x + s.w - 14; top = s.y; }
      else if (s.type === "circ") { lo = s.x - s.r * 0.55; hi = s.x + s.r * 0.55; top = s.y - s.r; }
      else { if (Math.abs(Math.sin(s.a)) > 0.8) continue; lo = Math.min(s.ax, s.bx) + 8; hi = Math.max(s.ax, s.bx) - 8; top = Math.min(s.ay, s.by) - s.r; }
      if (lo > hi) lo = hi = (lo + hi) / 2;
      const cost = Math.abs(clamp(px, lo, hi) - px) + (top < ch.y - 130 ? 320 : 0) + (top > S.tide - 30 ? 900 : 0);
      if (cost < bc) { bc = cost; bx = clamp(ch.x, lo, hi); }
    }
    mx = Math.abs(bx - ch.x) > 6 ? Math.sign(bx - ch.x) : 0;
    A.heavyT = 0;
    if ((ch.contact > 0 || ch.airJumps > 0) && ch.vy > -120 && Math.random() < sk + 0.25) jump = true;
    A.mx = mx; A.jumpT = jump ? 0.24 : 0;
    return { mx, up: jump, heavy: false };
  }

  // pick someone to bump
  let tg = null, td = 1e9;
  for (const o of C) {
    if (o === ch || !o.alive) continue;
    if (!o.onGround && safeY(o.x, o.y - 30) == null) continue;
    const d = Math.hypot(o.x - ch.x, (o.y - ch.y) * 1.6) * (o === A.last ? 0.8 : 1);
    if (d < td) { td = d; tg = o; }
  }
  A.last = tg;
  if (A.wander > 0) mx = A.wdir;
  else if (tg) {
    const dx = tg.x - ch.x, dy = tg.y - ch.y;
    mx = Math.abs(dx) > 10 ? Math.sign(dx) : 0;
    if (dy > 30 && Math.abs(dx) < 26) mx = A.wdir || 1;
    if (Math.random() < 0.05) { A.wander = rand(0.2, 0.5); A.wdir = choose([-1, 1, 0]); }
    if (ch.onGround) {
      if (dy < -44 && Math.abs(dx) < 150 && Math.random() < 0.55) jump = true;
      else if (td < 100 && Math.random() < 0.07) jump = true;
    }
  } else {
    let hx = null, hd = 1e9;
    for (const x of S.arena.spawns) { if (safeY(x, -999) == null) continue; const d = Math.abs(x - ch.x); if (d < hd) { hd = d; hx = x; } }
    if (hx != null && hd > 24) mx = Math.sign(hx - ch.x);
  }
  if (ch.ground && ch.ground.crumble && ch.ground.stood > 0.3 && mx === 0) mx = A.wdir || (ch.x < W / 2 ? 1 : -1);

  if (ch.onGround) {
    const careful = Math.random() < 0.3 + sk * 0.7, ice = ch.ground && ch.ground.ice;
    for (const dir of [-1, 1]) {
      const e = edgeDist(ch, dir);
      if (e > 200) continue;
      if (dir === mx && tg && Math.abs(tg.x - ch.x) > e + 20 && A.wander <= 0) {
        // a gap toward the target: jump it at speed if there is a landing, or back up for a run-up
        let land = 0;
        for (let d = e + 20; d <= e + 150; d += 12) { const gy = safeY(ch.x + dir * d, ch.y - 100); if (gy != null && gy < ch.y + 150 && gy > ch.y - 66 && safeY(ch.x + dir * (d + 24), ch.y - 100) != null) { land = d; break; } }
        if (land) {
          if (e < 30 + Math.abs(ch.vx) * 0.06) {
            if (ch.vx * dir > Math.min(230, 90 + (land - e) * 1.2)) { jump = true; A.tick = 0.35; A.commit = 0.7; A.cdir = dir; A.cx = ch.x + dir * land; }
            else if (e < 16) { mx = -dir; A.wander = 0.45; A.wdir = -dir; }
          }
          continue;
        }
      }
      const need = 24 + Math.max(0, ch.vx * dir) * (ice ? 0.9 : 0.26);
      if (careful && e < need && (mx === dir || ch.vx * dir > 50)) mx = -dir;
    }
  } else if (below != null && (A.commit <= 0 || (ch.x - A.cx) * A.cdir > -6)) {
    // in the air over floor (or arriving on the far side of a gap): do not sail off the other end
    if (safeY(ch.x + ch.vx * 0.3, ch.y - 24) == null && Math.abs(ch.vx) > 40) mx = -Math.sign(ch.vx);
  }
  // a step up in the way (stairs, a platform riding higher): hop onto it
  if (mx && ch.onGround && !jump) { const gy = safeY(ch.x + mx * 30, ch.y - 110), feet = ch.y + R; if (gy != null && gy < feet - 10 && gy > feet - 92 && Math.random() < 0.8) jump = true; }
  for (const s of solids) {
    if (!s.hazard || !s.alive) continue;
    const hx = s.type === "circ" ? s.x : s.x + s.w / 2, hy = s.type === "circ" ? s.y : s.y + s.h / 2, hr = s.type === "circ" ? s.r : Math.max(s.w, s.h) / 2;
    const dx = hx - ch.x, dy = hy - ch.y;
    if (Math.abs(dx) < hr + R + 50 && dy < -20 && dy > -200) jump = false;
    if (mx && dx * mx > 0 && Math.abs(dx) < hr + R + 40 && Math.abs(dy) < hr + R + 30) mx = -mx;
  }
  A.stT += el;
  if (Math.abs(ch.x - A.sx) > 30) { A.sx = ch.x; A.stT = 0; }
  if (A.stT > 2.5 && (!tg || td > 90)) { A.wander = 0.6; A.wdir = choose([-1, 1]); mx = A.wdir; jump = ch.onGround; A.stT = 0; }
  A.mx = mx;
  if (jump) A.jumpT = rand(0.12, 0.3);
  return { mx, up: jump || A.jumpT > 0, heavy: A.heavyT > 0 };
}

// ---------- physics ----------
function setContact(ch, nx, ny, other) {
  if (ny < 0.35) { ch.contact = 0.09; ch.cnx = nx; ch.cny = ny; ch.cOther = other; }
}
function hitSolid(ch, s) {
  let nx, ny, pen, px, py;
  if (s.type === "box") {
    px = clamp(ch.x, s.x, s.x + s.w); py = clamp(ch.y, s.y, s.y + s.h);
    const dx = ch.x - px, dy = ch.y - py, d2 = dx * dx + dy * dy;
    if (d2 >= R * R) return;
    if (d2 > 0.0001) { const d = Math.sqrt(d2); nx = dx / d; ny = dy / d; pen = R - d; }
    else {
      const l = ch.x - s.x, r = s.x + s.w - ch.x, t = ch.y - s.y, b = s.y + s.h - ch.y, m = Math.min(l, r, t, b);
      nx = 0; ny = 0;
      if (m === t) ny = -1; else if (m === l) nx = -1; else if (m === r) nx = 1; else ny = 1;
      pen = m + R;
    }
  } else {
    let RR;
    if (s.type === "circ") { px = s.x; py = s.y; RR = R + s.r; }
    else {
      const dx = s.bx - s.ax, dy = s.by - s.ay, l2 = dx * dx + dy * dy, t = l2 ? clamp(((ch.x - s.ax) * dx + (ch.y - s.ay) * dy) / l2, 0, 1) : 0;
      px = s.ax + dx * t; py = s.ay + dy * t; RR = R + s.r;
    }
    nx = ch.x - px; ny = ch.y - py;
    const d = Math.hypot(nx, ny);
    if (d >= RR) return;
    if (d < 0.001) { nx = 0; ny = -1; pen = RR; } else { nx /= d; ny /= d; pen = RR - d; }
  }
  if (s.hazard) { if (pen > 3) ch.zap = true; return; }
  ch.x += nx * pen; ch.y += ny * pen;
  let svx = s.vx, svy = s.vy;
  if (s.type === "cap" && s.av) { svx -= s.av * (py - s.cy); svy += s.av * (px - s.cx); }
  const vn = (ch.vx - svx) * nx + (ch.vy - svy) * ny;
  if (vn < 0) {
    if (s.bouncy) {
      const out = Math.max(-vn * 1.15, 430);
      ch.vx += nx * (out - vn); ch.vy += ny * (out - vn) - 50;
      ch.sq = 1; ch.sqa = Math.atan2(ny, nx); s.pop = 1;
      hooks.ev("bounce", { ch, x: ch.x - nx * R, y: ch.y - ny * R });
    } else {
      const e = -vn > 260 ? (ch.stun > 0 ? 0.45 : 0.16) : 0;
      if (-vn > 420) { ch.sq = Math.min(1, -vn / 900); ch.sqa = Math.atan2(ny, nx); hooks.ev("land", { ch, hard: -vn > 700 }); }
      ch.vx -= (1 + e) * vn * nx; ch.vy -= (1 + e) * vn * ny;
    }
  }
  if (ny < -0.5 && !s.bouncy) { ch.onGround = true; ch.ground = s; ch.gvx = svx + (s.conv || 0); }
  setContact(ch, nx, ny, null);
}
function stepChar(ch, inp, dt) {
  ch.heavy = !!inp.heavy;
  if (ch.heavy && !ch.wasHeavy) { ch.heavyAt = S.fightT; hooks.ev("heavy", ch); }
  ch.wasHeavy = ch.heavy;
  ch.mass = ch.heavy ? (ch.perk === "heavy" ? 4.2 : 3) : 1;
  ch.stun -= dt; ch.contact -= dt; ch.jumpCd -= dt;
  const onG = ch.onGround, ice = onG && ch.ground && ch.ground.ice, st = ch.stun > 0, quick = ch.perk === "quick" ? 1.16 : 1;
  const maxSp = (ch.heavy ? 150 : 285) * quick;
  let acc = (onG ? (ice ? 420 : 2200) : 1050) * quick;
  if (st) acc *= 0.35;
  if (ch.heavy) acc *= 0.7;
  let rvx = ch.vx - (onG ? ch.gvx : 0);
  if (inp.mx) {
    ch.face = inp.mx;
    if (rvx * inp.mx < maxSp) rvx = inp.mx > 0 ? Math.min(maxSp, rvx + acc * dt) : Math.max(-maxSp, rvx - acc * dt);
  }
  if (onG && (!inp.mx || Math.abs(rvx) > maxSp)) {
    const f = (ice ? 80 : st ? 380 : ch.heavy ? 2400 : 1500) * dt;
    rvx = Math.abs(rvx) <= f ? 0 : rvx - Math.sign(rvx) * f;
  }
  ch.vx = rvx + (onG ? ch.gvx : 0);
  ch.vy += (ch.heavy ? 2500 : 1750) * dt;
  if (onG) ch.airJumps = ch.perk === "double" ? 1 : 0;
  // jump: off the floor, off a wall (kicks you away from it), or off another character's head
  if (inp.up && ch.jumpCd <= 0) {
    const J = ch.heavy ? 380 : 615;
    if (ch.contact > 0 && ch.cny < 0.35) {
      if (ch.cny < -0.5) ch.vy = -J;
      else { ch.vx = ch.cnx * 310 + ch.vx * 0.3; ch.vy = -J * 0.9; }
      const o = ch.cOther;
      if (o && o.alive) { const k = Math.min(1.2, ch.mass / o.mass) * 0.5; o.vx -= ch.cnx * J * k * 0.6; o.vy -= ch.cny * J * k; }
      ch.contact = 0; ch.jumpCd = 0.16; ch.jumpHeld = true; ch.sq = -0.6; ch.sqa = Math.PI / 2;
      hooks.ev("jump", ch);
    } else if (ch.airJumps > 0 && !ch.heavy && !ch.upPrev) {
      ch.airJumps--; ch.vy = -560; ch.jumpCd = 0.16; ch.jumpHeld = true; ch.sq = -0.6; ch.sqa = Math.PI / 2;
      hooks.ev("airjump", ch);
    }
  }
  if (ch.jumpHeld && (!inp.up || ch.vy >= 0)) { if (!inp.up && ch.vy < -220) ch.vy *= 0.55; ch.jumpHeld = false; }
  ch.upPrev = !!inp.up;
  const sp = Math.hypot(ch.vx, ch.vy);
  if (sp > 1200) { ch.vx *= 1200 / sp; ch.vy *= 1200 / sp; }
  ch.x += ch.vx * dt; ch.y += ch.vy * dt;
  ch.onGround = false; ch.ground = null;
  for (const s of S.arena.solids) if (s.alive) hitSolid(ch, s);
  ch.sq *= 1 - 9 * dt;
}
function bumpPairs() {
  const C = S.chars;
  for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
    const a = C[i], b = C[j];
    if (!a.alive || !b.alive) continue;
    let nx = b.x - a.x, ny = b.y - a.y;
    const d2 = nx * nx + ny * ny;
    if (d2 >= 4 * R * R) continue;
    let d = Math.sqrt(d2);
    if (d < 0.01) { nx = 1; ny = 0; d = 0.01; } else { nx /= d; ny /= d; }
    const ia = 1 / a.mass, ib = 1 / b.mass, pen = 2 * R - d;
    a.x -= nx * pen * (ia / (ia + ib)); a.y -= ny * pen * (ia / (ia + ib));
    b.x += nx * pen * (ib / (ia + ib)); b.y += ny * pen * (ib / (ia + ib));
    setContact(a, -nx, -ny, b); setContact(b, nx, ny, a);
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn >= 0) continue;
    const sp = -vn;
    if (sp < 70) { const jn = sp / (ia + ib); a.vx -= nx * jn * ia; a.vy -= ny * jn * ia; b.vx += nx * jn * ib; b.vy += ny * jn * ib; continue; }
    // a real elastic bump: the impulse splits by mass, so going heavy at the moment of impact sends the other one flying
    const va = a.vx * nx + a.vy * ny, vb = -(b.vx * nx + b.vy * ny);
    let perfect = null;
    if (S.phase === "fight") {
      if (a.heavy && !b.heavy && S.fightT - a.heavyAt < 0.17 && va > 150) perfect = a;
      else if (b.heavy && !a.heavy && S.fightT - b.heavyAt < 0.17 && vb > 150) perfect = b;
    }
    const jn = ((1.6 * sp + 40) * S.kb * (perfect ? 1.2 : 1)) / (ia + ib);
    a.vx -= nx * jn * ia; a.vy -= ny * jn * ia; b.vx += nx * jn * ib; b.vy += ny * jn * ib;
    // how fast each one leaves the bump decides the launch: a small bump is easy to walk off, a big one sends you sliding
    let top = 0;
    for (const [x, dv, vin, sx] of [[a, jn * ia, va, -1], [b, jn * ib, vb, 1]]) {
      const vout = dv - Math.max(0, vin);
      if (Math.abs(ny) < 0.6) x.vy -= clamp(vout * 0.22, 0, 150);
      x.stun = Math.max(x.stun, clamp((vout - 220) / 600, 0, 0.5));
      if (vout > 300) x.hurtT = 0.4;
      x.launch = vout; top = Math.max(top, vout);
    }
    const pow = clamp(top / 600, 0.2, 1);
    a.sq = b.sq = pow; a.sqa = b.sqa = Math.atan2(ny, nx);
    a.lastHit = b; b.lastHit = a; a.hitT = b.hitT = S.fightT;
    hooks.ev("bump", { a, b, x: a.x + nx * R, y: a.y + ny * R, pow, perfect, dv: top });
  }
}
function knockOut(ch, why) {
  ch.alive = false; ch.koT = S.fightT;
  const by = ch.lastHit && ch.lastHit.alive && S.fightT - ch.hitT < 3 ? ch.lastHit : null;
  if (by) { by.happyT = 1.3; by.hurtT = 0; by.kos++; }
  S.koLog.push([S.arena.name, ch.name, Math.round(S.fightT * 10) / 10, by ? "bumped" : why === "zap" ? "zapped" : why === "tide" ? "tide" : "fell", why]);
  hooks.ev("ko", { ch, by, why, left: S.chars.filter((c) => c.alive).length });
}
function endRound(w) {
  S.winner = w; S.phase = "end"; S.phT = 0;
  S.log.push([S.arena.name, Math.round(S.fightT * 10) / 10, w ? w.name : "draw"]);
  if (w) { w.happyT = 2.4; w.wins++; if (w.wins >= S.cfg.target) S.champ = w; }
  S.round++;
  if (!S.champ) S.nextMap = pickMap();
  hooks.ev("roundEnd", { w });
}

/** One 60 Hz tick. Two physics substeps so fast bumps do not tunnel. */
export function step(dt) {
  S.phT += dt;
  if (S.phase === "over") return;
  const fighting = S.phase === "fight", active = fighting || S.phase === "end";
  for (const ch of S.chars) { ch.perkPop = Math.max(0, ch.perkPop - dt * 1.5); ch.hurtT -= dt; ch.happyT -= dt; }
  const h = dt / 2;
  for (let k = 0; k < 2; k++) {
    if (fighting) { S.arena.t += h; S.fightT += h; }
    updateArena(h, fighting);
    for (const ch of S.chars) {
      if (!ch.alive) continue;
      if (k === 0) ch.inp = active ? (ch.human >= 0 && !S.auto ? hooks.input(ch) : think(ch, dt)) : IDLE;
      stepChar(ch, ch.inp, h);
    }
    bumpPairs();
  }
  if (S.phase === "intro") { if (S.phT >= S.introLen) { S.phase = "fight"; S.phT = 0; hooks.ev("go"); } return; }
  if (S.phase === "end") {
    if (S.phT >= 1.3) { if (S.champ) { S.phase = "over"; hooks.ev("match", { champ: S.champ }); } else startRound(); }
    return;
  }
  // fight
  if (S.fightT > 14) { S.kb = 1 + (S.fightT - 14) * 0.08; if (!S.sudden) { S.sudden = true; hooks.ev("sudden"); } }
  if (S.fightT > 22) { S.tide = H + 70 - (S.fightT - 22) * 26; if (!S.tideSaid) { S.tideSaid = true; hooks.ev("tide"); } }
  for (const ch of S.chars) {
    if (!ch.alive) continue;
    if (!Number.isFinite(ch.x + ch.y + ch.vx + ch.vy)) { S.nan = (S.nan || 0) + 1; ch.x = W / 2; ch.y = -50; ch.vx = ch.vy = 0; }
    if (ch.zap) knockOut(ch, "zap");
    else if (ch.y > H + R + 30 || ch.x < -R - 40 || ch.x > W + R + 40) knockOut(ch, "fell");
    else if (ch.y + R * 0.4 > S.tide) knockOut(ch, "tide");
  }
  const left = S.chars.filter((ch) => ch.alive);
  if (left.length <= 1) {
    let w = left[0];
    if (!w) { const last = [...S.chars].sort((a, b) => b.koT - a.koT); w = last.length > 1 && last[0].koT - last[1].koT > 0.05 ? last[0] : null; }
    endRound(w || null);
  } else if (S.fightT > 60) endRound(null);
}
