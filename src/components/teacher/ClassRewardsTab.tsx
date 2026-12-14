"use client";

import { useCallback, useEffect, useId, useState } from "react";
import {
  decideClassReward,
  getClassRewardRequests,
  getClassRewards,
  MAX_REWARDS,
  PRICE_STEPS,
  priceChoices,
  REWARD_GROUPS,
  REWARD_IDEAS,
  rewardArt,
  saveClassReward,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
import { RewardArt } from "@/components/RewardArt";
import type { ClassInfo } from "@/types";

/**
 * Rewards: what is waiting to be handed over, the class's rewards, and a
 * gallery of ideas to add with one tap. Short on purpose (teacher screens
 * carry no explanations).
 */
export function ClassRewardsTab({
  classInfo,
  onWaitingChange,
}: {
  classInfo: ClassInfo;
  onWaitingChange?: (n: number) => void;
}) {
  const [rewards, setRewards] = useState<ClassReward[]>([]);
  const [requests, setRequests] = useState<RewardRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const [r, q] = await Promise.all([getClassRewards(classInfo.id), getClassRewardRequests(classInfo.id)]);
    setRewards(r.rewards);
    setError(r.error);
    setRequests(q);
    setLoading(false);
  }, [classInfo.id]);

  useEffect(() => {
    setLoading(true);
    void load();
    // New requests arrive while the tab is open in class.
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 30000);
    return () => window.clearInterval(id);
  }, [load]);

  const waiting = requests.filter((q) => q.status === "pending");
  const history = requests.filter((q) => q.status !== "pending").slice(0, 20);

  useEffect(() => {
    onWaitingChange?.(waiting.length);
  }, [waiting.length, onWaitingChange]);

  async function run(done: string, task: () => Promise<string | null>) {
    setBusy(true);
    setError(null);
    const err = await task();
    setBusy(false);
    if (err) setError(err);
    else setSaid(done);
    await load();
  }

  const add = (title: string, cost: number) =>
    run(`Added ${title}.`, () => saveClassReward(classInfo.id, { id: null, title, cost, active: true }));

  if (loading) return <p className="py-8 text-center text-sm text-slate-500">Loading…</p>;

  const full = rewards.length >= MAX_REWARDS;
  const have = new Set(rewards.map((r) => r.title.toLowerCase()));
  const ideas = REWARD_IDEAS.filter((i) => !have.has(i.title.toLowerCase()));

  return (
    <div className="space-y-5" aria-busy={busy}>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <section className="panel" aria-labelledby="rw-waiting">
        <div className="panel-head">
          <h2 id="rw-waiting" className="panel-title">
            Waiting
          </h2>
          <span className="text-sm text-slate-500">{waiting.length}</span>
        </div>
        {waiting.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-500">Nothing waiting.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {waiting.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <RewardArt art={rewardArt(q.title)} size={44} />
                <p className="min-w-0 flex-1 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">{q.studentName}</span> · {q.title}
                  <span className="block text-xs text-slate-500">
                    {q.cost} Bridgeys · {ago(q.createdAt)}
                  </span>
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-primary min-h-11"
                    disabled={busy}
                    aria-label={`Given: ${q.title} for ${q.studentName}`}
                    onClick={() => run(`Marked given for ${q.studentName}.`, () => decideClassReward(q.id, "given"))}
                  >
                    Given
                  </button>
                  <button
                    type="button"
                    className="btn-secondary min-h-11"
                    disabled={busy}
                    aria-label={`Decline ${q.title} for ${q.studentName}. Their Bridgeys go back.`}
                    onClick={() => run(`Declined. ${q.studentName} gets the Bridgeys back.`, () => decideClassReward(q.id, "declined"))}
                  >
                    Decline
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="rw-mine">
        <div className="panel-head">
          <h2 id="rw-mine" className="panel-title">
            Your rewards
          </h2>
          <span className="text-sm text-slate-500">
            {rewards.length} of {MAX_REWARDS}
          </span>
        </div>
        {rewards.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-500">Pick some below.</p>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-3 p-4">
            {rewards.map((r) => (
              <MyReward
                key={r.id}
                reward={r}
                busy={busy}
                onPrice={(cost) =>
                  run(`${r.title} now costs ${cost}.`, () =>
                    saveClassReward(classInfo.id, { id: r.id, title: r.title, cost, active: true }),
                  )
                }
                onRemove={() =>
                  run(`Removed ${r.title}.`, () =>
                    saveClassReward(classInfo.id, { id: r.id, title: r.title, cost: r.cost, active: false, removed: true }),
                  )
                }
              />
            ))}
          </ul>
        )}
      </section>

      {!full && (
        <section className="panel" aria-labelledby="rw-add">
          <div className="panel-head">
            <h2 id="rw-add" className="panel-title">
              Add rewards
            </h2>
          </div>
          {REWARD_GROUPS.map((g) => {
            const inGroup = ideas.filter((i) => i.group === g);
            if (inGroup.length === 0) return null;
            const headId = `rw-g-${g.replace(/\W+/g, "-").toLowerCase()}`;
            return (
              <div key={g} className="px-4 pt-4">
                <h3 id={headId} className="text-sm font-semibold text-slate-700">
                  {g}
                </h3>
                <ul aria-labelledby={headId} className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(9.5rem,1fr))] gap-2.5">
                  {inGroup.map((i) => (
                    <li key={i.title}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => add(i.title, i.cost)}
                        aria-label={`Add ${i.title}, ${i.cost} Bridgeys`}
                        className="group flex h-full min-h-11 w-full flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-surface p-2.5 text-center transition hover:border-bridge-300 hover:shadow-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500 focus-visible:ring-offset-2 disabled:opacity-60"
                      >
                        <RewardArt art={i.art} size={52} />
                        <span className="text-sm font-medium leading-snug text-slate-900">{i.title}</span>
                        <span className="mt-auto flex items-center gap-2 pt-1 text-xs text-slate-500">
                          {i.cost} Bridgeys
                          <span className="rounded-full bg-bridge-50 px-2.5 py-0.5 font-semibold text-bridge-700 group-hover:bg-bridge-100">
                            Add
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
          <OwnReward busy={busy} onAdd={add} />
        </section>
      )}

      {history.length > 0 && (
        <details className="panel">
          <summary className="cursor-pointer px-5 py-3 text-sm font-semibold text-slate-700">History</summary>
          <ul className="divide-y divide-slate-100 border-t border-slate-100">
            {history.map((q) => (
              <li key={q.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate text-slate-700">
                  {q.studentName} · {q.title}
                </span>
                <span className={q.status === "given" ? "font-medium text-emerald-700" : "text-slate-500"}>
                  {STATUS[q.status]}
                </span>
                <span className="w-20 text-right text-xs text-slate-500">{ago(q.decidedAt ?? q.createdAt)}</span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

const STATUS: Record<RewardRequest["status"], string> = {
  pending: "Waiting",
  given: "Given",
  declined: "Declined",
  cancelled: "Cancelled",
};

function MyReward({
  reward,
  busy,
  onPrice,
  onRemove,
}: {
  reward: ClassReward;
  busy: boolean;
  onPrice: (cost: number) => void;
  onRemove: () => void;
}) {
  const priceId = useId();
  return (
    <li className="flex items-center gap-3 rounded-xl border border-slate-200 bg-surface p-3">
      <RewardArt art={rewardArt(reward.title)} size={52} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium leading-snug text-slate-900">{reward.title}</p>
        <label htmlFor={priceId} className="sr-only">
          Price of {reward.title}
        </label>
        <select
          id={priceId}
          className="field mt-1 min-h-9 w-auto py-1 pr-8 text-xs"
          value={reward.cost}
          disabled={busy}
          onChange={(e) => onPrice(Number(e.target.value))}
        >
          {priceChoices(reward.cost).map((p) => (
            <option key={p} value={p}>
              {p} Bridgeys
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        disabled={busy}
        aria-label={`Remove ${reward.title}`}
        title="Remove"
        onClick={onRemove}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </li>
  );
}

function OwnReward({ busy, onAdd }: { busy: boolean; onAdd: (title: string, cost: number) => void }) {
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState(150);
  const nameId = useId();
  const priceId = useId();
  const clean = title.trim();
  return (
    <form
      className="flex flex-wrap items-end gap-3 border-t border-slate-100 px-5 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!clean) return;
        onAdd(clean, cost);
        setTitle("");
      }}
    >
      <RewardArt art={rewardArt(clean)} size={44} className="hidden sm:inline-flex" />
      <div className="min-w-[12rem] flex-1">
        <label htmlFor={nameId} className="text-sm font-medium text-slate-700">
          Your own
        </label>
        <input
          id={nameId}
          className="field mt-1 min-h-11 w-full"
          value={title}
          maxLength={60}
          placeholder="Pick the class playlist"
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor={priceId} className="text-sm font-medium text-slate-700">
          Price
        </label>
        <select
          id={priceId}
          className="field mt-1 block min-h-11"
          value={cost}
          onChange={(e) => setCost(Number(e.target.value))}
        >
          {PRICE_STEPS.map((p) => (
            <option key={p} value={p}>
              {p} Bridgeys
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="btn-primary min-h-11" disabled={!clean || busy}>
        Add
      </button>
    </form>
  );
}

function ago(iso: string): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  return `${Math.round(h / 24)} d ago`;
}
