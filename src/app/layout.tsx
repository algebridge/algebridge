import { ActiveTimeTracker } from "@/components/ActiveTimeTracker";
import type { Metadata } from "next";
import "./fonts.css";
import "./console-fonts.css";
import "./globals.css";
import "./helper.css";
import "./polish.css";
import "./season.css";
import "./display.css";
import "./theme.css";
import "./theme-accents.css";
import "./feel.css";
import Link from "@/components/LayoutLink";
import { Header } from "@/components/Header";
import { TeacherViewBar } from "@/components/TeacherViewBar";
import { SideNav } from "@/components/SideNav";
import { AppNavProvider } from "@/components/AppNavProvider";
import { SmoothScroll } from "@/components/SmoothScroll";
import { LoginBanner } from "@/components/LoginBanner";
import { AppInit } from "@/components/AppInit";
import { Analytics } from "@/components/Analytics";
import { AuthProvider } from "@/lib/auth";
import { MusicCredits } from "@/components/MusicCredits";
import { Calculator } from "@/components/Calculator";
import { StudyHelper } from "@/components/StudyHelper";
import { ClassControlsLoader } from "@/components/ClassControlsLoader";
import { ClassCheckGate } from "@/components/ClassCheckGate";
import { WelcomeTour } from "@/components/WelcomeTour";
import { GrowthKeeper } from "@/components/GrowthKeeper";
import { GuestRoundKeeper } from "@/components/GuestRoundKeeper";
import { CornerTuck } from "@/components/CornerTuck";
import { LanguagePrompt } from "@/components/LanguagePrompt";
import { sidebarBootScript } from "@/lib/sidebar";
import { bareRouteBootScript } from "@/lib/bare-route";
import { displayBootScript } from "@/lib/display";
import { langBootScript } from "@/lib/lang";
import { landingBootScript } from "@/lib/landing";
import { LandingFlag } from "@/components/home/LandingFlag";
import { IncomingCall } from "@/components/IncomingCall";
import { ScratchpadProvider } from "@/components/Scratchpad";
import { SeasonalDecor } from "@/components/SeasonalDecor";
import { seasonBootScript } from "@/lib/season";

// Fonts: Anton (display, matches the wordmark), Space Grotesk (landing headings)
// and Inter (body), self-hosted in fonts.css as --font-display, --font-future, --font-body.

