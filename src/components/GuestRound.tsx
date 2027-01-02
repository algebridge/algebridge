"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Skill } from "@/types";
import { TryProblem } from "@/components/TryProblem";
import { Archie } from "@/components/archie/Archie";
import { Icon } from "@/components/Icon";
import {
  GUEST_ROUND_SIZE,
  addGuestTry,
  chooseGuestClass,
  finishGuestRound,
  guestScore,
  peekGuestRound,
  startGuestRound,
  type GuestTry,
} from "@/lib/guest-round";

/**
 * What a signed-out visitor gets on a lesson link: five real problems on that
 * skill, then an account that keeps them. It takes the place of the sign-up
 * wall on the lesson only; the rest of the course still opens with an account.
 */
export function GuestRound({ skill, path, classCode }: { skill: Skill; path: string; classCode: string | null }) {
  // A round already finished in this tab comes back finished, so a student who
  // looked at the sign-up page and pressed Back does not have to do it again.
  const [finished, setFinished] = useState<GuestTry[] | null>(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    const kept = peekGuestRound();
    if (kept?.skillId === skill.id && kept.done) setFinished(kept.tries);
    else startGuestRound(skill.id);
  }, [skill.id]);

  const back = encodeURIComponent(path);
  const keepClass = () => chooseGuestClass(skill.id, classCode);

  if (finished) {
    const { firstTry } = guestScore(finished);
    const left = GUEST_ROUND_SIZE - firstTry;
    return (
      <section className="panel" aria-labelledby="guest-done">
        <div className="panel-body flex flex-col gap-4 sm:flex-row sm:items-start">
          <Archie pose="happy" size={72} mark="star" />
          <div className="min-w-0 flex-1">
            <h2 id="guest-done" className="text-lg font-semibold text-slate-900">
              {firstTry} of {GUEST_ROUND_SIZE} right on the first try
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {left <= 0
                ? `That finishes ${skill.title}. Make a free account and it is saved to it.`
                : `Make a free account and this round is saved to it. ${left} more right on the first try ${left === 1 ? "finishes" : "finish"} ${skill.title}.`}
            </p>
            {classCode && (
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                You also join the class with code{" "}
                <strong className="font-mono tracking-wider text-slate-900">{classCode}</strong>. Its teacher then sees
                your name, email and progress.
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={`/login?next=${back}`} onClick={keepClass} className="btn-primary">
                {classCode ? "Save it and join the class" : "Save it with a free account"}
              </Link>
              <Link href={`/login?mode=signin&next=${back}`} onClick={keepClass} className="btn-secondary">
                I already have an account
              </Link>
            </div>
            <button
              type="button"
              onClick={() => {
                startGuestRound(skill.id);
                setFinished(null);
                setAgain((n) => n + 1);
              }}
              className="mt-3 text-sm font-medium text-slate-500 underline underline-offset-2 hover:text-slate-800"
            >
              Do five different ones
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label={`Practice ${skill.title}`} className="guest-room space-y-3">
      <div className="hue-tint flex items-start gap-3 rounded-xl border px-4 py-3">
        <Icon name="pen" size={17} className="hue-ink mt-0.5 shrink-0" />
        <p className="text-sm text-slate-700">
          <span className="font-semibold text-slate-900">Start right here, no account needed.</span> Solve{" "}
          {GUEST_ROUND_SIZE} problems, then make a free account to save them{classCode ? " and join your class" : ""}.
        </p>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-surface shadow-panel">
        <TryProblem
          key={`${skill.id}-${again}`}
          skillId={skill.id}
          count={GUEST_ROUND_SIZE}
          card={false}
          reportHeight={false}
          onTry={addGuestTry}
          onFinish={() => {
            finishGuestRound(skill.id);
            setFinished(peekGuestRound()?.tries ?? []);
          }}
          finishLabel="See how you did"
        />
      </div>
      <p className="text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href={`/login?mode=signin&next=${encodeURIComponent(classCode ? `${path}?class=${classCode}` : path)}`}
          className="font-medium text-bridge-700 underline underline-offset-2"
        >
          Sign in
        </Link>{" "}
        for the video, every worked example and your saved work.
      </p>
    </section>
  );
}
