"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";

/**
 * For someone without an account only. It is in the HTML the server sends,
 * before anyone knows who is looking, so a search engine or an AI assistant
 * reads what a visitor reads. A browser that holds a session never paints it
 * (.visitor-only in feel.css), and it leaves the page once the account loads.
 * A development server opens the course signed out, so there it goes too.
 */
export function VisitorOnly({ children }: { children: ReactNode }) {
  const { user, loading, configured } = useAuth();
  const visitor = configured && (loading || (!user && process.env.NODE_ENV !== "development"));
  return visitor ? <div className="visitor-only">{children}</div> : null;
}
