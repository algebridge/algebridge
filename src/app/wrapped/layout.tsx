import type { ReactNode } from "react";

export const metadata = { title: "Your Wrapped" };

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
