"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/Icon";
import { Archie } from "@/components/archie/Archie";
import { TryProblem } from "@/components/TryProblem";
import { UnitTiles } from "@/components/UnitTiles";
import type { Unit } from "@/types";
import { prefersReducedMotion } from "@/lib/display";
import { topicsFromPicks } from "@/lib/interests";

/**
 * The worlds a visitor can play a round in: the ten with the most written
 * stories in the library, so the round reads as theirs from the first problem.
 */
const PLAY_WORLDS = [
  { id: "basketball", label: "Basketball" },
  { id: "soccer", label: "Soccer" },
  { id: "football", label: "Football" },
  { id: "minecraft", label: "Minecraft" },
  { id: "roblox", label: "Roblox" },
  { id: "video-games", label: "Video games" },
  { id: "music", label: "Music" },
  { id: "anime", label: "Anime" },
  { id: "creators", label: "YouTube & TikTok" },
  { id: "cooking", label: "Cooking" },
];

/** How many problems a visitor's round has. */
const ROUND_SIZE = 5;

/** The round's skill: answers that fit in your head, so a first round is quick wins and not long division. */
const ROUND_SKILL = "two-step-equations";

/** The chips: tap one and the round below is set in it. */
function WorldChips({ pick, onPick, small = false }: { pick: string | null; onPick: (id: string) => void; small?: boolean }) {
  return (
    <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pick what you are into">
      {PLAY_WORLDS.map((w) => (
        <a
          key={w.id}
          href="#play"
          role="button"
          aria-pressed={pick === w.id}
          onClick={() => onPick(w.id)}
          className={`landing-chip ${small ? "landing-chip-sm" : ""}`}
        >
          {w.label}
        </a>
      ))}
    </div>
  );
}

/** The courses that are open, in the order the headline shows them. */
const COURSE_NAMES = ["Algebra\u00a01", "Geometry", "Pre-Algebra"];
const WORD_MS = 2800;

/**
 * The headline's first line: one course name at a time. Each new name rises
 * into place (feel.css). A timer, never a frame loop; under reduced motion
 * the first name stays. Screen readers get the whole list once, from the h1.
 */
/**
 * Step one's pane: a 40 second tour of the real site with a spoken guide and
 * captions. Nothing downloads until the visitor presses play.
 */
function HowItWorksVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    const v = ref.current;
    if (v) void v.play().catch(() => {});
  };
  return (
    <div className="landing-video" data-started={started || undefined}>
      <video
        ref={ref}
        className="landing-video-el"
        poster="/landing/how-it-works.jpg"
        preload="none"
        playsInline
        controls={started}
        onEnded={() => {
          setStarted(false);
          ref.current?.load();
        }}
      >
        <source src="/landing/how-it-works.mp4" type="video/mp4" />
        <track kind="captions" src="/landing/how-it-works.vtt" srcLang="en" label="English" default />
      </video>
      {!started && (
        <button type="button" className="landing-video-start group" onClick={start} aria-label="Play the 40 second tour, with sound">
          <span className="landing-play">
            <Icon name="play" size={26} />
          </span>
          <span className="landing-video-cap">
            <span className="block text-xs font-medium text-white/75">40 seconds, with sound</span>
            <span className="block text-base font-semibold text-white">See how Algebridge works</span>
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * One observer for the whole page (the closing band in page.tsx too): a
 * [data-reveal] element gets `is-in` the first time it scrolls into view and
 * plays its entrance once (feel.css); a [data-live] one carries `is-live`
 * only while it is on screen, so its idle motion stops when nobody can see it.
 */
function useReveal() {
  useEffect(() => {
    const once = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const live = Array.from(document.querySelectorAll<HTMLElement>("[data-live]"));
    if (!("IntersectionObserver" in window)) {
      once.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (el.hasAttribute("data-live")) el.classList.toggle("is-live", e.isIntersecting);
          if (e.isIntersecting && el.hasAttribute("data-reveal")) {
            el.classList.add("is-in");
            if (!el.hasAttribute("data-live")) io.unobserve(el);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    new Set([...once, ...live]).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function CourseWord() {
  // The name on show and the one leaving: both are drawn for the length of
  // the hand-over, one sliding up and out as the next comes up under it.
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = window.setInterval(() => {
      setI((n) => {
        setPrev(n);
        return (n + 1) % COURSE_NAMES.length;
      });
    }, WORD_MS);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="landing-word-line" aria-hidden="true">
      {prev !== null && (
        <span key={`out-${prev}-${i}`} className="landing-word-slot landing-word-out">
          <span className="landing-word">{COURSE_NAMES[prev]}</span>
        </span>
      )}
      <span key={`in-${i}`} className={`landing-word-slot ${prev === null ? "" : "landing-word-in"}`}>
        <span className="landing-word">{COURSE_NAMES[i]}</span>
      </span>
    </span>
  );
}

/**
 * The home page for someone with no account: what the course is, how one
 * skill works (with a real problem to try), and what else is here. One idea
 * per screen, with room around it. Every claim is something the app does.
 */
export function VisitorLanding({ units }: { units: Unit[] }) {
  const skills = units.reduce((sum, u) => sum + u.skills.length, 0);
  const first = units[0];
  const [pick, setPick] = useState<string | null>(null);
  const topics = useMemo(() => (pick ? topicsFromPicks([pick]) : undefined), [pick]);
  const pickLabel = PLAY_WORLDS.find((w) => w.id === pick)?.label;
  useReveal();
  return (
    <div className="landing landing-only">
      {/* What this is, in one breath. */}
      <section className="landing-hero" data-live>
        <span className="feel-orb landing-orb-1" aria-hidden="true" />
        <span className="feel-orb landing-orb-2" aria-hidden="true" />
        <span className="feel-orb landing-orb-3" aria-hidden="true" />
        <p className="landing-kicker landing-in" style={{ "--d": "0ms" } as CSSProperties}>Free math courses, grades 7 to 10</p>
        <h1 className="landing-title landing-in mt-5" style={{ "--d": "80ms" } as CSSProperties}>
          <span className="sr-only">Algebra 1, Geometry and Pre-Algebra, set in your world.</span>
          <CourseWord />
          <span aria-hidden="true" className="block">
            set in your world.
          </span>
        </h1>
        <p className="landing-lead landing-in mx-auto mt-6 max-w-2xl" style={{ "--d": "200ms" } as CSSProperties}>
          Every problem is about what you are into. Right answers in a row build a combo and earn Bridgeys for a 3D
          house you furnish, and the games you play with friends all run on math.
        </p>
        <div className="landing-in mx-auto mt-9 max-w-2xl" style={{ "--d": "320ms" } as CSSProperties}>
          <p className="text-sm font-semibold text-slate-700">Pick one and play a round. No account needed.</p>
          <div className="mt-4">
            <WorldChips pick={pick} onPick={setPick} />
          </div>
        </div>
        <p className="landing-in mt-8 text-sm text-slate-600" style={{ "--d": "420ms" } as CSSProperties}>
          Free, with no ads.{" "}
          <Link href="/login" className="font-semibold text-bridge-700 hover:underline">
            Create an account
          </Link>{" "}
          or{" "}
          <Link href="/login?mode=signin" className="font-semibold text-bridge-700 hover:underline">
            sign in
          </Link>
        </p>
        <p className="landing-in mt-2 text-sm text-slate-600" style={{ "--d": "480ms" } as CSSProperties}>
          Questions, schools or press:{" "}
          <a href="mailto:info@algebridge.org" className="font-semibold text-bridge-700 underline underline-offset-2">
            info@algebridge.org
          </a>
        </p>
      </section>

      {/* The round: play first, read later. */}
      <section id="play" aria-labelledby="landing-play" className="scroll-mt-24">
        <h2 id="landing-play" className="landing-heading text-center" data-reveal>
          {pickLabel ? `Your round, set in ${pickLabel}` : "Your first round"}
        </h2>
        <p className="landing-sub mx-auto mt-3 max-w-xl text-center" data-reveal style={{ "--d": "90ms" } as CSSProperties}>
          {ROUND_SIZE} real two-step equations from the course. Get them right on the first try to build a combo.
          A miss shows you which step went wrong.
        </p>
        <div className="mx-auto mt-6 max-w-2xl" data-reveal style={{ "--d": "150ms" } as CSSProperties}>
          <WorldChips pick={pick} onPick={setPick} small />
        </div>
        <div className="feel-pane mx-auto mt-8 max-w-3xl" data-reveal="pop" style={{ "--d": "200ms" } as CSSProperties}>
          <div className="min-h-[15rem]">
            <TryProblem card={false} reportHeight={false} play count={ROUND_SIZE} topics={topics} skillId={ROUND_SKILL} />
          </div>
        </div>
      </section>

      {/* What else is here. */}
      <section aria-labelledby="landing-more">
        <h2 id="landing-more" className="landing-heading text-center" data-reveal>
          More than homework
        </h2>
        <div className="mt-12 grid gap-5 md:grid-cols-6">
          <Tile
            className="md:col-span-4"
            delay={0}
            icon="spark"
            title="Problems about things you like"
            body="Pick up to four interests, like basketball, Minecraft or music, and your practice problems get set in them."
          />
          <Tile
            className="md:col-span-2"
            delay={90}
            icon="kart"
            title="Games with friends"
            body="Race in Alge Carts or go head to head in the Live Arena. Every game runs on math."
            href="/games"
            link="See the games"
          />
          <Tile
            className="md:col-span-2"
            delay={180}
            icon="house"
            title="A house you build"
            body="Right answers earn Bridgeys. Spend them on a 3D house that is yours to furnish."
            href="/house"
            link="See the house"
          />
          <Tile
            className="md:col-span-4"
            delay={270}
            icon="school"
            title="For teachers"
            body="Run your class here. Assign skills, see each student's progress, and keep it free for every student."
            href="/schools"
            link="Algebridge for schools"
          />
        </div>
      </section>

      {/* How one skill works: three steps, one at a time. */}
      <section aria-labelledby="landing-how">
        <h2 id="landing-how" className="landing-heading text-center" data-reveal>
          How a skill works
        </h2>
        <p className="landing-sub mx-auto mt-3 max-w-xl text-center" data-reveal style={{ "--d": "90ms" } as CSSProperties}>
          {skills} skills in {units.length} units. A short video for each, and help the moment you are stuck.
        </p>

        <div className="mt-14 space-y-20 sm:mt-20 sm:space-y-28">
          <Step
            word="Want the idea first?"
            title="Watch a short video"
            body="Each skill opens with one short lesson, a few minutes long. Already know it? Skip straight to the problems."
          >
            <HowItWorksVideo />
            <Link
              href={`/learn/${first.id}/${first.skills[0].id}`}
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-700 hover:underline"
            >
              Open the first lesson: {first.skills[0].title}
              <Icon name="arrow-right" size={14} />
            </Link>
          </Step>

          <Step
            word="Any time"
            title="Stuck? You are never on your own"
            body="Archie, the study helper, gives hints and checks your work without handing over the answer. Real tutors can message you or join a call with a shared whiteboard."
          >
            <div className="landing-help">
              <Archie pose="idle" size={150} blink bob />
              <p className="landing-bubble">Want a hint?</p>
            </div>
          </Step>
        </div>
      </section>

      {/* The course itself comes next on the page: say so. */}
      <section aria-labelledby="landing-course" className="text-center">
        <h2 id="landing-course" className="landing-heading" data-reveal>
          The whole course, in order
        </h2>
        <p className="landing-sub mx-auto mt-3 max-w-xl" data-reveal style={{ "--d": "90ms" } as CSSProperties}>
          From working with units to quadratics. Open any unit below to see its skills.
        </p>
        <div className="landing-units mx-auto mt-8 flex max-w-2xl justify-center" data-reveal="pop" style={{ "--d": "160ms" } as CSSProperties}>
          <UnitTiles variant="row" units={units} />
        </div>
      </section>
    </div>
  );
}

function Step({
  id,
  word,
  title,
  body,
  flip = false,
  children,
}: {
  id?: string;
  word: string;
  title: string;
  body: string;
  flip?: boolean;
  children: ReactNode;
}) {
  return (
    <div id={id} className="landing-step grid scroll-mt-24 items-center gap-8 lg:grid-cols-2 lg:gap-20">
      <div className={flip ? "lg:order-2" : ""} data-reveal={flip ? "right" : "left"}>
        <p className="text-sm font-semibold text-bridge-700">{word}</p>
        <h3 className="landing-step-title mt-2">{title}</h3>
        <p className="landing-sub mt-4 max-w-md">{body}</p>
      </div>
      <div className={`landing-visual min-w-0 ${flip ? "lg:order-1" : ""}`} data-reveal={flip ? "left" : "right"} style={{ "--d": "120ms" } as CSSProperties}>
        {children}
      </div>
    </div>
  );
}

function Tile({
  icon,
  title,
  body,
  href,
  link,
  delay = 0,
  className = "",
}: {
  delay?: number;
  icon: IconName;
  title: string;
  body: string;
  href?: string;
  link?: string;
  className?: string;
}) {
  return (
    <div className={`landing-tile ${className}`} data-reveal style={{ "--d": `${delay}ms` } as CSSProperties}>
      <span className="landing-tile-icon">
        <Icon name={icon} size={22} />
      </span>
      <h3 className="landing-tile-title mt-5">{title}</h3>
      <p className="mt-2 max-w-md text-[15px] leading-relaxed text-slate-600">{body}</p>
      {href && link && (
        <Link href={href} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-bridge-700 hover:underline">
          {link}
          <Icon name="arrow-right" size={14} />
        </Link>
      )}
    </div>
  );
}
