/**
 * The Twelve Days of Christmas gifts (lib/twelve-days.ts): one piece for
 * solving each day, never sold. Built from the same kit and to the same real
 * sizes as the rest of the house: a pear tree in a pot, a cage of four
 * blackbirds, a round pond of swans, a drum you could play.
 */

import * as THREE from "three";
import type { Kit, V3 } from "../kit";
import type { ItemModel } from "../types";

const PI = Math.PI;

/**
 * A bird standing at `at`, `s` times the size of a small songbird (about 16 cm
 * long). It is built facing +x; `turn` swings it round the y axis (-PI/2 faces
 * the room).
 */
function bird(k: Kit, body: THREE.Material, beak: THREE.Material, at: V3, s: number, turn: number): THREE.Group {
  const eye = k.paint("#111111", 0.7);
  const g = k.group([
    k.sphere(1, body, { at: [0, 0.055 * s, 0], scale: [0.075 * s, 0.052 * s, 0.05 * s], seg: 18 }),
    // The wing, a flatter shell on each side.
    k.sphere(1, body, { at: [-0.01 * s, 0.062 * s, 0], scale: [0.06 * s, 0.035 * s, 0.056 * s], seg: 14 }),
    k.sphere(0.034 * s, body, { at: [0.062 * s, 0.1 * s, 0], seg: 16 }),
    k.cone(0.011 * s, 0.032 * s, beak, { at: [0.105 * s, 0.098 * s, 0], rot: [0, 0, -PI / 2], seg: 10 }),
    k.box(0.07 * s, 0.01 * s, 0.04 * s, body, { at: [-0.088 * s, 0.075 * s, 0], rot: [0, 0, 0.4], r: 0.004 * s }),
    k.sphere(0.0055 * s, eye, { at: [0.082 * s, 0.11 * s, 0.026 * s], seg: 8 }),
    k.sphere(0.0055 * s, eye, { at: [0.082 * s, 0.11 * s, -0.026 * s], seg: 8 }),
  ]);
  g.position.set(...at);
  g.rotation.y = turn;
  return g;
}

/** A pear: a turned shape, broad at the bottom, with a stalk. */
function pear(k: Kit, skin: THREE.Material, at: V3): THREE.Group {
  return k.group(
    [
      k.lathe([[0.0001, 0], [0.026, 0.008], [0.032, 0.026], [0.024, 0.048], [0.014, 0.066], [0.0001, 0.074]], skin, { seg: 16 }),
      k.cyl(0.0025, 0.0025, 0.02, k.wood("walnut"), { at: [0, 0.08, 0], seg: 6 }),
    ],
    { at }
  );
}

/** A milk churn, its base at `at`, `s` times full size (about 46 cm). */
function churn(k: Kit, steel: THREE.Material, band: THREE.Material, at: V3, s: number): THREE.Group {
  return k.group(
    [
      k.lathe([[0.0001, 0], [0.09, 0], [0.095, 0.012], [0.095, 0.28], [0.05, 0.36], [0.044, 0.42], [0.06, 0.425], [0.06, 0.45], [0.0001, 0.46]], steel, { seg: 24 }),
      k.torus(0.097, 0.008, band, { at: [0, 0.17, 0], rot: [PI / 2, 0, 0], seg: 28 }),
      k.torus(0.03, 0.006, steel, { at: [0, 0.47, 0], rot: [0, 0, 0], seg: 16 }),
    ],
    { at, scale: [s, s, s] }
  );
}

