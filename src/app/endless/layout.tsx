import type { ReactNode } from "react";
import "katex/dist/katex.min.css";
import "./endless.css";

export const metadata = {
  title: "Endless practice",
  description: "Unlimited math problems, just numbers: Pre-Algebra, Algebra 1, Geometry and Algebra 2. Get stuck and see every step.",
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
