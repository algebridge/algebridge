import type { Metadata } from "next";
import Image from "next/image";
import { Balance } from "./Balance";
import { CatchGame } from "./CatchGame";
import { CleanAddress } from "./CleanAddress";
import { CutGame } from "./CutGame";
import { Flow } from "./Flow";
import { DaysLeft, PiBridge } from "./PiBridge";
import "./competition.css";

/*
 * Pi Games, the Algebridge Competition, March 14, 2027. The page is its own
 * place: competition.css hides the app's menu, header and footer while it is
 * open, so visits still count (a bare route would not be counted).
 *
 * Sponsors open this page before they send anything, so it holds to two rules:
 *   1. A prize is listed only after the sponsor offered it in writing.
 *   2. A company is called a sponsor only if it agreed to be one. Free tools
 *      any student can get go under FREE_TOOLS.
 * Sizes and head counts stay off the page. The date is set; the time and the
 * exact place are not, so the page says so.
 *
 * It opens at pigames.algebridge.org, algebridge.org/pigames and
 * learn.algebridge.org/competition, so links to the rest of Algebridge carry
 * the full address.
 */

const DATE = "March 14, 2027";
const CONTACT = "info@algebridge.org";
const APP = "https://learn.algebridge.org";
const BLURB = `Solve algebra in person in Delaware, or build a game that teaches it, online. Free for students ages 13 to 18. Pi Day, ${DATE}.`;

export const metadata: Metadata = {
  title: { absolute: "Pi Games, the Algebridge Competition 2027" },
  description: BLURB,
  alternates: { canonical: "https://pigames.algebridge.org/competition" },
  openGraph: {
    title: "Pi Games, the Algebridge Competition 2027",
    description: BLURB,
    images: [{ url: `${APP}/competition/og.jpg`, width: 1200, height: 630, alt: "Pi Games, March 14, 2027. A cherry pie baked in the shape of a crown" }],
  },
};

const HOUSES = [
  {
    name: "Solve",
    photo: "/competition/stock-pencil.webp",
    alt: "A yellow pencil in a metal compass on blue graph paper",
    line: "Ten problems on paper, in one room. Then a live final.",
    points: [
      "In person in Delaware. Time and place to be decided",
      "Classic round: for Algebra 1 or an earlier class",
      "Challenge round: for Geometry and above, and math teams. The top three at each school make its score",
      "The top eight in each round play the final on stage",
      "Awards by grade: 8 and under, 9 and 10, 11 and 12",
    ],
  },
  {
    name: "Build",
    photo: "/competition/team-thumbs.webp",
    alt: "Six members of the Algebridge team around a table with their laptops, giving a thumbs up",
    line: "Make a browser game that teaches one algebra skill.",
    points: [
      "Online, from wherever you are",
      "Enter alone or in a team of up to 3",
      "Code it or use a no-code tool, both count",
      "Winning games go live on Algebridge with your name on them",
    ],
  },
];

/**
 * Confirmed in writing, Dec 28 to 30, 2026. The logos are small finished files
 * that load with the page (no resizing on the server, no waiting for a scroll),
 * so they are there when a visitor arrives at the prizes.
 */
const SPONSORS = [
  {
    name: "Brilliant",
    href: "https://brilliant.org",
    mark: { src: "/competition/sponsors/brilliant-mark.webp", width: 240, height: 240 },
    logo: { src: "/competition/sponsors/brilliant-word.webp", width: 320, height: 80 },
    big: "5",
    unit: "year-long memberships",
    winners: "A one-year Premium membership for each of 5 winners",
    everyone: "A 30-day free trial and 30% off",
  },
  {
    name: "Momen",
    href: "https://momen.app",
    // Momen's wordmark is white, so it sits on ink.
    logo: { src: "/competition/sponsors/momen.svg", width: 113, height: 25 },
    dark: true,
    big: "$1,000",
    unit: "in credit, each winner",
    winners: "$1,000 in Momen credit for each winner",
    everyone: "$100 in Momen credit to build with",
    note: "Ages 13 to 17 need a parent or guardian's consent to use Momen.",
  },
  {
    name: "CleanShot",
    href: "https://cleanshot.com",
    mark: { src: "/competition/sponsors/cleanshot-mark.webp", width: 240, height: 240 },
    big: "6",
    unit: "CleanShot licenses",
    winners: "6 licenses for the screenshot and screen recording app for Mac",
  },
  {
    name: "Pyxel Edit",
    href: "https://pyxeledit.com",
    logo: { src: "/competition/sponsors/pyxel.webp", width: 500, height: 183 },
    big: "6",
    unit: "pixel art licenses",
    winners: "6 licenses for the pixel art editor",
  },
  {
    name: "CodeCombat",
    href: "https://codecombat.com",
    logo: { src: "/competition/sponsors/codecombat.webp", width: 358, height: 84 },
    big: "Premium",
    unit: "for the Build winners",
    winners: "Premium licenses provided by CodeCombat. Winners need a free CodeCombat account",
  },
];

