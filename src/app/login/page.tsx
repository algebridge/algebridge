"use client";

import { signInEmail } from "@/lib/student-accounts";
import { DisplayControls } from "@/components/DisplayMenu";
import { GoogleIdButton } from "@/components/GoogleIdButton";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchEnabledProviders } from "@/lib/auth-providers";
import { Suspense, useEffect, useRef, useState } from "react";
import { CONFIRM_EMAIL_SENT, CONFIRM_PENDING_KEY, OAUTH_PENDING_KEY, useAuth } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { safeNext } from "@/lib/safe-next";
import { restoreGuestRound, takeGuestRound } from "@/lib/guest-round";
import { exportProgressForSync, importProgressFromSync } from "@/lib/progress";
import { checkFullName, checkNameParts, formatName, isRealName } from "@/lib/name";
import { Icon } from "@/components/Icon";
import { RealNameForm } from "@/components/RealNameForm";
import { useSchoolMode } from "@/components/SchoolModePanel";
import type { UserRole } from "@/types";
import {
  SIGNUP_AS_PENDING_KEY,
  askForTeacher,
  isNewAccount,
  isSignupAs,
  recordSignupAs,
  signupAsOf,
  type SignupAs,
} from "@/lib/signup-as";

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="py-12 text-center text-sm text-slate-500">Loading…</p>}>
      <LoginPageInner />
    </Suspense>
  );
}

