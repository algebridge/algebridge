"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { LANDING_ATTR, SESSION_ATTR, isLandingPath } from "@/lib/landing";

/** Keeps <html data-landing> in step with who is here and where (lib/landing.ts). */
export function LandingFlag() {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    if (!loading) {
      if (user) root.setAttribute(SESSION_ATTR, "");
      else root.removeAttribute(SESSION_ATTR);
    }
    if (!isLandingPath(pathname)) return root.removeAttribute(LANDING_ATTR);
    // Until auth answers, the boot script's guess stands.
    if (loading) return;
    if (user) root.removeAttribute(LANDING_ATTR);
    else root.setAttribute(LANDING_ATTR, "");
  }, [user, loading, pathname]);

  return null;
}
