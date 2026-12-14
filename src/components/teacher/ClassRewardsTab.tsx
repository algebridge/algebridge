"use client";

import { useCallback, useEffect, useState } from "react";
import {
  decideClassReward,
  getClassRewardRequests,
  getClassRewards,
  MAX_REWARDS,
  REWARD_IDEAS,
  saveClassReward,
  type ClassReward,
  type RewardRequest,
} from "@/lib/class-rewards";
import type { ClassInfo } from "@/types";

/**
 * Rewards: perks the class can buy with Bridgeys, and the requests waiting to
 * be handed over. Kept short on purpose (teacher screens carry no
 * explanations).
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
  const [busy, setBusy] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [cost, setCost] = useState("150");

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
    const id = window.setInterval(() => void load(), 30000);
    return () => window.clearInterval(id);
  }, [load]);

  const waiting = requests.filter((q) => q.status === "pending");
  const recent = requests.filter((q) => q.status !== "pending").slice(0, 15);

  useEffect(() => {
    onWaitingChange?.(waiting.length);
  }, [waiting.length, onWaitingChange]);

  async function run(key: string, task: () => Promise<string | null>) {
    setBusy(key);
    setError(null);
    const err = await task();
    setBusy(null);
    if (err) setError(err);
    await load();
  }

  function add(t: string, c: number) {
    return run("add", async () => {
      const err = await saveClassReward(classInfo.id, { id: null, title: t, cost: c, active: true });
      if (!err) {
        setTitle("");
      }
      return err;
    });
  }

  if (loading) return <p className="py-8 text-center text-sm text-slate-500">Loading…</p>;

  const full = rewards.length >= MAX_REWARDS;
  const ideas = REWARD_IDEAS.filter((i) => !rewards.some((r) => r.title.toLowerCase() === i.title.toLowerCase()));
  const costNum = Math.round(Number(cost));
  const canAdd = title.trim().length > 0 && costNum >= 1 && costNum <= 5000 && !full;

  return (
    <div className="space-y-4">
      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Waiting</h2>
          <span className="text-xs text-slate-500">{waiting.length}</span>
        </div>
        {waiting.length === 0 ? (
          <p className="px-5 py-4 text-sm text-slate-500">Nothing waiting.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {waiting.map((q) => (
              <li key={q.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-900">{q.studentName}</p>
                  <p className="text-sm text-slate-600">
                    {q.title} <span className="text-slate-400">· {q.cost} Bridgeys · {ago(q.createdAt)}</span>
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  disabled={busy !== null}
                  onClick={() => run(q.id, () => decideClassReward(q.id, "given"))}
                >
                  Given
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  disabled={busy !== null}
                  title="Their Bridgeys go back to them"
                  onClick={() => run(q.id, () => decideClassReward(q.id, "declined"))}
                >
                  Decline
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2 className="panel-title">Rewards</h2>
          <span className="text-xs text-slate-500">
            {rewards.length} of {MAX_REWARDS}
          </span>
        </div>
        {rewards.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {rewards.map((r) => (
              <RewardRow key={r.id} reward={r} busy={busy !== null} onSave={(next) => run(r.id, () => saveClassReward(classInfo.id, next))} />
            ))}
          </ul>
        )}
        <form
          className="flex flex-wrap items-end gap-2 border-t border-slate-100 px-5 py-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (canAdd) void add(title.trim(), costNum);
          }}
        >
          <label className="min-w-[12rem] flex-1 text-xs font-medium text-slate-600">
            New reward
            <input
              className="field mt-1 w-full"
              value={title}
              maxLength={60}
              placeholder="Homework pass"
              onChange={(e) => setTitle(e.target.value)}
              disabled={full}
            />
          </label>
          <label className="w-28 text-xs font-medium text-slate-600">
            Bridgeys
            <input
              className="field mt-1 w-full"
              type="number"
              min={1}
              max={5000}
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              disabled={full}
            />
          </label>
          <button type="submit" className="btn-primary" disabled={!canAdd || busy !== null}>
            Add
          </button>
        </form>
        {ideas.length > 0 && !full && (
          <div className="flex flex-wrap gap-2 px-5 pb-4">
            {ideas.map((i) => (
              <button
                key={i.title}
                type="button"
                className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-bridge-300 hover:text-bridge-700"
                disabled={busy !== null}
                onClick={() => add(i.title, i.cost)}
              >
                + {i.title} · {i.cost}
              </button>
            ))}
          </div>
        )}
      </section>

      {recent.length > 0 && (
        <section className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Recent</h2>
          </div>
          <ul className="divide-y divide-slate-100">
            {recent.map((q) => (
              <li key={q.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                <span className="min-w-0 flex-1 truncate text-slate-700">
                  {q.studentName} · {q.title}
                </span>
                <span className={q.status === "given" ? "text-emerald-700" : "text-slate-400"}>{STATUS[q.status]}</span>
                <span className="w-16 text-right text-xs text-slate-400">{ago(q.decidedAt ?? q.createdAt)}</span>
              </li>
            ))}
          </ul>
        </section>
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

function RewardRow({
  reward,
  busy,
  onSave,
}: {
  reward: ClassReward;
  busy: boolean;
  onSave: (next: { id: string; title: string; cost: number; active: boolean; removed?: boolean }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(reward.title);
  const [cost, setCost] = useState(String(reward.cost));

  if (editing) {
    const c = Math.round(Number(cost));
    const valid = title.trim().length > 0 && c >= 1 && c <= 5000;
    return (
      <li className="flex flex-wrap items-center gap-2 px-5 py-3">
        <input className="field min-w-[10rem] flex-1" value={title} maxLength={60} onChange={(e) => setTitle(e.target.value)} aria-label="Reward name" />
        <input className="field w-24" type="number" min={1} max={5000} value={cost} onChange={(e) => setCost(e.target.value)} aria-label="Bridgeys" />
        <button
          type="button"
          className="btn-primary btn-sm"
          disabled={!valid || busy}
          onClick={() => {
            onSave({ id: reward.id, title: title.trim(), cost: c, active: reward.active });
            setEditing(false);
          }}
        >
          Save
        </button>
        <button type="button" className="btn-secondary btn-sm" onClick={() => setEditing(false)}>
          Cancel
        </button>
      </li>
    );
  }

  return (
    <li className="flex flex-wrap items-center gap-3 px-5 py-3">
      <div className={`min-w-0 flex-1 ${reward.active ? "" : "opacity-50"}`}>
        <p className="text-sm font-medium text-slate-900">{reward.title}</p>
        <p className="text-xs text-slate-500">{reward.cost} Bridgeys</p>
      </div>
      <label className="flex items-center gap-1.5 text-xs text-slate-600">
        <input
          type="checkbox"
          checked={reward.active}
          disabled={busy}
          onChange={() => onSave({ id: reward.id, title: reward.title, cost: reward.cost, active: !reward.active })}
        />
        On
      </label>
      <button type="button" className="btn-secondary btn-sm" disabled={busy} onClick={() => setEditing(true)}>
        Edit
      </button>
      <button
        type="button"
        className="rounded-md px-2 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600"
        disabled={busy}
        onClick={() => {
          if (window.confirm(`Remove "${reward.title}"?`)) {
            onSave({ id: reward.id, title: reward.title, cost: reward.cost, active: false, removed: true });
          }
        }}
      >
        Remove
      </button>
    </li>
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