function LoginPageInner() {
  const {
    user, profile, configured, needsRealName, signUp, signIn, signInWithGoogle, signInWithGoogleIdToken,
    signOut, syncProgress, switchRole, deleteAccount, loading, saveRealName,
  } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  // School mode turns messages, group chats and tutors off (src/lib/school-mode.ts),
  // so their links and the tutor role are not offered.
  const school = useSchoolMode();

  // Only offer a provider the project has actually enabled.
  const [googleEnabled, setGoogleEnabled] = useState(false);
  useEffect(() => {
    void fetchEnabledProviders().then((p) => setGoogleEnabled(p.has("google")));
  }, []);

  const [mode, setMode] = useState<"signup" | "signin">(
    params.get("mode") === "signin" ? "signin" : "signup"
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  // "I am a..." Teacher and Parent make the same student account at first: an
  // Algebridge admin approves each teacher by hand (/welcome says so). Only a
  // tutor types a code. Invitation links sent before that carry
  // ?role=teacher&code=...: they still pick Teacher, and the code is ignored.
  const [kind, setKind] = useState<SignupAs>(() => {
    const r = params.get("role");
    return r === "teacher" || r === "tutor" || r === "parent" ? r : "student";
  });
  const role: UserRole = kind === "tutor" ? "tutor" : "student";
  const [roleCode, setRoleCode] = useState(() => (params.get("role") === "tutor" ? params.get("code") ?? "" : ""));
  const [switchCode, setSwitchCode] = useState("");
  const [switchFeedback, setSwitchFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [switching, setSwitching] = useState(false);
  const switchCodeRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  // The address a confirmation email was just sent to, while its link is unopened.
  const [confirmSentTo, setConfirmSentTo] = useState("");
  const [resendNote, setResendNote] = useState("");

  // Back from the confirmation link. Opened in the browser that signed up, the
  // link signs the student in; anywhere else the email is confirmed all the
  // same and they sign in with their password.
  const confirmSettled = useRef(false);
  useEffect(() => {
    if (confirmSettled.current || loading) return;
    let pending: { role?: string; kind?: string; code?: boolean; next?: string | null; email?: string; guest?: unknown } | null = null;
    try {
      pending = JSON.parse(window.localStorage.getItem(CONFIRM_PENDING_KEY) ?? "null");
    } catch {}
    if (!user) {
      if (params.get("confirmed") === "1") {
        confirmSettled.current = true;
        setMode("signin");
        setMessage("Your email is confirmed. Sign in with your email and password.");
      }
      return;
    }
    if (!pending && params.get("confirmed") !== "1") return;
    confirmSettled.current = true;
    try {
      window.localStorage.removeItem(CONFIRM_PENDING_KEY);
    } catch {}
    // Problems solved before signing up go only to the address that signed up.
    if (pending?.guest && pending.email && pending.email === user.email?.toLowerCase()) restoreGuestRound(pending.guest);
    void (async () => {
      await syncProgress();
      // The welcome page has the next step for a teacher or a parent.
      if (!pending?.next && (pending?.kind === "teacher" || pending?.kind === "parent")) {
        router.push("/welcome");
        return;
      }
      if (pending?.role === "tutor") {
        setSwitchFeedback({ ok: false, text: "Your email is confirmed. Enter the tutor access code below to finish setting up your tutor account." });
        return;
      }
      const dest = safeNext(pending?.next ?? null);
      if (dest) router.push(dest);
      else setMessage("Your email is confirmed and your progress now saves to your account.");
    })();
  }, [loading, user, params, router, syncProgress]);

  async function resendConfirmation() {
    const supabase = createClient();
    if (!supabase || !confirmSentTo) return;
    setResendNote("");
    const { error: err } = await supabase.auth.resend({
      type: "signup",
      email: confirmSentTo,
      options: { emailRedirectTo: `${window.location.origin}/login?confirmed=1` },
    });
    setResendNote(err ? "Wait a minute, then try again." : "Sent again. Check your spam folder too.");
  }

  // Finish a Google sign-in. The OAuth redirect unloads this page, so the work
  // handleSubmit does inline after an email sign-in never runs on that path:
  // local progress is never merged into the account, and ?next= is dropped, so
  // a student sent here from a gated lesson just lands back on the login page.
  const oauthSettled = useRef(false);
  useEffect(() => {
    if (oauthSettled.current || loading || !user || !profile) return;

    let pending: string | null = null;
    try {
      pending = window.sessionStorage.getItem(OAUTH_PENDING_KEY);
    } catch {
      // Private mode. Nothing was stored, so there is nothing to finish.
    }
    if (pending === null) return;

    oauthSettled.current = true;
    void (async () => {
      try {
        window.sessionStorage.removeItem(OAUTH_PENDING_KEY);
      } catch {}

      // Google already handed us their name, so don't make them retype it in
      // the real-name form. The signup trigger only ever sets the email prefix.
      if (!isRealName(profile.displayName)) {
        const meta = user.user_metadata as { full_name?: string; name?: string } | null;
        const fromGoogle = checkFullName(meta?.full_name ?? meta?.name ?? "");
        if (fromGoogle.ok) await saveRealName(fromGoogle.formatted);
      }

      await syncProgress();

      // A brand-new Google account answers "I am a..." with what was picked
      // before the button; a returning one keeps whatever it said first.
      let picked: string | null = null;
      try {
        picked = window.sessionStorage.getItem(SIGNUP_AS_PENDING_KEY);
        window.sessionStorage.removeItem(SIGNUP_AS_PENDING_KEY);
      } catch {}
      const fresh = isNewAccount(user) && !signupAsOf(user);
      const supabase = createClient();
      if (fresh && supabase) await recordSignupAs(supabase, user, isSignupAs(picked) ? picked : "student");

      const dest = safeNext(pending);
      if (dest) router.push(dest);
      else if (fresh && (picked === "teacher" || picked === "parent")) router.push("/welcome");
      else setMessage("Signed in with Google. Your progress is synced.");
    })();
  }, [loading, user, profile, router, saveRealName, syncProgress]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (mode === "signup") {
      const check = checkNameParts(firstName, lastName);
      if (!check.ok) {
        setError(check.error);
        return;
      }
      if (!agreed) {
        setError("To create an account, agree to the Terms of Service and Privacy Policy.");
        return;
      }
      if (kind === "tutor" && !roleCode.trim()) {
        setError("Tutor accounts need the tutor access code. Ask for one at info@algebridge.org.");
        return;
      }
      // Show the tidied name back, so "maria" reads "Maria" before they go on.
      setFirstName(formatName(firstName));
      setLastName(formatName(lastName));
      setSubmitting(true);
      const code = role === "tutor" ? roleCode.trim() : "";
      const err = await signUp(email, password, check.formatted, role, code || undefined, kind);
      setSubmitting(false);
      if (err === CONFIRM_EMAIL_SENT) {
        try {
          window.localStorage.setItem(CONFIRM_PENDING_KEY, JSON.stringify({
            role, kind, code: Boolean(code), next, email: email.trim().toLowerCase(), guest: takeGuestRound() ?? undefined,
          }));
        } catch {}
        setConfirmSentTo(email.trim());
        setPassword("");
        return;
      }
      if (err) {
        if (role !== "student" && /code|role/i.test(err)) {
          // The account was made as a student; the code is what failed. The
          // Account type panel below carries the message and the code field.
          setSwitchCode(roleCode.trim());
          setSwitchFeedback({
            ok: false,
            text: `${err} Your account is a student account for now. Check the code and switch below.`,
          });
          return;
        }
        setError(err);
        return;
      }
      await syncProgress();
      if (next) router.push(next);
      else if (kind === "teacher" || kind === "parent") router.push("/welcome");
      else setMessage("You're all set, your progress now saves to your account.");
      return;
    }

    setSubmitting(true);
    // A username a teacher handed out signs in as username@students.algebridge.org.
    const err = await signIn(signInEmail(email), password);
    setSubmitting(false);
    if (err) {
      setError(err);
      return;
    }
    await syncProgress();
    if (next) router.push(next);
    else setMessage("Signed in. Your progress is synced.");
  }

  // Only a sign-up says who it is; a Google sign-in from the other tab leaves it alone.
  function rememberKindForGoogle() {
    try {
      if (mode === "signup") window.sessionStorage.setItem(SIGNUP_AS_PENDING_KEY, kind);
      else window.sessionStorage.removeItem(SIGNUP_AS_PENDING_KEY);
    } catch {}
  }

  async function handleGoogleToken(token: string, nonce: string) {
    setError("");
    rememberKindForGoogle();
    const err = await signInWithGoogleIdToken(token, nonce, next ?? undefined);
    if (err) setError(err);
  }

  async function handleGoogle() {
    setError("");
    rememberKindForGoogle();
    const err = await signInWithGoogle(next ?? undefined);
    if (err) setError(err);
  }

  useEffect(() => {
    if (switchFeedback && !switchFeedback.ok) switchCodeRef.current?.focus();
  }, [switchFeedback]);

  async function handleSwitch(target: UserRole) {
    setError("");
    setMessage("");
    setSwitchFeedback(null);
    const isAdmin = profile?.isAdmin ?? false;
    const code = switchCode.trim();
    // An admin approves each teacher, so this asks and opens the page that says what comes next.
    if (!isAdmin && target === "teacher") {
      setSwitching(true);
      const supabase = createClient();
      const err = supabase ? await askForTeacher(supabase) : "Cloud accounts are not configured.";
      setSwitching(false);
      if (err) setSwitchFeedback({ ok: false, text: err });
      else router.push("/welcome");
      return;
    }
    // A tutor needs the access code (admins are exempt). Catch the empty case
    // up front so the user gets a clear prompt instead of "nothing happens".
    if (!isAdmin && target === "tutor" && !code) {
      setSwitchFeedback({ ok: false, text: "Enter the tutor access code above first." });
      return;
    }
    if (
      !isAdmin && profile?.role === "teacher" &&
      !window.confirm(`Switch this account to a ${target} account? To be a teacher again, a person at Algebridge has to approve you again.`)
    )
      return;
    setSwitching(true);
    const err = await switchRole(target, code || undefined);
    setSwitching(false);
    if (err) {
      setSwitchFeedback({ ok: false, text: err });
    } else {
      setSwitchFeedback({ ok: true, text: `Your account is now a ${target} account.` });
      setSwitchCode("");
    }
  }

  async function handleDeleteAccount() {
    if (
      !window.confirm(
        "Delete your account permanently? This erases your progress, messages, and profile. This cannot be undone."
      )
    )
      return;
    const err = await deleteAccount();
    if (err) setError(err);
    else setMessage("Your account has been deleted.");
  }

  function handleExportProgress() {
    navigator.clipboard.writeText(exportProgressForSync());
    setMessage("Progress copied to clipboard.");
  }

  function handleImportProgress() {
    const data = prompt("Paste your saved progress JSON:");
    if (data && importProgressFromSync(data)) setMessage("Progress restored.");
    else if (data) setError("That progress data couldn't be read.");
  }

  if (loading) {
    return <p className="py-12 text-center text-sm text-slate-500">Loading…</p>;
  }

  // ---- Signed in: account settings ----------------------------------
  if (user) {
    const currentRole = profile?.role ?? "student";
    const isTeacher = currentRole === "teacher";
    const isTutor = currentRole === "tutor";
    const isAdmin = profile?.isAdmin ?? false;
    const roleLabel = isTutor ? "Tutor" : isTeacher ? "Teacher" : "Student";

    return (
      <div className="mx-auto max-w-xl space-y-5">
        <header>
          <p className="eyebrow">Account</p>
          <h1 className="page-title">{profile?.displayName ?? "Your account"}</h1>
          <p className="page-subtitle">{user.email}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <span className="badge-neutral">{roleLabel} account</span>
            {isAdmin && <span className="badge-brand">Admin</span>}
          </div>
        </header>

        {needsRealName && (
          <div className="panel border-amber-200">
            <div className="panel-head border-amber-200 bg-amber-50">
              <h2 className="panel-title text-amber-900">Add your real name</h2>
            </div>
            <div className="panel-body space-y-3">
              <p className="text-sm text-slate-600">
                AlgeBridge uses real names so teachers can find you on a roster and
                tutors know who they&apos;re helping. Practice stays locked until this
                is set.
              </p>
              <RealNameForm />
            </div>
          </div>
        )}

        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Your progress</h2>
            <span className="badge-success">Syncing</span>
          </div>
          <div className="panel-body space-y-3">
            <p className="text-sm text-slate-600">
              Everything you complete is saved to your account and available on any
              device you sign in on.
            </p>
            <button
              type="button"
              onClick={() => syncProgress().then(() => setMessage("Progress synced."))}
              className="btn-secondary"
            >
              Sync now
            </button>
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Go to</h2>
          </div>
          <div className="grid gap-2 p-4 sm:grid-cols-2">
            <Link href="/profile" className="btn-secondary justify-start">Edit profile</Link>
            {!school && <Link href="/messages" className="btn-secondary justify-start">Messages</Link>}
            {!school && <Link href="/groups" className="btn-secondary justify-start">Group chats</Link>}
            {isTeacher ? (
              <Link href="/teacher" className="btn-secondary justify-start">Teacher dashboard</Link>
            ) : (
              <Link href="/classes" className="btn-secondary justify-start">My classes</Link>
            )}
            {!school &&
              (isTutor ? (
                <Link href="/tutor-hub" className="btn-secondary justify-start">Tutor hub</Link>
              ) : (
                <Link href="/tutors" className="btn-secondary justify-start">Find a tutor</Link>
              ))}
            {isAdmin && (
              <Link href="/admin" className="btn-secondary justify-start">Admin panel</Link>
            )}
          </div>
        </div>

        {/* Text size and motion for this device; the same controls as the header's Display menu. */}
        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Display</h2>
          </div>
          <div className="panel-body">
            <DisplayControls />
          </div>
        </div>

        <div className="panel">
          <div className="panel-head">
            <h2 className="panel-title">Account type</h2>
          </div>
          <div className="panel-body space-y-3">
            <p className="text-sm text-slate-600">
              {isTeacher ? "This is a teacher account." : "A person at Algebridge approves each teacher account."}
              {!school && !isTutor && (
                <>
                  {" "}Tutor accounts need the tutor access code. Ask for it at{" "}
                  <a href="mailto:info@algebridge.org" className="font-medium text-bridge-700 underline underline-offset-2">
                    info@algebridge.org
                  </a>
                  .
                </>
              )}
            </p>
            {!isAdmin && !isTutor && !school && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSwitch("tutor");
                }}
              >
                <label htmlFor="switch-code" className="label">
                  Tutor access code
                </label>
                <input
                  id="switch-code"
                  ref={switchCodeRef}
                  value={switchCode}
                  onChange={(e) => setSwitchCode(e.target.value)}
                  autoComplete="off"
                  className="field mt-1"
                />
              </form>
            )}
            <div className="flex flex-wrap gap-2">
              {currentRole !== "student" && (
                <button type="button" disabled={switching} onClick={() => handleSwitch("student")} className="btn-secondary btn-sm">
                  Switch to student
                </button>
              )}
              {!isTeacher && (
                <button type="button" disabled={switching} onClick={() => handleSwitch("teacher")} className="btn-secondary btn-sm">
                  {isAdmin ? "Switch to teacher" : "Ask for a teacher account"}
                </button>
              )}
              {!isTutor && !school && (
                <button type="button" disabled={switching} onClick={() => handleSwitch("tutor")} className="btn-secondary btn-sm">
                  Switch to tutor
                </button>
              )}
            </div>
            {switching && <p role="status" className="text-xs text-slate-500">Switching…</p>}
            {switchFeedback && (
              <p role={switchFeedback.ok ? "status" : "alert"} className={`text-sm ${switchFeedback.ok ? "text-emerald-700" : "text-red-600"}`}>
                {switchFeedback.text}
              </p>
            )}
          </div>
        </div>

        {error && <p role="alert" className="notice-error">{error}</p>}
        {message && <p role="status" className="notice-success">{message}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button type="button" onClick={() => signOut()} className="btn-secondary">
            Sign out
          </button>
          <button
            type="button"
            onClick={handleDeleteAccount}
            className="rounded-md px-2 py-1.5 text-xs text-slate-500 transition hover:bg-red-50 hover:text-red-700"
          >
            Delete my account
          </button>
        </div>
      </div>
    );
  }

  // ---- Signed out, confirmation email on its way ---------------------
  if (confirmSentTo) {
    return (
      <div className="mx-auto max-w-md space-y-5 py-2 text-center">
        <Image src="/brand/logo-icon.png" alt="AlgeBridge" width={48} height={48} className="mx-auto" />
        <h1 className="page-title mt-3">Check your email</h1>
        <p className="page-subtitle mx-auto">
          We sent a link to <span className="font-semibold text-slate-900">{confirmSentTo}</span>. Open it to finish
          making your account. It can take a minute, and it may land in spam.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => void resendConfirmation()} className="btn-secondary">
            Send it again
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmSentTo("");
              setResendNote("");
            }}
            className="btn-secondary"
          >
            Use a different email
          </button>
        </div>
        {resendNote && <p role="status" className="text-sm text-slate-600">{resendNote}</p>}
      </div>
    );
  }

  // ---- Signed out: sign up / sign in --------------------------------
  return (
    <div className="mx-auto max-w-md space-y-5 py-2">
      <div className="text-center">
        <Image src="/brand/logo-icon.png" alt="AlgeBridge" width={48} height={48} className="mx-auto" />
        <h1 className="page-title mt-3">
          {mode === "signup" ? "Create your free account" : "Welcome back"}
        </h1>
        <p className="page-subtitle mx-auto">
          {mode === "signup"
            ? "An account is what turns lessons into progress: practice is saved, your teacher can see it, and it follows you between devices."
            : "Sign in to pick up exactly where you left off."}
        </p>
      </div>

      <div className="panel">
        <div className="panel-body">
          {!configured && (
            <div className="notice-warn mb-4">
              Cloud accounts aren&apos;t configured on this deployment, so progress is
              saved in this browser only.
            </div>
          )}

          <div className="mb-5 flex rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setMode("signup")}
              aria-pressed={mode === "signup"}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                mode === "signup" ? "bg-surface text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              Sign up
            </button>
            <button
              type="button"
              onClick={() => setMode("signin")}
              aria-pressed={mode === "signin"}
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                mode === "signin" ? "bg-surface text-slate-900 shadow-sm" : "text-slate-600"
              }`}
            >
              Sign in
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <>
                <div>
                  <span id="role-label" className="label">I am a…</span>
                  <div role="group" aria-labelledby="role-label" className={`mt-1.5 grid gap-2 ${school ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
                    {([
                      ["student", "Student"],
                      ["teacher", "Teacher"],
                      ["parent", "Parent"],
                      ["tutor", "Tutor"],
                    ] as const).filter(([value]) => !(school && value === "tutor")).map(([value, label]) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setKind(value)}
                        aria-pressed={kind === value}
                        className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition ${
                          kind === value
                            ? "border-bridge-500 bg-bridge-50 text-bridge-700"
                            : "border-slate-300 text-slate-600 hover:border-slate-400"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {kind === "teacher" && (
                    <p className="field-hint mt-3">
                      A person at Algebridge approves each teacher account before it can make a class, which keeps
                      classes safe for kids. Use your school email if you can: it makes the check quick.
                    </p>
                  )}
                  {kind === "tutor" && (
                    <div className="mt-3">
                      <label htmlFor="role-code" className="label">
                        Tutor access code
                      </label>
                      <input
                        id="role-code"
                        value={roleCode}
                        onChange={(e) => setRoleCode(e.target.value)}
                        autoComplete="off"
                        className="field mt-1"
                        placeholder="Enter the code you were given"
                      />
                      <p className="field-hint">
                        Tutor accounts need a shared access code from Algebridge. Ask for one at{" "}
                        <a href="mailto:info@algebridge.org" className="font-medium text-bridge-700 underline underline-offset-2">
                          info@algebridge.org
                        </a>
                        .
                      </p>
                    </div>
                  )}
                  {kind === "parent" && (
                    <p className="field-hint mt-3">
                      This makes your own account. Next you&apos;ll get a link to send your kid, so they can make
                      theirs and their progress saves under their name.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="first-name" className="label">
                      First name
                    </label>
                    <input
                      id="first-name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      onBlur={() => setFirstName((v) => formatName(v))}
                      required
                      autoComplete="given-name"
                      disabled={!configured}
                      className="field mt-1"
                      placeholder="Maria"
                    />
                  </div>
                  <div>
                    <label htmlFor="last-name" className="label">
                      Last name
                    </label>
                    <input
                      id="last-name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      onBlur={() => setLastName((v) => formatName(v))}
                      required
                      autoComplete="family-name"
                      disabled={!configured}
                      className="field mt-1"
                      placeholder="Alvarez"
                    />
                  </div>
                </div>
                <p className="-mt-2 text-xs text-slate-500">
                  Your full first and last name, not a username or an initial. It&apos;s how your
                  teacher finds you on the roster and how tutors greet you on a call.
                </p>
              </>
            )}

            <div>
              <label htmlFor="email" className="label">
                {mode === "signin" ? "Email or username" : "Email"}
              </label>
              <input
                id="email"
                type={mode === "signin" ? "text" : "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete={mode === "signin" ? "username" : "email"}
                autoCapitalize="none"
                spellCheck={false}
                disabled={!configured}
                className="field mt-1"
                placeholder={mode === "signin" ? "you@school.edu or maria.lopez4821" : "you@school.edu"}
              />
            </div>
            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  disabled={!configured}
                  className="field pr-11"
                  placeholder="At least 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  disabled={!configured}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  aria-controls="password"
                  title={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center rounded-r-lg px-3 text-slate-400 transition hover:text-slate-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-bridge-200 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Icon name={showPassword ? "eye-off" : "eye"} size={18} />
                </button>
              </div>
              {mode === "signin" && (
                <Link
                  href="/login/reset"
                  className="mt-1.5 inline-block text-sm font-medium text-bridge-700 underline underline-offset-2"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            {mode === "signup" && (
              <label className="flex items-start gap-2.5 text-sm text-slate-600">
                <input
                  type="checkbox"
                  required
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-bridge-600 focus:ring-bridge-200"
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms" target="_blank" className="font-medium text-bridge-700 underline underline-offset-2">
                    Terms of Service<span className="sr-only"> (opens in a new tab)</span>
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" target="_blank" className="font-medium text-bridge-700 underline underline-offset-2">
                    Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
                  </Link>
                  ,
                  including that my first name, last initial and progress are shown on the leaderboard
                  unless I turn it off.
                </span>
              </label>
            )}
            <button type="submit" className="btn-primary w-full" disabled={!configured || submitting}>
              {submitting
                ? "Working…"
                : mode === "signup"
                  ? "Create account"
                  : "Sign in"}
            </button>
          </form>

          {googleEnabled && (
          <>
          <div className="my-4 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" /> or <div className="h-px flex-1 bg-slate-200" />
          </div>
          <GoogleIdButton onToken={(t, n) => void handleGoogleToken(t, n)} disabled={!configured} fallback={
          <button
              type="button"
              onClick={handleGoogle}
              disabled={!configured}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-surface px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1Z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
                <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z" />
              </svg>
              Continue with Google
            </button>
            } />
          <p className="mt-2 text-center text-xs text-slate-500">
            By continuing with Google, you agree to the{" "}
            <Link href="/terms" target="_blank" className="underline underline-offset-2">Terms of Service</Link> and{" "}
            <Link href="/privacy" target="_blank" className="underline underline-offset-2">Privacy Policy</Link>,
            including being shown on the leaderboard unless you turn it off.
          </p>
          </>
          )}

          {error && <p role="alert" className="notice-error mt-4">{error}</p>}
          {message && <p className="notice-success mt-4">{message}</p>}
        </div>
      </div>

      <div className="card">
        <h2 className="text-sm font-semibold text-slate-900">Just looking around?</h2>
        <p className="mt-1.5 text-sm text-slate-600">
          The course outline and the For schools page are open to everyone. Lessons,
          practice, progress and classes come with a free account.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/" className="btn-secondary btn-sm">
            Browse the course
          </Link>
          <button type="button" onClick={handleExportProgress} className="btn-ghost btn-sm">
            Export local progress
          </button>
          <button type="button" onClick={handleImportProgress} className="btn-ghost btn-sm">
            Import
          </button>
        </div>
      </div>
    </div>
  );
}
