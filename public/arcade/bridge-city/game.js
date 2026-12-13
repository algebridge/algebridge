// Bridge City: an open-city RPG. Archie arrives with one scooter and builds a small business empire.
// Walk or drive anything you own, take jobs from the map, add up the pay while you drive, buy your way up.
import * as THREE from "../vendor/three.module.min.js";
import { createGame, math, sfx, buildArchie3D, clamp, lerp } from "../kit/kit.js";
import { buildCity, DISTRICTS, district } from "./city.js";
import { VEH, buildVehicle, makeState, drive } from "./vehicles.js";
import { createLife } from "./life.js";
import { MISSIONS, createMissions, KIND, KIND_COLOR, checkMath } from "./missions.js";
import { createUI } from "./ui.js";
import { createShop, UPG, OUTFITS } from "./shop.js";
import { Batch } from "./geom.js";
import { cloudCards, glossy } from "./look.js";
import { createFilm } from "./film.js";

const g = createGame({
  slug: "bridge-city",
  title: "Bridge City",
  tagline: "One scooter, one island. Build your business.",
  how: ["Walk or drive anywhere. Take jobs from the map. Buy vehicles and businesses."],
  controls: [{ keys: "WASD", does: "Move or drive" }, { keys: "E", does: "Get in, take a car, start jobs" }, { keys: "Space", does: "Jump or drift" }, { keys: "Shift", does: "Run or boost" }, { keys: "B", does: "Shop" }, { keys: "Q", does: "Map" }],
  aspect: 16 / 9,
  bg: "#8fd0ff",
  instant: true,
  prompt: "Press any key to hit the streets",
});
const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
const wrap = (a) => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a; };

// ---------- renderer ----------
let W = 960, H = 540, DPR = 1, renderer = null;
const Q = { level: 0, dprCap: 1.5 };
const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.6, 1400);
const applySize = () => {
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(DPR, Q.dprCap));
  renderer.setSize(W, H, false);
  camera.aspect = W / H;
  camera.updateProjectionMatrix();
};
const canvas = g.canvas3d((w, h, dpr) => { W = w; H = h; DPR = dpr; applySize(); });
renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
const film = createFilm(renderer);
applySize();

