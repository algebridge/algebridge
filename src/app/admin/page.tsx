"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import "../console.css";
import { useAuth } from "@/lib/auth";
import { consoleFontClass } from "@/lib/console-fonts";
import { fullDate, shortAgo } from "@/lib/console-format";
import { InterestsPanel } from "./InterestsPanel";
import {
  fetchAdminFeedback,
  fetchAdminInterests,
  fetchAdminInsights,
  fetchAdminOverview,
  fetchClassWeeks,
  fetchAdminReports,
  fetchAdminReviews,
  fetchAdminTraffic,
  fetchAdminUserRows,
  grantAdmin,
  REPORT_REASON_LABELS,
  setUnlimitedBridgeysFor,
  type AdminFeedbackItem,
  type AdminFeedbackResult,
  type AdminInterestsResult,
  type AdminInsightsResult,
  type AdminOverview,
  type ClassWeeksResult,
  type AdminReport,
  type AdminReportsResult,
  type AdminReviews,
  type AdminTrafficResult,
  type AdminUserRow,
} from "@/lib/admin";
import { StarsDisplay } from "@/components/StarRating";
import { FeedbackItem, FeedbackPanel } from "./FeedbackPanel";
import { TrafficPanel, lastDays } from "./TrafficPanel";
import { InsightsPanel } from "./InsightsPanel";
import { ClassWeeksPanel } from "./ClassWeeksPanel";
import { ClassChecksPanel } from "./ClassChecksPanel";
import { WaitingTeachers, waitingForTeacher } from "./WaitingTeachers";
import { adminDeleteUser, adminSetRole } from "@/lib/social";
import type { UserRole } from "@/types";
import { describeSource } from "@/lib/source";

type Tab = "overview" | "traffic" | "insights" | "people" | "feedback" | "reports" | "interests";
type RoleFilter = "all" | "student" | "tutor" | "teacher" | "nontutor" | "waiting" | "parent";
type SeenFilter = "all" | "1d" | "7d" | "30d" | "dormant";

const CSV_HEAD = ["id", "email", "display_name", "role", "is_admin", "created_at", "last_seen_at", "signed_up_as", "school_name", "signup_source", "referred_by", "invites_joined", "invites_counted"];

/**
 * Deleting an account is irreversible and cascades progress, messages, and
 * notebooks. Export first, so the record outlives the accounts.
 */
