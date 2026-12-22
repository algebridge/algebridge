"use client";

import Link from "next/link";
import { useT } from "@/hooks/useLang";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useSound } from "@/hooks/useSound";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { Icon } from "@/components/Icon";
import { useAppNavState } from "@/components/AppNavProvider";
import { isActivePath } from "@/lib/nav";
import { withSchoolsLink } from "@/components/SideNav";
import { useSchoolMode } from "@/components/SchoolModePanel";
import { CourseSwitch } from "@/components/CourseSwitch";
import { initialsOf } from "@/lib/name";
import { TitlePlate } from "@/components/TitlePlate";
import { useWornTitle } from "@/lib/use-worn-title";
import { ActivityTicker } from "@/components/ActivityTicker";
import { DisplayControls, DisplayMenu } from "@/components/DisplayMenu";
import { useTeacherViewSwitch } from "@/components/TeacherViewBar";

const ROLE_LABEL: Record<string, string> = {
  student: "Student",
  teacher: "Teacher",
  tutor: "Tutor",
};

export function Header() {
  const t = useT();
  const pathname = usePathname();
  const { sections, continueTarget, stats, mounted, unread } = useAppNavState();
  const { user, profile, loading, signOut, needsRealName } = useAuth();
  const school = useSchoolMode();
  // The founder's switch for seeing the app as a teacher (lib/teacher-view.ts).
  const teacherSwitch = useTeacherViewSwitch();
  // Level, streak and Bridgeys are the student's own game layer. A signed-out
  // visitor has earned none of it, and a teacher is not playing it.
  const gameLayer = !!user && !!profile && profile.role !== "teacher";
  const gamePending = loading || (!!user && !profile) || (gameLayer && !mounted);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  /** The title the student wears, shown under their name in the account menu. */
  const worn = useWornTitle();
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const { enabled: soundEnabled, toggle: toggleSound, mounted: soundMounted } = useSound();
  const {
    enabled: musicEnabled,
    toggle: toggleMusic,
    mounted: musicMounted,
    nowPlaying,
  } = useBackgroundMusic();

  // Close the menus on navigation so they never linger over a new page.
  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  // The phone menu closes on Escape, like the account menu. The keyboard goes
  // back to the button that opened it, not to the top of the page.
  useEffect(() => {
    if (!menuOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButtonRef.current?.focus();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!accountOpen) return;
    function onPointerDown(e: MouseEvent) {
      if (!accountRef.current?.contains(e.target as Node)) setAccountOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      setAccountOpen(false);
      accountButtonRef.current?.focus();
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountOpen]);

  return (
    // Solid white: a translucent bar let the page (a lesson title, the game
    // tiles) show through it on scroll.
    <header className="season-header sticky top-0 z-40 border-b border-slate-200 bg-surface">
      <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
        {/* Logo and course menu, the sidebar carries them on desktop. */}
        <CourseSwitch className="nav-compact" />

        {/* A visitor on the landing page has no side menu: three plain links instead (feel.css). */}
        <nav aria-label="Landing" className="landing-nav">
          <a href="#play">Play a round</a>
          <a href="#landing-how">How it works</a>
          <a href="#units">The course</a>
          <Link href="/games">Games</Link>
          <Link href="/schools">For schools</Link>
        </nav>

        {/* Stat chips, desktop. Until progress loads, quiet placeholders hold
            their place so the bar does not jump when they arrive. */}
        {gamePending && (
          <div className="hidden items-center gap-2 lg:flex" aria-hidden>
            <span className="h-8 w-28 animate-pulse rounded-full bg-slate-100" />
            <span className="h-8 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        )}
        {mounted && gameLayer && (
          <div className="hidden items-center gap-2 lg:flex">
            <Link
              href="/achievements"
              title={`Level ${stats.level}: ${stats.levelTitle}`}
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-surface px-3 py-1.5 transition-colors duration-150 ease-out hover:border-bridge-300 hover:bg-bridge-50"
            >
              <span className="text-xs font-semibold text-slate-700">Level {stats.level}</span>
              <div
                role="progressbar"
                aria-label="Progress to the next level"
                aria-valuemin={0}
                aria-valuemax={Math.max(1, stats.xpForNextLevel)}
                aria-valuenow={Math.min(stats.xpIntoLevel, Math.max(1, stats.xpForNextLevel))}
                className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-200"
              >
                <div
                  className="h-full rounded-full bg-bridge-600"
                  style={{
                    width: `${stats.xpForNextLevel > 0 ? Math.min(100, (stats.xpIntoLevel / stats.xpForNextLevel) * 100) : 0}%`,
                  }}
                />
              </div>
            </Link>
            {stats.streak > 0 && (
              <span
                title={`${stats.streak}-day streak`}
                className="flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700"
              >
                <Icon name="flame" size={14} />
                {stats.streak}
                <span className="sr-only"> day streak</span>
              </span>
            )}
            <Link
              href="/shop"
              title="Bridgeys: open the shop"
              className="flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors duration-150 ease-out hover:bg-amber-100"
            >
              <BridgeysLogo size={16} />
              {profile?.unlimitedBridgeys || profile?.isAdmin ? "Unlimited" : stats.bridgeys.toLocaleString()}
            </Link>
          </div>
        )}

        <div className="ml-auto flex items-center gap-1">
          {/* Sound controls live in the mobile menu instead, the top bar is
              too tight for them on a phone. */}
          <div className="hidden items-center gap-0.5 lg:flex">
            <DisplayMenu />
            <UtilityToggles
              musicMounted={musicMounted}
              musicEnabled={musicEnabled}
              toggleMusic={toggleMusic}
              nowPlaying={nowPlaying}
              soundMounted={soundMounted}
              soundEnabled={soundEnabled}
              toggleSound={toggleSound}
            />
          </div>

          {/* Not on the very lesson it leads to. */}
          {continueTarget && pathname !== `/learn/${continueTarget.unitId}/${continueTarget.skillId}` && (
            <Link
              href={`/learn/${continueTarget.unitId}/${continueTarget.skillId}`}
              className="inline-flex h-9 items-center rounded-xl bg-bridge-600 px-3.5 text-xs font-semibold text-white transition hover:bg-bridge-700 lg:hidden"
            >
              {t("Continue")}
            </Link>
          )}

          {/* Account */}
          {user ? (
            <div ref={accountRef} className="relative ml-1">
              {/* A disclosure, not an ARIA menu: what opens is a short list of
                  ordinary links and one button, reached with Tab. */}
              <button
                ref={accountButtonRef}
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                aria-expanded={accountOpen}
                aria-controls={accountOpen ? "account-menu" : undefined}
                className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-slate-100"
              >
                <span className="sr-only">
                  Account menu, {unread > 0 ? `${unread} unread, ` : ""}
                  {needsRealName ? "name needed, " : ""}
                </span>
                <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-bridge-600 text-xs font-bold text-white">
                  {initialsOf(profile?.displayName ?? user.email)}
                  {(unread > 0 || needsRealName) && (
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-red-500" />
                  )}
                </span>
                <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-700 sm:inline">
                  {profile?.displayName ?? user.email}
                </span>
                <Icon name="chevron-down" size={14} className="hidden text-slate-400 sm:block" />
              </button>

              {accountOpen && (
                <div
                  id="account-menu"
                  className="animate-pop-in absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-surface shadow-raised"
                >
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {profile?.displayName ?? "Your account"}
                    </p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                    {worn && (
                      <Link href="/house?tab=titles" onClick={() => setAccountOpen(false)} className="mt-2 flex max-w-full" title="Change your title">
                        <TitlePlate title={worn} size="sm" />
                      </Link>
                    )}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="badge-neutral">
                        {ROLE_LABEL[profile?.role ?? "student"]}
                      </span>
                      {profile?.isAdmin && <span className="badge-brand">Admin</span>}
                      {teacherSwitch.on && <span className="badge-brand">Teacher view</span>}
                    </div>
                  </div>
                  {needsRealName && (
                    <Link
                      href="/login"
                      className="block bg-amber-50 px-4 py-2.5 text-xs font-medium text-amber-900 hover:bg-amber-100"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        Add your real name to start practicing
                        <Icon name="arrow-right" size={13} />
                      </span>
                    </Link>
                  )}
                  <div className="p-1.5">
                    <MenuLink href="/login" label="Account settings" />
                    <MenuLink href="/profile" label="Edit profile" />
                    {/* School mode turns messages off (src/lib/school-mode.ts). */}
                    {!school && <MenuLink href="/messages" label="Messages" badge={unread} />}
                    {teacherSwitch.available && (
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          teacherSwitch.toggle();
                        }}
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                      >
                        {teacherSwitch.on ? "Leave teacher view" : "View as a teacher"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100"
                    >
                      {t("Sign out")}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Link href="/login?mode=signin" className="btn-ghost">
                {t("Sign in")}
              </Link>
              <Link href="/login" data-tour="signup" className="btn-primary btn-sm hidden whitespace-nowrap sm:inline-flex">
                {t("Create account")}
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? t("Close menu") : t("Open menu")}
            aria-expanded={menuOpen}
            aria-controls={menuOpen ? "phone-menu" : undefined}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition hover:bg-slate-100 lg:hidden"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuOpen ? (
                <>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="6" y1="18" x2="18" y2="6" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Slim progress strip, mobile at-a-glance, for a student's own work */}
      {mounted && gameLayer && (
        <div className="flex items-center gap-2 border-t border-slate-100 px-4 py-1.5 text-xs text-slate-500 sm:px-6 lg:hidden">
          <span className="shrink-0">
            {stats.completedSkills}/{stats.totalSkills} skills · {stats.percent}%
          </span>
          <div aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-bridge-600 transition-all"
              style={{ width: `${stats.percent}%` }}
            />
          </div>
          <Link href="/shop" title="Bridgeys: open the shop" className="-my-1.5 flex shrink-0 items-center gap-1 py-2.5 font-semibold text-amber-700">
            <BridgeysLogo size={14} />
            {profile?.unlimitedBridgeys || profile?.isAdmin ? "Unlimited" : stats.bridgeys.toLocaleString()}
            <span className="sr-only"> Bridgeys, open the shop</span>
          </Link>
          {stats.streak > 0 && (
            <span className="flex shrink-0 items-center gap-0.5 font-semibold text-orange-600">
              <Icon name="flame" size={13} />
              {stats.streak}
              <span className="sr-only"> day streak</span>
            </span>
          )}
        </div>
      )}

      {/* One running line of what students across AlgeBridge are doing. Inside
          the header so it sticks under it at any height (the phone's progress
          strip makes the header taller). */}
      <ActivityTicker />

      {/* Mobile / tablet nav sheet. It drops over the page, under the header,
          with a scrim behind it that closes it, instead of pushing the page
          down and leaving it live underneath. Positioned against the header
          (its backdrop blur would trap a fixed child anyway). */}
      {menuOpen && (
        <div id="phone-menu" data-lenis-prevent className="absolute inset-x-0 top-full h-[calc(100dvh-100%)] lg:hidden">
          <button
            type="button"
            aria-label={t("Close menu")}
            tabIndex={-1}
            onClick={() => setMenuOpen(false)}
            className="menu-scrim-in absolute inset-0 h-full w-full touch-none bg-ink-900/30"
          />
          <nav
            aria-label="Main"
            className="menu-sheet-in relative max-h-full overflow-y-auto overscroll-contain border-t border-slate-200 bg-surface px-3 pb-4 pt-3 shadow-raised"
          >
            {withSchoolsLink(sections).map((section) => (
              <div key={section.title} className="mb-4 last:mb-0">
                <p className="px-2 pb-1 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                  {t(section.title)}
                </p>
                <ul className="grid grid-cols-2 gap-1">
                  {section.items.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                            active ? "bg-bridge-50 text-bridge-700" : "text-slate-700 hover:bg-slate-100"
                          }`}
                        >
                          <Icon
                            name={item.icon}
                            className={active ? "text-bridge-600" : "text-slate-400"}
                          />
                          <span className="truncate">{t(item.label)}</span>
                          {item.tag && (
                            <span className="ml-auto rounded-full bg-amber-400 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-slate-900">
                              {t(item.tag)}
                            </span>
                          )}
                          {!!item.badge && item.badge > 0 && (
                            <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-bridge-600 px-1.5 text-[10px] font-bold text-white">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {/* Text size and motion, for this device. A disclosure, so the sheet stays short. */}
            <details className="mb-3 rounded-xl border border-slate-200">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 [&::-webkit-details-marker]:hidden">
                <Icon name="text-size" className="text-slate-400" />
                Display: text size and motion
              </summary>
              <div className="border-t border-slate-100 px-3 py-3">
                <DisplayControls />
              </div>
            </details>
            <div className="mt-1 flex items-center justify-between border-t border-slate-100 px-2 pt-3">
              {!user && (
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="btn-primary btn-sm"
                >
                  Create free account
                </Link>
              )}
              <div className="ml-auto">
                <UtilityToggles
                  musicMounted={musicMounted}
                  musicEnabled={musicEnabled}
                  toggleMusic={toggleMusic}
                  nowPlaying={nowPlaying}
                  soundMounted={soundMounted}
                  soundEnabled={soundEnabled}
                  toggleSound={toggleSound}
                />
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuLink({ href, label, badge }: { href: string; label: string; badge?: number }) {
  const t = useT();
  return (
    <Link
      href={href}
      className="flex items-center rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
    >
      {t(label)}
      {!!badge && badge > 0 && (
        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-bridge-600 px-1.5 text-[10px] font-bold text-white">
          {badge}
        </span>
      )}
    </Link>
  );
}

function UtilityToggles({
  musicMounted,
  musicEnabled,
  toggleMusic,
  nowPlaying,
  soundMounted,
  soundEnabled,
  toggleSound,
}: {
  musicMounted: boolean;
  musicEnabled: boolean;
  toggleMusic: () => void;
  nowPlaying: { title: string } | null;
  soundMounted: boolean;
  soundEnabled: boolean;
  toggleSound: () => void;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {musicMounted && (
        <button
          type="button"
          onClick={toggleMusic}
          title={
            musicEnabled
              ? `Turn off music${nowPlaying ? ` (${nowPlaying.title})` : ""}`
              : "Turn on calm background music"
          }
          aria-pressed={musicEnabled}
          aria-label="Background music"
          className={`flex h-9 w-9 items-center justify-center rounded-lg text-sm transition hover:bg-slate-100 ${
            musicEnabled ? "text-bridge-600" : "text-slate-400 hover:text-slate-700"
          }`}
        >
          <Icon name="music" size={17} />
        </button>
      )}
      {soundMounted && (
        <button
          type="button"
          onClick={toggleSound}
          title={soundEnabled ? "Mute sound effects" : "Turn on sound effects"}
          aria-pressed={soundEnabled}
          aria-label="Sound effects"
          className="flex h-9 w-9 items-center justify-center rounded-lg text-sm text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <Icon name={soundEnabled ? "speaker" : "speaker-off"} size={17} />
        </button>
      )}
    </div>
  );
}