const scene = new THREE.Scene();
scene.fog = new THREE.Fog("#cfe9ff", 170, 640);
// a warm key light and a cool fill, so every shape has a light side and a blue shade side
const hemi = new THREE.HemisphereLight("#cfe4ff", "#a8977e", 1.3);
const sun = new THREE.DirectionalLight("#fff0d2", 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -92, right: 92, top: 92, bottom: -92, near: 10, far: 430 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.07;
scene.add(hemi, sun, sun.target);
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, fog: false, depthWrite: false, toneMapped: false,
  uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sunCol: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, night: { value: 0 }, tCloud: { value: null }, cloudOn: { value: 0 }, cloudTint: { value: new THREE.Color("#ffffff") }, cloudDrift: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `varying vec3 vD; uniform vec3 top, low, sunCol, sunDir, cloudTint; uniform float night, cloudOn, cloudDrift; uniform sampler2D tCloud;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0);
      // haze at the horizon, a clear band above it, deep color overhead
      vec3 mid = mix(low, top, 0.62);
      vec3 c = mix(low, mid, smoothstep(0.0, 0.2, h));
      c = mix(c, top, smoothstep(0.1, 0.7, h));
      float s = max(dot(d, sunDir), 0.0);
      float day = 1.0 - night;
      // the sun: a soft disc, a tight glow and a wide warm scatter near it
      vec3 sunL = sunCol * (smoothstep(0.99915, 0.9996, s) * 1.6 + pow(s, 420.0) * 0.55 + pow(s, 40.0) * 0.2 + pow(s, 6.0) * 0.1);
      // the moon: a pale crisp disc with a thin halo
      float md = smoothstep(0.99905, 0.9993, s);
      vec3 q = d - sunDir;
      float spots = smoothstep(0.011, 0.006, length(q.xy - vec2(0.012, 0.006))) * 0.16 + smoothstep(0.008, 0.004, length(q.xy + vec2(0.014, 0.010))) * 0.12;
      vec3 moonL = vec3(0.93, 0.95, 1.0) * md * (1.0 - spots) + sunCol * (pow(s, 300.0) * 0.3 + pow(s, 24.0) * 0.1);
      // a painted bank of clouds along the horizon, twice around: its color is the top half of the strip, its cover the bottom half
      float ca = 0.0;
      if (cloudOn > 0.5) {
        float cv = clamp((asin(clamp(d.y, -1.0, 1.0)) + 0.03) / 0.27, 0.0, 1.0) * 0.494 + 0.003;
        vec2 cu = vec2(atan(d.z, d.x) / 3.14159265 + cloudDrift, cv);
        ca = texture2D(tCloud, cu).g;
        vec3 cc = texture2D(tCloud, cu + vec2(0.0, 0.5)).rgb * cloudTint + sunCol * pow(s, 10.0) * 0.3 * day;
        // the bases sink into the haze, the tops stand clear
        c = mix(c, mix(low, cc, 0.3 + 0.7 * smoothstep(-0.02, 0.14, d.y)), ca);
      }
      c += mix(sunL, moonL, night) * (1.0 - 0.65 * ca);
      if (night > 0.02 && d.y > 0.0) {
        vec2 p = d.xz / (0.4 + d.y) * 46.0; vec2 ip = floor(p), fp = fract(p) - 0.5;
        float r = hash(ip); vec2 o = vec2(hash(ip + 3.1), hash(ip + 7.7)) - 0.5;
        float st = smoothstep(0.1 + 0.07 * hash(ip + 5.5), 0.0, length(fp - o * 0.7)) * step(0.72, r);
        c += vec3(0.9, 0.95, 1.0) * st * night * (0.35 + 0.65 * hash(ip + 1.3)) * smoothstep(0.03, 0.3, d.y) * (1.0 - md) * (1.0 - ca);
      }
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), skyMat);
sky.renderOrder = -10; sky.frustumCulled = false;
sky.onBeforeRender = () => { skyMat.uniforms.cloudDrift.value = (performance.now() * 0.0000006) % 2; };
scene.add(sky);

// ---------- the city ----------
const world = buildCity(scene);
const life = createLife(scene, world);
const ui = createUI(g, world);
const wheel = new THREE.Mesh(world.wheelGeo, new THREE.MeshLambertMaterial({ vertexColors: true }));
wheel.position.set(...world.wheelPos); wheel.castShadow = true;
scene.add(wheel);
const beacons = [world.mastTop, world.lightTop].map((p, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(i ? 1.1 : 0.5, 8, 6), new THREE.MeshBasicMaterial({ color: i ? "#fff3b0" : "#ff4d4d" })); m.position.set(...p); scene.add(m); return m; });
// clouds: soft heaps with flat shaded bellies, drifting slowly
{
  const b = new Batch(), r = math.rng(5);
  for (let i = 0; i < 20; i++) {
    const x = (r() - 0.5) * 1500, z = (r() - 0.5) * 1300, y = 125 + r() * 70, big = 0.8 + r() * 0.9, n = 5 + Math.floor(r() * 3);
    for (let k = 0; k < n; k++) {
      const t = k / (n - 1) - 0.5, rad = (15 - Math.abs(t) * 13 + r() * 5) * big;
      b.ball(x + t * 50 * big + r() * 6, y + rad * 0.28 + r() * 3, z + (r() - 0.5) * 18 * big, rad, "#ffffff", 8, 5, 0.6, "#c3d2e8");
    }
  }
  const m = new THREE.Mesh(b.build(), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, opacity: 0.94, toneMapped: false }));
  m.onBeforeRender = () => { m.position.x = Math.sin(performance.now() * 0.000012) * 120; };
  scene.add(m);
  world.clouds = m;
}
world.art.then((art) => {
  if (art.clouds) { skyMat.uniforms.tCloud.value = art.clouds; skyMat.uniforms.cloudOn.value = 1; }
  if (art.puffs) { // painted clouds take over from the coded heaps, which stay as the fallback and still hold the tint
    const cards = cloudCards(art.puffs, world.clouds.material.color);
    cards.onBeforeRender = () => { cards.position.x = Math.sin(performance.now() * 0.000012) * 120; };
    world.clouds.visible = false;
    scene.add(cards);
  }
});

// ---------- day to dusk ----------
const DAY = 360;
// time of day, sky top, horizon haze, key light, key and fill strength, night 0..1, light height in degrees,
// fog near and far, fill sky color, fill ground color, cloud tint
const KEYS = [
  [0.0, "#3f93ea", "#cfe7fb", "#fff0d6", 2.5, 1.25, 0, 34, 170, 640, "#cfe4ff", "#a8977e", "#ffffff"],
  [0.34, "#2f80e2", "#c8e4fb", "#fff6e6", 2.75, 1.3, 0, 60, 190, 680, "#cfe4ff", "#a8977e", "#ffffff"],
  [0.58, "#3a84dc", "#f3e2c8", "#ffe2b0", 2.5, 1.2, 0, 32, 170, 620, "#d3e2ff", "#b09a7c", "#fff6e8"],
  [0.7, "#4f7fd0", "#ffc98f", "#ffb469", 2.3, 1.05, 0.08, 15, 150, 560, "#c9d0ff", "#b8936c", "#ffd9b8"],
  [0.78, "#4a55ad", "#ff9463", "#ff7e45", 1.5, 0.9, 0.5, 6, 130, 500, "#a9a8f0", "#a67c6a", "#ff9f8a"],
  [0.83, "#1d2a66", "#a2607e", "#8f86e8", 0.55, 0.8, 1, 5, 110, 440, "#7f8fe0", "#5c5a80", "#6d5f95"],
  [0.88, "#0b1436", "#2f3f7a", "#a9bcff", 0.95, 0.85, 1, 30, 100, 420, "#6f86e0", "#3e4a78", "#3a4674"],
  [0.95, "#0b1436", "#2f3f7a", "#a9bcff", 0.95, 0.85, 1, 38, 100, 420, "#6f86e0", "#3e4a78", "#3a4674"],
  [0.98, "#3d5cb0", "#ffb08c", "#ffb89a", 1.2, 0.95, 0.45, 8, 130, 500, "#b6b9f2", "#a08878", "#ffc2b0"],
  [1.0, "#3f93ea", "#cfe7fb", "#fff0d6", 2.5, 1.25, 0, 34, 170, 640, "#cfe4ff", "#a8977e", "#ffffff"],
].map((k) => ({ t: k[0], top: new THREE.Color(k[1]), low: new THREE.Color(k[2]), sun: new THREE.Color(k[3]), si: k[4], ai: k[5], night: k[6], el: k[7], fn: k[8], ff: k[9], hs: new THREE.Color(k[10]), hg: new THREE.Color(k[11]), cl: new THREE.Color(k[12]) }));
const sunDir = new THREE.Vector3();
let nightNow = -1;
function applyLight(tod) {
  let i = 0;
  while (i < KEYS.length - 2 && tod >= KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1], k = clamp((tod - a.t) / (b.t - a.t), 0, 1), U = skyMat.uniforms;
  U.top.value.copy(a.top).lerp(b.top, k);
  U.low.value.copy(a.low).lerp(b.low, k);
  U.sunCol.value.copy(a.sun).lerp(b.sun, k);
  scene.fog.color.copy(U.low.value);
  scene.fog.near = lerp(a.fn, b.fn, k); scene.fog.far = lerp(a.ff, b.ff, k);
  sun.color.copy(U.sunCol.value);
  // the filmic curve eats some light, so both lights run a little hotter than their table values
  sun.intensity = lerp(a.si, b.si, k) * 1.42;
  hemi.intensity = lerp(a.ai, b.ai, k) * 1.18;
  hemi.color.copy(a.hs).lerp(b.hs, k); hemi.groundColor.copy(a.hg).lerp(b.hg, k);
  const el = (lerp(a.el, b.el, k) * Math.PI) / 180;
  sunDir.set(Math.cos(el) * 0.5, Math.sin(el), Math.cos(el) * 0.866).normalize();
  U.sunDir.value.copy(sunDir);
  const night = lerp(a.night, b.night, k);
  U.night.value = night;
  world.clouds.material.color.copy(a.cl).lerp(b.cl, k);
  U.cloudTint.value.copy(world.clouds.material.color);
  if (world.setSky) world.setSky(sunDir, U.sunCol.value, U.top.value, U.low.value, night);
  if (Math.abs(night - nightNow) > 0.01) { nightNow = night; world.setNight(night); }
}

// ---------- save ----------
const fresh = () => ({ cash: 0, total: 0, owned: ["scooter"], up: { speed: 0, grip: 0, tank: 0 }, props: [], outfits: ["classic"], outfit: "classic", done: {}, times: {}, parked: {}, pos: null, tod: 0.22, play: 0, intro: 0 });
const st = fresh(); // one object for the whole session: the job and shop modules hold on to it
function loadState() {
  const s = g.load("state", null), f = fresh();
  for (const key of Object.keys(st)) delete st[key];
  Object.assign(st, f, s && typeof s === "object" ? s : {});
  st.up = { ...f.up, ...(st.up || {}) };
  if (!st.owned.includes("scooter")) st.owned.unshift("scooter");
}
loadState();
g.unlocks([
  { id: "l2", name: "Level 2: Courier", need: 100 }, { id: "l3", name: "Level 3: Driver", need: 300 }, { id: "l4", name: "Level 4: Fleet Owner", need: 600 },
  { id: "l5", name: "Level 5: Shopkeeper", need: 1000 }, { id: "l6", name: "Level 6: Captain", need: 1500 }, { id: "l7", name: "Level 7: Developer", need: 2100 },
  { id: "l8", name: "Level 8: Tycoon", need: 2800 }, { id: "l10", name: "Level 10: Mayor of Bridge City", need: 4500 },
]);
const level = () => Math.floor((1 + Math.sqrt(1 + (4 * g.xp) / 50)) / 2);
const xpLine = () => { const L = level(); return `Level ${L} · ${g.xp} of ${50 * L * (L + 1)} XP${L > 1 ? ` · jobs pay ${Math.round((L - 1) * 5)}% extra` : ""}`; };
let earned = 0, jobsToday = 0, saveT = 0, incomeT = 0;
const hud = () => { g.setScore(earned); g.setHud("Cash", money(st.cash)); g.setHud("Level", level()); };
function addCash(n) { st.cash += n; if (n > 0) { st.total += n; earned += n; } hud(); }

// ---------- Archie ----------
const hero = new THREE.Group();
let archie = null, hat = null;
const hatMat = new THREE.MeshLambertMaterial({ vertexColors: true });
function dress() {
  const o = OUTFITS.find((x) => x.id === st.outfit) || OUTFITS[0];
  if (archie) { hero.remove(archie); archie.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); }
  if (hat) { hero.remove(hat); hat.geometry.dispose(); hat = null; }
  archie = buildArchie3D(THREE, { color: o.color });
  archie.scale.setScalar(1.7);
  hero.add(archie);
  if (o.hat) {
    const b = new Batch();
    if (o.hat === "cap") { b.ball(0, 1.66, 0, 0.36, "#ef4444", 9, 6, 0.62); b.box(0, 1.66, 0.3, 0.5, 0.05, 0.36, "#b91c1c"); }
    if (o.hat === "hard") { b.ball(0, 1.66, 0, 0.4, "#fde047", 9, 6, 0.66); b.cyl(0, 1.64, 0, 0.5, 0.05, 12, "#facc15"); }
    if (o.hat === "captain") { b.cyl(0, 1.7, 0, 0.36, 0.2, 12, "#ffffff", { r2: 0.42 }); b.box(0, 1.7, 0.3, 0.52, 0.04, 0.3, "#1e3a8a"); b.ball(0, 1.82, 0.4, 0.06, "#fbbf24", 5, 4); }
    if (o.hat === "top") { b.cyl(0, 1.7, 0, 0.5, 0.05, 12, "#111827"); b.cyl(0, 1.74, 0, 0.3, 0.52, 12, "#1f2937"); b.cyl(0, 1.78, 0, 0.31, 0.09, 12, "#ef4444"); }
    if (o.hat === "crown") { b.cyl(0, 1.7, 0, 0.32, 0.18, 10, "#fbbf24"); for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283; b.cyl(Math.cos(a) * 0.26, 1.88, Math.sin(a) * 0.26, 0.09, 0.2, 4, "#fde047", { r2: 0 }); } }
    hat = new THREE.Mesh(b.build(), hatMat);
    hat.castShadow = true;
    hero.add(hat);
  }
}
dress();
scene.add(hero);

// ---------- vehicles in the world ----------
const vehMat = glossy(new THREE.MeshLambertMaterial({ vertexColors: true }));
const fleet = {}; // id -> { id, s (state), mesh }
let loaner = null, cur = null, taken = null, takenT = 0;
function makeVeh(id, x, z, h, col) {
  const b = new Batch();
  buildVehicle(b, id, col || VEH[id].color);
  const mesh = new THREE.Mesh(b.build(), vehMat);
  mesh.castShadow = true; mesh.rotation.order = "YXZ";
  if (id === "scooter") mesh.scale.setScalar(1.3);
  scene.add(mesh);
  const s = makeState(id, x, z, h);
  s.y = VEH[id].kind === "boat" ? world.WL + 0.22 : world.groundY(x, z);
  return { id, s, mesh };
}
function placeMesh(v, t = 0) {
  const s = v.s, bob = s.def.kind === "boat" ? Math.sin(t * 2 + s.x) * 0.06 : 0;
  v.mesh.position.set(s.x, s.y + bob, s.z);
  v.mesh.rotation.set(s.pitch, s.h, s.roll);
}
function homeSpot(id, i = 0) {
  if (VEH[id].kind === "boat") { const d = world.DOCKS[0]; return [d.bx, d.bz, d.h]; }
  return [-174.6, -18 + i * 3.4 - (i > 1 ? 30 : 0), 0];
}
function syncFleet() {
  for (const id of Object.keys(fleet)) if (!st.owned.includes(id)) { scene.remove(fleet[id].mesh); fleet[id].mesh.geometry.dispose(); delete fleet[id]; }
  st.owned.forEach((id, i) => {
    const p = st.parked[id] || homeSpot(id, i);
    if (!fleet[id]) fleet[id] = makeVeh(id, p[0], p[1], p[2]);
    else Object.assign(fleet[id].s, { x: p[0], z: p[1], h: p[2], vx: 0, vz: 0, vf: 0, vs: 0, pitch: 0, roll: 0, y: VEH[id].kind === "boat" ? world.WL + 0.22 : world.groundY(p[0], p[1]) });
    placeMesh(fleet[id]);
  });
}
const mods = () => ({ speed: 1 + 0.08 * st.up.speed, grip: 1 + 0.15 * st.up.grip, tank: 0.6 + 0.5 * st.up.tank });

// ---------- player ----------
const P = { mode: "foot", x: 0, y: 0, z: 0, h: 0, sp: 0, vy: 0, ground: true, coy: 0, buf: 0, walk: 0, speed: 0, vx: 0, vz: 0, land: 0 };
const info = { x: 0, y: 0, z: 0, vx: 0, vz: 0, speed: 0, driving: false, boat: false, type: null, perk: null };
function pinfo() {
  info.x = P.x; info.y = P.y; info.z = P.z; info.vx = P.vx; info.vz = P.vz; info.speed = P.speed;
  info.driving = P.mode === "drive"; info.boat = info.driving && cur.s.def.kind === "boat";
  info.type = info.driving ? cur.id : null; info.perk = info.driving && cur !== loaner && cur !== taken ? cur.s.def.perk : null;
  return info;
}
const inBox = (x, y, z, pad) => { const l = world.near(x, z, 1); for (let i = 0; i < l.length; i++) { const b = l[i]; if (x > b.x0 - pad && x < b.x1 + pad && z > b.z0 - pad && z < b.z1 + pad && y < b.y1 - 0.3 && y + 1.6 > b.y0) return true; } return false; };
const standable = (x, z) => world.walkable(x, z) && !inBox(x, world.groundY(x, z), z, 0.4);
function getIn(v) {
  cur = v; P.mode = "drive"; P.sp = 0;
  const ride = v.s.def.ride;
  hero.visible = !!ride;
  sfx.play("power");
  if (st.intro < 1) { st.intro = 1; }
}
function getOut(force) {
  const s = cur.s, fx = Math.sin(s.h), fz = Math.cos(s.h), rx = -fz, rz = fx;
  const tries = [[-rx * 2.2, -rz * 2.2], [rx * 2.2, rz * 2.2], [-fx * 3.4, -fz * 3.4], [fx * 3.4, fz * 3.4]];
  for (let r = 3.5; r <= 10; r += 1.5) for (let a = 0; a < 12; a++) tries.push([Math.cos(a * 0.5236) * r, Math.sin(a * 0.5236) * r]);
  for (const [ox, oz] of tries) if (standable(s.x + ox, s.z + oz)) {
    P.x = s.x + ox; P.z = s.z + oz; P.y = world.groundY(P.x, P.z); P.h = s.h; P.mode = "foot"; P.vy = 0; P.sp = 0;
    s.vx = s.vz = s.vf = s.vs = 0; hero.visible = true; cur = null; sfx.play("land");
    return true;
  }
  if (!force) g.toast(s.def.kind === "boat" ? "Pull up to a pier or the shore" : "No room to get out here", 1400);
  return false;
}
// ---------- taking a car out of traffic ----------
const SHOUTS = ["Hey, that is my car!", "I was driving that!", "Bring it back in one piece!", "Not again!", "My car! I just washed it!", "Careful with the paint!"];
function dropTaken() {
  if (!taken) return;
  if (cur === taken) return;
  for (let i = 0; i < 8; i++) puff(taken.s.x + (Math.random() - 0.5) * 2.4, taken.s.y + 0.6 + Math.random(), taken.s.z + (Math.random() - 0.5) * 2.4, "#e5e7eb", { vy: 1.2, s: 0.5, grow: 1.4, life: 0.5 });
  scene.remove(taken.mesh); taken.mesh.geometry.dispose();
  life.giveBack(taken.src, P);
  taken = null;
}
function takeCar(c) {
  if (taken) { const old = taken; if (cur === old) return; dropTaken(); }
  const v = makeVeh(c.type, c.px, c.pz, c.h, c.col);
  v.src = c;
  v.s.vx = Math.sin(c.h) * c.v * 0.6; v.s.vz = Math.cos(c.h) * c.v * 0.6;
  life.take(c, P);
  taken = v; takenT = 0;
  placeMesh(v);
  getIn(v);
  sfx.play("whoosh");
  g.shake(5, 0.2);
  burst(c.px, c.y + 1.4, c.pz, ["#ffffff", "#fde047"], 10, 5);
  g.toast(SHOUTS[Math.floor(Math.random() * SHOUTS.length)], 1700);
  st.took = (st.took || 0) + 1;
  if (st.took === 1) say(2.2, "It goes back to its owner when you leave it.", 3000);
}
function nearestTraffic() {
  let best = null, bd = 5.4;
  for (let i = 0; i < life.cars.length; i++) { const c = life.cars[i]; if (c.gone) continue; const d = Math.hypot(c.px - P.x, c.pz - P.z); if (d < bd) { bd = d; best = c; } }
  return best;
}
function teleport(x, z, h = P.h) { if (P.mode === "drive") { cur.s.vx = cur.s.vz = 0; hero.visible = true; cur = null; } P.mode = "foot"; P.x = x; P.z = z; P.h = h; P.y = world.groundY(x, z); P.vy = 0; P.sp = 0; camSnap = true; }

// ---------- particles ----------
const FXN = 140;
const fxMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 }), FXN);
fxMesh.frustumCulled = false; fxMesh.count = FXN;
scene.add(fxMesh);
const parts = Array.from({ length: FXN }, () => ({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, s: 1, grow: 0, grav: 0 }));
let fxNext = 0;
const _o = new THREE.Object3D(), _col = new THREE.Color();
_o.scale.setScalar(0); _o.updateMatrix();
for (let i = 0; i < FXN; i++) { fxMesh.setMatrixAt(i, _o.matrix); fxMesh.setColorAt(i, _col.set("#fff")); }
function puff(x, y, z, col, o = {}) {
  const p = parts[fxNext]; fxMesh.setColorAt(fxNext, _col.set(col)); fxMesh.instanceColor.needsUpdate = true;
  fxNext = (fxNext + 1) % FXN;
  p.x = x; p.y = y; p.z = z; p.vx = o.vx || 0; p.vy = o.vy ?? 1; p.vz = o.vz || 0; p.s = o.s || 0.5; p.grow = o.grow ?? 1; p.grav = o.grav || 0; p.life = p.max = o.life || 0.6;
}
function burst(x, y, z, cols, n = 14, sp = 7) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, u = Math.random(); puff(x, y, z, cols[i % cols.length], { vx: Math.cos(a) * sp * (0.4 + u), vz: Math.sin(a) * sp * (0.4 + u), vy: 3 + Math.random() * 6, s: 0.35, grow: -0.3, grav: 16, life: 0.7 + Math.random() * 0.4 }); } }
function stepFx(dt) {
  for (let i = 0; i < FXN; i++) {
    const p = parts[i];
    if (p.life <= 0) continue;
    p.life -= dt; p.vy -= p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s = Math.max(0.01, p.s + p.grow * dt);
    _o.position.set(p.x, p.y, p.z); _o.scale.setScalar(p.life <= 0 ? 0 : p.s * Math.min(1, (p.life / p.max) * 2.5)); _o.updateMatrix();
    fxMesh.setMatrixAt(i, _o.matrix);
  }
  fxMesh.instanceMatrix.needsUpdate = true;
}

// ---------- markers ----------
const ringGeo = new THREE.CylinderGeometry(1, 1, 1, 28, 1, true), gemGeo = new THREE.OctahedronGeometry(1, 0);
const markMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: THREE.DoubleSide, fog: false });
const starts = MISSIONS.map((m) => {
  const grp = new THREE.Group(), c = KIND_COLOR[m.kind];
  const ring = new THREE.Mesh(ringGeo, markMat(c, 0.36)); ring.scale.set(4.6, 1.1, 4.6); ring.position.y = 0.55;
  const gem = new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: c, fog: false })); gem.scale.set(1.1, 1.6, 1.1); gem.position.y = 6;
  const beam = new THREE.Mesh(ringGeo, markMat(c, 0.16)); beam.scale.set(0.7, 60, 0.7); beam.position.y = 30;
  grp.add(ring, gem, beam); grp.position.set(m.start[0], world.groundY(m.start[0], m.start[1]), m.start[1]);
  grp.userData = { gem }; grp.visible = false; scene.add(grp);
  return grp;
});
const goal = new THREE.Group();
{ const ring = new THREE.Mesh(ringGeo, markMat("#ffffff", 0.5)); ring.position.y = 1.5; const beam = new THREE.Mesh(ringGeo, markMat("#ffffff", 0.2)); beam.position.y = 45; goal.add(ring, beam); goal.userData = { ring, beam }; goal.visible = false; scene.add(goal); }
const goal2 = new THREE.Mesh(ringGeo, markMat("#ffffff", 0.18)); goal2.visible = false; scene.add(goal2);
const starMeshes = world.COURSE.stars.map((s) => { const m = new THREE.Mesh(gemGeo, new THREE.MeshBasicMaterial({ color: "#fde047", fog: false })); m.scale.set(0.7, 1, 0.7); m.position.set(...s); m.visible = false; scene.add(m); return m; });
for (const G of world.GARAGES) { const m = new THREE.Mesh(ringGeo, markMat("#60a5fa", 0.35)); m.scale.set(3, 0.5, 3); m.position.set(G.x, world.groundY(G.x, G.z) + 0.3, G.z); scene.add(m); }
const pointer = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.3, 4), new THREE.MeshBasicMaterial({ color: "#f43f5e", fog: false }));
pointer.geometry.rotateX(Math.PI / 2); pointer.visible = false; scene.add(pointer);
const flags = world.PROPS.map((p) => { const b = new Batch(); b.cyl(0, 0, 0, 0.12, 5, 5, "#e5e7eb"); b.box(1.3, 3.4, 0, 2.6, 1.5, 0.08, "#2563eb"); b.box(1.3, 3.9, 0, 2.6, 0.5, 0.1, "#fde047"); const m = new THREE.Mesh(b.build(), hatMat); m.position.set(...p.flag); m.position.y -= 4; m.visible = false; scene.add(m); return m; });
function refreshMarks() {
  MISSIONS.forEach((m, i) => { starts[i].visible = !M.active && M.available(i); });
  world.PROPS.forEach((p, i) => { flags[i].visible = st.props.includes(p.id); });
  const A = M.active;
  starMeshes.forEach((s, i) => { s.visible = !!(A && A.def.kind === "roof" && !A.stars[i].got); });
}

// ---------- missions ----------
const later = [];
const say = (t, text, ms = 2600, tone = "") => later.push({ t: g.time + t, fn: () => g.toast(text, ms, tone) });
const M = createMissions({
  st, world, player: pinfo, level, keys: g.keys, sfx,
  loan(type, x, z, h) {
    if (P.mode === "drive") { cur.s.vx = cur.s.vz = 0; }
    loaner = makeVeh(type, x, z, h);
    hero.visible = true; getIn(loaner); P.x = x; P.z = z; camSnap = true;
  },
  unloan(end) {
    if (!loaner) return;
    const s = loaner.s;
    if (cur === loaner) { if (end && VEH[s.type].kind === "boat") teleport(end[0], end[1], Math.PI); else if (!getOut(true)) teleport(end[0], end[1]); }
    scene.remove(loaner.mesh); loaner.mesh.geometry.dispose(); loaner = null;
  },
  fx(kind, x, y, z, n = 1) {
    const gy = world.groundY(x, z);
    if (kind === "check") { burst(x, gy + 1.5, z, ["#fde047", "#ffffff", "#f59e0b"], 16, 9); sfx.tone(520 + n * 55, 0.09, { type: "square", vol: 0.3 }); sfx.tone(780 + n * 80, 0.16, { type: "square", vol: 0.3, delay: 0.07 }); }
    if (kind === "star") { burst(x, y, z, ["#fde047", "#fff7c2"], 14, 6); sfx.tone(700 + n * 70, 0.08, { type: "square", vol: 0.3 }); sfx.tone(1050 + n * 100, 0.18, { type: "square", vol: 0.3, delay: 0.06 }); starMeshes.forEach((s, i) => { if (M.active && M.active.stars[i].got) s.visible = false; }); }
    if (kind === "snap") { eUsed = true; ui.flash(); sfx.play("click"); sfx.noise(0.08, { freq: 3000, vol: 0.4 }); burst(P.x, P.y + 2, P.z, ["#ffffff"], 8, 4); }
  },
  reward(o) {
    const m = o.def, L = level();
    const mult = (1 + 0.05 * (L - 1)) * (o.first ? 1 : 0.6) * (o.perk ? 1.2 : 1) * (o.medal === "Gold" ? 1.5 : o.medal === "Silver" ? 1.2 : 1);
    const pay = Math.round((m.pay * mult) / 5) * 5, bonus = o.mathRight ? Math.round((m.pay * 0.4) / 5) * 5 : 0, total = pay + bonus + o.tips;
    addCash(total); jobsToday++;
    g.addXp((o.first ? m.xp : Math.round(m.xp * 0.4)) + (o.mathRight ? 15 : 0) + (o.tips ? 15 : 0));
    hud();
    sfx.play("win"); g.slowmo(0.5, 0.5);
    burst(P.x, P.y + 2.4, P.z, ["#10b981", "#fde047", "#ffffff", "#38bdf8"], 30, 10);
    g.toast(`${m.name} done. ${money(total)}`, 2600, "gold");
    const extra = [];
    if (o.medal) extra.push(`${o.medal} time ${o.time.toFixed(1)} s`);
    if (bonus) extra.push(`math bonus ${money(bonus)}`); else if (o.mathAsked) extra.push("no math bonus this time");
    if (o.tips) extra.push(`tips ${money(o.tips)}`);
    if (o.perk) extra.push("right vehicle, 20% extra");
    if (extra.length) { const t = extra.join(" · "); say(0.7, t[0].toUpperCase() + t.slice(1), 2400, bonus || o.tips ? "good" : ""); }
    if (o.first) { say(3.2, m.after, 3600); const nx = MISSIONS[MISSIONS.filter((x) => st.done[x.id]).length + 1]; if (nx && !st.done[nx.id]) say(7, `New job on the map: ${nx.name}`, 2800, "good"); }
    refreshMarks(); routeT = 0; save();
  },
  fail(text) { sfx.play("lose"); g.toast(text, 2400, "bad"); refreshMarks(); routeT = 0; },
});
let eUsed = false;
ui.onAnswer = (i) => M.answer(i);

// ---------- shop ----------
const shop = createShop({
  g, st, world, level, xpLine, available: (i) => M.available(i),
  act: {
    buyVeh(id, price, best) { if (st.cash < price || st.owned.includes(id)) return; addCash(-price); st.owned.push(id); syncFleet(); sfx.play(best ? "win" : "coin"); if (best) g.addXp(20); save(); },
    buyProp(id, price, best) { if (st.cash < price || st.props.includes(id)) return; addCash(-price); st.props.push(id); sfx.play(best ? "win" : "coin"); if (best) g.addXp(20); refreshMarks(); save(); },
    buyUp(k) { const lv = st.up[k], c = UPG[k].cost[lv]; if (lv >= 3 || st.cash < c) return; addCash(-c); st.up[k]++; sfx.play("power"); save(); },
    buyOutfit(id) { const o = OUTFITS.find((x) => x.id === id); if (!o || st.cash < o.price || st.outfits.includes(id)) return; addCash(-o.price); st.outfits.push(id); st.outfit = id; dress(); sfx.play("power"); save(); },
    wear(id) { if (st.outfits.includes(id)) { st.outfit = id; dress(); sfx.play("click"); save(); } },
    drive(id) {
      const v = fleet[id];
      if (!v) return false;
      if (M.active && M.active.def.need === "loan") { g.toast("Finish this job first", 1500); return false; }
      if (VEH[id].kind === "boat") { let d = world.DOCKS[0]; for (const k of world.DOCKS) if (Math.hypot(k.x - P.x, k.z - P.z) < Math.hypot(d.x - P.x, d.z - P.z)) d = k; if (cur === v) return false; Object.assign(v.s, { x: d.bx, z: d.bz, h: d.h, vx: 0, vz: 0 }); placeMesh(v); g.toast(`Your skiff is waiting at the ${d.name}`, 2600, "good"); save(); return true; }
      if (cur === v) return true;
      if (P.mode === "drive" && cur.s.def.kind === "boat") { g.toast("Get to dry land first", 1500); return false; }
      const fx = Math.sin(P.h), fz = Math.cos(P.h);
      let x = P.x, z = P.z;
      if (P.mode === "drive") { x += -fz * 3; z += fx * 3; if (!world.walkable(x, z) || inBox(x, P.y, z, 1.2)) { x = P.x + fz * 3; z = P.z - fx * 3; } if (!world.walkable(x, z) || inBox(x, P.y, z, 1.2)) { g.toast("No room here. Try on the street.", 1600); return false; } cur.s.vx = cur.s.vz = 0; hero.visible = true; }
      else if (inBox(x, P.y, z, 1.3) || P.y > world.groundY(x, z) + 0.6) { g.toast("No room here. Try on the street.", 1600); return false; }
      Object.assign(v.s, { x, z, h: P.h, vx: 0, vz: 0, vf: 0, vs: 0 });
      P.x = x; P.z = z;
      getIn(v);
      return true;
    },
    endDay() { endDay(); },
  },
});
function endDay() {
  if (M.active) M.abandon();
  save();
  g.over({ score: earned, title: "Day done", scoreLabel: "Earned today", lines: [`In the bank: ${money(st.cash)}`, `Jobs today: ${jobsToday} · Level ${level()}`], again: g.coarse ? "Tap for a new day" : "Space for a new day" });
}
// add "End day" to the kit's pause card
g.onPause = (on) => {
  if (!on) return;
  queueMicrotask(() => {
    const card = g.stage.querySelector(".ak-overlay .ak-card");
    if (!card || card.querySelector("[data-b=end]")) return;
    const b = document.createElement("button");
    b.className = "ak-btn ak-ghost"; b.dataset.b = "end"; b.textContent = "End day (bank your score)";
    b.addEventListener("click", (e) => { e.stopPropagation(); g.resume(); endDay(); });
    card.insertBefore(b, card.querySelector("[data-a=quit]"));
  });
};

function save() {
  for (const id of Object.keys(fleet)) { const s = fleet[id].s; st.parked[id] = [Math.round(s.x * 10) / 10, Math.round(s.z * 10) / 10, Math.round(s.h * 100) / 100]; }
  if (P.mode === "foot" && P.ground) st.pos = [Math.round(P.x * 10) / 10, Math.round(P.z * 10) / 10, Math.round(P.h * 100) / 100];
  else if (P.mode === "drive" && cur !== loaner && cur !== taken && cur.s.def.kind !== "boat") st.pos = [Math.round(cur.s.x * 10) / 10, Math.round(cur.s.z * 10) / 10, Math.round(cur.s.h * 100) / 100];
  g.save("state", st);
}

// ---------- camera ----------
let camH = 0, camSnap = true, camFov = 56;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), _v = new THREE.Vector3();
function stepCamera(dt) {
  const driving = P.mode === "drive", s = driving ? cur.s : null;
  const th = driving ? (s.vf < -1 ? camH : s.h) : P.h;
  camH += wrap(th - camH) * (1 - Math.exp(-(driving ? 4.2 : 3.4) * dt));
  let dist = driving ? s.def.cam + P.speed * 0.06 : 6.8, up = driving ? 2.9 + s.def.cam * 0.14 : 3.1;
  let cx, cz, cy;
  for (let k = 0; k < 4; k++) {
    cx = P.x - Math.sin(camH) * dist; cz = P.z - Math.cos(camH) * dist; cy = Math.max(world.groundY(cx, cz) + 1.3, P.y + up, world.WL + 1.2);
    if (!inBox(cx, cy - 1.2, cz, 0.7)) break;
    dist *= 0.68; up += 0.9;
  }
  _v.set(cx, cy, cz);
  if (camSnap) { camPos.copy(_v); camH = th; camSnap = false; } else camPos.lerp(_v, 1 - Math.exp(-9 * dt));
  camLook.set(P.x + Math.sin(camH) * 2.5, P.y + (driving ? 1.3 : 1.6), P.z + Math.cos(camH) * 2.5);
  camFov += ((driving ? 56 + clamp(P.speed / 42, 0, 1) * 13 + (boosting ? 5 : 0) : 54) - camFov) * Math.min(1, 5 * dt);
}
function placeCamera() {
  camera.position.copy(camPos); camera.position.x += g.shakeX * 0.03; camera.position.y += g.shakeY * 0.03;
  camera.lookAt(camLook);
  if (Math.abs(camera.fov - camFov) > 0.05) { camera.fov = camFov; camera.updateProjectionMatrix(); }
  sky.position.copy(camera.position);
  sun.target.position.set(P.x, P.y, P.z); sun.position.set(P.x + sunDir.x * 200, P.y + sunDir.y * 200, P.z + sunDir.z * 200);
  sun.target.updateMatrixWorld();
}

// ---------- start ----------
let routeT = 0, routePath = null, uiT = 0, lastArea = "", boosting = false, skidT = 0, honkT = 0, shopOpen = false, auto = null, landFx = 0;
g.onStart = () => {
  loadState();
  M.active = null;
  if (loaner) { scene.remove(loaner.mesh); loaner.mesh.geometry.dispose(); loaner = null; }
  if (taken) { cur = null; dropTaken(); }
  cur = null; later.length = 0; earned = 0; jobsToday = 0; saveT = 0; incomeT = 0; auto = null;
  syncFleet(); dress();
  // a first arrival stands on the sidewalk (clear of the traffic lane) looking at the scooter and the garage, with the camera out over the street
  const p = st.pos && standable(st.pos[0], st.pos[1]) ? st.pos : standable(world.SPAWN.x - 0.4, world.SPAWN.z + 1) ? [world.SPAWN.x - 0.4, world.SPAWN.z + 1, 0.58] : [world.SPAWN.x, world.SPAWN.z, world.SPAWN.h];
  Object.assign(P, { mode: "foot", x: p[0], z: p[1], h: p[2], y: world.groundY(p[0], p[1]), vy: 0, sp: 0, speed: 0, vx: 0, vz: 0, ground: true });
  // if the day ended in a car, step out beside it instead of standing inside it
  for (const v of Object.values(fleet)) if (Math.hypot(v.s.x - P.x, v.s.z - P.z) < 1.6) for (const sd of [-2.3, 2.3, -3.6, 3.6]) { const x = v.s.x - Math.cos(v.s.h) * -sd, z = v.s.z + Math.sin(v.s.h) * -sd; if (standable(x, z)) { P.x = x; P.z = z; P.y = world.groundY(x, z); P.h = v.s.h; break; } }
  hero.visible = true; camSnap = true; ui.toggleBig(false);
  if (st.tod > 0.7) st.tod = 0.05; // a new day starts in the morning
  hud(); refreshMarks(); routeT = 0; routePath = null; lastArea = "";
  if (!st.total && !Object.keys(st.done).length) { say(0.3, "Welcome to Bridge City. One scooter. Zero dollars.", 3600); }
  else say(0.3, "Good morning, Bridge City.", 2000);
};

// ---------- update ----------
const k = g.keys;
function footStep(dt, turn, mv, run, jump) {
  P.h -= turn * 3.1 * dt;
  const target = mv > 0 ? (run ? 10 : 6.4) : mv < 0 ? -3.4 : 0;
  P.sp += (target - P.sp) * Math.min(1, 14 * dt);
  const fx = Math.sin(P.h), fz = Math.cos(P.h);
  let nx = P.x + fx * P.sp * dt, nz = P.z + fz * P.sp * dt;
  if (!world.walkable(nx, nz)) { if (world.walkable(nx, P.z)) nz = P.z; else if (world.walkable(P.x, nz)) nx = P.x; else { nx = P.x; nz = P.z; } }
  const list = world.near(nx, nz, 1.2);
  for (let i = 0; i < list.length; i++) {
    const b = list[i];
    if (P.y >= b.y1 - 0.45 || P.y + 1.6 < b.y0) continue;
    const qx = clamp(nx, b.x0, b.x1), qz = clamp(nz, b.z0, b.z1);
    let dx = nx - qx, dz = nz - qz, d = Math.hypot(dx, dz);
    if (d >= 0.48) continue;
    if (d < 1e-4) { const l = nx - b.x0, r = b.x1 - nx, t = nz - b.z0, u = b.z1 - nz, m = Math.min(l, r, t, u); if (m === l) nx = b.x0 - 0.48; else if (m === r) nx = b.x1 + 0.48; else if (m === t) nz = b.z0 - 0.48; else nz = b.z1 + 0.48; }
    else { nx = qx + (dx / d) * 0.48; nz = qz + (dz / d) * 0.48; }
  }
  if (world.walkable(nx, nz)) { P.vx = (nx - P.x) / dt; P.vz = (nz - P.z) / dt; P.x = nx; P.z = nz; } else P.vx = P.vz = 0;
  // the floor: ground, deck, or a roof under Archie's feet
  let floor = world.groundY(P.x, P.z);
  const under = world.near(P.x, P.z, 0.6);
  for (let i = 0; i < under.length; i++) { const b = under[i]; if (P.x > b.x0 - 0.25 && P.x < b.x1 + 0.25 && P.z > b.z0 - 0.25 && P.z < b.z1 + 0.25 && b.y1 <= P.y + 0.5 && b.y1 > floor) floor = b.y1; }
  P.buf = jump ? 0.13 : Math.max(0, P.buf - dt);
  if (P.ground) {
    if (floor < P.y - 0.55) { P.ground = false; P.coy = 0.1; } else P.y = floor;
    const pad = world.COURSE.pad;
    if (P.ground && Math.hypot(P.x - pad[0], P.z - pad[2]) < 2.3 && P.y < 1) { P.vy = 17.8; P.ground = false; P.coy = 0; sfx.play("bounce"); sfx.play("whoosh"); burst(P.x, P.y + 0.3, P.z, ["#22d3ee", "#ffffff"], 12, 6); }
  }
  if (P.buf > 0 && (P.ground || P.coy > 0)) { P.vy = 10.8; P.ground = false; P.coy = 0; P.buf = 0; sfx.play("jump"); for (let i = 0; i < 4; i++) puff(P.x, P.y + 0.1, P.z, "#e5e7eb", { vx: (Math.random() - 0.5) * 3, vz: (Math.random() - 0.5) * 3, vy: 0.5, s: 0.25, grow: 0.6, life: 0.3 }); }
  if (!P.ground) {
    P.coy -= dt; P.vy -= 28 * dt; P.y += P.vy * dt;
    if (P.y <= floor && P.vy <= 0) { P.y = floor; P.ground = true; if (P.vy < -9) { sfx.play("land"); landFx = 0.18; } P.vy = 0; }
  }
  P.speed = Math.abs(P.sp);
  P.walk += P.speed * dt * 1.5;
}
function animateHero(dt) {
  if (P.mode === "foot") {
    hero.position.set(P.x, P.y, P.z); hero.rotation.set(0, P.h, 0);
    const sw = Math.sin(P.walk * 2.2), mv = clamp(P.speed / 6, 0, 1);
    landFx = Math.max(0, landFx - dt);
    const sq = landFx > 0 ? 1 - landFx * 1.6 : P.ground ? 1 + Math.abs(sw) * 0.05 * mv : 1.1;
    archie.scale.set(1.7 / Math.sqrt(sq), 1.7 * sq, 1.7 / Math.sqrt(sq));
    archie.position.y = P.ground ? Math.abs(sw) * 0.14 * mv : 0;
    archie.rotation.x = mv * 0.12 * (P.sp < 0 ? -1 : 1); archie.rotation.z = sw * 0.07 * mv;
    const arms = archie.userData.arms;
    arms[0].rotation.x = P.ground ? sw * 0.9 * mv : -2.4; arms[1].rotation.x = P.ground ? -sw * 0.9 * mv : -2.4;
  } else if (cur.s.def.ride) {
    const s = cur.s, r = s.def.ride, fx = Math.sin(s.h), fz = Math.cos(s.h);
    hero.position.set(s.x + fx * r[2], s.y + r[1] - 0.35, s.z + fz * r[2]); hero.rotation.set(s.pitch, s.h, s.roll, "YXZ");
    archie.scale.setScalar(1.25); archie.position.y = 0; archie.rotation.set(0.1, 0, 0);
    archie.userData.arms[0].rotation.x = archie.userData.arms[1].rotation.x = -1.2;
  }
  if (hat) { hat.scale.copy(archie.scale).multiplyScalar(1 / 1.7); hat.position.y = archie.position.y; hat.rotation.copy(archie.rotation); }
}
function autoInput(inp) {
  // test driver: follows a list of waypoints with the same controls a player has
  const a = auto, t = a.path[a.i];
  if (!t) { auto = null; return; }
  const dx = t[0] - P.x, dz = t[1] - P.z, d = Math.hypot(dx, dz), last = a.i === a.path.length - 1;
  if (d < (last ? a.stop ?? 3 : a.reach ?? 6)) { a.i++; if (a.i >= a.path.length) { auto = null; inp.gas = P.mode === "drive" && cur.s.vf > 1 ? -1 : 0; return; } return autoInput(inp); }
  const err = wrap(Math.atan2(dx, dz) - P.h);
  inp.steer = clamp(-err * 2.2, -1, 1);
  if (P.mode === "drive") {
    const v = cur.s.vf, want = Math.abs(err) > 0.9 ? 6 : last && a.brake ? clamp(d * 0.9, 3, 99) : a.fast ? 99 : 26 - Math.abs(err) * 14;
    inp.gas = v < want ? 1 : v > want + 4 ? -1 : 0;
    if (Math.abs(err) > 2.2 && d < 12) inp.gas = -1;
    a.slow = cur.s.vf < 1 ? (a.slow || 0) + 1 : 0;
    if (a.slow > 90) { inp.gas = -1; inp.steer = -inp.steer; if (a.slow > 150) a.slow = 0; }
  } else {
    inp.gas = Math.abs(err) < 1.2 ? 1 : 0; inp.run = true;
    // jump when the floor ahead drops away or steps up (roof to roof)
    const ax = P.x + Math.sin(P.h) * 1.1, az = P.z + Math.cos(P.h) * 1.1;
    let f = world.groundY(ax, az);
    for (const b of world.near(ax, az, 0.5)) if (ax > b.x0 && ax < b.x1 && az > b.z0 && az < b.z1 && b.y1 <= P.y + 0.5 && b.y1 > f) f = b.y1;
    inp.jump = P.ground && P.y > 1 && f < P.y - 0.6 && Math.abs(err) < 0.25;
    if (P.ground && P.y > 1 && Math.abs(err) > 0.3) inp.gas = 0;
  }
}
const inp = { gas: 0, steer: 0, hand: false, boost: false, run: false, jump: false };
const perf = { upd: 0, ren: 0, frame: 0, last: 0, slow: 0, n: 0 };
function update(dt) {
  const t0 = performance.now();
  if (shop.open) { if (!shop.tick(k)) { hud(); refreshMarks(); } else return; }
  while (later.length && later[0].t <= g.time) later.shift().fn();
  // time of day, income
  st.tod = (st.tod + dt / DAY) % 1; applyLight(st.tod);
  st.play += dt; incomeT += dt;
  if (incomeT >= 60) { incomeT -= 60; const sum = world.PROPS.filter((p) => st.props.includes(p.id)).reduce((s, p) => s + p.income, 0); if (sum) { addCash(sum); g.toast(`Your businesses paid ${money(sum)}`, 2200, "good"); sfx.play("coin"); } }
  // input
  inp.gas = k.axis(["ArrowDown", "KeyS"], ["ArrowUp", "KeyW"]); inp.steer = k.axis(["ArrowLeft", "KeyA"], ["ArrowRight", "KeyD"]);
  inp.hand = k.down("Space"); inp.boost = inp.run = k.down("ShiftLeft", "ShiftRight"); inp.jump = k.pressed("Space");
  if (auto) autoInput(inp);
  boosting = false;
  if (P.mode === "foot") footStep(dt, inp.steer, inp.gas, inp.run, inp.jump);
  else {
    const s = cur.s, md = mods(), b0 = s.boost;
    const bump = drive(s, inp, dt, world, md);
    boosting = s.boost < b0 - 1e-5;
    let hit = bump;
    // traffic: bounce off, nobody gets hurt
    if (s.def.kind !== "boat") for (let i = 0; i < life.cars.length; i++) {
      const c = life.cars[i], dx = s.x - c.px, dz = s.z - c.pz, rr = s.def.r + 1.35, d2 = dx * dx + dz * dz;
      if (c.gone || d2 > rr * rr || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), nx = dx / d, nz = dz / d, vn = s.vx * nx + s.vz * nz;
      s.x += nx * (rr - d); s.z += nz * (rr - d);
      if (vn < 0) { s.vx -= 1.5 * vn * nx; s.vz -= 1.5 * vn * nz; hit = Math.max(hit, -vn); }
      if (c.bump <= 0) { c.bump = 1.2; if (honkT <= 0) { sfx.tone(392, 0.16, { type: "square", vol: 0.25 }); sfx.tone(494, 0.16, { type: "square", vol: 0.25 }); honkT = 0.5; life.honks++; } }
    }
    if (hit > 3.5) { sfx.play(hit > 12 ? "hit" : "bounce"); g.shake(Math.min(14, hit * 0.7), 0.25); if (hit > 12) g.hitstop(0.04); burst(s.x + Math.sin(s.h) * 1.5, s.y + 0.8, s.z + Math.cos(s.h) * 1.5, ["#fde047", "#ffffff", "#f59e0b"], Math.min(12, 3 + (hit | 0) / 2), 6); }
    P.x = s.x; P.z = s.z; P.y = s.y; P.h = s.h; P.vx = s.vx; P.vz = s.vz; P.speed = Math.hypot(s.vx, s.vz);
    skidT -= dt;
    if (s.drift && s.def.kind !== "boat") { if (skidT <= 0) { skidT = 0.07; sfx.noise(0.09, { freq: 1800, type: "bandpass", vol: 0.12 }); for (const sd of [-0.8, 0.8]) puff(s.x - Math.sin(s.h) * 1.4 - Math.cos(s.h) * sd, s.y + 0.25, s.z - Math.cos(s.h) * 1.4 + Math.sin(s.h) * sd, "#e5e7eb", { vy: 0.8, s: 0.35, grow: 1.5, life: 0.5 }); } }
    else if (s.def.kind === "boat" && P.speed > 5 && skidT <= 0) { skidT = 0.06; for (const sd of [-1, 1]) puff(s.x - Math.sin(s.h) * 2.3 - Math.cos(s.h) * sd * 0.7, world.WL + 0.1, s.z - Math.cos(s.h) * 2.3 + Math.sin(s.h) * sd * 0.7, "#ffffff", { vx: -Math.cos(s.h) * sd * 2, vz: Math.sin(s.h) * sd * 2, vy: 1.6, s: 0.3, grow: 0.9, grav: 5, life: 0.55 }); }
    if (boosting && skidT <= 0.03) puff(s.x - Math.sin(s.h) * 2, s.y + 0.5, s.z - Math.cos(s.h) * 2, "#fb923c", { vy: 0.4, s: 0.4, grow: -0.6, life: 0.25 });
    if (boosting && !update.wasBoost) sfx.play("whoosh");
    update.wasBoost = boosting;
    placeMesh(cur, g.time);
  }
  honkT -= dt;
  // a taken car that Archie has left goes back to its owner
  if (taken && cur !== taken) { takenT += dt; if (takenT > 40 || Math.hypot(taken.s.x - P.x, taken.s.z - P.z) > 70) dropTaken(); } else takenT = 0;
  // on foot, cars and Archie never overlap
  if (P.mode === "foot" && P.y < world.groundY(P.x, P.z) + 1.5) for (let i = 0; i < life.cars.length; i++) { const c = life.cars[i], dx = P.x - c.px, dz = P.z - c.pz, d = Math.hypot(dx, dz); if (!c.gone && d < 1.9 && d > 0.01) { const nx = P.x + (dx / d) * (1.9 - d), nz = P.z + (dz / d) * (1.9 - d); if (world.walkable(nx, nz)) { P.x = nx; P.z = nz; } } }
  life.update(dt, pinfo(), g.time);
  const hadJob = M.active;
  M.update(dt);
  if (hadJob && !M.active) refreshMarks();
  interact();
  animateHero(dt);
  stepCamera(dt);
  stepFx(dt);
  // moving world bits
  wheel.rotation.x += dt * 0.16;
  beacons[0].visible = Math.sin(g.time * 4) > 0; beacons[1].scale.setScalar(1 + 0.25 * Math.sin(g.time * 3));
  for (let i = 0; i < starts.length; i++) if (starts[i].visible) { const gm = starts[i].userData.gem; gm.rotation.y += dt * 2; gm.position.y = 6 + Math.sin(g.time * 2.4 + i) * 0.6; }
  for (const s of starMeshes) if (s.visible) s.rotation.y += dt * 3;
  // goal marker and the pointer over Archie
  const tg = M.target(), A = M.active;
  if (tg) {
    const rad = A.def.rad || 6.5, col = KIND_COLOR[A.def.kind], gy = world.walkable(tg[0], tg[1]) ? world.groundY(tg[0], tg[1]) : world.WL;
    goal.visible = true; goal.position.set(tg[0], gy, tg[1]);
    goal.userData.ring.scale.set(rad, 3, rad); goal.userData.beam.scale.set(rad * 0.22, 90, rad * 0.22);
    goal.userData.ring.material.color.set(col); goal.userData.beam.material.color.set(col);
    goal.userData.ring.material.opacity = 0.4 + 0.15 * Math.sin(g.time * 6);
    const nx = M.next();
    goal2.visible = !!nx;
    if (nx) { goal2.position.set(nx[0], (world.walkable(nx[0], nx[1]) ? world.groundY(nx[0], nx[1]) : world.WL) + 1, nx[1]); goal2.scale.set(rad, 2, rad); goal2.material.color.set(col); }
    const dx = tg[0] - P.x, dz = tg[1] - P.z;
    pointer.visible = Math.hypot(dx, dz) > 14;
    pointer.position.set(P.x, P.y + (P.mode === "drive" ? 3.6 : 3.2) + Math.sin(g.time * 5) * 0.12, P.z); pointer.rotation.y = Math.atan2(dx, dz);
  } else { goal.visible = goal2.visible = pointer.visible = false; }
  // HUD, a few times a second
  uiT -= dt;
  if (uiT <= 0) { uiT = 0.1; paintUI(); }
  saveT += dt;
  if (saveT > 15) { saveT = 0; save(); }
  perf.upd += (performance.now() - t0 - perf.upd) * 0.05;
}
let promptAct = null;
function nearestVeh() {
  let best = null, bd = 4.6;
  const all = Object.values(fleet); if (loaner) all.push(loaner); if (taken) all.push(taken);
  for (const v of all) { const d = Math.hypot(v.s.x - P.x, v.s.z - P.z); if (d < bd) { bd = d; best = v; } }
  return best;
}
function interact() {
  // decide what E does right now
  promptAct = null;
  let key = null, text = "", hint = "";
  const A = M.active, pi = info;
  if (A && A.def.kind === "photo" && A.near) { key = "E"; text = "Take the photo"; }
  else {
    const ms = M.nearStart(P.x, P.z, 6);
    if (ms) {
      const why = M.blocked(ms, pi);
      hint = ms.line;
      if (!why) { key = "E"; text = `Start ${KIND[ms.kind].toLowerCase()}: ${ms.name}`; promptAct = () => startJob(ms); }
      else text = why;
    }
    if (!promptAct) {
      if (P.mode === "drive") { if (Math.abs(cur.s.vf) < 1.2 && !(A && A.phase === "serve")) { key = "E"; text = cur === loaner ? "" : "Get out"; if (cur !== loaner) promptAct = () => getOut(); else key = null; } }
      else {
        const v = nearestVeh();
        const c = v ? null : nearestTraffic();
        if (v) { key = "E"; text = `Drive the ${v.s.def.name}`; promptAct = () => getIn(v); }
        else if (c) { key = "E"; text = `Take the ${VEH[c.type].name}`; promptAct = () => takeCar(c); }
        else { const G = world.GARAGES.find((q) => Math.hypot(q.x - P.x, q.z - P.z) < 5); if (G) { key = "E"; text = `Open the ${G.name}`; promptAct = () => openShop("veh"); } }
      }
    }
  }
  if (!A && !hint && st.intro < 2 && P.mode === "foot" && !promptAct) hint = st.intro < 1 ? "Walk to your scooter and press E" : "";
  if (!A && st.intro === 1 && P.mode === "drive" && !Object.keys(st.done).length && !hint) hint = "Ride into the glowing ring";
  interact.key = key; interact.text = text; interact.hint = A ? "" : hint;
  if (k.pressed("KeyE")) { if (!eUsed && promptAct) promptAct(); }
  eUsed = false;
  if (k.pressed("KeyB")) openShop();
  if (k.pressed("KeyQ", "Tab")) { ui.toggleBig(); uiT = 0; sfx.play("click"); }
  if (k.pressed("KeyX") && M.active) M.abandon();
  if (k.pressed("KeyH") && P.mode === "drive") { sfx.tone(440, 0.2, { type: "square", vol: 0.3 }); sfx.tone(554, 0.2, { type: "square", vol: 0.3 }); }
  if (k.pressed("KeyR")) { const n = world.nearestNode(P.x, P.z); if (P.mode === "drive" && cur.s.def.kind !== "boat") { Object.assign(cur.s, { x: n.x, z: n.z, vx: 0, vz: 0 }); camSnap = true; } else if (P.mode === "foot") teleport(n.x + 5.5, n.z + 5.5); g.toast("Back on the street", 1000); }
}
function startJob(m) {
  M.start(m);
  if (st.intro < 2) st.intro = 2;
  g.toast(`${KIND[m.kind]}: ${m.name}`, 1800, "gold");
  refreshMarks(); routeT = 0;
}
function openShop(tab) { if (g.state !== "playing") return; ui.toggleBig(false); shop.show(tab); }
const marks = [];
function paintUI() {
  const A = M.active, tg = M.target();
  ui.job(M.card());
  ui.quiz(M.quiz());
  ui.prompt(interact.key, interact.text);
  ui.hint(interact.hint);
  const driving = P.mode === "drive";
  ui.speed(driving, P.speed * 3.2, driving ? cur.s.boost : 0, mods().tank);
  const d = district(P.x, P.z);
  if (d !== lastArea) { if (lastArea) ui.area(DISTRICTS[d].name); lastArea = d; }
  // route to the goal along the streets
  routeT -= 0.1;
  if (tg && A.def.kind !== "boat") { if (routeT <= 0) { routeT = 0.5; routePath = world.route(P.x, P.z, tg[0], tg[1]); } } else if (tg) routePath = [tg]; else routePath = null;
  marks.length = 0;
  for (const G of world.GARAGES) marks.push({ x: G.x, z: G.z, col: "#60a5fa", letter: "G" });
  for (const p of world.PROPS) if (st.props.includes(p.id)) marks.push({ x: p.x, z: p.z, col: "#10b981", letter: "$" });
  for (const id of Object.keys(fleet)) if (!cur || cur.id !== id || cur === loaner) marks.push({ x: fleet[id].s.x, z: fleet[id].s.z, col: "#ffffff", letter: VEH[id].kind === "boat" ? "B" : "V" });
  if (!A) MISSIONS.forEach((m, i) => { if (M.available(i)) marks.push({ x: m.start[0], z: m.start[1], col: KIND_COLOR[m.kind], letter: st.done[m.id] ? "" : "!", big: !st.done[m.id] }); });
  if (tg) marks.push({ x: tg[0], z: tg[1], col: "#f43f5e", letter: "", big: true });
  if (A && A.def.kind === "roof") for (const s of A.stars) if (!s.got) marks.push({ x: s.p[0], z: s.p[2], col: "#fde047", letter: "" });
  ui.map({ x: P.x, z: P.z, h: P.h, marks, route: routePath, label: DISTRICTS[d].name });
  if (ui.bigOn) ui.legend(`<span><i style="background:#f59e0b"></i>New job</span><span><i style="background:#60a5fa"></i>Garage</span><span><i style="background:#fff"></i>Your vehicles</span><span><i style="background:#10b981"></i>Your businesses</span><span><i style="background:#f43f5e"></i>Goal</span><span>Q: close · X: drop a job · R: unstuck</span>`);
}

// ---------- render ----------
let attract = 0;
function render() {
  const t0 = performance.now();
  if (g.state === "menu" && !g.posterMode) {
    // title screen: a slow look at the island from the river
    attract += 0.004;
    applyLight(st.tod);
    camera.position.set(-70 + Math.sin(attract) * 6, 16, -150); camera.lookAt(-30, 22, -20);
    camera.fov = 52; camera.updateProjectionMatrix(); camFov = 52;
    sky.position.copy(camera.position);
    sun.target.position.set(-40, 0, -40); sun.position.set(-40 + sunDir.x * 200, sunDir.y * 200, -40 + sunDir.z * 200); sun.target.updateMatrixWorld();
    hero.position.set(world.SPAWN.x, 0, world.SPAWN.z);
  } else if (!g.posterMode) placeCamera();
  film.render(scene, camera, nightNow < 0 ? 0 : nightNow);
  const t1 = performance.now();
  perf.ren += (t1 - t0 - perf.ren) * 0.05;
  if (g.state === "playing") {
    const f = t1 - perf.last; perf.last = t1;
    if (f < 250) {
      perf.frame += (f - perf.frame) * 0.05; perf.n++;
      // drop quality if this machine cannot hold the frame rate
      perf.slow = perf.frame > 24 && perf.n > 120 ? perf.slow + 1 : 0;
      if (perf.slow > 150 && Q.level < 3) { Q.level++; perf.slow = 0; perf.n = 0; if (Q.level === 1) { Q.dprCap = 1; film.on = false; } if (Q.level === 2) { sun.castShadow = false; renderer.shadowMap.autoUpdate = false; } if (Q.level === 3) Q.dprCap = 0.75; applySize(); }
    }
  }
}

// ---------- test hooks and the poster ----------
g.debug = {
  get st() { return st; }, P, world, M, life, perf, Q, film, fleet, shop, checkMath, MISSIONS,
  get taken() { return taken; }, takeCar, nearestTraffic,
  info: () => ({ mode: P.mode, veh: cur ? cur.id : null, x: +P.x.toFixed(1), y: +P.y.toFixed(1), z: +P.z.toFixed(1), speed: +P.speed.toFixed(1), cash: st.cash, earned, xp: g.xp, level: level(), job: M.active ? { id: M.active.def.id, i: M.active.i, left: +M.active.left.toFixed(1), q: M.active.q, phase: M.active.phase } : null, done: { ...st.done }, owned: [...st.owned], props: [...st.props], prompt: interact.text }),
  tp(x, z, h = 0) { if (P.mode === "drive") { Object.assign(cur.s, { x, z, h, vx: 0, vz: 0 }); P.x = x; P.z = z; P.h = h; } else teleport(x, z, h); camSnap = true; },
  /** Drive or walk to a point along the streets with the player's own controls (inside update). */
  go(x, z, o = {}) { const path = o.direct ? [[x, z]] : world.route(P.x, P.z, x, z); auto = { path, i: 0, ...o }; return path.length; },
  path(points, o = {}) { auto = { path: points, i: 0, ...o }; },
  get auto() { return !!auto; },
  cash(n) { addCash(n); },
  gl: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, dpr: renderer.getPixelRatio(), quality: Q.level, upd: +perf.upd.toFixed(2), ren: +perf.ren.toFixed(2), frame: +perf.frame.toFixed(2), frames: perf.n }),
  /** A fixed camera for looking at the city in tests. view() with no arguments gives the chase camera back. */
  view(px, py, pz, lx, ly, lz) { if (px == null) { g.posterMode = false; return g.redraw(); } g.posterMode = true; camera.position.set(px, py, pz); camera.lookAt(lx, ly, lz); camera.fov = 56; camera.updateProjectionMatrix(); sky.position.copy(camera.position); sun.target.position.set(lx, 0, lz); sun.position.set(lx + sunDir.x * 200, sunDir.y * 200, lz + sunDir.z * 200); sun.target.updateMatrixWorld(); g.redraw(); },
  tod(t) { st.tod = t; applyLight(t); },
  poster() {
    g.posterMode = true;
    st.tod = 0.66; applyLight(st.tod);
    const b = new Batch(); buildVehicle(b, "sports", VEH.sports.color);
    const car = new THREE.Mesh(b.build(), vehMat); car.castShadow = true; car.rotation.order = "YXZ";
    const x = 0, z = -46, y = world.groundY(x, z);
    car.position.set(x - 1.5, y, z); car.rotation.y = 0.5; scene.add(car);
    hero.visible = true; hero.position.set(x + 4.2, y, z + 3.4); hero.rotation.set(0, 0.9, 0);
    archie.scale.setScalar(2.6); archie.position.y = 0; archie.userData.arms[0].rotation.x = -2.6; archie.userData.arms[0].rotation.z = -0.5;
    if (hat) { hat.scale.setScalar(2.6 / 1.7); }
    starts.forEach((s) => (s.visible = false)); goal.visible = goal2.visible = pointer.visible = false;
    P.x = x; P.y = y; P.z = z;
    camera.position.set(x + 9.5, y + 2.2, z + 12); camera.lookAt(x - 4, y + 7.5, z - 14); camera.fov = 58; camera.updateProjectionMatrix();
    sky.position.copy(camera.position);
    sun.target.position.set(x, y, z); sun.position.set(x + sunDir.x * 200, y + sunDir.y * 200, z + sunDir.z * 200); sun.target.updateMatrixWorld();
    g.redraw();
  },
};
g.touchButtons([{ code: "KeyA", label: "◀", side: "left" }, { code: "KeyD", label: "▶", side: "left" }, { code: "KeyE", label: "E", side: "left" }, { code: "KeyS", label: "▼", side: "right" }, { code: "KeyW", label: "▲", side: "right" }, { code: "Space", label: "●", side: "right", aria: "Jump or drift" }]);
applyLight(st.tod);
syncFleet();
g.loop(update, render);
