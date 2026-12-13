"use client";

import { isArcadeTester } from "@/lib/arcade/testers";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useProgress } from "@/hooks/useProgress";
import { useCurrentCourse } from "@/components/CourseSwitch";
import { getProgress } from "@/lib/progress";
import { getReviewQueueCount } from "@/lib/spaced-repetition";
import { COURSES } from "@/data/curriculum";
import { getUnreadCount, subscribeToIncomingMessages, MESSAGES_READ_EVENT } from "@/lib/social";
import { buildNav, type NavSection } from "@/lib/nav";
import { UNREAD_POLL_MS, wantsLiveInbox } from "@/lib/realtime-scope";
import { usePathname } from "next/navigation";
import type { CourseStats, ContinueTarget } from "@/lib/progress";

interface AppNavState {
  sections: NavSection[];
  continueTarget: ContinueTarget | null;
  stats: CourseStats;
  mounted: boolean;
  unread: number;
  reviewCount: number;
}

const AppNavContext = createContext<AppNavState | null>(null);

/**
 * Computes the shell's shared state (nav, unread badge, review queue) once, so
 * the sidebar and the top bar don't each open their own realtime subscription.
 */
export function AppNavProvider({ children }: { children: React.ReactNode }) {
  const { user, profile, configured } = useAuth();
  // The top bar, the sidebar and Continue follow the course of the page.
  const course = useCurrentCourse();
  const { stats, continueTarget, mounted } = useProgress(course);
  const [reviewCount, setReviewCount] = useState(0);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    // Review counts only the course you are in, like everything else in the shell.
    const units = COURSES.find((c) => c.id === course)?.units ?? [];
    const skillMeta = units.flatMap((u) =>
      u.skills.map((s) => ({ id: s.id, title: s.title, unitId: u.id, unitTitle: u.title }))
    );
    setReviewCount(getReviewQueueCount(getProgress().skills, skillMeta));
  }, [stats.completedSkills, course]);

  // The unread badge. Live (one Realtime channel) only on the pages that need
  // it (src/lib/realtime-scope.ts); everywhere else the count is fetched on
  // load and every UNREAD_POLL_MS while the tab is visible, so lesson and
  // practice pages open no inbox websocket.
  const pathname = usePathname();
  const live = wantsLiveInbox(pathname);
  useEffect(() => {
    if (!user) {
      setUnread(0);
      return;
    }
    let active = true;
    const load = () => getUnreadCount().then((n) => active && setUnread(n));
    load();
    window.addEventListener(MESSAGES_READ_EVENT, load);

    if (live) {
      const unsub = subscribeToIncomingMessages(user.id, load);
      return () => {
        active = false;
        unsub();
        window.removeEventListener(MESSAGES_READ_EVENT, load);
      };
    }

    let timer: ReturnType<typeof setInterval> | null = null;
    const start = () => {
      if (!timer) timer = setInterval(load, UNREAD_POLL_MS);
    };
    const stop = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };
    const onVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        load();
        start();
      }
    };
    if (!document.hidden) start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener(MESSAGES_READ_EVENT, load);
    };
  }, [user?.id, live]);

  const arcadeTester = configured && isArcadeTester(profile?.displayName);
  const sections = useMemo(
    () =>
      buildNav({
        signedIn: !!user,
        role: profile?.role ?? "student",
        isAdmin: !!profile?.isAdmin,
        reviewCount,
        unreadCount: unread,
        course,
        arcadeTester,
      }),
    [user, profile?.role, profile?.isAdmin, reviewCount, unread, course, arcadeTester]
  );

  // "Continue" drops the student straight into a lesson, and lessons sit behind
  // CourseGate. Offering it to a signed-out visitor would only walk them into
  // the sign-up wall, so the shell hides it until there's an account.
  const value: AppNavState = {
    sections,
    continueTarget: configured && !user ? null : continueTarget,
    stats,
    mounted,
    unread,
    reviewCount,
  };

  return <AppNavContext.Provider value={value}>{children}</AppNavContext.Provider>;
}

export function useAppNavState(): AppNavState {
  const ctx = useContext(AppNavContext);
  if (!ctx) throw new Error("useAppNavState must be used within AppNavProvider");
  return ctx;
}
