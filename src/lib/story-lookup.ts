/**
 * Serving a stored story template: find the templates for a problem's shape
 * and a student's interests, fill in the problem's numbers, and check the
 * result exactly as a freshly written story is checked.
 *
 * Pure and safe in the browser: it never imports the library itself, so the
 * client can fill stories the moment the templates for its problems arrive
 * (see /api/problems/stories), with no AI call and no wait per problem. The
 * server pipeline (story-pipeline.ts) and the import script use the same
 * functions, so a template is held to one set of rules everywhere.
 */

import { namesFavorite, topicKey, type InterestTopic } from "@/lib/interests";
import { checkRewrite, mathSpans, stripVariantTag, type PersonalizableProblem } from "@/lib/personalize";
import { checkTemplate, fillTemplate, readsWrongAtOne, signatureOf, templateId, templateKey } from "@/lib/story-templates";

export interface StoredTemplate {
  template: string;
  topic: string;
}

export function shapeOf(p: Pick<PersonalizableProblem, "prompt">) {
  return signatureOf(stripVariantTag(p.prompt));
}

/**
 * The equations and points of a shape, placeholders included: "{1}x − {2} =
 * {3}". Found by putting stand-in numbers where the placeholders are, since
 * the shape has no other digits, and reading the math the usual way.
 */
export function shapeSpans(signature: string): string[] {
  const stand = (k: number) => String(90000 + k);
  const filled = signature.replace(/\{(\d+)\}/g, (_, k) => stand(Number(k)));
  const math = mathSpans(filled).map((span) => span.replace(/9\d{4}/g, (n) => `{${Number(n) - 90000}}`));
  // A conversion chain ("{1} km → {2} m → {3} cm") is what an error-analysis
  // problem is about, and the writer kept leaving it out of the story.
  const chains = [...signature.matchAll(/\{\d+\}\s*[A-Za-z]+(?:\s*→\s*\{\d+\}\s*[A-Za-z]+)+/g)].map((m) => m[0]);
  return [...math, ...chains.filter((c) => !math.some((s) => s.includes(c)))];
}

/** A template filled with a problem's numbers, or why it cannot be shown. */
export function fillProblem(
  p: PersonalizableProblem,
  template: string
): { text: string } | { reason: string; detail?: string } {
  const text = fillTemplate(template, shapeOf(p).values);
  const atOne = readsWrongAtOne(text, stripVariantTag(p.prompt));
  if (atOne) {
    return { reason: "template", detail: `it reads "${atOne}" when a number is 1; write it so it works for any number, like "a {2}-hour drive"` };
  }
  const checked = checkRewrite(p, text);
  return checked.ok ? { text: checked.text } : { reason: checked.reason, detail: checked.detail };
}

/**
 * Stories about a student's favorites are kept apart from the ones written
 * before the real-detail check (Oct 28 2026), so none of those generic
 * "Frank Ocean's new track" stories is served again. Plain topics keep theirs.
 */
export function storyTopicKey(t: InterestTopic): string {
  return t.specifics ? `${topicKey(t)}|real` : topicKey(t);
}

/**
 * Where a shape's stories for a topic are stored, most specific first. A
 * student who named favorites ("Soccer|arsenal messi|real") gets stories about
 * them when one exists, and otherwise the shipped story for the plain
 * interest ("Soccer"), which is written for every fan of it.
 */
export function libraryKeys(signature: string, topic: InterestTopic): string[] {
  const own = templateKey(signature, storyTopicKey(topic));
  const plain = templateKey(signature, topic.label);
  return own === plain ? [own] : [own, plain];
}

/** Every key a set of problems and topics could be stored under. */
export function libraryKeysFor(signatures: string[], topics: InterestTopic[]): string[] {
  return [...new Set(signatures.flatMap((s) => topics.flatMap((t) => libraryKeys(s, t))))];
}

/**
 * The stored templates for a shape and topic that pass today's rules: the
 * favorites' own first, then the plain interest's. A favorites story must
 * name a favorite; a plain one is fine for anyone who picked the interest.
 */
export function storedFor(
  lookup: (key: string) => StoredTemplate[] | undefined,
  signature: string,
  topic: InterestTopic
): StoredTemplate[] {
  const [own, plain] = libraryKeys(signature, topic);
  const spans = shapeSpans(signature);
  const pass = (t: StoredTemplate) => checkTemplate(signature, t.template, spans).ok;
  const mine = (lookup(own) ?? []).filter((t) => pass(t) && namesFavorite(t.template, topic));
  const general = plain ? (lookup(plain) ?? []).filter(pass) : [];
  return [...mine, ...general.filter((g) => !mine.some((m) => m.template === g.template))];
}

export interface LibraryStory {
  prompt: string;
  topic: string;
  templateId: string;
}

/**
 * A stored story for one problem, or null. Starts from a different interest
 * per problem (`turn`) so a session is not all one world, and skips any
 * template in `seen`, because a repeat with new numbers reads as a template.
 * Variants within one interest are tried in a stable order rotated by `turn`,
 * so the same call gives the same story (no flicker on a re-render).
 */
export function libraryStory(
  p: PersonalizableProblem,
  topics: InterestTopic[],
  lookup: (key: string) => StoredTemplate[] | undefined,
  seen: Set<string>,
  turn: number
): LibraryStory | null {
  if (!topics.length) return null;
  const signature = shapeOf(p).signature;
  for (let k = 0; k < topics.length; k += 1) {
    const topic = topics[(turn + k) % topics.length];
    const list = storedFor(lookup, signature, topic);
    for (let v = 0; v < list.length; v += 1) {
      const t = list[(turn + v) % list.length];
      const id = templateId(t.template);
      if (seen.has(id)) continue;
      const filled = fillProblem(p, t.template);
      if ("reason" in filled) continue;
      return { prompt: filled.text, topic: t.topic, templateId: id };
    }
  }
  return null;
}
