import type { Metadata } from "next";
import { CourseHome } from "@/components/CourseHome";

export const metadata: Metadata = {
  title: "Math 8",
  description: "Free Grade 8 math practice before Algebra 1: transformations, slope, linear equations, functions, exponents and the Pythagorean theorem.",
};

export default function Math8Page() {
  return <CourseHome course="math-8" />;
}