const FREE_TOOLS = [
  {
    name: "JetBrains Student Pack",
    href: "https://www.jetbrains.com/community/education/#students",
    body: "Professional coding tools, free for students who verify their status with JetBrains.",
  },
];

const RULES = [
  "Entering is free, and there is nothing to buy.",
  "Open to students ages 13 to 18. If you are under 18, get a parent or guardian's permission before you enter.",
  "Solve is one paper round on your own, with a pencil and a basic calculator. Phones stay in your bag. A parent or guardian fills out a short form before the day.",
  "Make your game during the competition. Free art, sounds and code libraries are fine when you credit them.",
  "AI tools are allowed in the Build track. Say which ones you used, and be ready to explain how your game works.",
  "Keep it school-safe, and collect no personal information from players.",
  "You own your game. Winners let Algebridge host and show it with credit, and we take it down any time you ask.",
  "Prizes cannot be exchanged for cash. Some have their own age or country limits.",
  "Copied work, cheating or harassment means removal.",
];

export default function CompetitionPage() {
  return (
    <article className="pr">
      <CleanAddress />
      <Flow />
      <header className="pr-hero">
        <nav aria-label="Pi Games" className="pr-nav">
          <a href="https://algebridge.org">Algebridge</a>
          <span>
            <a href="#houses">Houses</a>
            <a href="#prizes">Prizes</a>
            <a href="#rules">Rules</a>
          </span>
        </nav>
        <div className="pr-hero-text">
          <h1 className="pr-title">
            <span>Pi</span> <span>Games</span>
          </h1>
          <div className="pr-intro">
            <p className="pr-sub">Rise to the equation.</p>
            <p className="pr-lead">
              The Algebridge Competition 2027. Solve algebra in person in Delaware, or build a game that teaches it,
              online. Free for students ages 13 to 18.
            </p>
          </div>
          <div className="pr-act">
            <p className="pr-when">
              <span>
                Pi Day. Sunday, <time dateTime="2027-03-14">{DATE}</time>
              </span>
              <DaysLeft />
            </p>
            <div className="pr-buttons">
              <a href="#cut" className="pr-btn pr-btn-gold">
                Cut the pie
              </a>
              <a href="#prizes" className="pr-btn pr-btn-line">
                See the prizes
              </a>
            </div>
            <p className="pr-small">Time and place to be decided. Sign-ups open soon.</p>
          </div>
          <Image
            src="/competition/crown-pie.webp"
            alt="A cherry pie baked in the shape of a crown, with a cherry on every point and a pi on the front"
            width={1300}
            height={1040}
            priority
            sizes="(min-width: 900px) 46vw, 90vw"
            className="pr-crown-pie"
          />
        </div>
        <PiBridge />
      </header>

      <div className="pr-frame pr-wide">
        <Image
          src="/competition/team-top.webp"
          alt="Six members of the Algebridge team sitting on a couch"
          width={2000}
          height={1120}
          sizes="100vw"
          className="pr-team-top"
        />
      </div>

      <section aria-labelledby="houses">
        <h2 id="houses" className="pr-h2 pr-pad pr-houses-head">
          Choose your house
        </h2>
        <div className="pr-houses">
          {HOUSES.map((t) => (
            <div key={t.name} className={`pr-house pr-house-${t.name.toLowerCase()}`}>
              <div className="pr-frame pr-house-photo">
                <Image src={t.photo} alt={t.alt} width={1500} height={1000} sizes="(min-width: 900px) 50vw, 100vw" />
              </div>
              <div className="pr-house-body">
                <h3 className="pr-house-name">
                  <small>House of</small> {t.name}
                </h3>
                <p className="pr-house-line">{t.line}</p>
                <ul>
                  {t.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                {t.name === "Solve" ? <Balance /> : <CatchGame />}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="cut" className="pr-cutit pr-pad">
        <CutGame>
          <h2 id="cut" className="pr-h2">
            Cut it close
          </h2>
          <p className="pr-body">Five guests, one pie each. Solve for x, and cut that guest exactly x of the pie.</p>
        </CutGame>
      </section>

      <section aria-labelledby="prizes" className="pr-pad pr-treasury">
        <h2 id="prizes" className="pr-h2">
          The royal treasury
        </h2>
        <p className="pr-body">Prizes from our sponsors.</p>
        <ul className="pr-prizes">
          {SPONSORS.map((s) => (
            <li key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.name}
                className={s.dark ? "pr-plate pr-plate-dark" : "pr-plate"}
              >
                {s.mark && <Image {...s.mark} alt="" unoptimized loading="eager" className="pr-plate-mark" />}
                {s.logo ? (
                  <Image {...s.logo} alt="" unoptimized loading="eager" className={s.mark ? "pr-plate-word" : undefined} />
                ) : (
                  <span>{s.name}</span>
                )}
              </a>
              <p className="pr-prize" aria-hidden="true">
                {s.big}
                <small>{s.unit}</small>
              </p>
              <p>
                <strong>Winners:</strong> {s.winners}
              </p>
              {s.everyone && (
                <p>
                  <strong>Every participant:</strong> {s.everyone}
                </p>
              )}
              {s.note && <p>{s.note}</p>}
            </li>
          ))}
        </ul>
        <p className="pr-tools">
          <strong>Free tools worth having:</strong>{" "}
          {FREE_TOOLS.map((t) => (
            <span key={t.name}>
              <a href={t.href} target="_blank" rel="noopener noreferrer">
                {t.name}
              </a>
              . {t.body}
            </span>
          ))}
        </p>
      </section>

      <div className="pr-frame pr-wide">
        <Image src="/competition/stock-pies.webp" alt="Small lattice pies on a wooden tray" width={2000} height={1120} sizes="100vw" />
      </div>

      <section aria-labelledby="rules" className="pr-rules pr-pad">
        <h2 id="rules" className="pr-h2">
          Rules of the realm
        </h2>
        <ol>
          {RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="coaches" className="pr-coaches pr-pad">
        <h2 id="coaches" className="pr-h2">
          Coaches, bring your court
        </h2>
        <div>
          <p>
            Math team, coding club, or one student who finishes early: they are all welcome. In the Challenge round, your
            top three scores make your school&apos;s score.
          </p>
          <a href={`mailto:${CONTACT}`} className="pr-btn">
            Write to us
          </a>
        </div>
      </section>

      <section aria-labelledby="who" className="pr-who">
        <div className="pr-frame">
          <Image
            src="/competition/team-uno-wide.webp"
            alt="Seven members of the Algebridge team playing Uno around a table"
            width={1280}
            height={800}
            sizes="(min-width: 900px) 55vw, 100vw"
          />
        </div>
        <div className="pr-who-text">
          <h2 id="who" className="pr-h2">
            Who runs it
          </h2>
          <p>
            Algebridge is a free, student-led site from Delaware that helps students learn algebra. It won the 2026
            Congressional App Challenge for Delaware.
          </p>
          <p>
            Want to sponsor, judge or host? Write to <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.
          </p>
        </div>
      </section>

      <div className="pr-foot pr-pad">
        <a href="https://algebridge.org">Back to Algebridge</a>
        <a href={`${APP}/privacy`}>Privacy</a>
        <a href={`${APP}/terms`}>Terms</a>
        <span>Team photos by Algebridge. Other photos by Derrick Treadwell and Ionela Mat on Unsplash. Logos belong to their owners.</span>
      </div>
    </article>
  );
}
