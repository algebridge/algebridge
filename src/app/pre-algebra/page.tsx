import type { Metadata } from "next";
import { CourseHome } from "@/components/CourseHome";

export const metadata: Metadata = {
  title: "Pre-Algebra",
  description: "Free Grade 8 math practice before Algebra 1: transformations, slope, linear equations, functions, exponents and the Pythagorean theorem.",
};

export default function PreAlgebraPage() {
  return <CourseHome course="pre-algebra" />;
}
