import type { Metadata } from "next";
import { CourseHome } from "@/components/CourseHome";

export const metadata: Metadata = {
  title: "Geometry",
  description: "Free high school geometry practice: congruence, similarity, right triangle trigonometry, solids, coordinates, circles and probability.",
};

export default function GeometryPage() {
  return <CourseHome course="geometry" />;
}
