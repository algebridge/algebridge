import type { Metadata } from "next";
import { CourseHome } from "@/components/CourseHome";

export const metadata: Metadata = {
  title: "Pre-Algebra",
  description: "Free Grade 6 math practice: area, ratios, rates and percents, dividing fractions, decimals, expressions, negative numbers and data.",
};

export default function PreAlgebraPage() {
  return <CourseHome course="pre-algebra" />;
}
