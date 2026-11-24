/**
 * A small table inside a problem's prompt, written so it still reads as text:
 *
 *   [[Hours worked: 4, 5, 8 | Pay in dollars: 12, 15, 24]]
 *
 * Each row is "label: value, value, ...", rows split by " | ". The problem
 * card draws it as a real table (components/PromptText.tsx); anything that
 * reads the prompt as plain text (the story writer, Archie, a screen reader,
 * the checkers) still gets readable rows. Every row has the same number of
 * values. Keep values short: numbers, money, or a word or two.
 */

export interface PromptTableRow {
  label: string;
  cells: string[];
}

export const TABLE_TOKEN = /\[\[([^\[\]]+)\]\]/g;

/** The marker for a table, from its rows. */
export function promptTable(rows: { label: string; cells: (string | number)[] }[]): string {
  return `[[${rows.map((r) => `${r.label}: ${r.cells.map(String).join(", ")}`).join(" | ")}]]`;
}

/** The rows of a table marker's inside text, or null when it is not a well-formed table. */
export function parseTableBody(body: string): PromptTableRow[] | null {
  const rows = body.split(" | ").map((r) => {
    const at = r.indexOf(":");
    if (at <= 0) return null;
    return { label: r.slice(0, at).trim(), cells: r.slice(at + 1).split(",").map((c) => c.trim()) };
  });
  if (rows.some((r) => !r || !r.label || r.cells.some((c) => c === ""))) return null;
  const width = rows[0]!.cells.length;
  return rows.every((r) => r!.cells.length === width) ? (rows as PromptTableRow[]) : null;
}

/** Every table in a prompt, in order. */
export function tablesIn(prompt: string): PromptTableRow[][] {
  return [...String(prompt ?? "").matchAll(TABLE_TOKEN)].map((m) => parseTableBody(m[1])).filter((t): t is PromptTableRow[] => !!t);
}

/** A prompt split into its sentences and its tables, for drawing. */
export function splitPrompt(prompt: string): ({ text: string } | { table: PromptTableRow[] })[] {
  const out: ({ text: string } | { table: PromptTableRow[] })[] = [];
  let cursor = 0;
  for (const m of String(prompt ?? "").matchAll(TABLE_TOKEN)) {
    const at = m.index ?? 0;
    const table = parseTableBody(m[1]);
    if (!table) continue;
    if (at > cursor) out.push({ text: prompt.slice(cursor, at).trim() });
    out.push({ table });
    cursor = at + m[0].length;
  }
  if (cursor < prompt.length) out.push({ text: prompt.slice(cursor).trim() });
  return out.filter((p) => !("text" in p) || p.text);
}

/** A prompt with its tables written out as one line each, for places that only show text. */
export function promptAsText(prompt: string): string {
  return String(prompt ?? "").replace(TABLE_TOKEN, (whole, body) => {
    const t = parseTableBody(body);
    return t ? t.map((r) => `${r.label}: ${r.cells.join(", ")}`).join("; ") + "." : whole;
  });
}
