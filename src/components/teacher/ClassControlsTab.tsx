"use client";

import { useCallback, useEffect, useState } from "react";
import { visibleCourses } from "@/data/curriculum";
import { Icon } from "@/components/Icon";
import {
  CLASS_FEATURES,
  emptyControls,
  getClassControls,
  saveClassControls,
  type ClassControls,
} from "@/lib/class-controls";
import { CLASS_ALWAYS_OFF, type ClassFeature } from "@/lib/school-mode";
import { ARCADE_GAMES } from "@/lib/arcade/games";
import { getClassRewards, saveClassReward, setClassRewards, type ClassReward, type RewardKind } from "@/lib/class-rewards";
import { RewardSwitches } from "@/components/teacher/RewardSwitches";

/**
 * What joining a class keeps off for safety (profiles.managed): talking to
 * people outside the class. Games and the leaderboard are on until the
 * teacher turns them off here.
 */
const ALWAYS_OFF: ReadonlySet<ClassFeature> = CLASS_ALWAYS_OFF;
import type { ClassInfo } from "@/types";

/**
 * Controls: what this class can see. Units and skills to close, parts of the
 * app to turn off, assignments-only mode, and whether students may leave.
 * Saved as a whole with one button, so a half-made change never reaches
 * students.
 */
export function ClassControlsTab({ classInfo, assignmentCount }: { classInfo: ClassInfo; assignmentCount?: number }) {
  const [saved, setSaved] = useState<ClassControls>(() => emptyControls(classInfo.id));
  const [draft, setDraft] = useState<ClassControls>(() => emptyControls(classInfo.id));
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [openUnit, setOpenUnit] = useState<string | null>(null);
  // Rewards: the saved list, and unsaved switches and prices by id.
  const [rewards, setRewards] = useState<ClassReward[]>([]);
  const [rewardEdits, setRewardEdits] = useState<Record<string, { active: boolean; cost: number }>>({});
  const [rewardBusy, setRewardBusy] = useState(false);

  const loadRewards = useCallback(async () => {
    const r = await getClassRewards(classInfo.id);
    setRewards(r.rewards);
  }, [classInfo.id]);

  useEffect(() => {
    setRewardEdits({});
    void loadRewards();
  }, [loadRewards]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    void getClassControls(classInfo.id).then(({ controls, unavailable }) => {
      if (!live) return;
      setSaved(controls);
      setDraft(controls);
      setUnavailable(unavailable);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [classInfo.id]);

  const rewardChanges = rewards
    .filter((r) => rewardEdits[r.id] && (rewardEdits[r.id].active !== r.active || rewardEdits[r.id].cost !== r.cost))
    .map((r) => ({ id: r.id, ...rewardEdits[r.id] }));
  const shownRewards = rewards.map((r) => (rewardEdits[r.id] ? { ...r, ...rewardEdits[r.id] } : r));
  const dirty = JSON.stringify(saved) !== JSON.stringify(draft) || rewardChanges.length > 0;

  function editReward(id: string, patch: { active?: boolean; cost?: number }) {
    setStatus(null);
    setRewardEdits((e) => {
      const r = rewards.find((x) => x.id === id);
      if (!r) return e;
      const cur = e[id] ?? { active: r.active, cost: r.cost };
      return { ...e, [id]: { ...cur, ...patch } };
    });
  }

  async function addOwn(title: string, cost: number, kind: RewardKind) {
    setRewardBusy(true);
    const err = await saveClassReward(classInfo.id, { id: null, title, cost, active: true, kind });
    setRewardBusy(false);
    setStatus(err ? { ok: false, text: err } : { ok: true, text: `Added ${title}` });
    await loadRewards();
  }

  async function removeOwn(r: ClassReward) {
    setRewardBusy(true);
    const err = await saveClassReward(classInfo.id, { id: r.id, title: r.title, cost: r.cost, active: false, removed: true });
    setRewardBusy(false);
    setStatus(err ? { ok: false, text: err } : { ok: true, text: `Removed ${r.title}` });
    await loadRewards();
  }

  function toggle<K extends "blockedUnits" | "blockedSkills" | "blockedFeatures" | "blockedGames">(key: K, value: string) {
    setStatus(null);
    setDraft((d) => {
      const list = d[key] as string[];
      const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
      return { ...d, [key]: next };
    });
  }

  async function handleSave() {
    setSaving(true);
    setStatus(null);
    const err = JSON.stringify(saved) !== JSON.stringify(draft) ? await saveClassControls(draft) : null;
    if (err) {
      setSaving(false);
      setStatus({ ok: false, text: err });
      return;
    }
    setSaved(draft);
    const rewardErr = await setClassRewards(classInfo.id, rewardChanges);
    if (!rewardErr) {
      await loadRewards();
      setRewardEdits({});
    }
    setSaving(false);
    setStatus(rewardErr ? { ok: false, text: rewardErr } : { ok: true, text: "Saved" });
  }

  function undo() {
    setDraft(saved);
    setRewardEdits({});
  }

  if (loading) return <p className="py-8 text-center text-sm text-slate-500">Loading…</p>;

  if (unavailable) {
    return (
      <div className="notice-warn">
        Class controls need a database update first: run <code>supabase/schema-2026-10-15-class-controls.sql</code>.
      </div>
    );
  }

  const blockedSkillCount = draft.blockedSkills.length;

  return (
    <div className="space-y-4 pb-20">
      <div className="panel">
        <div className="panel-head">
          <h3 className="panel-title">Class</h3>
        </div>
        <div className="space-y-3 p-5">
          <Switch
            checked={draft.assignedOnly}
            onChange={(v) => setDraft((d) => ({ ...d, assignedOnly: v }))}
            label="Only what I assign"
          />
          {draft.assignedOnly && assignmentCount === 0 && (
            <p role="status" className="notice-warn">
              Assign something first.
            </p>
          )}
          <Switch
            checked={!draft.allowLeave}
            onChange={(v) => setDraft((d) => ({ ...d, allowLeave: !v }))}
            label="Students can't leave this class"
          />
        </div>
      </div>

      <div className="panel">
        <div className="panel-head">
          <h3 className="panel-title">Features</h3>
        </div>
        <ul className="divide-y divide-slate-100">
          {CLASS_FEATURES.filter((f) => !ALWAYS_OFF.has(f.feature)).map((f) => (
            <li key={f.feature} className="px-5 py-3">
              <Switch
                checked={draft.blockedFeatures.includes(f.feature)}
                onChange={() => toggle("blockedFeatures", f.feature as ClassFeature)}
                label={f.name}
                offWords
              />
            </li>
          ))}
        </ul>
        <div className="border-t border-slate-200 px-5 py-4">
          <p className="text-sm font-medium text-slate-900">Always off</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {CLASS_FEATURES.filter((f) => ALWAYS_OFF.has(f.feature)).map((f) => (
              <li key={f.feature} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                <Icon name="lock" size={12} />
                {f.name}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {!draft.blockedFeatures.includes("games") && (
        <div className="panel">
          <details>
            <summary className="flex min-h-11 cursor-pointer items-center gap-3 px-5 py-3">
              <span className="panel-title flex-1">Games</span>
              <span className="text-xs text-slate-500">
                {ARCADE_GAMES.length - draft.blockedGames.length} of {ARCADE_GAMES.length} on
              </span>
            </summary>
            <ul className="divide-y divide-slate-100 border-t border-slate-100">
              {ARCADE_GAMES.map((g) => (
                <li key={g.slug} className="px-5 py-3">
                  <Switch
                    checked={draft.blockedGames.includes(g.slug)}
                    onChange={() => toggle("blockedGames", g.slug)}
                    label={g.name}
                    offWords
                  />
                </li>
              ))}
            </ul>
          </details>
        </div>
      )}

      {rewards.length > 0 && (
        <RewardSwitches
          rewards={shownRewards}
          busy={rewardBusy}
          onChange={editReward}
          onAddOwn={(t, c, k) => void addOwn(t, c, k)}
          onRemoveOwn={(r) => void removeOwn(r)}
        />
      )}

      <div className="panel">
        <div className="panel-head">
          <h3 className="panel-title">Lock units and skills</h3>
          <span className="text-xs text-slate-500">
            {draft.blockedUnits.length} unit{draft.blockedUnits.length === 1 ? "" : "s"}, {blockedSkillCount} skill
            {blockedSkillCount === 1 ? "" : "s"} closed
          </span>
        </div>
        <ul className="divide-y divide-slate-100">
          {visibleCourses().flatMap((c) => c.units.map((u, i) => ({ c, u, first: i === 0 }))).map(({ c, u, first }) => {
            const unitClosed = draft.blockedUnits.includes(u.id);
            const skillsClosed = u.skills.filter((s) => draft.blockedSkills.includes(s.id)).length;
            const expanded = openUnit === u.id;
            return (
              <li key={u.id} className="px-5 py-2.5">
                {first && <p className="pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{c.title}</p>}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id={`unit-${u.id}`}
                    checked={unitClosed}
                    onChange={() => toggle("blockedUnits", u.id)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  <label htmlFor={`unit-${u.id}`} className="min-w-0 flex-1 text-sm text-slate-800">
                    <span className="font-medium">Unit {u.number}:</span> {u.title}
                    {unitClosed && <span className="badge-neutral ml-2">Closed</span>}
                    {!unitClosed && skillsClosed > 0 && (
                      <span className="ml-2 text-xs text-slate-500">{skillsClosed} closed</span>
                    )}
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpenUnit(expanded ? null : u.id)}
                    aria-expanded={expanded}
                    aria-label={`${expanded ? "Hide" : "Show"} skills in Unit ${u.number}`}
                    className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Icon name={expanded ? "chevron-up" : "chevron-down"} size={16} />
                  </button>
                </div>
                {expanded && (
                  <ul className="mt-2 space-y-1.5 pl-7">
                    {u.skills.map((s) => (
                      <li key={s.id} className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id={`skill-${s.id}`}
                          checked={unitClosed || draft.blockedSkills.includes(s.id)}
                          disabled={unitClosed}
                          onChange={() => toggle("blockedSkills", s.id)}
                          className="h-4 w-4 rounded border-slate-300"
                        />
                        <label htmlFor={`skill-${s.id}`} className="text-sm text-slate-700">
                          {s.title}
                        </label>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-surface/95 px-4 py-3 shadow-panel">
        {status && (
          <p role={status.ok ? "status" : "alert"} className={`text-sm ${status.ok ? "text-emerald-700" : "text-red-600"}`}>
            {status.text}
          </p>
        )}
        {dirty && !status && <p className="text-sm text-slate-500">Unsaved changes</p>}
        <button type="button" disabled={!dirty} onClick={undo} className="btn-secondary">
          Undo
        </button>
        <button type="button" disabled={!dirty || saving} onClick={handleSave} className="btn-primary">
          {saving ? "Saving…" : "Save controls"}
        </button>
      </div>
    </div>
  );
}

function Switch({
  checked,
  onChange,
  label,
  detail,
  offWords = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  detail?: string;
  /** For a feature: "Off" when checked, since checking turns it off. */
  offWords?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-900">{label}</span>
        {detail && <span className="block text-xs leading-relaxed text-slate-500">{detail}</span>}
      </span>
      {offWords && (
        <span className={`mt-0.5 text-xs font-medium ${checked ? "text-red-600" : "text-slate-400"}`}>
          {checked ? "Off" : "On"}
        </span>
      )}
      <input
        type="checkbox"
        role="switch"
        checked={offWords ? !checked : checked}
        onChange={(e) => onChange(offWords ? !e.target.checked : e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-slate-300 transition peer-checked:bg-bridge-600 peer-focus-visible:ring-2 peer-focus-visible:ring-bridge-400 after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-surface after:transition peer-checked:after:translate-x-4"
      />
    </label>
  );
}
