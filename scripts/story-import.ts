/**
 * Adds story templates written offline to the shipped library,
 * src/data/story-library.ts, after every check the live pipeline runs in code.
 *
 *   npm run stories:shapes                    (once: writes .cache/shapes.json)
 *   npm run stories:import -- drafts/batch-01.json
 *
 * The input is a JSON array of { "signature", "interest", "template" }, where
 * interest is an id from INTEREST_OPTIONS ("basketball", "minecraft").
 * Templates that pass are merged under their key; the rest go to
 * <input>.rejects.json with the reason, ready to fix and import again.
 * Importing the same file twice changes nothing.
 *
 * Each template must pass:
 *   - checkTemplate: a question at the end, every placeholder used and none
 *     invented, no digits of its own, every equation and point copied
 *     exactly, no stilted or contrived wording, no "{2} are" verbs;
 *   - a fill with the real numbers of every example problem of its shape
 *     (two or three different sets where the shape has them), each through
 *     checkRewrite (same numbers, math copied, no answer given away, school
 *     safe, under 340 characters, not the textbook sentence) and
 *     readsWrongAtOne;
 *   - a fill with every placeholder set to 1, through readsWrongAtOne;
 *   - house style: no em or en dashes, at most 55 words.
 * There is no judge here: the writer is responsible for the answer being the
 * same as the original's (see .cache/WRITING-GUIDE.md).
 */

import { promises as fs } from "node:fs";
import path from "node:path";

const store = new Map<string, string>();
Object.assign(globalThis, {
  window: { dispatchEvent: () => true, addEventListener() {}, removeEventListener() {} },
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
});

const { STORY_LIBRARY } = await import("@/data/story-library");
const { INTEREST_OPTIONS } = await import("@/lib/interests");
const { validateLibraryTemplate, examplesAsProblems, MAX_VARIANTS } = await import("@/lib/story-validate");
const { templateKey } = await import("@/lib/story-templates");
type Example = import("@/lib/story-validate").ShapeExample;

const input = process.argv[2];
if (!input) {
  console.error("Usage: npm run stories:import -- <file.json>");
  process.exit(1);
}
const SHAPES_FILE = path.join(process.cwd(), ".cache", "shapes.json");
const LIBRARY_FILE = path.join(process.cwd(), "src/data/story-library.ts");

let shapes: { signature: string; type: string; examples: Example[] }[];
try {
  shapes = JSON.parse(await fs.readFile(SHAPES_FILE, "utf8"));
} catch {
  console.error("No .cache/shapes.json. Run npm run stories:shapes first.");
  process.exit(1);
}
const bySignature = new Map(shapes.map((s) => [s.signature, s]));

let drafts: unknown;
try {
  drafts = JSON.parse(await fs.readFile(input, "utf8"));
} catch (e) {
  console.error(`Could not read ${input} as JSON: ${(e as Error).message}`);
  process.exit(1);
}
if (!Array.isArray(drafts)) {
  console.error("The file must hold a JSON array of { signature, interest, template }.");
  process.exit(1);
}

const library: Record<string, { template: string; topic: string }[]> = structuredClone(STORY_LIBRARY);
const rejects: { signature: unknown; interest: unknown; template: unknown; reason: string }[] = [];
let added = 0;
let already = 0;

for (const raw of drafts) {
  const d = (raw ?? {}) as { signature?: unknown; interest?: unknown; template?: unknown };
  const reject = (reason: string) => rejects.push({ signature: d.signature, interest: d.interest, template: d.template, reason });
  if (typeof d.signature !== "string" || typeof d.template !== "string" || typeof d.interest !== "string") {
    reject("each item needs signature, interest and template as strings");
    continue;
  }
  const option = INTEREST_OPTIONS.find((o) => o.id === d.interest);
  if (!option) {
    reject(`unknown interest id "${d.interest}"; use an id from INTEREST_OPTIONS`);
    continue;
  }
  const shape = bySignature.get(d.signature);
  if (!shape) {
    reject("no problem has this signature; copy it exactly from .cache/shapes.json");
    continue;
  }
  const result = validateLibraryTemplate(d.signature, d.template, examplesAsProblems(shape.type, shape.examples));
  if (!result.ok) {
    reject(result.reason);
    continue;
  }
  const key = templateKey(d.signature, option.label);
  const list = library[key] ?? [];
  if (list.some((t) => t.template === result.template)) {
    already += 1;
    continue;
  }
  if (list.length >= MAX_VARIANTS) {
    reject(`this shape already has ${MAX_VARIANTS} ${option.label} stories`);
    continue;
  }
  library[key] = [...list, { template: result.template, topic: option.label }];
  added += 1;
}

// Sorted keys, one per line, so a diff shows exactly what changed.
const DRY = process.argv.includes("--dry");
const keys = Object.keys(library).sort();
const header = (await fs.readFile(LIBRARY_FILE, "utf8")).split("export const STORY_LIBRARY")[0];
const body = keys.map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(library[k])},`).join("\n");
if (!DRY) await fs.writeFile(
  LIBRARY_FILE,
  `${header}export const STORY_LIBRARY: Record<string, { template: string; topic: string }[]> = {\n${body}${body ? "\n" : ""}};\n`
);

const rejectsFile = input.replace(/\.json$/i, "") + ".rejects.json";
if (rejects.length) await fs.writeFile(rejectsFile, JSON.stringify(rejects, null, 1) + "\n");
else await fs.rm(rejectsFile, { force: true });

const total = Object.values(library).reduce((n, v) => n + v.length, 0);
console.log(`${drafts.length} drafts: ${added} added, ${already} already in the library, ${rejects.length} rejected.`);
if (rejects.length) {
  const reasons = new Map<string, number>();
  for (const r of rejects) {
    const short = r.reason.split(":")[0].slice(0, 70);
    reasons.set(short, (reasons.get(short) ?? 0) + 1);
  }
  for (const [r, n] of [...reasons].sort((a, b) => b[1] - a[1])) console.log(`  ${n}  ${r}`);
  console.log(`Rejects with reasons: ${rejectsFile}`);
}
console.log(`The library has ${total} templates under ${keys.length} keys.`);