/** A lord mid-leap: robe, head, crown, arms up and legs apart, about 13 cm tall. */
function lord(k: Kit, robe: THREE.Material, at: V3): THREE.Group {
  const skin = k.paint("#f1d2b4", 0.3);
  const gold = k.metal("gold", 0.3);
  const hose = k.paint("#1f2937", 0.3);
  return k.group(
    [
      k.cone(0.028, 0.06, robe, { at: [0, 0.06, 0], seg: 14 }),
      k.sphere(0.017, skin, { at: [0, 0.103, 0], seg: 12 }),
      k.cyl(0.015, 0.013, 0.014, gold, { at: [0, 0.123, 0], seg: 10 }),
      k.cyl(0.004, 0.004, 0.05, robe, { at: [-0.028, 0.105, 0], rot: [0, 0, 0.7], seg: 6 }),
      k.cyl(0.004, 0.004, 0.05, robe, { at: [0.028, 0.105, 0], rot: [0, 0, -0.7], seg: 6 }),
      k.cyl(0.005, 0.005, 0.05, hose, { at: [-0.018, 0.012, 0], rot: [0, 0, -0.6], seg: 6 }),
      k.cyl(0.005, 0.005, 0.05, hose, { at: [0.018, 0.012, 0], rot: [0, 0, 0.6], seg: 6 }),
    ],
    { at }
  );
}

/** A dancer on the music box: a bell skirt, a body, a head, about 6 cm tall. */
function dancer(k: Kit, dress: THREE.Material, at: V3): THREE.Group {
  const skin = k.paint("#f1d2b4", 0.3);
  return k.group(
    [
      k.cone(0.014, 0.026, dress, { at: [0, 0.013, 0], seg: 12 }),
      k.cyl(0.005, 0.006, 0.02, dress, { at: [0, 0.034, 0], seg: 8 }),
      k.sphere(0.0075, skin, { at: [0, 0.052, 0], seg: 10 }),
    ],
    { at }
  );
}

/** A heart outline, centred on the origin, `w` wide. */
function heart(w: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 32; i += 1) {
    const t = (i / 32) * PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    pts.push([(x / 32) * w, (y / 32) * w]);
  }
  return pts;
}

