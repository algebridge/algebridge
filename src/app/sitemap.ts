import type { MetadataRoute } from "next";
import { visibleUnits } from "@/data/curriculum";

const BASE = "https://learn.algebridge.org";
const PAGES = [
  "", "/pre-algebra", "/geometry", "/endless", "/games", "/try", "/schools", "/competition", "/safety", "/privacy", "/terms",
  "/guidelines", "/accessibility",
];

/** The public pages and every lesson of the courses visitors can open. A hidden course (Algebra 2) stays out. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({ url: `${BASE}${path}` })),
    ...visibleUnits().flatMap((unit) => unit.skills.map((skill) => ({ url: `${BASE}/learn/${unit.id}/${skill.id}` }))),
  ];
}