export const metadata: Metadata = {
  // Search Console ownership of learn.algebridge.org (the same token verifies algebridge.org).
  verification: { google: "IeZni3c_m0n9Y9cXaDHAdbJ1JSt1FNoZM44xfhoIA1s" },
  // Every page names itself in the tab ("Achievements, AlgeBridge"); a page
  // with no title of its own gets the default.
  title: {
    default: "AlgeBridge, free Algebra 1 for grades 7 to 10",
    template: "%s, AlgeBridge",
  },
  description:
    "Bridge the gap from arithmetic to algebra. Free Algebra 1 learning with videos, practice, live tutors, and mastery tracking.",
  // A shared link (a lesson, /schools) shows a card instead of a bare URL.
  metadataBase: new URL("https://learn.algebridge.org"),
  openGraph: {
    type: "website",
    siteName: "AlgeBridge",
    title: "AlgeBridge, free Algebra 1 for grades 7 to 10",
    description: "Free, ad-free Algebra 1: short lessons, videos, practice with instant feedback, and mastery tracking.",
    images: [{ url: "https://algebridge.org/images/algebridge-free-algebra-1.png", width: 1200, height: 630, alt: "Algebridge, free Algebra 1: a two-step equation with feedback that names the mistake" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning: the script below may set the sidebar's width
    // and dock flag on <html> before React starts. One level deep only.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Room for Archie's sidebar from the first frame when it was left open. */}
        <script dangerouslySetInnerHTML={{ __html: sidebarBootScript() }} />
        {/* /try and other bare routes: the shell is hidden from the first frame (lib/bare-route.ts). */}
        <script dangerouslySetInnerHTML={{ __html: bareRouteBootScript() }} />
        {/* Text size and motion chosen on this device, applied before the first paint (lib/display.ts). */}
        <script dangerouslySetInnerHTML={{ __html: displayBootScript() }} />
        {/* The language chosen on this device on <html lang> before the first paint (lib/lang.ts). */}
        <script dangerouslySetInnerHTML={{ __html: langBootScript() }} />
        {/* A visitor on the home page gets the landing layout from the first paint (lib/landing.ts). */}
        <script dangerouslySetInnerHTML={{ __html: landingBootScript() }} />
        {/* The season (and a ?season= override) on <html> before the first paint (lib/season.ts). */}
        <script dangerouslySetInnerHTML={{ __html: seasonBootScript() }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-body">
        {/* First in the Tab order: past the menus, straight to the page. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-bridge-700 focus:shadow-raised focus:outline-none focus:ring-2 focus:ring-bridge-500"
        >
          Skip to main content
        </a>
        <AuthProvider>
          <AppNavProvider>
          <ScratchpadProvider>
            <SmoothScroll />
            <AppInit />
            <LandingFlag />
            <Analytics />
            <GrowthKeeper />
            {/* Five problems solved before there was an account, saved once there is one. */}
            <GuestRoundKeeper />
            <CornerTuck />
            <ActiveTimeTracker />
            <IncomingCall />
            <SideNav />

            <div className="flex min-h-screen flex-col lg:pl-60">
              <Header />
              {/* Everything under the header moves over for the docked AI
                  sidebar (helper.css: .helper-shift). The header stays full width. */}
              <div className="helper-shift flex flex-1 flex-col">
              <TeacherViewBar />
              <LoginBanner />
              <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 scroll-mt-14 px-4 py-7 focus:outline-none sm:px-6 lg:px-8">
                {children}
              </main>
              {/* pb-32 on phones: the calculator and Archie buttons stack in the
                  bottom right corner (about 120px tall), so the last line can
                  scroll up clear of them. */}
              <footer className="season-footer border-t border-slate-200 bg-surface px-4 pb-32 pt-8 text-center text-sm text-slate-500 sm:px-6 sm:pb-8">
                <p>Free forever. Videos, practice, and real tutors. Algebra&nbsp;1, grades 7-10.</p>
                {/* py-1 makes each link a 24 px tall target (WCAG 2.5.8) where the links wrap on a phone. */}
                <nav aria-label="Footer" className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs [&>a]:py-1">
                  <Link href="/schools" className="font-medium text-slate-600 hover:text-bridge-600">For schools</Link>
                  <Link href="/competition" className="hover:text-bridge-600">Pi Games</Link>
                  <Link href="/privacy" className="hover:text-bridge-600">Privacy Policy</Link>
                  <Link href="/terms" className="hover:text-bridge-600">Terms of Service</Link>
                  <Link href="/safety" className="hover:text-bridge-600">Safety &amp; Trust</Link>
                  <Link href="/accessibility" className="hover:text-bridge-600">Accessibility</Link>
                  <Link href="/guidelines" className="hover:text-bridge-600">Community Guidelines</Link>
                  <Link href="/feedback" className="hover:text-bridge-600">Feedback</Link>
                  <a href="mailto:support@algebridge.org" className="hover:text-bridge-600">Contact</a>
                </nav>
                <p className="mt-3 text-xs text-slate-400">
                  © {new Date().getFullYear()} AlgeBridge
                </p>
                <p className="mt-1.5 text-sm font-semibold text-slate-600">Founded and Made by Ivan Dubovyi</p>
                <MusicCredits />
              </footer>
              </div>
            </div>
            <SeasonalDecor />
            <Calculator />
            <StudyHelper />
            <ClassControlsLoader />
            {/* A check the student's teacher assigned comes before everything else. */}
            <ClassCheckGate />
            {/* A first visit without an account is walked through the course, the games and the house, up to a free account. */}
            <WelcomeTour />
            {/* First visit: keep English or switch, in the top right. */}
            <LanguagePrompt />
          </ScratchpadProvider>
          </AppNavProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