export const TWELVE_DAYS_ITEMS: Record<string, ItemModel> = {
  // ── Day 1: a partridge in a pear tree ───────────────────────────────────
  "gift-pear-tree": {
    size: [0.62, 1.32, 0.62],
    build(k, o) {
      const pot = k.ceramic(o.color ?? "#b8352b");
      const leaf = k.leaf();
      const leafDark = k.leaf(0.8);
      const skin = k.paint("#b9c13c", 0.35);
      const g = k.group([
        k.cyl(0.2, 0.15, 0.32, pot, { at: [0, 0.16, 0] }),
        k.torus(0.2, 0.022, pot, { at: [0, 0.32, 0], rot: [PI / 2, 0, 0] }),
        k.cyl(0.19, 0.19, 0.02, k.soil(), { at: [0, 0.31, 0] }),
        k.cyl(0.028, 0.04, 0.5, k.wood("walnut"), { at: [0, 0.56, 0], seg: 12 }),
        k.cyl(0.014, 0.02, 0.2, k.wood("walnut"), { at: [0.07, 0.78, 0], rot: [0, 0, -0.6], seg: 8 }),
        k.sphere(0.26, leaf, { at: [0, 0.95, 0], seg: 20 }),
        k.sphere(0.17, leafDark, { at: [-0.18, 0.86, 0.04], seg: 16 }),
        k.sphere(0.18, leafDark, { at: [0.17, 0.9, -0.04], seg: 16 }),
        k.sphere(0.16, leaf, { at: [0, 1.12, 0.02], seg: 16 }),
      ]);
      const pears: V3[] = [[-0.16, 0.78, 0.14], [0.14, 0.82, 0.16], [0.02, 0.76, 0.24], [0.22, 0.98, 0.08], [-0.22, 0.96, 0.12], [-0.06, 1.0, 0.24]];
      for (const at of pears) g.add(pear(k, skin, at));
      // The partridge sits on top, looking into the room.
      g.add(bird(k, k.fabric("#8a6a4c"), k.paint("#e08a2c", 0.4), [0, 1.2, 0.04], 1.1, -PI / 2 + 0.5));
      return g;
    },
  },

  // ── Day 2: two turtle doves on a perch ──────────────────────────────────
  "gift-turtle-doves": {
    size: [0.6, 1.08, 0.4],
    build(k, o) {
      const wood = k.wood(o.color ?? "walnut", { gloss: 0.4 });
      const dove = k.fabric("#c9b7c0");
      const beak = k.paint("#d9667a", 0.4);
      const g = k.group([
        k.cyl(0.17, 0.19, 0.03, wood, { at: [0, 0.015, 0] }),
        k.cyl(0.018, 0.022, 0.86, wood, { at: [0, 0.45, 0], seg: 12 }),
        k.cyl(0.014, 0.014, 0.52, wood, { at: [0, 0.88, 0], rot: [0, 0, PI / 2], seg: 10 }),
        bird(k, dove, beak, [-0.15, 0.885, 0], 1.25, 0.2),
        bird(k, dove, beak, [0.15, 0.885, 0], 1.25, PI - 0.2),
        k.extrude(heart(0.09), 0.02, k.paint("#e0475d", 0.5), { at: [0, 1.04, 0] }),
      ]);
      return g;
    },
  },

  // ── Day 3: three French hens on a nest box ──────────────────────────────
  "gift-french-hens": {
    size: [0.92, 0.66, 0.46],
    build(k, o) {
      const crate = k.wood(o.color ?? "oak", { gloss: 0.3 });
      const hen = k.fabric("#efe6d2");
      const comb = k.paint("#c8202f", 0.4);
      const g = k.group([
        k.box(0.88, 0.3, 0.44, crate, { at: [0, 0.15, 0], r: 0.01 }),
        k.box(0.86, 0.04, 0.42, k.fabric("#d9b358"), { at: [0, 0.31, 0], r: 0.015 }),
      ]);
      for (const y of [0.08, 0.16, 0.24]) g.add(k.box(0.884, 0.008, 0.444, k.wood("walnut"), { at: [0, y, 0] }));
      [-0.28, 0, 0.28].forEach((x, i) => {
        const turn = -PI / 2 + (i - 1) * 0.5;
        g.add(bird(k, hen, k.paint("#e0a72c", 0.4), [x, 0.32, 0], 1.7, turn));
        // The comb, on top of the head.
        const hx = Math.cos(turn) * 0.062 * 1.7;
        const hz = -Math.sin(turn) * 0.062 * 1.7;
        g.add(k.box(0.012, 0.03, 0.04, comb, { at: [x + hx, 0.32 + 0.21, hz], rot: [0, turn, 0], r: 0.005 }));
      });
      return g;
    },
  },

  // ── Day 4: four calling birds in a brass cage ───────────────────────────
  "gift-calling-birds": {
    size: [0.5, 1.0, 0.5],
    build(k, o) {
      const brass = k.metal(o.color ?? "brass", 0.3);
      const blackbird = k.fabric("#22252e");
      const beak = k.paint("#e0b02c", 0.4);
      const g = k.group([
        k.cyl(0.23, 0.24, 0.05, brass, { at: [0, 0.025, 0] }),
        k.torus(0.2, 0.008, brass, { at: [0, 0.3, 0], rot: [PI / 2, 0, 0] }),
        k.torus(0.2, 0.008, brass, { at: [0, 0.6, 0], rot: [PI / 2, 0, 0] }),
        k.sphere(0.025, brass, { at: [0, 0.82, 0], seg: 12 }),
        k.torus(0.04, 0.006, brass, { at: [0, 0.87, 0] }),
      ]);
      for (let i = 0; i < 18; i += 1) {
        const a = (i / 18) * PI * 2;
        g.add(k.cyl(0.004, 0.004, 0.55, brass, { at: [Math.cos(a) * 0.2, 0.325, Math.sin(a) * 0.2], seg: 6 }));
      }
      // The dome: half hoops meeting at the top.
      for (let i = 0; i < 4; i += 1) g.add(k.torus(0.2, 0.005, brass, { at: [0, 0.6, 0], rot: [0, (i / 4) * PI, 0], arc: PI, seg: 24 }));
      const perch = k.wood("walnut");
      g.add(k.cyl(0.008, 0.008, 0.38, perch, { at: [0, 0.22, 0], rot: [0, 0, PI / 2], seg: 8 }));
      g.add(k.cyl(0.008, 0.008, 0.38, perch, { at: [0, 0.44, 0], rot: [PI / 2, 0, PI / 2], seg: 8 }));
      g.add(bird(k, blackbird, beak, [-0.08, 0.226, 0], 0.85, -PI / 2 + 0.6));
      g.add(bird(k, blackbird, beak, [0.08, 0.226, 0], 0.85, -PI / 2 - 0.6));
      g.add(bird(k, blackbird, beak, [-0.08, 0.446, 0], 0.85, -PI / 2 + 0.9));
      g.add(bird(k, blackbird, beak, [0.08, 0.446, 0], 0.85, -PI / 2 - 0.9));
      return g;
    },
  },

  // ── Day 5: five gold rings on a stand ───────────────────────────────────
  "gift-gold-rings": {
    size: [0.36, 0.66, 0.36],
    build(k, o) {
      const wood = k.wood(o.color ?? "walnut", { gloss: 0.5 });
      const gold = k.metal("gold", 0.18);
      const g = k.group([
        k.cyl(0.15, 0.17, 0.04, wood, { at: [0, 0.02, 0] }),
        k.cyl(0.01, 0.03, 0.6, wood, { at: [0, 0.34, 0], seg: 14 }),
        k.sphere(0.018, gold, { at: [0, 0.65, 0], seg: 12 }),
      ]);
      for (let i = 0; i < 5; i += 1) {
        const R = 0.14 - i * 0.022;
        g.add(k.torus(R, 0.014 - i * 0.001, gold, { at: [0, 0.08 + i * 0.1, 0], rot: [PI / 2 + (i % 2 ? 0.12 : -0.12), 0, i * 0.4], seg: 36 }));
      }
      return g;
    },
  },

  // ── Day 6: a goose on her nest, and six eggs ────────────────────────────
  "gift-geese": {
    size: [0.86, 0.58, 0.7],
    build(k, o) {
      const straw = k.fabric(o.color ?? "#d4a94a");
      const egg = k.ceramic("#f4ecd8");
      const g = k.group([
        k.torus(0.3, 0.075, straw, { at: [0, 0.07, 0], rot: [PI / 2, 0, 0], seg: 32 }),
        k.cyl(0.3, 0.28, 0.06, straw, { at: [0, 0.04, 0] }),
        bird(k, k.fabric("#f5f5f2"), k.paint("#e57a1e", 0.4), [0, 0.05, -0.1], 2.6, -PI / 2 + 0.4),
      ]);
      // Six eggs round the front of the nest.
      for (let i = 0; i < 6; i += 1) {
        const a = PI * 0.12 + (i / 5) * PI * 0.76;
        g.add(k.sphere(1, egg, { at: [Math.cos(a) * 0.17, 0.11, Math.sin(a) * 0.12 + 0.07], scale: [0.034, 0.046, 0.034], rot: [0.3, 0, 0], seg: 14 }));
      }
      return g;
    },
  },

  // ── Day 7: seven swans on a round pond ──────────────────────────────────
  "gift-swans": {
    size: [1.0, 0.36, 1.0],
    build(k, o) {
      const stone = k.stone();
      const water = k.water(o.color ?? "#3d8fc4");
      const white = k.fabric("#f8f8f5");
      const beak = k.paint("#e57a1e", 0.4);
      const g = k.group([
        k.torus(0.46, 0.05, stone, { at: [0, 0.06, 0], rot: [PI / 2, 0, 0], seg: 40 }),
        k.cyl(0.46, 0.46, 0.06, water, { at: [0, 0.05, 0], seg: 40 }),
      ]);
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * PI * 2 + 0.3;
        const x = Math.cos(a) * 0.27;
        const z = Math.sin(a) * 0.27;
        // Each swims round the pond: it faces along the circle.
        const swan = k.group([
          k.sphere(1, white, { at: [0, 0.1, 0], scale: [0.075, 0.04, 0.045], seg: 16 }),
          k.tube([[0.04, 0.11, 0], [0.07, 0.15, 0], [0.05, 0.2, 0], [0.065, 0.23, 0]], 0.009, white, { seg: 12 }),
          k.sphere(0.016, white, { at: [0.07, 0.235, 0], seg: 10 }),
          k.cone(0.007, 0.024, beak, { at: [0.09, 0.233, 0], rot: [0, 0, -PI / 2], seg: 8 }),
        ]);
        swan.position.set(x, 0, z);
        swan.rotation.y = -a - PI / 2;
        g.add(swan);
      }
      return g;
    },
  },

  // ── Day 8: eight milk churns, from the eight maids a-milking ────────────
  "gift-milk-churns": {
    size: [0.92, 0.48, 0.5],
    build(k, o) {
      const steel = k.metal("steel", 0.35);
      const band = k.paint(o.color ?? "#2f6fd1", 0.5);
      const g = k.group([]);
      for (let i = 0; i < 4; i += 1) g.add(churn(k, steel, band, [-0.33 + i * 0.22, 0, -0.12], 0.85));
      for (let i = 0; i < 4; i += 1) g.add(churn(k, steel, band, [-0.33 + i * 0.22, 0, 0.12], 1));
      return g;
    },
  },

  // ── Day 9: a music box with nine dancers ────────────────────────────────
  "gift-music-box": {
    size: [0.48, 0.48, 0.36],
    build(k, o) {
      const box = k.velvet(o.color ?? "#b8324f");
      const gold = k.metal("gold", 0.3);
      const g = k.group([
        k.box(0.44, 0.16, 0.3, box, { at: [0, 0.08, 0], r: 0.012 }),
        k.box(0.446, 0.014, 0.306, gold, { at: [0, 0.12, 0], r: 0.004 }),
        k.box(0.05, 0.03, 0.01, gold, { at: [0, 0.06, 0.152], r: 0.003 }),
        // The lid, open, with a mirror inside.
        k.box(0.44, 0.3, 0.016, box, { at: [0, 0.3, -0.165], rot: [-0.22, 0, 0], r: 0.008 }),
        k.box(0.38, 0.24, 0.004, k.glass("#dfe8f0", 0.85), { at: [0, 0.3, -0.154], rot: [-0.22, 0, 0] }),
        k.cyl(0.12, 0.12, 0.012, k.paint("#f6efe0", 0.4), { at: [0, 0.166, 0], seg: 32 }),
      ]);
      const dresses = [k.fabric("#e4609b"), k.fabric("#56b4e9"), k.fabric("#9b6ad6")];
      for (let i = 0; i < 9; i += 1) {
        const a = (i / 9) * PI * 2;
        g.add(dancer(k, dresses[i % 3], [Math.cos(a) * 0.09, 0.172, Math.sin(a) * 0.09]));
      }
      return g;
    },
  },

  // ── Day 10: ten lords leaping, along a parabola ─────────────────────────
  "gift-leaping-lords": {
    size: [1.0, 0.62, 0.24],
    build(k, o) {
      const wood = k.wood(o.color ?? "oak", { gloss: 0.4 });
      const brass = k.metal("brass", 0.3);
      const g = k.group([k.box(0.98, 0.05, 0.22, wood, { at: [0, 0.245, 0], r: 0.008 })]);
      g.add(k.legs(0.92, 0.18, 0.22, wood, { r: 0.016 }));
      const robes = ["#6b3fa0", "#b8323c", "#2f5fb8", "#2f8a4a"].map((c) => k.fabric(c));
      for (let i = 0; i < 10; i += 1) {
        const x = -0.405 + i * 0.09;
        const t = x / 0.45;
        // Each lord is at the height of y = 0.3(1 - t^2): the jump is a parabola.
        const h = 0.3 * (1 - t * t);
        g.add(k.cyl(0.003, 0.003, h + 0.01, brass, { at: [x, 0.27 + h / 2, 0], seg: 6 }));
        g.add(lord(k, robes[i % 4], [x, 0.27 + h, 0]));
      }
      return g;
    },
  },

  // ── Day 11: an organ of eleven pipes ────────────────────────────────────
  "gift-pipe-organ": {
    size: [0.9, 1.22, 0.42],
    build(k, o) {
      const wood = k.wood(o.color ?? "walnut", { gloss: 0.5 });
      const pipe = k.metal("silver", 0.22);
      const dark = k.paint("#161616", 0.3);
      const g = k.group([
        k.box(0.86, 0.5, 0.36, wood, { at: [0, 0.25, 0], r: 0.012 }),
        k.box(0.66, 0.03, 0.14, wood, { at: [0, 0.36, 0.22], r: 0.006 }),
        k.box(0.62, 0.02, 0.1, k.paint("#f7f5ef", 0.4), { at: [0, 0.385, 0.23], r: 0.003 }),
        k.box(0.86, 0.04, 0.16, wood, { at: [0, 0.52, -0.08], r: 0.006 }),
      ]);
      for (let i = 0; i < 15; i += 1) {
        if (i % 7 === 2 || i % 7 === 6) continue;
        g.add(k.box(0.014, 0.012, 0.06, dark, { at: [-0.28 + i * 0.04 + 0.02, 0.4, 0.21] }));
      }
      for (let i = 0; i < 11; i += 1) {
        const h = 0.2 + i * 0.048;
        const x = -0.37 + i * 0.074;
        g.add(k.cyl(0.026, 0.026, h, pipe, { at: [x, 0.54 + h / 2, -0.08], seg: 18 }));
        g.add(k.cone(0.026, 0.05, pipe, { at: [x, 0.54 - 0.0, -0.08], rot: [PI, 0, 0], seg: 18 }));
        g.add(k.box(0.03, 0.022, 0.01, dark, { at: [x, 0.54 + h * 0.2, -0.054] }));
      }
      return g;
    },
  },

  // ── Day 12: the drum ────────────────────────────────────────────────────
  "gift-drum": {
    size: [0.58, 0.5, 0.58],
    build(k, o) {
      const shell = k.paint(o.color ?? "#c22630", 0.55);
      const rim = k.paint("#f4f1ea", 0.5);
      const gold = k.metal("gold", 0.3);
      const stick = k.wood("maple", { gloss: 0.4 });
      const g = k.group([
        k.cyl(0.25, 0.25, 0.36, shell, { at: [0, 0.2, 0], seg: 36 }),
        k.cyl(0.245, 0.245, 0.004, k.paper("#f3ead2"), { at: [0, 0.382, 0], seg: 36 }),
        k.torus(0.255, 0.018, rim, { at: [0, 0.38, 0], rot: [PI / 2, 0, 0], seg: 40 }),
        k.torus(0.255, 0.018, rim, { at: [0, 0.02, 0], rot: [PI / 2, 0, 0], seg: 40 }),
      ]);
      // The cords zig-zag between the rims.
      const pts: V3[] = [];
      for (let i = 0; i <= 16; i += 1) {
        const a = (i / 16) * PI * 2;
        const y = i % 2 ? 0.05 : 0.35;
        pts.push([Math.cos(a) * 0.256, y, Math.sin(a) * 0.256]);
      }
      for (let i = 0; i < 16; i += 1) g.add(k.tube([pts[i], pts[i + 1]], 0.005, gold, { seg: 2 }));
      // Two sticks crossed on the drumhead.
      g.add(k.cyl(0.008, 0.011, 0.4, stick, { at: [0, 0.398, 0.02], rot: [0, 0.5, PI / 2], seg: 10 }));
      g.add(k.cyl(0.008, 0.011, 0.4, stick, { at: [0, 0.41, -0.02], rot: [0, -0.5, PI / 2], seg: 10 }));
      return g;
    },
  },
};
