// Bump Arena maps. Every map is our own layout, built from a few physics pieces:
//   box (flat slab or tower), cap (a rounded plank at any angle: slopes, see-saws, spinners), orb (a round platform).
// Flags: ice, bouncy, hazard (touch it and you are out), crumble (falls after you stand on it, grows back),
//        wall (computer players do not treat its top as floor), conv (belt speed), seesaw, upd(s, t) for moving pieces.
// Pure data and math: no DOM, so the same file runs in the test harness.
const base = () => ({ vx: 0, vy: 0, av: 0, alive: true });
export const box = (x, y, w, h, o = {}) => ({ type: "box", x, y, w, h, ...base(), ...o });
export const cap = (cx, cy, len, a, r, o = {}) => ({ type: "cap", cx, cy, len, a, r, ax: cx - len, ay: cy, bx: cx + len, by: cy, ...base(), ...o });
export const seg = (ax, ay, bx, by, r, o = {}) => cap((ax + bx) / 2, (ay + by) / 2, Math.hypot(bx - ax, by - ay) / 2, Math.atan2(by - ay, bx - ax), r, o);
export const orb = (x, y, r, o = {}) => ({ type: "circ", x, y, r, ...base(), ...o });
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const row = (a, b, n = 6) => Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1)));

export const MAPS = [
  { name: "Home Slab", sky: ["#c7e9ff", "#ffe4f1"], build: () => ({ solids: [box(170, 385, 620, 44)], spawns: row(240, 720) }) },

  { name: "Tilt Board", sky: ["#d9f7e8", "#fff3c9"], build: () => ({
    solids: [cap(480, 392, 300, 0, 14, { seesaw: { k: 0.0036, max: 0.3 }, skin: "wood" })], spawns: row(250, 710) }) },

  { name: "Twin Pills", sky: ["#ffe1d2", "#fff5d6"], build: () => ({
    solids: [cap(282, 398, 150, 0, 18), cap(678, 398, 150, 0, 18), cap(480, 436, 24, 0, 13, { skin: "wood" })],
    spawns: [180, 280, 380, 580, 680, 780] }) },

  { name: "Ferry Lanes", sky: ["#dcd9ff", "#ffe4f1"], build: () => ({
    solids: [
      box(150, 392, 200, 34, { skin: "violet", upd(s, t) { s.x = 150 + Math.sin(t * 0.8) * 78; } }),
      box(380, 334, 200, 34, { skin: "violet", upd(s, t) { s.y = 334 + Math.sin(t * 1.1) * 44; } }),
      box(610, 392, 200, 34, { skin: "violet", upd(s, t) { s.x = 610 - Math.sin(t * 0.8) * 78; } }),
    ], spawns: [205, 290, 440, 520, 670, 755] }) },

  { name: "The Dish", sky: ["#c9f2f0", "#f5ffd9"], build: () => {
    const n = 12, pts = [], solids = [];
    for (let k = 0; k <= n; k++) { const u = (k / n) * 2 - 1; pts.push([480 + u * 305, 408 - 44 * u ** 4]); }
    for (let k = 0; k < n; k++) solids.push(seg(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1], 13, { skin: "teal" }));
    return { solids, spawns: row(310, 650) };
  } },

  { name: "Frost Deck", sky: ["#cfe8ff", "#f3f9ff"], build: () => ({
    solids: [box(150, 385, 660, 44, { ice: true }), orb(480, 404, 44, { skin: "rock" })], spawns: [220, 300, 380, 580, 660, 740] }) },

  { name: "Twin Towers", sky: ["#ffd9ec", "#fff0d9"], build: () => ({
    solids: [box(150, 374, 262, 260, { skin: "violet" }), box(548, 374, 262, 260, { skin: "violet" })], spawns: [200, 280, 360, 600, 680, 760] }) },

  { name: "Windmill", sky: ["#d5e3ff", "#e9fbe5"], build: () => ({
    solids: [box(190, 420, 580, 44), cap(480, 246, 112, 0, 11, { skin: "wood", hub: true, upd(s, t) { s.a = t * 1.05; } })],
    spawns: row(250, 710), spawnFrom: 300 }) },

  { name: "Bumper Hall", sky: ["#ffe0f3", "#e3e9ff"], build: () => ({
    solids: [box(250, 390, 460, 44, { skin: "indigo" }), box(92, 150, 28, 300, { bouncy: true, wall: true }), box(840, 150, 28, 300, { bouncy: true, wall: true }),
      orb(480, 196, 26, { bouncy: true, wall: true })],
    spawns: row(300, 660) }) },

  { name: "Crumble Row", sky: ["#fff0c9", "#ffdfd2"], build: () => {
    const solids = [box(112, 385, 60, 40), box(788, 385, 60, 40)];
    for (let k = 0; k < 10; k++) solids.push(box(172 + k * 61.6, 385, 61.6, 40, { crumble: true, stood: 0, fall: 0, back: 0, k }));
    return { solids, spawns: row(230, 730) };
  } },

  { name: "Spike Gap", sky: ["#ffe1e1", "#fff3d6"], build: () => ({
    solids: [box(140, 385, 280, 44), box(540, 385, 280, 44), orb(480, 452, 30, { hazard: true })], spawns: [200, 280, 360, 600, 680, 760] }) },

  { name: "Moonlets", sky: ["#d9d4ff", "#ffe9f5"], build: () => ({
    solids: [orb(480, 520, 180, { skin: "rock" }), orb(168, 462, 96, { skin: "rock" }), orb(792, 462, 96, { skin: "rock" })],
    spawns: [140, 196, 420, 540, 764, 820] }) },

  { name: "Rooftop", sky: ["#ffe7cf", "#fdf3ff"], build: () => ({
    solids: [seg(150, 408, 480, 346, 14, { skin: "brick" }), seg(480, 346, 810, 408, 14, { skin: "brick" })], spawns: row(250, 710) }) },

  { name: "Spring Gap", sky: ["#d6f5ff", "#f1ffe0"], build: () => ({
    solids: [box(140, 385, 252, 44), box(568, 385, 252, 44), cap(480, 474, 62, 0, 12, { bouncy: true })], spawns: [190, 260, 330, 630, 700, 770] }) },

  { name: "Belt Line", sky: ["#d5e3ff", "#e9fbe5"], build: () => ({
    solids: [box(160, 385, 640, 44, { conv: 0, dir: 1, belt: true })], spawns: row(250, 710),
    upd(A, dt, fighting) {
      const s = A.solids[0], k = Math.floor(A.t / 5) % 2 ? -1 : 1;
      if (s.dir !== k) { s.dir = k; A.flip = true; }
      const want = fighting && A.t > 1 ? k * 95 : 0;
      s.conv += clamp(want - s.conv, -170 * dt, 170 * dt);
    } }) },

  { name: "Zap Drones", sky: ["#e2dcff", "#d9f3ff"], build: () => ({
    solids: [box(160, 385, 640, 44, { skin: "indigo" }),
      orb(300, 250, 16, { hazard: true, drone: true, hx: 300, upd(s, t) { s.x = 300 + Math.sin(t * 0.9) * 120; } }),
      orb(660, 250, 16, { hazard: true, drone: true, hx: 660, upd(s, t) { s.x = 660 - Math.sin(t * 0.9) * 120; } })],
    spawns: row(250, 710) }) },

  { name: "Stairway", sky: ["#d9f7e8", "#e6ecff"], build: () => ({
    solids: [cap(232, 318, 84, 0, 15), cap(410, 362, 84, 0, 15), cap(588, 406, 84, 0, 15), cap(766, 450, 84, 0, 15)],
    spawns: [200, 264, 410, 588, 734, 798] }) },

  { name: "Carousel", sky: ["#ffe0f3", "#fff6d6"], build: () => {
    const solids = [cap(480, 374, 66, 0, 17, { skin: "wood" })];
    for (let k = 0; k < 3; k++) solids.push(box(0, 0, 176, 30, { skin: "violet", upd(s, t) { const a = t * 0.3 + (k * Math.PI * 2) / 3 + Math.PI; s.x = 480 + Math.cos(a) * 200 - 88; s.y = 350 + Math.sin(a) * 110 - 15; } }));
    return { solids, spawns: [240, 300, 455, 480, 560, 620] };
  } },

  { name: "Shrink Deck", sky: ["#ffe1d2", "#fff5d6"], build: () => ({
    solids: [box(150, 385, 660, 44, { skin: "coral", noVel: true, upd(s, t) { const w = lerp(660, 200, clamp((t - 3) / 20, 0, 1)); s.x = 480 - w / 2; s.w = w; } })],
    spawns: row(240, 720) }) },

  { name: "Double Tilt", sky: ["#e0f7ff", "#ffeedd"], build: () => ({
    solids: [cap(292, 392, 146, 0, 14, { seesaw: { k: 0.008, max: 0.3 }, skin: "wood" }), cap(668, 392, 146, 0, 14, { seesaw: { k: 0.008, max: 0.3 }, skin: "wood" }),
      cap(480, 486, 34, 0, 11, { bouncy: true })],
    spawns: [200, 292, 384, 576, 668, 760] }) },
];
