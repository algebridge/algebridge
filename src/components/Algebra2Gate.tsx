"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { SHOW_ALGEBRA_2 } from "@/data/curriculum";
import { hasAlgebra2Access } from "@/lib/early-access";

/**
 * Whether this visitor may open Algebra 2: everyone when SHOW_ALGEBRA_2 is on,
 * otherwise only the accounts in src/lib/early-access.ts, and on the live site
 * nobody while OPEN_ON_LIVE_SITE is off. "checking" while the sign-in loads.
 */
export function useAlgebra2Access(): "checking" | "open" | "closed" {
  const { user, loading } = useAuth();
  const [state, setState] = useState<"checking" | "open" | "closed">(SHOW_ALGEBRA_2 ? "open" : "checking");
  const email = user?.email ?? null;

  useEffect(() => {
    if (SHOW_ALGEBRA_2 || loading) return;
    let live = true;
    hasAlgebra2Access(email).then((ok) => live && setState(ok ? "open" : "closed"));
    return () => {
      live = false;
    };
  }, [email, loading]);

  return state;
}

/**
 * Wraps Algebra 2's pages while the course is hidden. Ivan's accounts see the
 * page on localhost; anyone else, and everyone on the live site, is sent home.
 */
export function Algebra2Gate({ children }: { children: ReactNode }) {
  const access = useAlgebra2Access();
  const router = useRouter();

  useEffect(() => {
    if (access === "closed") router.replace("/");
  }, [access, router]);

  if (access === "open") return <>{children}</>;
  return <div aria-busy="true" className="mx-auto mt-24 h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-slate-500" />;
}
