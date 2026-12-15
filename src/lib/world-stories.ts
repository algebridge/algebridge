/**
 * Serving a world story (src/data/world-stories.ts), and the one place that
 * decides what a problem is shown as:
 *
 *   1. a library story for one of the student's interests,
 *   2. a world story for the kind of interest it is,
 *   3. a scene (src/lib/interest-scenes.ts), by whoever calls this.
 *
 * Pure and safe in the browser.
 */

import { INTEREST_OPTIONS, type InterestTopic } from "@/lib/interests";
import { checkRewrite, stripVariantTag, type PersonalizableProblem } from "@/lib/personalize";
import { libraryStory, sayUnits, type LibraryStory, type StoredTemplate } from "@/lib/story-lookup";
import { readsWrongAtOne, templateId } from "@/lib/story-templates";
import { WORLD_OF_INTEREST, WORLD_STORIES, type StoryWorld } from "@/data/world-stories";

const NUMBER = /\d+(?:\.\d+)?/g;

/** A prompt with each number replaced by {1}, {2}, ... in order, and the numbers taken out. */
export function numberShape(prompt: string): { shape: string; values: string[] } {
  const values: string[] = [];
  const shape = prompt.replace(NUMBER, (m) => {
    values.push(m);
    return `{${values.length}}`;
  });
  return { shape, values };
}

const ID_BY_LABEL = new Map(INTEREST_OPTIONS.map((o) => [o.label.toLowerCase(), o.id]));

/**
 * The world whose stories are truly about this interest, or null. An interest
 * in the student's own words has none, and neither does one no world fits
 * (WORLD_OF_INTEREST says why).
 */
export function worldOfTopic(topic: Pick<InterestTopic, "label">): StoryWorld | null {
  const id = ID_BY_LABEL.get(topic.label.toLowerCase());
  return id ? WORLD_OF_INTEREST[id] ?? null : null;
}

/** A world template with a problem's numbers in it, if it still is that problem. */
export function fillWorld(p: PersonalizableProblem, template: string): string | null {
  const asked = stripVariantTag(p.prompt);
  const { values } = numberShape(asked);
  const text = sayUnits(template.replace(/\{(\d+)\}/g, (whole, k) => values[Number(k) - 1] ?? whole));
  if (/\{\d+\}/.test(text) || readsWrongAtOne(text, asked)) return null;
  const checked = checkRewrite(p, text);
  return checked.ok ? checked.text : null;
}

/**
 * A world story for one problem, or null. Starts from a different interest
 * per problem (`turn`), like libraryStory, and skips a template in `seen`.
 */
export function worldStory(p: PersonalizableProblem, topics: InterestTopic[], seen: Set<string>, turn: number): LibraryStory | null {
  if (!topics.length) return null;
  const byWorld = WORLD_STORIES[numberShape(stripVariantTag(p.prompt)).shape];
  if (!byWorld) return null;
  for (let k = 0; k < topics.length; k += 1) {
    const topic = topics[(turn + k) % topics.length];
    const world = worldOfTopic(topic);
    const template = world ? byWorld[world] : undefined;
    if (!template) continue;
    const id = templateId(template);
    if (seen.has(id)) continue;
    const text = fillWorld(p, template);
    if (text) return { prompt: text, topic: topic.label, templateId: id };
  }
  return null;
}

/** The best full story there is for a problem: the interest's own, else its world's. Null means a scene. */
export function fullStory(
  p: PersonalizableProblem,
  topics: InterestTopic[],
  lookup: (key: string) => StoredTemplate[] | undefined,
  seen: Set<string>,
  turn: number
): LibraryStory | null {
  return libraryStory(p, topics, lookup, seen, turn) ?? worldStory(p, topics, seen, turn);
}