function exportCsv(rows: AdminUserRow[]) {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /["\n,]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((u) =>
    [u.id, u.email, u.displayName, u.role, u.isAdmin, u.createdAt, u.lastSeenAt, u.signedUpAs, u.schoolName, u.signupSource, u.referredBy, u.invitesJoined, u.invitesCounted].map(esc).join(",")
  );
  const blob = new Blob([[CSV_HEAD.join(","), ...lines].join("\n")], {
    type: "text/csv;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `algebridge-accounts-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const ROLE_CLASS: Record<string, string> = {
  student: "sbc-pill is-muted",
  tutor: "sbc-pill is-ok",
  teacher: "sbc-pill is-blue",
};

function seenWithin(iso: string | null, days: number): boolean {
  if (!iso) return false;
  return Date.now() - new Date(iso).getTime() <= days * 86_400_000;
}

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const isAdmin = profile?.isAdmin ?? false;

  const [tab, setTab] = useState<Tab>("overview");
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [classWeeks, setClassWeeks] = useState<ClassWeeksResult | null>(null);
  const [reviews, setReviews] = useState<AdminReviews | null>(null);
  const [reports, setReports] = useState<AdminReportsResult | null>(null);
  const [traffic, setTraffic] = useState<AdminTrafficResult | null>(null);
  const [feedback, setFeedback] = useState<AdminFeedbackResult | null>(null);
  const [interests, setInterests] = useState<AdminInterestsResult | null>(null);
  const [insights, setInsights] = useState<AdminInsightsResult | null>(null);
  const [rows, setRows] = useState<AdminUserRow[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [seenFilter, setSeenFilter] = useState<SeenFilter>("all");

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [confirmText, setConfirmText] = useState("");
  const [busy, setBusy] = useState(false);
  const [promoteEmail, setPromoteEmail] = useState("");

  const refresh = useCallback(async () => {
    setLoadingData(true);
    const [o, r, rv, rp, tr, fb, it, ins, cw] = await Promise.all([
      fetchAdminOverview(),
      fetchAdminUserRows(),
      fetchAdminReviews(),
      fetchAdminReports(),
      fetchAdminTraffic(30),
      fetchAdminFeedback(300),
      fetchAdminInterests(500),
      fetchAdminInsights(30),
      fetchClassWeeks(),
    ]);
    setOverview(o);
    setRows(r);
    setReviews(rv);
    setReports(rp);
    setTraffic(tr);
    setFeedback(fb);
    setInterests(it);
    setInsights(ins);
    setClassWeeks(cw);
    setSelected(new Set());
    setLoadingData(false);
  }, []);

  useEffect(() => {
    if (isAdmin) void refresh();
  }, [isAdmin, refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((u) => {
      if (roleFilter === "nontutor" && u.role === "tutor") return false;
      if (roleFilter === "waiting" && !waitingForTeacher(u)) return false;
      if (roleFilter === "parent" && u.signedUpAs !== "parent") return false;
      if (
        roleFilter !== "all" && roleFilter !== "nontutor" && roleFilter !== "waiting" && roleFilter !== "parent" &&
        u.role !== roleFilter
      )
        return false;
      if (seenFilter === "1d" && !seenWithin(u.lastSeenAt, 1)) return false;
      if (seenFilter === "7d" && !seenWithin(u.lastSeenAt, 7)) return false;
      if (seenFilter === "30d" && !seenWithin(u.lastSeenAt, 30)) return false;
      if (seenFilter === "dormant" && seenWithin(u.lastSeenAt, 30)) return false;
      if (!q) return true;
      return (
        (u.displayName ?? "").toLowerCase().includes(q) ||
        (u.email ?? "").toLowerCase().includes(q) ||
        u.role.includes(q)
      );
    });
  }, [rows, query, roleFilter, seenFilter]);

  /**
   * Never offer to bulk-delete an admin or the signed-in account. Removing
   * either one locks somebody out of the console with no way back except SQL.
   */
  const deletable = useMemo(
    () => filtered.filter((u) => !u.isAdmin && u.id !== user?.id),
    [filtered, user?.id]
  );
  const chosen = useMemo(() => deletable.filter((u) => selected.has(u.id)), [deletable, selected]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function runBulkDelete() {
    if (chosen.length === 0) return;
    setBusy(true);
    setErr("");
    setMsg("");
    const failures: string[] = [];
    for (const u of chosen) {
      const e = await adminDeleteUser(u.id);
      if (e) failures.push(`${u.email ?? u.id}: ${e}`);
    }
    const done = chosen.length - failures.length;
    setBusy(false);
    setConfirmText("");
    if (failures.length) setErr(`${failures.length} could not be deleted. ${failures[0]}`);
    setMsg(`Deleted ${done} account${done === 1 ? "" : "s"}.`);
    await refresh();
  }

  async function changeRole(u: AdminUserRow, role: UserRole) {
    if (role === u.role) return;
    if (!window.confirm(`Set ${u.displayName ?? u.email ?? "this account"} to the ${role} role?`))
      return;
    setBusy(true);
    setErr("");
    setMsg("");
    const e = await adminSetRole(u.id, role);
    setBusy(false);
    if (e) setErr(e);
    else {
      setMsg(`${u.displayName ?? u.email} is now a ${role}.`);
      await refresh();
    }
  }

  async function toggleUnlimited(u: AdminUserRow) {
    const on = !u.unlimitedBridgeys;
    if (
      !window.confirm(
        on
          ? `Give ${u.displayName ?? u.email ?? "this account"} unlimited Bridgeys? The shop will charge them nothing.`
          : `Take unlimited Bridgeys away from ${u.displayName ?? u.email ?? "this account"}?`
      )
    )
      return;
    setBusy(true);
    setErr("");
    setMsg("");
    const e = await setUnlimitedBridgeysFor(u.id, on);
    setBusy(false);
    if (e) setErr(e);
    else {
      setMsg(`${u.displayName ?? u.email} ${on ? "now has unlimited Bridgeys." : "is back on earned Bridgeys."}`);
      await refresh();
    }
  }

  async function deleteOne(u: AdminUserRow) {
    if (!window.confirm(`Permanently delete ${u.displayName ?? u.email}? This cannot be undone.`)) return;
    setBusy(true);
    setErr("");
    const e = await adminDeleteUser(u.id);
    setBusy(false);
    if (e) setErr(e);
    else {
      setMsg(`Deleted ${u.displayName ?? u.email}.`);
      await refresh();
    }
  }

  async function runPromote() {
    const email = promoteEmail.trim();
    if (!email) return;
    setBusy(true);
    setErr("");
    setMsg("");
    const e = await grantAdmin(email);
    setBusy(false);
    if (e) setErr(e);
    else {
      setMsg(`${email} is now an admin.`);
      setPromoteEmail("");
      await refresh();
    }
  }

  if (loading) return <p className="text-center text-slate-500">Loading…</p>;

  if (!user || !isAdmin) {
    return (
      <div className="mx-auto max-w-md space-y-4 text-center">
        <h1 className="page-title">Admin</h1>
        <p className="text-slate-600">This area is for administrators only.</p>
        <Link href="/" className="btn-primary inline-block">Back to the course</Link>
      </div>
    );
  }

  const confirmWord = String(chosen.length);
  const seenByDay = overview?.seenByDay ?? [];
  const histoMax = Math.max(1, ...seenByDay.map((d) => d.n));
  const week = traffic?.status === "ok" ? lastDays(traffic.data, 7) : null;
  const feedbackWeek =
    feedback?.status === "ok"
      ? feedback.data.items.filter((f) => Date.now() - new Date(f.createdAt).getTime() <= 7 * 86_400_000).length
      : 0;
  // Until the safety update adds admin_reports(), reports are read as the feedback rows they are saved as.
  const reportFallback = feedback?.status === "ok" ? feedback.data.items.filter((f) => f.kind === "report") : null;
  const reportCount =
    reports?.status === "ok" ? reports.reports.length : reports?.status === "missing" ? (reportFallback?.length ?? 0) : 0;

  return (
    <div className={`sbc ${consoleFontClass}`}>
      <div className="sbc-head">
        <div>
          <p className="sbc-eyebrow">AlgeBridge operator console</p>
          <h1>Admin</h1>
        </div>
        <div className="sbc-actions">
          <Link href="/calendar" className="sbc-btn">Calendar</Link>
          <button type="button" className="sbc-btn" onClick={() => void refresh()} disabled={loadingData}>
            {loadingData ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      <div className="sbc-tabs">
        <button type="button" className={tab === "overview" ? "is-active" : ""} onClick={() => setTab("overview")}>
          Overview
        </button>
        <button type="button" className={tab === "traffic" ? "is-active" : ""} onClick={() => setTab("traffic")}>
          Traffic
        </button>
        <button type="button" className={tab === "insights" ? "is-active" : ""} onClick={() => setTab("insights")}>
          Insights
        </button>
        <button type="button" className={tab === "people" ? "is-active" : ""} onClick={() => setTab("people")}>
          People{rows.length ? ` (${rows.length})` : ""}
        </button>
        <button type="button" className={tab === "feedback" ? "is-active" : ""} onClick={() => setTab("feedback")}>
          Feedback{feedback?.status === "ok" && feedback.data.total ? ` (${feedback.data.total})` : ""}
        </button>
        <button type="button" className={tab === "reports" ? "is-active" : ""} onClick={() => setTab("reports")}>
          Reports{reportCount ? ` (${reportCount})` : ""}
        </button>
        <button type="button" className={tab === "interests" ? "is-active" : ""} onClick={() => setTab("interests")}>
          Interests{interests?.status === "ok" ? ` (${interests.data.students})` : ""}
        </button>
      </div>

      {err && <div className="sbc-notice">{err}</div>}
      {msg && <div className="sbc-notice is-ok">{msg}</div>}

      {tab === "traffic" && <TrafficPanel data={traffic} loading={loadingData} />}

      {tab === "insights" && <InsightsPanel data={insights} loading={loadingData} />}

      {tab === "feedback" && <FeedbackPanel data={feedback} loading={loadingData} />}

      {tab === "interests" && <InterestsPanel data={interests} loading={loadingData} />}

      {tab === "reports" && <ReportsPanel data={reports} loading={loadingData} fallback={reportFallback} />}

      {tab === "overview" && (
        <>
          <WaitingTeachers rows={rows} onChanged={refresh} />
          <ClassWeeksPanel data={classWeeks} loading={loadingData} />
          <ClassChecksPanel />
          {!overview && !loadingData && (
            <div className="sbc-notice is-info">
              These numbers come from <code>admin_overview()</code>. If this stays empty, run{" "}
              <code>supabase/schema-admin-console.sql</code> in the Supabase SQL editor first.
            </div>
          )}

          {traffic?.status === "ok" && (
            <div className="sbc-stats">
              <article className="sbc-stat">
                <strong>{traffic.data.days[traffic.data.days.length - 1]?.siteVisitors ?? 0}</strong>
                <span>algebridge.org · today</span>
                <b className="is-quiet">{week ? `${week.siteVisitors} in 7 days` : ""}</b>
              </article>
              <article className="sbc-stat">
                <strong>{traffic.data.days[traffic.data.days.length - 1]?.appVisitors ?? 0}</strong>
                <span>Platform · today</span>
                <b className="is-quiet">{week ? `${week.appVisitors} in 7 days` : ""}</b>
              </article>
              <article className="sbc-stat">
                <strong>{feedbackWeek}</strong>
                <span>Feedback · 7 days</span>
                <b className="is-quiet">{feedback?.status === "ok" ? `${feedback.data.total} in all` : ""}</b>
              </article>
              <article className="sbc-stat" style={{ display: "grid", alignContent: "center", gap: 8 }}>
                <button type="button" className="sbc-btn is-small" onClick={() => setTab("traffic")}>
                  Open Traffic
                </button>
                <button type="button" className="sbc-btn is-small" onClick={() => setTab("feedback")}>
                  Open Feedback
                </button>
              </article>
            </div>
          )}

          <div className="sbc-stats">
            <article className="sbc-stat">
              <strong>{overview?.total ?? "-"}</strong>
              <span>Accounts</span>
              <b className="is-quiet">
                {overview
                  ? `${overview.students} student · ${overview.tutors} tutor · ${overview.teachers} teacher`
                  : ""}
              </b>
            </article>
            <article className="sbc-stat">
              <strong>{overview?.active1d ?? "-"}</strong>
              <span>Active · 24 hours</span>
            </article>
            <article className="sbc-stat">
              <strong>{overview?.active7d ?? "-"}</strong>
              <span>Active · 7 days</span>
            </article>
            <article className="sbc-stat">
              <strong>{overview?.active30d ?? "-"}</strong>
              <span>Active · 30 days</span>
            </article>
          </div>

          <div className="sbc-stats">
            <article className="sbc-stat">
              <strong>{overview?.new7d ?? "-"}</strong>
              <span>Joined · 7 days</span>
              <b className="is-quiet">{overview ? `${overview.new30d} in 30 days` : ""}</b>
            </article>
            <article className="sbc-stat">
              <strong>{overview?.dormant ?? "-"}</strong>
              <span>Dormant · 30 days+</span>
            </article>
            <article className="sbc-stat">
              <strong>{overview?.sessionsNext7 ?? "-"}</strong>
              <span>Calendar · next 7 days</span>
              <b className="is-quiet">{overview ? `${overview.sessions7d} in the last 7` : ""}</b>
            </article>
          </div>

          <div className="sbc-panel">
            <div className="sbc-panel-head">
              <h2>Last seen, by day</h2>
              <span className="sbc-meta">30 days</span>
            </div>
            <div className="sbc-panel-body">
              <div className="sbc-histo">
                {seenByDay.map((d) => (
                  <span
                    key={d.day}
                    className={`sbc-histo-col${d.n === 0 ? " is-empty" : ""}`}
                    title={`${d.day}: ${d.n} account${d.n === 1 ? "" : "s"} last seen`}
                  >
                    <i style={{ height: d.n === 0 ? 2 : `${Math.round((d.n / histoMax) * 100)}%` }} />
                  </span>
                ))}
              </div>
              <div className="sbc-axis">
                <span>{seenByDay[0]?.day ?? ""}</span>
                <span>{seenByDay[seenByDay.length - 1]?.day ?? ""}</span>
              </div>
              <p style={{ marginTop: 10, fontSize: 12, color: "var(--muted)" }}>
                Every account is counted once, on the day it was last seen. This is a decay curve,
                not daily actives. A tall bar today means many people were here today; a tall bar
                three weeks ago means many people have not been back since.
              </p>
            </div>
          </div>

          {/* Hidden until supabase/schema-2026-10-01-reviews.sql adds admin_reviews(). */}
          {reviews && <ReviewsPanel data={reviews} />}

          <div className="sbc-panel">
            <div className="sbc-panel-head">
              <h2>What &ldquo;active&rdquo; counts</h2>
            </div>
            <div
              className="sbc-panel-body"
              style={{ fontSize: 13, color: "var(--muted)", display: "grid", gap: 8 }}
            >
              <p>
                Active means the account opened AlgeBridge while signed in. The app sends a
                heartbeat at most once every five minutes per tab.
              </p>
              <p>
                Anything dated before this console shipped was backfilled from each account&rsquo;s
                last progress sync, which only ran on the leaderboard, the login page, and the
                manual Sync button. Read those older dates as a floor, not a measurement.
              </p>
            </div>
          </div>
        </>
      )}

      {tab === "people" && (
        <>
          <SignupMix rows={rows} onShowWaiting={() => setRoleFilter("waiting")} />
          <SourceMix rows={rows} />
          <div className="sbc-filters">
            <div className="sbc-search">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, email, or role…"
                aria-label="Search accounts"
              />
            </div>
            <label className="sbc-field">
              <span>Role</span>
              <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}>
                <option value="all">All roles</option>
                <option value="student">Student</option>
                <option value="tutor">Tutor</option>
                <option value="teacher">Teacher</option>
                <option value="nontutor">Everyone except tutors</option>
                <option value="waiting">Asked for teacher access</option>
                <option value="parent">Signed up as a parent</option>
              </select>
            </label>
            <button
              type="button"
              className="sbc-btn"
              disabled={filtered.length === 0}
              onClick={() => exportCsv(filtered)}
              title="Download the rows shown, so the record survives a deletion"
            >
              Export {filtered.length} as CSV
            </button>
            <label className="sbc-field">
              <span>Last seen</span>
              <select value={seenFilter} onChange={(e) => setSeenFilter(e.target.value as SeenFilter)}>
                <option value="all">Any time</option>
                <option value="1d">Past 24 hours</option>
                <option value="7d">Past 7 days</option>
                <option value="30d">Past 30 days</option>
                <option value="dormant">Dormant 30 days+</option>
              </select>
            </label>
          </div>

          <div className="sbc-panel">
            <div className="sbc-panel-head">
              <h2>Accounts</h2>
              <span className="sbc-meta">
                {filtered.length} of {rows.length}
                {chosen.length > 0 ? ` · ${chosen.length} selected` : ""}
              </span>
            </div>

            {chosen.length > 0 && (
              <div className="sbc-panel-body" style={{ borderBottom: "1.5px solid var(--ink)" }}>
                <div className="sbc-notice">
                  <p style={{ marginBottom: 8 }}>
                    <strong>{chosen.length}</strong> account{chosen.length === 1 ? "" : "s"} will be
                    permanently deleted, along with their progress, messages, and notebooks. This
                    cannot be undone. Export the list first if you want any record of who was here.
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
                    <label className="sbc-field" style={{ minWidth: 170 }}>
                      <span>Type {confirmWord} to confirm</span>
                      <input
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        inputMode="numeric"
                        aria-label="Confirm deletion count"
                      />
                    </label>
                    <button
                      type="button"
                      className="sbc-btn is-danger"
                      disabled={busy || confirmText.trim() !== confirmWord}
                      onClick={() => void runBulkDelete()}
                    >
                      {busy ? "Deleting…" : `Delete ${chosen.length}`}
                    </button>
                    <button type="button" className="sbc-btn" onClick={() => setSelected(new Set())}>
                      Clear
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="sbc-panel-body is-flush sbc-table-wrap">
              <table className="sbc-table">
                <thead>
                  <tr>
                    <th style={{ width: 34 }}>
                      <input
                        type="checkbox"
                        aria-label="Select every account shown"
                        checked={deletable.length > 0 && chosen.length === deletable.length}
                        onChange={(e) =>
                          setSelected(e.target.checked ? new Set(deletable.map((u) => u.id)) : new Set())
                        }
                      />
                    </th>
                    <th>Person</th>
                    <th>Role</th>
                    <th>Last seen</th>
                    <th>Joined</th>
                    <th className="sbc-cell-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => {
                    const locked = u.isAdmin || u.id === user.id;
                    return (
                      <tr key={u.id}>
                        <td>
                          <input
                            type="checkbox"
                            aria-label={`Select ${u.displayName ?? u.email ?? "account"}`}
                            disabled={locked}
                            checked={selected.has(u.id)}
                            onChange={() => toggle(u.id)}
                          />
                        </td>
                        <td>
                          <strong>{u.displayName ?? "(no name)"}</strong>
                          <small>{u.email ?? "no email"}</small>
                        </td>
                        <td>
                          <span className={ROLE_CLASS[u.role] ?? "sbc-pill is-muted"}>{u.role}</span>
                          {u.isAdmin && (
                            <span className="sbc-pill is-blue" style={{ marginLeft: 4 }}>
                              admin
                            </span>
                          )}
                          {u.unlimitedBridgeys && (
                            <span className="sbc-pill is-ok" style={{ marginLeft: 4 }} title="The shop charges this account nothing">
                              unlimited
                            </span>
                          )}
                          {u.signedUpAs && u.signedUpAs !== u.role && u.signedUpAs !== "student" && (
                            <span
                              className={waitingForTeacher(u) ? "sbc-pill is-warn" : "sbc-pill is-muted"}
                              style={{ marginLeft: 4 }}
                              title={
                                waitingForTeacher(u)
                                  ? "Asked for a teacher account. Approve them at the top of Overview."
                                  : "What they picked at sign-up"
                              }
                            >
                              {waitingForTeacher(u) ? "wants teacher" : u.signedUpAs}
                            </span>
                          )}
                          {u.schoolName && <small style={{ display: "block" }}>{u.schoolName}</small>}
                          {(u.signupSource || u.referredBy || u.invitesJoined > 0) && (
                            <small style={{ display: "block" }} title="Where this account came from, and its invite link">
                              {[
                                u.signupSource ? `from ${describeSource(u.signupSource)}` : null,
                                u.referredBy ? `invited by ${u.referredBy}` : null,
                                u.invitesJoined > 0 ? `invited ${u.invitesJoined} (${u.invitesCounted} finished a skill)` : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </small>
                          )}
                        </td>
                        <td className="sbc-num" title={fullDate(u.lastSeenAt)}>
                          {shortAgo(u.lastSeenAt)}
                        </td>
                        <td className="sbc-num" title={fullDate(u.createdAt)}>
                          {shortAgo(u.createdAt)}
                        </td>
                        <td className="sbc-cell-actions">
                          <select
                            aria-label={`Role for ${u.displayName ?? u.email ?? "account"}`}
                            value={u.role}
                            disabled={busy || u.id === user.id}
                            title={u.id === user.id ? "Change your own role from the account menu" : "Set role"}
                            onChange={(e) => void changeRole(u, e.target.value as UserRole)}
                            style={{ marginRight: 6, fontSize: 12, padding: "2px 4px" }}
                          >
                            <option value="student">student</option>
                            <option value="tutor">tutor</option>
                            <option value="teacher">teacher</option>
                          </select>
                          <Link href={`/messages/${u.id}`} className="sbc-btn is-small">
                            Message
                          </Link>{" "}
                          <button
                            type="button"
                            className="sbc-btn is-small"
                            disabled={busy}
                            title={u.unlimitedBridgeys ? "Back to earned Bridgeys" : "Unlimited Bridgeys in the shop"}
                            onClick={() => void toggleUnlimited(u)}
                          >
                            {u.unlimitedBridgeys ? "Limit Bridgeys" : "Unlimited Bridgeys"}
                          </button>{" "}
                          <button
                            type="button"
                            className="sbc-btn is-small is-danger"
                            disabled={busy || locked}
                            title={locked ? "Admins and your own account are protected here" : "Delete account"}
                            onClick={() => void deleteOne(u)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {!loadingData && filtered.length === 0 && (
                <div className="sbc-empty">
                  <strong>Nothing matches</strong>
                  <p>Try a different role or a wider last-seen window.</p>
                </div>
              )}
            </div>
          </div>

          <div className="sbc-panel">
            <div className="sbc-panel-head">
              <h2>Add an admin</h2>
            </div>
            <div className="sbc-panel-body" style={{ display: "grid", gap: 10 }}>
              <p style={{ fontSize: 13, color: "var(--muted)" }}>
                The account has to exist already. Have them sign up at{" "}
                <Link href="/login">/login</Link>, then promote the address here.
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "flex-end" }}>
                <label className="sbc-field" style={{ flex: 1, minWidth: 220 }}>
                  <span>Email</span>
                  <input
                    value={promoteEmail}
                    onChange={(e) => setPromoteEmail(e.target.value)}
                    placeholder="name@algebridge.org"
                    type="email"
                  />
                </label>
                <button
                  type="button"
                  className="sbc-btn is-primary"
                  disabled={busy || !promoteEmail.trim()}
                  onClick={() => void runPromote()}
                >
                  Make admin
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Gold stars with ink outlines, on the console's paper.
const CONSOLE_STARS = { fill: "#f5b301", stroke: "#151714", emptyFill: "#fbfaf5", emptyStroke: "#98978e" };
const MONO: React.CSSProperties = {
  fontFamily: 'var(--font-console-mono), "Courier New", monospace',
  fontSize: 11,
  color: "var(--muted)",
};
const REVIEWS_FIRST = 6;

/**
 * Star reviews from /feedback: the average (drawn and as a number), how many,
 * and the latest ones. Reviews are for the team only; nothing here is public.
 */
function ReviewsPanel({ data }: { data: AdminReviews }) {
  const [showAll, setShowAll] = useState(false);
  const list = showAll ? data.reviews : data.reviews.slice(0, REVIEWS_FIRST);
  return (
    <section className="sbc-panel" aria-labelledby="sbc-reviews-title">
      <div className="sbc-panel-head">
        <h2 id="sbc-reviews-title">Reviews</h2>
        <span className="sbc-meta">from /feedback · admins only</span>
      </div>
      <div className="sbc-panel-body" style={{ display: "grid", gap: 14 }}>
        {data.count > 0 && data.average != null ? (
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <strong
              style={{
                fontFamily: "var(--font-console-display), Georgia, serif",
                fontSize: 44,
                lineHeight: 1,
                fontWeight: 600,
              }}
            >
              {data.average.toFixed(1)}
            </strong>
            <div style={{ display: "grid", gap: 6 }}>
              <StarsDisplay
                value={data.average}
                size={24}
                {...CONSOLE_STARS}
                label={`Average ${data.average.toFixed(1)} out of 5 stars`}
              />
              <span style={{ ...MONO, textTransform: "uppercase", letterSpacing: "0.1em", fontSize: 10 }}>
                {data.count} review{data.count === 1 ? "" : "s"}
              </span>
            </div>
          </div>
        ) : (
          <p style={{ fontSize: 13, color: "var(--muted)" }}>
            Reviews show up here once someone leaves one on /feedback.
          </p>
        )}

        {list.length > 0 && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--line)" }}>
            {list.map((r) => (
              <li
                key={r.id}
                style={{ padding: "10px 0", borderBottom: "1px solid var(--line)", display: "grid", gap: 4 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  {r.rating ? (
                    <StarsDisplay value={r.rating} size={15} {...CONSOLE_STARS} />
                  ) : (
                    <span className="sbc-pill is-muted">unrated</span>
                  )}
                  <strong
                    style={{ fontSize: 13 }}
                    title={r.displayName ? undefined : "Left while signed out, or before reviews recorded who sent them"}
                  >
                    {r.displayName ?? "Signed out"}
                  </strong>
                  <span style={{ ...MONO, marginLeft: "auto" }} title={fullDate(r.createdAt)}>
                    {shortAgo(r.createdAt)}
                  </span>
                </div>
                <p style={{ fontSize: 13, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{r.message}</p>
              </li>
            ))}
          </ul>
        )}

        {data.reviews.length > REVIEWS_FIRST && (
          <div>
            <button type="button" className="sbc-btn is-small" onClick={() => setShowAll((v) => !v)}>
              {showAll ? "Show fewer" : `Show all ${data.reviews.length}`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Reports
// ---------------------------------------------------------------------------

const REPORT_PLACES: Record<string, string> = {
  dm: "Direct message",
  group: "Group chat",
  call: "Video call",
  profile: "Profile",
};

/** "group:3f2a..." as "Group chat", with the id kept for the record. */
function reportPlace(where: string | null): { label: string; id: string | null } {
  if (!where) return { label: "Unknown place", id: null };
  const at = where.indexOf(":");
  const kind = at >= 0 ? where.slice(0, at) : where;
  return { label: REPORT_PLACES[kind] ?? kind, id: at >= 0 ? where.slice(at + 1) || null : null };
}

/**
 * Reports about people, newest first, from admin_reports(). This is where a
 * report reaches a person: nobody is alerted when one arrives (Ivan picks the
 * channel, see the header of supabase/schema-2026-10-03-safety.sql), so the
 * panel says how recent each one is and what to do with one that is serious.
 */
function ReportsPanel({
  data,
  loading,
  fallback,
}: {
  data: AdminReportsResult | null;
  loading: boolean;
  /** Reports read as feedback rows, for while admin_reports() is missing. */
  fallback: AdminFeedbackItem[] | null;
}) {
  return (
    <section className="sbc-panel" aria-labelledby="sbc-reports-title">
      <div className="sbc-panel-head">
        <h2 id="sbc-reports-title">Reports</h2>
        <span className="sbc-meta">from the Report button · admins only</span>
      </div>
      <div className="sbc-panel-body" style={{ display: "grid", gap: 14 }}>
        <p style={{ fontSize: 13, color: "var(--muted)", lineHeight: 1.55 }}>
          Students and staff send these from messages, group chats, calls and profiles. Nobody is alerted when one
          arrives, so this list is the only place they show up: check it often. If a report says someone may be in
          danger right now, call 911.
        </p>

        {!data && loading && <p style={{ fontSize: 13 }}>Loading reports…</p>}

        {data?.status === "missing" && (
          <div className="sbc-notice is-info" role="status">
            <strong>Each report is listed as it was sent.</strong> The October 3 safety update (
            <code>supabase/schema-2026-10-03-safety.sql</code>) files the reason, the reported account and the quoted
            message into their own fields. Until it runs, all of that is in the text of each report below.
          </div>
        )}

        {data?.status === "missing" && fallback && fallback.length === 0 && <p style={{ fontSize: 13 }}>No reports yet.</p>}

        {data?.status === "missing" && fallback && fallback.length > 0 && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--line)" }}>
            {fallback.map((f) => (
              <FeedbackItem key={f.id} item={f} />
            ))}
          </ul>
        )}

        {data?.status === "error" && (
          <div className="sbc-notice" role="alert">
            The reports could not be read: {data.message}
          </div>
        )}

        {data?.status === "ok" && data.reports.length === 0 && (
          <p style={{ fontSize: 13 }}>No reports yet.</p>
        )}

        {data?.status === "ok" && data.reports.length > 0 && (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, borderTop: "1px solid var(--line)" }}>
            {data.reports.map((r) => (
              <ReportRow key={r.id} report={r} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

function ReportRow({ report: r }: { report: AdminReport }) {
  const place = reportPlace(r.where);
  return (
    <li style={{ padding: "12px 0", borderBottom: "1px solid var(--line)", display: "grid", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <span className="sbc-pill is-warn">{(r.reason && REPORT_REASON_LABELS[r.reason]) || r.reason || "No reason"}</span>
        <span className="sbc-pill is-muted">{place.label}</span>
        <span style={{ ...MONO, marginLeft: "auto" }} title={fullDate(r.createdAt)}>
          {shortAgo(r.createdAt)}
        </span>
      </div>
      <p style={{ fontSize: 13 }}>
        <strong>{r.reporterName ?? "Unknown account"}</strong> reported{" "}
        <strong>{r.reportedName ?? (r.reportedUserId ? "an account" : "no one in particular")}</strong>
        {r.reportedRole ? ` (${r.reportedRole})` : ""}
      </p>
      {r.excerpt && (
        <blockquote
          style={{
            margin: 0,
            padding: "6px 10px",
            borderLeft: "3px solid var(--line)",
            fontSize: 13,
            whiteSpace: "pre-wrap",
            overflowWrap: "anywhere",
          }}
        >
          {r.excerpt}
          {r.messageSentAt && (
            <span style={{ ...MONO, display: "block", marginTop: 4 }}>sent {fullDate(r.messageSentAt)}</span>
          )}
        </blockquote>
      )}
      <details>
        <summary style={{ fontSize: 12, cursor: "pointer" }}>The whole report and its ids</summary>
        <p style={{ fontSize: 13, whiteSpace: "pre-wrap", overflowWrap: "anywhere", marginTop: 6 }}>{r.message}</p>
        <p style={{ ...MONO, marginTop: 6, overflowWrap: "anywhere" }}>
          reporter {r.reporterId ?? "-"} · reported {r.reportedUserId ?? "-"}
          {place.id ? ` · ${place.label.toLowerCase()} ${place.id}` : ""}
          {r.messageId ? ` · message ${r.messageId}` : ""}
          {r.page ? ` · page ${r.page}` : ""}
        </p>
      </details>
    </li>
  );
}

/**
 * What people pick at "I am a..." on sign-up, counted over the accounts that
 * answered (from Dec 14 2026), plus the teachers waiting for a check.
 */
function SignupMix({ rows, onShowWaiting }: { rows: AdminUserRow[]; onShowWaiting: () => void }) {
  const answered = rows.filter((u) => u.signedUpAs);
  if (answered.length === 0) return null;
  const count = (k: AdminUserRow["signedUpAs"]) => answered.filter((u) => u.signedUpAs === k).length;
  const waiting = rows.filter(waitingForTeacher).length;
  return (
    <div className="sbc-panel" style={{ marginBottom: 12 }}>
      <div className="sbc-panel-body" style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", fontSize: 13 }}>
        <span>
          Signed up as ({answered.length} answered): <strong>{count("student")}</strong> students,{" "}
          <strong>{count("teacher")}</strong> teachers, <strong>{count("parent")}</strong> parents,{" "}
          <strong>{count("tutor")}</strong> tutors
        </span>
        {waiting > 0 && (
          <button type="button" className="sbc-btn is-small" onClick={onShowWaiting}>
            {waiting} waiting for teacher access
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Where the last 30 days of accounts came from (signup_source, recorded from
 * Dec 14 2026), and the students whose invite links brought the most friends.
 */
function SourceMix({ rows }: { rows: AdminUserRow[] }) {
  const since = Date.now() - 30 * 864e5;
  const recent = rows.filter((u) => u.signupSource && Date.parse(u.createdAt) >= since);
  const inviters = rows
    .filter((u) => u.invitesJoined > 0)
    .sort((a, b) => b.invitesCounted - a.invitesCounted || b.invitesJoined - a.invitesJoined)
    .slice(0, 5);
  if (recent.length === 0 && inviters.length === 0) return null;
  const by = new Map<string, number>();
  for (const u of recent) by.set(u.signupSource!, (by.get(u.signupSource!) ?? 0) + 1);
  const top = [...by.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
  return (
    <div className="sbc-panel" style={{ marginBottom: 12 }}>
      <div className="sbc-panel-body" style={{ display: "grid", gap: 8, fontSize: 13 }}>
        {top.length > 0 && (
          <span>
            Sign-ups by source, 30 days ({recent.length} recorded):{" "}
            {top.map(([label, n], i) => (
              <span key={label}>
                {i > 0 && ", "}
                {describeSource(label)} <strong>{n}</strong>
              </span>
            ))}
          </span>
        )}
        {inviters.length > 0 && (
          <span>
            Top inviters:{" "}
            {inviters.map((u, i) => (
              <span key={u.id}>
                {i > 0 && ", "}
                {u.displayName ?? "(no name)"} <strong>{u.invitesJoined}</strong> joined, {u.invitesCounted} finished a skill
              </span>
            ))}
          </span>
        )}
      </div>
    </div>
  );
}
