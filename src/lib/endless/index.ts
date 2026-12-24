import { COURSES, type CourseId } from "@/data/curriculum";
import { ALGEBRA_1 } from "./algebra1";
import { ALGEBRA_2 } from "./algebra2";
import { GEOMETRY } from "./geometry";
import { PRE_ALGEBRA } from "./prealgebra";
import { rng } from "./make";
import type { Dealt, Problem, Topic } from "./types";

/**
 * Endless practice: numbers-only problems, made on the spot, on every topic
 * of the four courses. A topic, a kind and a seed make the same problem
 * every time, so the page only has to remember those three and the chat
 * route can rebuild the problem itself instead of trusting what it is sent.
 */
export const TOPICS: Topic[] = [...PRE_ALGEBRA, ...ALGEBRA_1, ...GEOMETRY, ...ALGEBRA_2];

const BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export const getTopic = (id: string): Topic | undefined => BY_ID.get(id);
export const topicsOf = (course: CourseId): Topic[] => TOPICS.filter((t) => t.course === course);

/** The four courses in the order students take them, with the names they know them by. */
export const ENDLESS_COURSES: { id: CourseId; title: string }[] = (["pre-algebra", "algebra-1", "geometry", "algebra-2"] as const).map((id) => ({
  id,
  title: id === "algebra-2" ? "Algebra 2" : COURSES.find((c) => c.id === id)!.title,
}));

export const MAX_SEED = 2147483647;
export const newSeed = (): number => 1 + Math.floor(Math.random() * (MAX_SEED - 1));

/**
 * The keys an answer needs that a phone's number pad does not have: a comma
 * between two answers, and for an expression its letters and a plus. By the
 * kind of answer, never by its signs, so the keys give nothing away.
 */
function keysFor(p: Problem): string[] {
  const more = p.typing?.includes("comma") ? [","] : [];
  if (p.answer.kind === "expr") more.push(...(p.answer.text.replace(/sqrt|cbrt|log/g, "").match(/[a-z]/g) ?? []), "+");
  return [...new Set([...more, ...(p.keys ?? [])])];
}

/** The problem for a topic, a kind and a seed. Null for one that does not exist. */
export function deal(topicId: string, kind: string, seed: number): Dealt | null {
  const topic = BY_ID.get(topicId);
  if (!topic || !Object.hasOwn(topic.kinds, kind) || !Number.isInteger(seed) || seed < 1 || seed > MAX_SEED) return null;
  const p = topic.kinds[kind](rng(seed));
  return { ...p, keys: keysFor(p), topic: topicId, kind, seed };
}

const face = (p: Dealt) => `${p.ask}|${p.math.join("|")}|${p.fig?.labels.map((l) => l.t).join() ?? ""}`;

/** The same kind of problem with different numbers. */
export function another(p: Dealt): Dealt {
  for (let k = 0; k < 20; k += 1) {
    const next = deal(p.topic, p.kind, newSeed())!;
    if (face(next) !== face(p)) return next;
  }
  return deal(p.topic, p.kind, newSeed())!;
}

/**
 * A random problem from a course, or from one topic of it. `recent` are the
 * topics just seen, which wait their turn; `missed` are ones that went wrong
 * earlier, which come up more often until they stop going wrong.
 */
export function randomProblem(course: CourseId, opts: { topic?: string | null; recent?: string[]; missed?: string[] } = {}): Dealt {
  const only = opts.topic ? BY_ID.get(opts.topic) : undefined;
  const all = topicsOf(course);
  const rested = all.filter((t) => !opts.recent?.includes(t.id));
  const pool = rested.length ? rested : all;
  const weighted = pool.flatMap((t) => (opts.missed?.includes(t.id) ? [t, t, t] : [t]));
  const topic = only ?? weighted[Math.floor(Math.random() * weighted.length)];
  const kinds = Object.keys(topic.kinds);
  return deal(topic.id, kinds[Math.floor(Math.random() * kinds.length)], newSeed())!;
}
