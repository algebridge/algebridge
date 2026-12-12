"use client";

import { usePathname, useRouter } from "next/navigation";
import { isBareRoute } from "@/lib/bare-route";
import { useAuth } from "@/lib/auth";

/**
 * Turning teacher view on lands on the teacher's dashboard; turning it off
 * from a teacher-only page goes home, since that page is about to close.
 */
export function useTeacherViewSwitch(): { available: boolean; on: boolean; toggle: () => void } {
  const { realAdmin, teacherView, setTeacherView } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  return {
    available: realAdmin,
    on: teacherView,
    toggle() {
      if (teacherView) {
        setTeacherView(false);
        if (pathname?.startsWith("/teacher")) router.push("/");
      } else {
        setTeacherView(true);
        router.push("/teacher");
      }
    },
  };
}

/**
 * The line under the header while teacher view is on (lib/teacher-view.ts),
 * so the founder always knows why the app looks different and has the way
 * back on every page.
 */
export function TeacherViewBar() {
  const { on, toggle } = useTeacherViewSwitch();
  const pathname = usePathname();
  if (!on || isBareRoute(pathname)) return null;
  return (
    <aside aria-label="Teacher view" className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <p className="text-sm text-amber-900">
          <span className="font-semibold">Teacher view is on.</span>{" "}
          <span className="hidden sm:inline">You see Algebridge the way a teacher account does. Only you have this switch.</span>
        </p>
        <button type="button" onClick={toggle} className="btn-secondary btn-sm shrink-0">
          Back to my view
        </button>
      </div>
    </aside>
  );
}
