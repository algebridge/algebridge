/**
 * Which shelves the shop (/shop) has for this student, and which one is open.
 * Pure, so the tests hold the rules: class rewards first, nothing for the
 * house when the teacher turned it off, no rink pieces when the games are off.
 */

export type ShopShelf = "class" | "furniture" | "houses" | "garden" | "titles" | "rink";

export interface ShelfTab {
  id: ShopShelf;
  label: string;
}

export function shopShelves({ hasClass, houseOff, school }: { hasClass: boolean; houseOff: boolean; school: boolean }): ShelfTab[] {
  const out: ShelfTab[] = [];
  if (hasClass) out.push({ id: "class", label: "Class rewards" });
  if (!houseOff) {
    out.push({ id: "furniture", label: "Furniture" }, { id: "houses", label: "Houses" }, { id: "garden", label: "Garden" }, { id: "titles", label: "Titles" });
    if (!school) out.push({ id: "rink", label: "Rink" });
  }
  return out;
}

/** The shelf asked for if this student has it, otherwise their first one; null when there is nothing to sell them. */
export function openShelf(shelves: ShelfTab[], asked: string | null): ShopShelf | null {
  return (shelves.find((s) => s.id === asked) ?? shelves[0])?.id ?? null;
}
