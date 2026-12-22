"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { allUnits } from "@/data/curriculum";
import { GUEST_ROUND_EVENT, guestCredits, guestScore, takeGuestRound } from "@/lib/guest-round";
import { forgetMyClassContext } from "@/lib/my-class-context";
import { showToast } from "@/lib/notify";
import { recordProblemAttempt } from "@/lib/progress";
import { joinClassByCode } from "@/lib/teacher";

/**
 * Saves a round solved before there was an account (src/lib/guest-round.ts),
 * once, as soon as the account's own progress has loaded, and joins the class
 * the student chose on the finish card. No screen of its own.
 */
export function GuestRoundKeeper() {
  const { user, profile, configured, progressLoaded, needsRealName } = useAuth();
  const working = useRef(false);
  // Looks again when a confirmation email brings a round back.
  const [look, setLook] = useState(0);
  useEffect(() => {
    const again = () => setLook((n) => n + 1);
    window.addEventListener(GUEST_ROUND_EVENT, again);
    return () => window.removeEventListener(GUEST_ROUND_EVENT, again);
  }, []);
  const ready = configured && !!user && !!profile && progressLoaded && !needsRealName;
  const role = profile?.role;

  useEffect(() => {
    if (!ready || working.current) return;
    working.current = true;
    const round = takeGuestRound();
    void (async () => {
      // A teacher trying their own link is not a student with work to save.
      if (!round || role !== "student") return;
      for (const { correct, opts } of guestCredits(round)) recordProblemAttempt(round.skillId, correct, opts);
      const { solved } = guestScore(round.tries);
      if (solved > 0) {
        showToast({
          icon: "check",
          tone: "success",
          title: `${solved} ${solved === 1 ? "problem" : "problems"} saved`,
          description: `Your ${allUnits().flatMap((u) => u.skills).find((s) => s.id === round.skillId)?.title ?? "practice"} round is on your account.`,
        });
      }
      if (!round.joinCode) return;
      const { className, error } = await joinClassByCode(round.joinCode);
      if (error) {
        showToast({ icon: "classes", tone: "info", title: "You are not in the class yet", description: `${error} You can type the code on My classes.` });
        return;
      }
      forgetMyClassContext();
      showToast({ icon: "classes", tone: "success", title: `You joined ${className ?? "the class"}`, description: "Your teacher can see your progress now." });
    })().finally(() => {
      working.current = false;
    });
  }, [ready, role, look]);

  return null;
}
