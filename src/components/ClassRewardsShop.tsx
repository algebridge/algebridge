"use client";

import { useCallback, useEffect, useId, useState } from "react";
import { spendable } from "@/lib/bridgeys";
import { getProgress, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import {
  askForReward,
  cancelRewardRequest,
  chipIn,
  claimClassRewardRefunds,
  getClassRewards,
  getMyRewardRequests,
  MAX_WAITING,
  REWARD_GROUPS,
  rewardArt,
  rewardGroup,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
import { RewardArt } from "@/components/RewardArt";
import { prefersReducedMotion } from "@/lib/display";
import { fireConfetti, showToast } from "@/lib/notify";

/**
 * A class's rewards on the student's Classes page: class goals everyone
 * chips in to, the rewards one student can get, in their groups, and what
 * this student asked for. Shows nothing when the teacher turned them all off.
 */
const CHIPS = [10, 25, 50, 100];
export function ClassRewardsShop({ classId }: { classId: string }) {
  const [rewards, setRewards] = useState<ClassReward[]>([]);
  const [mine, setMine] = useState<RewardRequest[]>([]);
  const [balance, setBalance] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const headingId = useId();

  const load = useCallback(async () => {
    const back = await claimClassRewardRefunds();
    if (back > 0) {
      showToast({
        tone: "reward",
        icon: "spark",
        title: `+${back} Bridgeys back`,
        description:
          "From a class reward or class goal that was declined or cancelled.",
      });
    }
    const [r, m] = await Promise.all([
      getClassRewards(classId),
      getMyRewardRequests(classId),
    ]);
    setRewards(r.rewards);
    setMine(m);
  }, [classId]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const read = () => setBalance(spendable(getProgress()));
    read();
    window.addEventListener(PROGRESS_UPDATED_EVENT, read);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, read);
  }, []);

  if (rewards.length === 0 && mine.length === 0) return null;

  const goals = rewards.filter((r) => r.kind === "class");
  const perks = rewards.filter((r) => r.kind !== "class");
  const groups = [...REWARD_GROUPS, "Your own" as const]
    .map((g) => ({ g, list: perks.filter((r) => rewardGroup(r) === g) }))
    .filter(({ list }) => list.length > 0);
  const waiting = mine.filter((q) => q.status === "pending");
  const atLimit = waiting.length >= MAX_WAITING;
  const unlimited = !Number.isFinite(balance);

  async function ask(r: ClassReward) {
    setBusy(true);
    setNote(null);
    const res = await askForReward(r);
    setBusy(false);
    setNote({ ok: res.ok, text: res.message });
    if (res.ok && !prefersReducedMotion()) fireConfetti("small");
    await load();
  }

  async function give(g: ClassReward, amount: number) {
    setBusy(true);
    setNote(null);
    const res = await chipIn(g, amount);
    setBusy(false);
    setNote({ ok: res.ok, text: res.message });
    if (res.ok && !prefersReducedMotion())
      fireConfetti(res.reached ? "big" : "small");
    await load();
  }

  async function cancel(q: RewardRequest) {
    setBusy(true);
    const err = await cancelRewardRequest(q.id);
    setBusy(false);
    setNote(
      err
        ? { ok: false, text: err }
        : {
            ok: true,
            text: `Cancelled. ${q.cost} Bridgeys are on their way back.`,
          },
    );
    await load();
  }

  return (
    <section
      className="border-t border-slate-100 px-5 py-4"
      aria-labelledby={headingId}
      aria-busy={busy}
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={headingId} className="text-base font-semibold text-slate-900">
          Class rewards
        </h3>
        <p className="text-sm text-slate-600">
          You have{" "}
          <span className="font-semibold text-slate-900">
            {unlimited ? "unlimited" : balance}
          </span>{" "}
          Bridgeys
        </p>
      </div>

      {goals.length > 0 && (
        <details open className="rounded-xl border border-slate-200">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-900">
            <span className="flex-1">Class goals</span>
            <span className="text-xs font-normal text-slate-500">{goals.length}</span>
          </summary>
          {!unlimited && balance < CHIPS[0] && (
            <p className="border-t border-slate-100 px-3 pt-2 text-xs text-slate-600">
              Earn Bridgeys in practice to chip in.
            </p>
          )}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-3 border-t border-slate-100 p-3">
            {goals.map((g) => {
              const left = g.cost - g.raised;
              const pct = Math.min(100, Math.round((g.raised / g.cost) * 100));
              const chips = CHIPS.filter(
                (n) => n < left && (unlimited || n <= balance),
              );
              const rest = unlimited || left <= balance;
              return (
                <li
                  key={g.id}
                  className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-surface p-3"
                >
                  <div className="flex items-center gap-3">
                    <RewardArt art={rewardArt(g.title)} size={56} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-snug text-slate-900">
                        {g.title}
                      </p>
                      <div
                        className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label={`${g.title}, class total`}
                        aria-valuemin={0}
                        aria-valuemax={g.cost}
                        aria-valuenow={g.raised}
                        aria-valuetext={`${g.raised} of ${g.cost} Bridgeys`}
                      >
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        {g.raised} of {g.cost}
                        {g.mine > 0 && ` · ${g.mine} from you`}
                      </p>
                    </div>
                  </div>
                  {g.waiting && (
                    <p className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800">
                      Reached. Waiting for your teacher.
                    </p>
                  )}
                  {(chips.length > 0 || rest) && (
                    <div
                      className="flex flex-wrap gap-1.5"
                      role="group"
                      aria-label={`Chip in to ${g.title}`}
                    >
                      {chips.map((n) => (
                        <button
                          key={n}
                          type="button"
                          className="btn-secondary min-h-11 px-3 text-xs"
                          disabled={busy}
                          aria-label={`Chip in ${n} Bridgeys to ${g.title}`}
                          onClick={() => give(g, n)}
                        >
                          +{n}
                        </button>
                      ))}
                      {rest && (
                        <button
                          type="button"
                          className="btn-primary min-h-11 px-3 text-xs"
                          disabled={busy}
                          aria-label={`Finish ${g.title} with ${left} Bridgeys`}
                          onClick={() => give(g, left)}
                        >
                          Finish it ({left})
                        </button>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      )}

      {groups.map(({ g, list }, i) => (
        <details
          key={g}
          className="mt-3 rounded-xl border border-slate-200"
          open={i === 0 && goals.length === 0}
        >
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 py-2 text-sm font-semibold text-slate-900">
            <span className="flex-1">{g}</span>
            <span className="text-xs font-normal text-slate-500">
              {list.length}
            </span>
          </summary>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-3 border-t border-slate-100 p-3">
            {list.map((r) => {
              const short = !unlimited && balance < r.cost;
              const pct = unlimited
                ? 100
                : Math.min(100, Math.round((balance / r.cost) * 100));
              return (
                <li
                  key={r.id}
                  className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-surface p-3 text-center"
                >
                  <RewardArt art={rewardArt(r.title)} size={52} />
                  <p className="text-sm font-medium leading-snug text-slate-900">
                    {r.title}
                  </p>
                  <p className="text-xs text-slate-600">{r.cost} Bridgeys</p>
                  {short ? (
                    <div className="mt-auto w-full">
                      <div
                        className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                        role="progressbar"
                        aria-label={`Saving for ${r.title}`}
                        aria-valuemin={0}
                        aria-valuemax={r.cost}
                        aria-valuenow={balance}
                        aria-valuetext={`${balance} of ${r.cost} Bridgeys`}
                      >
                        <div
                          className="h-full rounded-full bg-bridge-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-slate-600">
                        {r.cost - balance} to go
                      </p>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn-primary mt-auto min-h-11 w-full"
                      disabled={busy || atLimit}
                      aria-label={`Get ${r.title} for ${r.cost} Bridgeys`}
                      onClick={() => ask(r)}
                    >
                      Get it
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </details>
      ))}

      <p className="mt-3 min-h-5 text-sm" role="status">
        {note ? (
          <span className={note.ok ? "text-emerald-700" : "text-red-700"}>
            {note.text}
          </span>
        ) : atLimit ? (
          <span className="text-slate-600">
            {MAX_WAITING} are waiting for your teacher. Ask for more once they
            hand one over.
          </span>
        ) : null}
      </p>

      {mine.length > 0 && (
        <>
          <h4 className="mt-2 text-sm font-semibold text-slate-900">Yours</h4>
          <ul className="mt-2 space-y-2">
            {mine.slice(0, 6).map((q) => (
              <li key={q.id} className="flex items-center gap-3">
                <RewardArt art={rewardArt(q.title)} size={36} />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-800">
                  {q.title}
                </span>
                <span className={STATUS_CLASS[q.status]}>
                  {STATUS_TEXT[q.status]}
                </span>
                {q.status === "pending" && (
                  <button
                    type="button"
                    className="btn-ghost min-h-11 px-3 text-xs"
                    disabled={busy}
                    aria-label={`Cancel ${q.title} and get ${q.cost} Bridgeys back`}
                    onClick={() => cancel(q)}
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

const STATUS_TEXT: Record<RewardRequest["status"], string> = {
  pending: "Waiting for your teacher",
  given: "Given",
  declined: "Declined, Bridgeys back",
  cancelled: "Cancelled, Bridgeys back",
};

const STATUS_CLASS: Record<RewardRequest["status"], string> = {
  pending:
    "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800",
  given:
    "rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800",
  declined: "text-xs text-slate-600",
  cancelled: "text-xs text-slate-600",
};
