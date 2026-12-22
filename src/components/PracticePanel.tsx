"use client";

import Link from "next/link";
import { SkillRules } from "@/components/SkillRules";
import type React from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { GeneratedProblem, PracticeProblem, Skill } from "@/types";
import {
  dailyStatus,
  getInterests,
  getProgress,
  recordProblemAttempt,
  getLevelInfo,
  PROGRESS_UPDATED_EVENT,
} from "@/lib/progress";
import { getFreshProblemsForSkill, skillOffersCalculator } from "@/data/problem-banks";
import { loadSeen, rampUp, rememberSeen, shapeKey, spreadShapes } from "@/lib/problem-order";
import type { MasteryLevel } from "@/types";
import { getSkillProgress, getSkillPracticeStats } from "@/lib/progress";
import { BRIDGEY_REWARDS, bridgeysForSkill, DAILY_GOAL, REQUIRED_CORRECT } from "@/lib/gamification";
import { allUnits } from "@/data/curriculum";
import { noteAnswered, placeOfSkill, trackInsight } from "@/lib/insights-client";
import { postActivity } from "@/lib/activity-client";
import { DailyGoalRing } from "@/components/DailyGoalRing";
import { BridgeysLogo } from "@/components/house/BridgeysLogo";
import { getFurnitureItem } from "@/data/house-catalog";
import { fireConfetti, showToast } from "@/lib/notify";
import { useSound } from "@/hooks/useSound";
import { useSpeech } from "@/hooks/useSpeech";
import { useLang, useT } from "@/hooks/useLang";
import { useTranslated } from "@/hooks/useTranslated";
import { langInfo } from "@/lib/lang";
import { AnswerFeedback, feedbackLine } from "@/components/AnswerFeedback";
import { MistakeNote } from "@/components/MistakeNote";
import { WorkedSteps } from "@/components/WorkedSteps";
import { diagnoseMistake, explanationSteps, type Attempt } from "@/lib/diagnose";
import { Icon } from "@/components/Icon";
import { openInterestsPicker } from "@/components/InterestsPrompt";
import { setCalculatorAccess } from "@/lib/calculator-access";
import { answerIsRight, gradeAnswer } from "@/lib/grading";
import { announcePractice } from "@/lib/sidebar";
import { replyToSubmit, SUBMIT_EVENT } from "@/lib/answer-bridge";
import { SlipSteps } from "@/components/SlipSteps";
import { ProblemPicture } from "@/components/ProblemPicture";
import { pictureFor } from "@/lib/pictures";
import { figureFor } from "@/lib/geo-figures";
import { cardText, drawingNeeds, isGraphCard, isGraphForm, saidAs } from "@/lib/graph-answer";
import { GraphFigure, GraphGrid } from "@/components/GraphPaper";
import { FigureView } from "@/components/SkillIdea";
import { HUES, hueVars, topicHue } from "@/lib/hues";
import { SkillDone, type SkillDoneFacts } from "@/components/SkillDone";
import { MathText, PromptText } from "@/components/PromptText";
import { ScratchpadButton, useScratchpadSurface } from "@/components/Scratchpad";
import { AnswerField, type AnswerFieldHandle } from "@/components/AnswerField";
import { CourseCelebration } from "@/components/CourseCelebration";
import { useCertificateName } from "@/components/CertificateView";
import { requestHelperOpen, setHelperContext } from "@/lib/helper-bridge";
import { listTopics, type InterestTopic } from "@/lib/interests";
import { sceneStory, topicsOrDefault } from "@/lib/interest-scenes";
import { SceneLine } from "@/components/SceneLine";
import {
  BATCH_SIZE,
  FIRST_BATCH_SIZE,
  canPersonalize,
  checkRewrite,
  stripVariantTag,
  type PersonalizableProblem,
} from "@/lib/personalize";
import { displayAnswer, shuffleArray } from "@/lib/problem-utils";
import { PointAnswer } from "@/components/PointAnswer";
import { JerseyAnswer, JerseyArt } from "@/components/games/Jersey";
import { jerseyFor, jerseyNumberIn, playerNamedIn, sportOfTopic } from "@/lib/jerseys";
import { prefersReducedMotion } from "@/lib/display";
import { RunHud } from "@/components/RunHud";
import { useSeason } from "@/lib/use-season";
import { fullStory } from "@/lib/world-stories";
import { useLibraryTemplates } from "@/lib/use-library-stories";

interface PracticePanelProps {
  skill: Skill;
  onMasteryChange?: (level: MasteryLevel) => void;
  /**
   * A skill ahead of the student's path, opened to look around: answers are
   * checked and explained as usual, and nothing is written to their progress.
   * No XP, no Bridgeys, no badges, no completion, so the path stays honest.
   */
  practiceOnly?: boolean;
  /** In practice-only mode: how many they have got right this session. */
  onPracticeRight?: (count: number) => void;
  /**
   * In practice-only mode, after a fast run (FAST_RUN first tries right in a
   * row, each inside FAST_SECONDS): opens the skill for real, the way passing
   * "Show what you know" does. Without it, no offer is made.
   */
  onOpenSkill?: () => void;
  /** Where the path goes after this skill, for the moment it is finished. */
  next?: { href: string; title: string } | null;
}

/** The finish moment, shown over the card until the student moves on. */
/** Where this device remembers that the student hid the drawing of each problem. */
const VIZ_PREF_KEY = "ab-visualize";

/** The answer as a student would write it, for "Show me how". */
function answerText(problem: ActiveProblem): string | null {
  if (problem.type === "error-analysis" && "wrongStepIndex" in problem && typeof problem.wrongStepIndex === "number") {
    return `Step ${problem.wrongStepIndex + 1}`;
  }
  if (problem.type === "step-order") return null;
  return displayAnswer(problem) || null;
}

/** Today's right answers, kept current as progress saves. */
function useDaily() {
  const [daily, setDaily] = useState({ right: 0, goal: DAILY_GOAL, met: false });
  useEffect(() => {
    const read = () => {
      const d = dailyStatus(getProgress());
      setDaily((prev) => (prev.right === d.right && prev.met === d.met ? prev : { right: d.right, goal: d.goal, met: d.met }));
    };
    read();
    window.addEventListener(PROGRESS_UPDATED_EVENT, read);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, read);
  }, []);
  return daily;
}

type ActiveProblem = PracticeProblem | GeneratedProblem;

/** A problem rewritten into one of the student's interests. */
interface Scene {
  prompt: string;
  topic: string;
  /**
   * Set when this is a scene (src/lib/interest-scenes.ts): one sentence in
   * the student's world, then the problem word for word. Grading, pictures
   * and figures then read the problem itself, not the sentence before it.
   */
  lead?: string;
}

/** Wrong answers in one visit before the AI helper is offered. */
const MISSES_BEFORE_NUDGE = 3;

/**
 * A run in practice-only mode that shows a student already knows a skill:
 * this many first tries right in a row, each answered inside FAST_SECONDS of
 * the problem appearing. Stronger evidence than "Show what you know" (three
 * in a row, untimed), so it earns the same thing: the skill opens.
 */
export const FAST_RUN = 4;
export const FAST_SECONDS = 45;

/**
 * How long a problem waits for a full story before it is shown as a scene
 * (one sentence in the student's world, then the problem as written). The
 * first of a visit waits longest: its batch is being written and checked.
 * These were 20 and 12 seconds while the only other choice was a generic
 * problem; a scene is ready at once, so nobody waits that long for words.
 */
const FIRST_WAIT_MS = 8_000;
const LATER_WAIT_MS = 4_000;

const levelOf = (p: ActiveProblem) => ("level" in p ? p.level : undefined);

/** Moves problems with a story ahead of the rest, from `from` on, keeping order within each group. */
function storiesFirst<T extends { id: string }>(list: T[], from: number, hasStory: (p: T) => boolean): T[] {
  const tail = list.slice(from);
  const ready = tail.filter(hasStory);
  if (!ready.length) return list;
  const next = [...list.slice(0, from), ...ready, ...tail.filter((p) => !hasStory(p))];
  return next.every((p, i) => p === list[i]) ? list : next;
}

function getProblemSteps(problem: ActiveProblem): string[] | undefined {
  return "steps" in problem ? problem.steps : undefined;
}

/**
 * Steps start out of order. They used to start in their natural order, which
 * for nearly every step-order problem WAS the answer, so pressing Check
 * without touching anything scored a point.
 */
function scrambledOrder(count: number, correct?: number[]): number[] {
  const natural = [...Array(count).keys()];
  if (count < 2) return natural;
  const target = JSON.stringify(correct ?? natural);
  for (let i = 0; i < 12; i += 1) {
    const order = shuffleArray(natural);
    if (JSON.stringify(order) !== target) return order;
  }
  return natural.reverse();
}

/**
 * A pointer click on Check or Next lets go of the button, so a Space bar
 * pressed later never presses it again by accident. A keyboard press keeps
 * the focus where it is, since Next takes Check's place and Space and Enter
 * are how a keyboard works the card. (Space used to be blocked on every
 * button, which also blocked it for screen readers.)
 */
function releaseAfterPointer(e: React.MouseEvent<HTMLButtonElement>) {
  if (e.detail > 0) e.currentTarget.blur();
}

/** Arrow keys walk the choices still open and pick the one landed on. */
function onChoiceKey(e: React.KeyboardEvent<HTMLButtonElement>) {
  const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
  if (!dir) return;
  e.preventDefault();
  const open = [...document.querySelectorAll<HTMLButtonElement>("[data-choice]:not(:disabled)")];
  const at = open.indexOf(e.currentTarget);
  if (at < 0 || open.length < 2) return;
  const next = open[(at + dir + open.length) % open.length];
  next.focus();
  next.click();
}

/**
 * The interests this student's problems are set in, kept current if they
 * change them mid-lesson: their own, or the default mix until they pick
 * (`own` says which).
 */
function useInterestTopics() {
  const [state, setState] = useState<{ topics: InterestTopic[]; own: boolean; key: string; loaded: boolean }>({
    topics: [],
    own: false,
    key: "[]",
    loaded: false,
  });
  useEffect(() => {
    const read = () => {
      const picked = getInterests()?.topics ?? [];
      const topics = topicsOrDefault(picked);
      const key = JSON.stringify(topics);
      // Progress saves on every answer; only a real change should ripple out.
      setState((prev) => (prev.loaded && prev.key === key ? prev : { topics, own: picked.length > 0, key, loaded: true }));
    };
    read();
    window.addEventListener(PROGRESS_UPDATED_EVENT, read);
    return () => window.removeEventListener(PROGRESS_UPDATED_EVENT, read);
  }, []);
  return state;
}

export function PracticePanel({ skill, onMasteryChange, practiceOnly = false, onPracticeRight, onOpenSkill, next = null }: PracticePanelProps) {
  const [problemIndex, setProblemIndex] = useState(0);
  /** Practice-only: fast first tries in a row, when the problem on screen appeared, and the offer it earns. */
  const fastRunRef = useRef(0);
  const shownAtRef = useRef(0);
  const [fastOffer, setFastOffer] = useState<number | null>(null);
  /** Right answers this session, only kept in practice-only mode. */
  const [sessionRight, setSessionRight] = useState(0);
  // The screen is paper on every problem; a new problem is clean paper.
  useScratchpadSurface(`${skill.id}:${problemIndex}`);
  const sessionRightRef = useRef(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [selectedStep, setSelectedStep] = useState<number | null>(null);
  const [stepOrder, setStepOrder] = useState<number[]>([]);
  /** Where the last moved step landed, read out to a screen reader. */
  const [stepNote, setStepNote] = useState("");
  const stepArrows = useRef<Record<string, HTMLButtonElement | null>>({});
  useEffect(() => setStepNote(""), [problemIndex]);
  /** Choices and steps already tried and wrong on this problem: crossed out, so the next try is a real one. */
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [eliminatedSteps, setEliminatedSteps] = useState<number[]>([]);
  /** "Show me how" was pressed: the worked answer is on screen and this problem is over. */
  const [revealed, setRevealed] = useState(false);
  const [celebration, setCelebration] = useState<SkillDoneFacts | null>(null);
  /** The last unit of the course was just finished: the whole screen celebrates. */
  const [courseParty, setCourseParty] = useState(false);
  const [certificateName] = useCertificateName();
  const daily = useDaily();
  const answerField = useRef<AnswerFieldHandle>(null);
  const promptId = useId();
  const stepsLabelId = useId();
  const unitOfSkill = useMemo(() => allUnits().find((u) => u.skills.some((s) => s.id === skill.id)), [skill.id]);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  // Unfinished arithmetic or a typo, said gently, with no try spent on it.
  const [nudge, setNudge] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  /** Visualize it: the drawing of the problem, open with the question unless this device hid it. */
  const [vizOpen, setVizOpen] = useState(true);
  useEffect(() => {
    try {
      if (localStorage.getItem(VIZ_PREF_KEY) === "hidden") setVizOpen(false);
    } catch {
      /* storage blocked: the picture shows */
    }
  }, []);
  const toggleViz = useCallback((open: boolean) => {
    setVizOpen(open);
    try {
      localStorage.setItem(VIZ_PREF_KEY, open ? "open" : "hidden");
    } catch {
      /* fine */
    }
  }, []);
  const [attempts, setAttempts] = useState(0);
  /** The problem on screen has been tried, so new interests leave it as it is. */
  const answeredRef = useRef(false);
  answeredRef.current = attempts > 0 || feedback !== null;
  /** What was tried last, read for where it went wrong once it is marked. */
  const [lastTry, setLastTry] = useState<Attempt | null>(null);
  const [mastery, setMastery] = useState<MasteryLevel>("locked");
  const [sessionProblems, setSessionProblems] = useState<ActiveProblem[]>([]);
  /** The seed the current bank was generated from; the server regenerates it to rewrite problems. */
  const [seed, setSeed] = useState<number | null>(null);
  const [combo, setCombo] = useState(0);
  /** The last answer's Bridgeys and the last run a miss ended, for RunHud. */
  const [pay, setPay] = useState<{ amount: number; key: number } | null>(null);
  const [broke, setBroke] = useState<{ run: number; key: number } | null>(null);
  const [feedbackSeed, setFeedbackSeed] = useState(0);
  const [xpPopup, setXpPopup] = useState<{ amount: number; key: number } | null>(null);
  /** Wrong answers this visit, and where the student last waved the AI offer away. */
  const [misses, setMisses] = useState(0);
  const [nudgeDismissedAt, setNudgeDismissedAt] = useState(0);
  // getSkillPracticeStats reads from localStorage, which is empty on the
  // server. Gating it behind `mounted` keeps the first client render
  // identical to the SSR output, avoiding a hydration mismatch.
  const [mounted, setMounted] = useState(false);

  const { playCorrect, playWrong, playLevelUp, playCombo, playBreak } = useSound();
  /** October: the verdicts come in costume now and then, and the panel gets its cobwebs (lib/season.ts). */
  const season = useSeason();
  const { speak, stop: stopSpeech, speaking, supported: speechSupported } = useSpeech();
  const { topics, own: ownTopics, key: topicsKey, loaded: topicsLoaded } = useInterestTopics();

  // --- Personalized problems ------------------------------------------------
  //
  // Every problem is sent to be written into the student's interests, a batch
  // ahead of where they are. Problems whose story is ready are served first;
  // one still being written waits briefly; one that came back without a story
  // is asked for once more before it is ever shown plain.
  const [scenes, setScenes] = useState<Record<string, Scene>>({});
  /** A request for stories is out. State too, because the card waits on it. */
  const [asking, setAsking] = useState(false);
  const askingRef = useRef(false);
  /** The problem whose wait for a story ran out; it is shown as it is. */
  const [expiredFor, setExpiredFor] = useState<string | null>(null);
  /** Bumped when a pause after an empty reply ends, to look again. */
  const [quietTick, setQuietTick] = useState(0);

  // A wrong answer gets a small physical cue on the answer box: a short
  // shake, skipped for anyone who asked for less motion.
  useEffect(() => {
    if (feedback !== "wrong") return;
    const el = answerField.current?.el;
    if (!el || typeof el.animate !== "function") return;
    if (prefersReducedMotion()) return;
    el.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(-6px)" },
        { transform: "translateX(6px)" },
        { transform: "translateX(-4px)" },
        { transform: "translateX(3px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 360, easing: "ease-out" }
    );
  }, [feedback, feedbackSeed]);
  /**
   * What each problem showed the first time it was on screen. A story that
   * lands while a student is reading the original never swaps the text out
   * from under them.
   */
  const shownRef = useRef(new Map<string, Scene | null>());
  /** How many times each problem has been sent to be written. */
  const requestedRef = useRef(new Map<string, number>());
  const batchNoRef = useRef(0);
  /** Templates this session's stories came from, oldest first, so none repeats. */
  const seenTemplatesRef = useRef<string[]>([]);
  /** Opening sentences of the scenes this session showed, so none repeats early. */
  const usedLeadsRef = useRef(new Set<string>());
  const requestTokenRef = useRef(0);
  const quietUntilRef = useRef(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  /** Forget every story and request, e.g. for a new bank or new interests. */
  const resetStories = useCallback(() => {
    requestTokenRef.current += 1;
    askingRef.current = false;
    setAsking(false);
    requestedRef.current = new Map();
    batchNoRef.current = 0;
    seenTemplatesRef.current = [];
    quietUntilRef.current = 0;
    setScenes({});
  }, []);

  // The session is keyed on the skill's id alone. The skill object can arrive
  // again with the same content (a re-render of the page from the server),
  // and restarting on that threw away a bank mid-visit along with its stories.
  const seedProblemsRef = useRef(skill.problems);
  seedProblemsRef.current = skill.problems;

  /** A new bank of problems, from a seed the server can reproduce. */
  const startSession = useCallback(() => {
    // Generated here rather than at module scope: the seed varies per session
    // by design, so this must never run during SSR.
    const next = Math.floor(Math.random() * 0xffffffff);
    shownRef.current = new Map();
    usedLeadsRef.current = new Set();
    // Ids repeat from bank to bank ("...-p3"), so nothing keyed on one may
    // carry over into the next.
    setExpiredFor(null);
    resetStories();
    sessionRightRef.current = 0;
    setSessionRight(0);
    setSeed(next);
    // Questions this browser already showed for the skill go to the back.
    const bank = getFreshProblemsForSkill(skill.id, seedProblemsRef.current, next, { seen: loadSeen(skill.id), graphs: true });
    // A student with interests only gets problems that can be written into them,
    // and the graphs: a graph is never rewritten, it is set in their world by its scene.
    const hasTopics = (getInterests()?.topics ?? []).length > 0;
    const storyable = hasTopics ? bank.filter((p) => canPersonalize(p as PersonalizableProblem) || isGraphCard(p)) : bank;
    // A skill with a ramp opens on the easy kind, or where the student left off.
    setSessionProblems(rampUp(storyable.length >= 3 ? storyable : bank, 0, levelOf, getSkillPracticeStats(skill.id).solved));
    setProblemIndex(0);
  }, [skill.id, resetStories]);

  useEffect(() => {
    startSession();
    setCombo(0);
    setMisses(0);
    setNudgeDismissedAt(0);
  }, [startSession]);

  // New interests: problems not yet on screen get written again for them.
  // The problem on screen is written again too, unless the student already
  // answered it: picking interests from the "Pick yours" link used to leave
  // the problem they were looking at set in the old ones.
  useEffect(() => {
    if (!topicsLoaded) return;
    const current = sessionProblemsRef.current[problemIndexRef.current];
    if (current && !answeredRef.current) shownRef.current.delete(current.id);
    resetStories();
  }, [topicsKey, topicsLoaded, resetStories]);

  const allProblems: ActiveProblem[] = useMemo(
    () => (sessionProblems.length > 0 ? sessionProblems : skill.problems),
    [skill, sessionProblems]
  );

  const problem = allProblems[problemIndex % allProblems.length];
  const problemIndexRef = useRef(0);
  problemIndexRef.current = problemIndex;
  const sessionProblemsRef = useRef(sessionProblems);
  sessionProblemsRef.current = sessionProblems;
  const scenesRef = useRef(scenes);
  scenesRef.current = scenes;

  useEffect(() => {
    setMastery(getSkillProgress(skill.id).level);
  }, [skill.id]);

  // The calculator is decided for the whole skill. Deciding per problem was
  // the bug where it kept closing itself and its button kept disappearing.
  const calculatorAllowed = useMemo(
    () => skillOffersCalculator(skill.id, skill.problems),
    [skill.id, skill.problems]
  );

  // Students asked for the calculator on every question (Oct 30 2026
  // meeting), so practice always offers it. `calculatorAllowed` still decides
  // grading: where the skill is the arithmetic itself, a typed "12/3" is not
  // an answer.
  useEffect(() => {
    setCalculatorAccess(true);
    // Leaving practice hands the calculator back to the rest of the app.
    return () => setCalculatorAccess(null);
  }, []);

  // --- 1. The shipped story library, filled in the browser ------------------
  // One request brings the stored templates for every shape in this bank;
  // each covered problem becomes a story at once, with no AI call. The AI
  // below only gets what the library has nothing for. `topics` is the default
  // mix for a student who picked nothing, so they get library stories too.
  const library = useLibraryTemplates(sessionProblems as PersonalizableProblem[], topics);
  // The library answers in one short request. The first problem holds for it,
  // briefly, so it is not shown as a scene a moment before its story lands.
  const [libraryWaited, setLibraryWaited] = useState(false);
  useEffect(() => {
    setLibraryWaited(false);
    const t = window.setTimeout(() => setLibraryWaited(true), 3000);
    return () => window.clearTimeout(t);
  }, [seed]);
  const libraryHolding = !library.ready && !libraryWaited;
  useEffect(() => {
    if (!library.ready || !topics.length || !sessionProblems.length) return;
    const got: Record<string, Scene> = {};
    const seenIds = new Set(seenTemplatesRef.current);
    let turn = seenTemplatesRef.current.length;
    for (const p of sessionProblems) {
      if (shownRef.current.has(p.id) || scenesRef.current[p.id] || !canPersonalize(p as PersonalizableProblem)) continue;
      const story = fullStory(p as PersonalizableProblem, topics, library.lookup, seenIds, turn);
      if (!story) continue;
      got[p.id] = { prompt: story.prompt, topic: story.topic };
      seenIds.add(story.templateId);
      seenTemplatesRef.current.push(story.templateId);
      turn += 1;
    }
    if (Object.keys(got).length) setScenes((prev) => ({ ...got, ...prev }));
  }, [library.ready, library.lookup, sessionProblems, topics]);

  const fetchBatch = useCallback(async () => {
    // Full stories are only written for interests the student picked; the
    // default mix gets scenes, which cost nothing.
    if (seed === null || !ownTopics || askingRef.current) return;
    // The first request is small so the first problem arrives fast.
    const size = batchNoRef.current === 0 ? FIRST_BATCH_SIZE : BATCH_SIZE;
    const upcoming = sessionProblems
      .slice(problemIndex)
      .filter(
        (p) =>
          !shownRef.current.has(p.id) && !scenes[p.id] && canPersonalize(p as PersonalizableProblem)
      );
    // Never-asked problems first; then a second chance for ones that came back plain.
    let ids = upcoming.filter((p) => !requestedRef.current.get(p.id)).slice(0, size).map((p) => p.id);
    if (!ids.length) {
      ids = upcoming.filter((p) => (requestedRef.current.get(p.id) ?? 0) < 3).slice(0, size).map((p) => p.id);
    }
    if (!ids.length) return;
    ids.forEach((id) => requestedRef.current.set(id, (requestedRef.current.get(id) ?? 0) + 1));

    askingRef.current = true;
    setAsking(true);
    const token = requestTokenRef.current;
    const offset = batchNoRef.current;
    batchNoRef.current += 1;
    let gotAny = false;
    try {
      const res = await fetch("/api/problems/personalize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId: skill.id, seed, ids, topics, offset, seen: seenTemplatesRef.current.slice(-60) }),
      });
      const data = (await res.json()) as {
        problems?: { id?: unknown; prompt?: unknown; topic?: unknown; templateId?: unknown }[];
      };
      if (token !== requestTokenRef.current) return;
      const got: Record<string, Scene> = {};
      // The server finds each problem by id in a bank it builds with its own
      // copy of the generators. After a deploy that changed them, an id can
      // name a different problem than the one this tab shows, and its story
      // would be graded against this problem's key. Only a story that keeps
      // this problem's own numbers and math is used.
      const own = new Map(sessionProblems.map((sp) => [sp.id, sp]));
      for (const p of data.problems ?? []) {
        if (typeof p.id === "string" && typeof p.prompt === "string") {
          const mine = own.get(p.id);
          if (!mine || !checkRewrite(mine as PersonalizableProblem, p.prompt).ok) continue;
          got[p.id] = { prompt: p.prompt, topic: typeof p.topic === "string" ? p.topic : "" };
          if (typeof p.templateId === "string") seenTemplatesRef.current.push(p.templateId);
        }
      }
      gotAny = Object.keys(got).length > 0;
      if (gotAny) setScenes((prev) => ({ ...prev, ...got }));
    } catch {
      /* treated like an empty reply below */
    } finally {
      if (token === requestTokenRef.current) {
        askingRef.current = false;
        setAsking(false);
        // An empty reply is usually the free AI tier's per-minute limit.
        // Asking again at once would only repeat it, so pause and look again.
        if (!gotAny) {
          quietUntilRef.current = Date.now() + 20_000;
          window.setTimeout(() => setQuietTick((t) => t + 1), 20_500);
        }
      }
    }
  }, [seed, topics, ownTopics, sessionProblems, problemIndex, scenes, skill.id]);
  const fetchBatchRef = useRef(fetchBatch);
  fetchBatchRef.current = fetchBatch;

  // Keep two stories ready ahead of the student, and ask straight away when
  // the problem on screen is still waiting for one.
  useEffect(() => {
    if (seed === null || !topicsLoaded || !ownTopics || asking || !library.ready) return;
    if (Date.now() < quietUntilRef.current) return;
    const ready = sessionProblems
      .slice(problemIndex)
      .filter((p) => !shownRef.current.has(p.id) && scenes[p.id]).length;
    const current = sessionProblems[problemIndex];
    const currentWaiting = !!current && !shownRef.current.has(current.id) && !scenes[current.id];
    if (ready < 2 || currentWaiting) void fetchBatchRef.current();
  }, [seed, topicsLoaded, ownTopics, asking, problemIndex, scenes, sessionProblems, quietTick, library.ready]);

  // Stories first: whenever some arrive, move those problems to the front of
  // what is still to come. The bank's order is random anyway.
  useEffect(() => {
    setSessionProblems((list) => {
      const i = problemIndexRef.current;
      const current = list[i];
      const from = current && shownRef.current.has(current.id) ? i + 1 : i;
      // Moving stories forward can bring two of a kind together; spread them again.
      // A graph card is never waiting for a story, so it keeps its place among the ready ones.
      const moved = storiesFirst(list, from, (p) => !!scenes[p.id] || isGraphCard(p));
      const spread = moved === list ? list : spreadShapes(moved, from, (p) => shapeKey(p.prompt));
      return rampUp(spread, from, levelOf, getSkillPracticeStats(skill.id).solved);
    });
    // `feedback` is here for the ramp: a right answer changes which level comes next.
  }, [scenes, feedback, skill.id]);

  // The problem on screen waits for its story, briefly: longer for the first
  // one of a visit, while its batch is still being written.
  const tries = problem ? requestedRef.current.get(problem.id) ?? 0 : 0;
  const storyCouldCome =
    asking || (tries < 3 && Date.now() >= quietUntilRef.current);
  const waitingOn =
    ownTopics &&
    problem &&
    !shownRef.current.has(problem.id) &&
    !scenes[problem.id] &&
    canPersonalize(problem as PersonalizableProblem) &&
    storyCouldCome &&
    expiredFor !== problem.id
      ? problem.id
      : null;
  useEffect(() => {
    if (!waitingOn) return;
    const ms = shownRef.current.size === 0 ? FIRST_WAIT_MS : LATER_WAIT_MS;
    const timer = window.setTimeout(() => {
      // Out of time: bring a problem whose story is ready forward instead of
      // showing this one plain. Plain only when no story is ready at all.
      const list = sessionProblemsRef.current;
      const i = problemIndexRef.current;
      const j = list.findIndex((p, k) => k > i && !shownRef.current.has(p.id) && scenesRef.current[p.id]);
      if (j > i) {
        setSessionProblems((l) => {
          const copy = l.slice();
          [copy[i], copy[j]] = [copy[j], copy[i]];
          return copy;
        });
      } else setExpiredFor(waitingOn);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [waitingOn]);

  // Until this visit's problems exist, and while the problem on screen is
  // waiting for its story, the card shows a short loading state instead of
  // one problem that is then swapped for another. (The server render always
  // lands here: the bank is random by design, so it is only built in the
  // browser.)
  const pending = seed === null || !topicsLoaded || libraryHolding || waitingOn !== null;

  let scene: Scene | null = null;
  if (problem && !pending) {
    const shown = shownRef.current;
    if (!shown.has(problem.id)) {
      // A full story when one is ready; otherwise a scene. Never generic.
      let first: Scene | undefined = scenes[problem.id];
      if (!first) {
        const made = sceneStory(stripVariantTag(problem.prompt), topics, shown.size, usedLeadsRef.current);
        usedLeadsRef.current.add(made.lead);
        first = made;
      }
      shown.set(problem.id, first);
    }
    scene = shown.get(problem.id) ?? null;
  }
  const displayPrompt = problem ? scene?.prompt ?? stripVariantTag(problem.prompt) : "";
  // What the math is read from: a scene's sentence is not part of the problem.
  const workPrompt = problem && scene?.lead ? stripVariantTag(problem.prompt) : displayPrompt;
  // The student's language (lib/lang.ts): the words around the math are
  // translated, the math itself never is (lib/translate-problem.ts). Grading
  // and pictures still read the English above.
  const [lang] = useLang();
  const t = useT();
  const [inEnglish, setInEnglish] = useState(false);
  const cardPrompt = scene?.lead ? workPrompt : displayPrompt;
  const translated = useTranslated(
    [cardPrompt, scene?.lead, problem?.hint, problem?.explanation, skill.keyIdea],
    inEnglish ? "en" : lang
  );
  const [trPrompt, trLead, trHint, trExplanation, trKeyIdea] = translated.texts;
  const voice = inEnglish ? undefined : langInfo(lang).tag;
  // Arabic reads right to left: the translated words are set that way, the
  // page around them keeps its layout, and the math inside stays left to right.
  const textDir = !inEnglish && langInfo(lang).rtl && translated.status === "done" ? "rtl" : undefined;
  // A student into soccer, basketball or football: a story's player shows in
  // their jersey beside it, and a right answer from 0 to 99 shows the jersey
  // of the player best known for that number.
  const sport = sportOfTopic(scene?.topic) ?? (ownTopics ? topics.map((t) => sportOfTopic(t.label)).find(Boolean) : null) ?? null;
  const storyPlayer = scene?.topic && sport && sportOfTopic(scene.topic) ? playerNamedIn(displayPrompt, sport) : null;
  // Outside a sports story, only a number a real player wore is worth showing.
  const answerRead = sport && problem && problem.type === "numeric" ? jerseyNumberIn(displayAnswer(problem)) : null;
  const answerJersey =
    answerRead && sport && (sportOfTopic(scene?.topic) || jerseyFor(answerRead.number, displayPrompt, sport)?.name) ? displayAnswer(problem!) : null;

  // Once a question is on screen it counts as asked: the next session deals it last.
  const shownPrompt = problem && !pending ? cardText(problem) : null;
  useEffect(() => {
    if (shownPrompt) rememberSeen(skill.id, shownPrompt);
  }, [shownPrompt, skill.id]);

  // The helper sees what the student sees, and the answer key it must not say.
  useEffect(() => {
    if (!problem || pending) return;
    setHelperContext({
      skillTitle: skill.title,
      skillId: skill.id,
      keyIdea: skill.keyIdea,
      problemPrompt: `${cardText({ prompt: displayPrompt, graph: problem.graph })}${isGraphForm(problem.answerForm) ? " (The student answers by drawing on a grid from -6 to 6.)" : ""}`,
      hint: problem.hint,
      explanation: problem.explanation,
      answer: problem.answer !== undefined ? String(problem.answer) : undefined,
    });
  }, [skill.title, skill.keyIdea, problem, displayPrompt, pending]);
  useEffect(() => () => setHelperContext(null), []);

  useEffect(() => {
    setUserAnswer("");
    setSelectedChoice(null);
    setSelectedStep(null);
    const steps = getProblemSteps(problem);
    setStepOrder(
      steps
        ? scrambledOrder(steps.length, "correctOrder" in problem ? problem.correctOrder : undefined)
        : []
    );
    setFeedback(null);
    setNudge(null);
    setShowHint(false);
    setShowExplanation(false);
    setAttempts(0);
    setLastTry(null);
    setEliminated([]);
    setEliminatedSteps([]);
    setRevealed(false);
    stopSpeech();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problemIndex, problem]);

  // The clock for a fast run starts when the problem can be read, after any story is written.
  useEffect(() => {
    if (problem && !pending) shownAtRef.current = Date.now();
  }, [problemIndex, problem, pending]);

  // A new skill is a new page: last skill's finish card goes with it.
  useEffect(() => setCelebration(null), [skill.id]);

  // "Keep practicing" is a fresh bank from the same generators as every
  // session. It used to hand students without interests to a set of older,
  // unseeded generators, one of which served the same substitution problem
  // forever: typing 3 five times finished the skill.
  const loadMoreProblems = useCallback(() => startSession(), [startSession]);

  const handleSubmit = useCallback(() => {
    if (!problem || feedback === "correct" || pending || revealed) return;

    // Pressing Enter on an empty box is not an attempt. It used to count as a
    // wrong one, and with first tries deciding the skill that is a point lost
    // to a stray keypress.
    const hasAnswer =
      problem.type === "error-analysis"
        ? selectedStep !== null
        : problem.type === "multiple-choice"
          ? selectedChoice !== null
          : problem.type === "step-order"
            ? true
            : userAnswer.trim() !== "";
    if (!hasAnswer) {
      setNudge(
        isGraphForm(problem.answerForm)
          ? drawingNeeds(problem.answerForm, "")
          : problem.type === "numeric" ? "Type your answer first, or press Hint." : "Pick an answer first."
      );
      return;
    }

    let correct = false;

    if (problem.type === "error-analysis" && "wrongStepIndex" in problem) {
      correct = selectedStep === problem.wrongStepIndex;
    } else if (problem.type === "step-order" && "correctOrder" in problem) {
      correct =
        JSON.stringify(stepOrder) === JSON.stringify(problem.correctOrder);
    } else if (problem.type === "multiple-choice") {
      correct = answerIsRight(problem, selectedChoice ?? "");
    } else {
      // Typed arithmetic counts where the calculator is offered, since that
      // is where the arithmetic is bookkeeping. Elsewhere, and for the
      // problem's own expression typed back, the student is asked to finish
      // it, and the try is not spent.
      const verdict = gradeAnswer({ ...problem, prompt: workPrompt }, userAnswer, { expressions: calculatorAllowed });
      if (verdict === "simplify" || verdict === "unreadable") {
        setNudge(
          isGraphForm(problem.answerForm)
            ? drawingNeeds(problem.answerForm, userAnswer) ?? "Move one of your points, then check again."
            : problem.answerForm
            ? "Give both x and y, each as a number."
            : verdict === "simplify"
              ? "Finish the arithmetic, then type one number, like 12, -3 or 2/3."
              : "Type your answer as a number, like 12, -3, 2/3 or 0.75."
        );
        return;
      }
      correct = verdict === "right";
    }
    setNudge(null);

    setLastTry({
      given: problem.type === "multiple-choice" ? (selectedChoice ?? "") : userAnswer,
      step: selectedStep,
      order: [...stepOrder],
    });
    const firstTry = attempts === 0;
    // The try as the teacher will see it in the student's report.
    const log = {
      prompt: cardText({ prompt: displayPrompt, graph: problem.graph }).slice(0, 400),
      type: problem.type,
      given:
        problem.type === "multiple-choice"
          ? (selectedChoice ?? "")
          : problem.type === "error-analysis"
            ? selectedStep === null ? "" : `Step ${selectedStep + 1}`
            : problem.type === "step-order"
              ? stepOrder.map((i) => i + 1).join(", ")
              : userAnswer.slice(0, 120),
      answer:
        "wrongStepIndex" in problem && problem.wrongStepIndex !== undefined
          ? `Step ${problem.wrongStepIndex + 1}`
          : "correctOrder" in problem && problem.correctOrder
            ? problem.correctOrder.map((i: number) => i + 1).join(", ")
            : problem.answer !== undefined ? String(problem.answer) : undefined,
      attempt: attempts + 1,
      seconds: Math.round((Date.now() - shownAtRef.current) / 1000),
    };
    announcePractice(correct ? "correct" : "wrong");
    setFeedback(correct ? "correct" : "wrong");
    setFeedbackSeed((s) => s + 1);
    setAttempts((a) => a + 1);
    // Insights: how long this try took from the moment the problem could be
    // read, right or wrong, first try or not. The problem's words stay here.
    trackInsight({
      name: "problem_attempt",
      skill: skill.id,
      ...placeOfSkill(skill.id),
      label: problem.type,
      value: Math.round((Date.now() - shownAtRef.current) / 1000),
      ok: correct,
      first: firstTry,
      n: attempts + 1,
    });
    if (correct) noteAnswered();

    if (correct) {
      setShowExplanation(true);
      // Only a first try builds the run; a right retry is a fresh start.
      const run = firstTry ? combo + 1 : 0;
      if (run > 0) playCombo(run);
      else playCorrect();
      setCombo(run);

      if (practiceOnly) {
        // Looking ahead: the answer is checked and explained, and that is all.
        sessionRightRef.current += 1;
        setSessionRight(sessionRightRef.current);
        onPracticeRight?.(sessionRightRef.current);
        // A quick first try keeps the run going; a slow one or a second try starts it over.
        const quick = firstTry && Date.now() - shownAtRef.current <= FAST_SECONDS * 1000;
        fastRunRef.current = quick ? fastRunRef.current + 1 : 0;
        // A slow answer ends the run, and the offer with it: "4 in a row,
        // each in under 45 seconds" stayed up after the run was over.
        setFastOffer(fastRunRef.current >= FAST_RUN && onOpenSkill ? fastRunRef.current : null);
        return;
      }

      const result = recordProblemAttempt(skill.id, true, { firstTry, run, log });
      setMastery(result.newLevel);
      onMasteryChange?.(result.newLevel);
      setPay({ amount: result.answerBridgeys, key: Date.now() });
      // The activity ticker: one line per right answer, the biggest moment of
      // it. A payout worth telling is a bonus (the daily goal, a long run); the
      // one or two Bridgeys of an ordinary answer stay "solved a problem".
      {
        const earned = result.answerBridgeys + result.bridgeysGained + result.dailyBonus;
        if (result.unitJustCompleted && unitOfSkill) postActivity({ kind: "unit", detail: `Unit ${unitOfSkill.number}: ${unitOfSkill.title}` });
        else if (result.skillJustCompleted) postActivity({ kind: "skill", detail: skill.title });
        else if (earned >= 5) postActivity({ kind: "bridgeys", amount: earned });
        else postActivity({ kind: "solved" });
      }

      if (run > 0 && run % 5 === 0) {
        fireConfetti(run >= 10 ? "big" : "small");
        showToast({
          icon: "flame",
          tone: "reward",
          title: `${run} in a row`,
          description: run >= 10 ? `${run} straight, every one on the first try.` : "Every one on the first try.",
        });
      }

      if (result.dailyBonus > 0) {
        fireConfetti("small");
        playLevelUp();
        const streak = result.progress.streak;
        showToast({
          icon: "coin",
          tone: "reward",
          title: `Daily goal · +${result.dailyBonus} Bridgeys`,
          description: `${DAILY_GOAL} right today. Come back tomorrow for day ${Math.max(1, streak) + 1} of your streak.`,
        });
      }

      if (result.xpGained > 0) {
        setXpPopup({ amount: result.xpGained, key: Date.now() });
      }
      if (result.leveledUp) {
        playLevelUp();
        const info = getLevelInfo(result.progress.xp);
        showToast({
          icon: "star",
          tone: "info",
          title: `Level ${result.newLevelNumber}: ${info.title}`,
          description: "Your XP reached a new level.",
        });
      }
      if (result.skillJustCompleted) {
        // The finish is a moment on the page, with the next step one click
        // away, rather than a toast that slides off while they keep going.
        fireConfetti(result.unitJustCompleted ? "big" : "small");
        const prize = result.unitPrizeId ? getFurnitureItem(result.unitPrizeId) : null;
        setCelebration({
          paid: bridgeysForSkill(skill.id),
          unitNumber: result.unitJustCompleted ? unitOfSkill?.number ?? null : null,
          unitBonus: result.unitJustCompleted ? BRIDGEY_REWARDS.unitComplete : 0,
          prizeName: prize?.name ?? null,
        });
        if (result.courseJustCompleted) {
          setCourseParty(true);
          window.setTimeout(() => fireConfetti("big"), 900);
        }
      }
      for (const badge of result.newBadges) {
        showToast({
          icon: "trophy",
          tone: "reward",
          title: `Badge: ${badge.title}`,
          description: badge.description,
        });
      }
    } else {
      fastRunRef.current = 0;
      setFastOffer(null);
      // The wrong pick is crossed out, so the next try is a new answer
      // rather than the same click again.
      if (problem.type === "multiple-choice" && selectedChoice !== null) {
        setEliminated((e) => (e.includes(selectedChoice) ? e : [...e, selectedChoice]));
        setSelectedChoice(null);
      }
      if (problem.type === "error-analysis" && selectedStep !== null) {
        setEliminatedSteps((e) => (e.includes(selectedStep) ? e : [...e, selectedStep]));
        setSelectedStep(null);
      }
      if (combo >= 2) {
        setBroke({ run: combo, key: Date.now() });
        playBreak();
      } else {
        playWrong();
      }
      setCombo(0);
      setPay(null);
      setMisses((m) => m + 1);
      if (attempts + 1 >= 2) setShowHint(true);
      if (!practiceOnly) recordProblemAttempt(skill.id, false, { log });
    }
  }, [
    problem,
    feedback,
    pending,
    selectedStep,
    stepOrder,
    selectedChoice,
    userAnswer,
    attempts,
    combo,
    revealed,
    unitOfSkill,
    skill.id,
    skill.title,
    onMasteryChange,
    practiceOnly,
    onPracticeRight,
    onOpenSkill,
    playCorrect,
    playWrong,
    playLevelUp,
    playCombo,
    playBreak,
    displayPrompt,
    calculatorAllowed,
  ]);

  /** What had the focus when the student moved on (Next problem, Skip this one): the new problem takes it over. */
  const leavingFrom = useRef<Element | null>(null);
  function nextProblem() {
    leavingFrom.current = document.activeElement;
    setNudge(null);
    // Insights: moving on without the right answer, after looking at the
    // worked answer or not, and how long the problem had been on screen.
    if (problem && feedback !== "correct") {
      trackInsight({
        name: "problem_skip",
        skill: skill.id,
        ...placeOfSkill(skill.id),
        label: revealed ? "revealed" : "skipped",
        value: Math.round((Date.now() - shownAtRef.current) / 1000),
        n: attempts,
      });
    }
    if (problemIndex + 1 >= allProblems.length) {
      startSession();
      return;
    }
    setProblemIndex((i) => i + 1);
  }

  /** The worked answer, after two misses. Nothing is recorded: the misses already were. */
  function showMeHow() {
    if (!problem) return;
    setRevealed(true);
    setShowHint(false);
    if (problem.type === "step-order" && "correctOrder" in problem && problem.correctOrder) setStepOrder([...problem.correctOrder]);
    if (problem.type === "error-analysis" && "wrongStepIndex" in problem && typeof problem.wrongStepIndex === "number") setSelectedStep(problem.wrongStepIndex);
    if (problem.type === "multiple-choice" && problem.answer !== undefined) setSelectedChoice(String(problem.answer));
  }

  function moveStep(from: number, direction: -1 | 1) {
    const to = from + direction;
    if (to < 0 || to >= stepOrder.length) return;
    const next = [...stepOrder];
    [next[from], next[to]] = [next[to], next[from]];
    setStepOrder(next);
    // The row moves in the page, which drops the keyboard focus, and at the
    // top or bottom its arrow turns off. Put the focus back on the step that
    // moved (the other arrow at an end), and say where it landed.
    const moved = stepOrder[from];
    const atEnd = to === 0 || to === next.length - 1;
    const arrow = atEnd ? (direction === -1 ? "down" : "up") : direction === -1 ? "up" : "down";
    setStepNote(`Moved to place ${to + 1} of ${next.length}.`);
    requestAnimationFrame(() => stepArrows.current[`${moved}-${arrow}`]?.focus());
  }

  // Keyboard shortcuts: Enter submits/advances, 1-9 picks a multiple-choice answer.
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const isTypingInInput =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.tagName === "SELECT" || !!target?.isContentEditable;
      // Enter on a link, a button or any other control does what that control
      // does (open the calculator, follow a menu link, press Skip). The shortcut
      // is for when nothing in particular has the keyboard, and for an answer
      // choice that is already picked: Enter picks a choice, Enter again checks it.
      const control = target?.closest?.(
        "a[href], button, summary, select, [role=button], [role=tab], [role=link], [role=menuitem], [role=slider], [tabindex]:not([tabindex='-1'])"
      );
      const pickedChoice = !!control?.hasAttribute("data-choice") && control.getAttribute("aria-pressed") === "true";
      // The calculator and Archie take their own keys.
      const elsewhere = !!target?.closest?.("[role=dialog], [role=complementary]");

      if (e.key === "Enter" && !isTypingInInput && !elsewhere && (!control || pickedChoice)) {
        e.preventDefault();
        if (feedback === "correct" || revealed) {
          nextProblem();
        } else {
          handleSubmit();
        }
        return;
      }

      if (
        !isTypingInInput &&
        !elsewhere &&
        feedback !== "correct" &&
        !revealed &&
        problem?.type === "multiple-choice" &&
        problem.choices &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        /^[1-9a-i]$/i.test(e.key)
      ) {
        // Choices are labeled A, B, C, D (Nov 2026 tutor review: that is how class and tests label them); 1-4 still work.
        const k = e.key.toLowerCase();
        const choice = problem.choices[/\d/.test(k) ? Number(k) - 1 : k.charCodeAt(0) - 97];
        if (choice && !eliminated.includes(choice)) setSelectedChoice(choice);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback, problem, handleSubmit, revealed, eliminated]);

  // Keyboard focus follows the work, for someone working by keyboard only
  // (a tap never moves it, so a phone's keyboard does not pop up). When an
  // answer is done, the focus the answer box or Check button just lost goes
  // to Next problem; after Next or Skip it goes to the new answer box, or
  // the first choice. Focus that is somewhere else (Archie, the calculator)
  // is left alone.
  const byKeyboard = useRef(false);
  const focusNewProblem = useRef(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const key = () => (byKeyboard.current = true);
    const tap = () => (byKeyboard.current = false);
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", tap, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerdown", tap, true);
    };
  }, []);
  const focusIsLost = () => {
    const a = document.activeElement as HTMLElement | null;
    return !a || a === document.body || a.matches(":disabled");
  };
  useEffect(() => {
    if ((feedback === "correct" || revealed) && byKeyboard.current && focusIsLost()) nextRef.current?.focus();
  }, [feedback, revealed]);
  // A wrong pick is crossed out and turned off, which drops the focus it had:
  // it goes to the first pick still open, so the next try is one key away.
  useEffect(() => {
    if (feedback !== "wrong" || revealed || !byKeyboard.current || !focusIsLost()) return;
    document.querySelector<HTMLElement>("[data-choice]:not(:disabled)")?.focus();
  }, [feedback, revealed, eliminated, eliminatedSteps]);
  useEffect(() => {
    focusNewProblem.current = byKeyboard.current;
  }, [problemIndex]);
  useEffect(() => {
    if (!focusNewProblem.current || pending || feedback) return;
    focusNewProblem.current = false;
    // The button pressed may still hold the focus: Check answer reuses Next problem's place.
    if (!focusIsLost() && document.activeElement !== leavingFrom.current) return;
    if (answerField.current) answerField.current.focus();
    else document.querySelector<HTMLElement>("[data-choice]:not(:disabled)")?.focus();
  });

  // An answer typed to Archie is checked here, by the card's own grader, and
  // counts exactly like one typed on the card. The card marks it, then tells
  // Archie the verdict and, on a miss, why and on which step.
  const archieSubmit = useRef<{ id: number; seed: number } | null>(null);
  const [archieTick, setArchieTick] = useState(0);
  useEffect(() => {
    const onSubmit = (e: Event) => {
      const { id, given } = (e as CustomEvent<{ id: number; given: string }>).detail ?? {};
      if (typeof id !== "number" || typeof given !== "string") return;
      if (!problem || pending) return replyToSubmit(id, { result: "none" });
      if (feedback === "correct" || revealed) return replyToSubmit(id, { result: "done" });
      const text = given.trim();
      if (problem.type === "error-analysis") {
        const n = Number(text.match(/\d+/)?.[0]);
        if (!Number.isInteger(n) || n < 1 || n > (("steps" in problem && Array.isArray(problem.steps)) ? problem.steps.length : 0)) return replyToSubmit(id, { result: "unreadable", note: "Tell me which step, like \"step 2\"." });
        setSelectedStep(n - 1);
      } else if (problem.type === "multiple-choice") {
        const choices = problem.choices ?? [];
        const norm = (c: string) => c.replace(/\s+/g, "").replace(/[−–]/g, "-").toLowerCase();
        const letter = /^[a-d]$/i.test(text) ? choices[text.toLowerCase().charCodeAt(0) - 97] : undefined;
        const pick = letter ?? choices.find((c) => norm(c) === norm(text)) ?? choices.find((c) => answerIsRight({ ...problem, answer: c }, text));
        setSelectedChoice(pick ?? text);
      } else if (problem.type === "step-order") {
        return replyToSubmit(id, { result: "unreadable", note: "Put the steps in order on the card, then press Check." });
      } else if (isGraphForm(problem.answerForm)) {
        return replyToSubmit(id, { result: "unreadable", note: "Draw it on the grid on the card, then press Check." });
      } else {
        setUserAnswer(text);
      }
      archieSubmit.current = { id, seed: feedbackSeed };
      setArchieTick((t) => t + 1);
    };
    window.addEventListener(SUBMIT_EVENT, onSubmit);
    return () => window.removeEventListener(SUBMIT_EVENT, onSubmit);
  }, [problem, pending, feedback, revealed, feedbackSeed]);
  // Once the answer is in the card's state, check it.
  useEffect(() => {
    if (archieTick && archieSubmit.current) handleSubmit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [archieTick]);
  // Then tell Archie what the card made of it.
  useEffect(() => {
    const sent = archieSubmit.current;
    if (!sent || !problem) return;
    if (feedbackSeed !== sent.seed && feedback) {
      archieSubmit.current = null;
      if (feedback === "correct") return replyToSubmit(sent.id, { result: "correct" });
      const d = lastTry ? diagnoseMistake(problem, lastTry) : null;
      replyToSubmit(sent.id, {
        result: "wrong",
        note: d?.note || undefined,
        fix: d?.fix,
        explanation: problem.type === "error-analysis" || problem.type === "step-order" ? undefined : problem.explanation,
        step: d?.step,
      });
    } else if (nudge && feedbackSeed === sent.seed) {
      archieSubmit.current = null;
      replyToSubmit(sent.id, { result: "unreadable", note: nudge });
    }
  }, [feedbackSeed, feedback, nudge, lastTry, problem]);

  if (!problem) return null;

  const ps = mounted
    ? getSkillPracticeStats(skill.id)
    : {
        attempted: 0,
        correct: 0,
        solved: 0,
        required: REQUIRED_CORRECT,
        recentAttempted: 0,
        recentCorrect: 0,
        accuracy: 0,
        problemsNeeded: 0,
        isComplete: false,
      };

  const showNudge = misses - nudgeDismissedAt >= MISSES_BEFORE_NUDGE;

  const over = feedback === "correct" || revealed;
  const picture = useMemo(
    // A card with its own graph needs no second one, and "Visualize it" would draw the answer to a graph to draw.
    () => (pending || !problem || isGraphCard(problem) ? null : pictureFor(skill.id, workPrompt) ?? pictureFor(skill.id, problem.prompt)),
    [pending, problem, skill.id, workPrompt]
  );

  // A geometry card's figure is part of the question, so it shows from the start.
  const figure = useMemo(() => (pending || !problem ? null : figureFor(skill.id, workPrompt)), [pending, problem, skill.id, workPrompt]);

  // A wrong answer, read for where it went wrong: shown under the retry
  // message (with the answer left out) and again on the worked answer.
  const mistake = lastTry && (feedback === "wrong" || revealed) ? diagnoseMistake(problem, lastTry) : null;
  const typed = lastTry?.given && problem.type !== "error-analysis" && problem.type !== "step-order" ? lastTry.given : undefined;
  // The worked steps can show where a typed or picked answer slipped; a
  // step-pick or step-order card shows its own steps already.
  const slipDrawable = feedback === "wrong" && problem.type !== "error-analysis" && problem.type !== "step-order" && explanationSteps(problem.explanation).length >= 2;

  /** The hint, after two misses: a row of the wrong-answer note, or its own box. */
  const hintRow = (inNote: boolean) => (
    <div
      className={`flex items-start justify-between gap-3 px-4 py-3 text-sm text-amber-900 ${
        inNote ? "border-t border-amber-200/70" : "animate-pop-in mt-4 rounded-xl border border-amber-200 bg-amber-50"
      }`}
    >
      <p className="flex items-start gap-2">
        <Icon name="hint" size={16} className="mt-0.5 shrink-0 text-amber-600" />
        <span dir={textDir}>
          <span className="font-semibold">{t("Hint:")}</span> <MathText text={trHint} />
        </span>
      </p>
      {speechSupported && (
        <button
          type="button"
          onClick={() => (speaking ? stopSpeech() : speak(trHint, voice))}
          title={speaking ? t("Stop reading aloud") : t("Read the hint aloud")}
          aria-label={speaking ? "Stop reading the hint aloud" : "Read the hint aloud"}
          className={`-my-2.5 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-amber-100 ${speaking ? "animate-pulse" : ""}`}
        >
          <Icon name="speaker" size={18} />
        </button>
      )}
    </div>
  );

  return (
    <div className={`space-y-4 ${season === "halloween" ? "season-practice" : ""}`}>
      {courseParty && (
        <CourseCelebration
          progress={getProgress()}
          name={certificateName.trim()}
          onClose={() => {
            // The course party said it all; the skill's own card stays down.
            setCourseParty(false);
            setCelebration(null);
          }}
        />
      )}
      {/* The finish comes to the student, over the page, wherever they are
          on it: the last answer is usually checked far below this card's top.
          Read out by the practice's status line below. */}
      {celebration && !courseParty && (
        <SkillDone
          facts={celebration}
          skill={skill}
          unit={unitOfSkill}
          required={ps.required}
          next={next}
          onClose={() => {
            setCelebration(null);
            // The card goes away: the focus goes on to the practice.
            requestAnimationFrame(() => (nextRef.current ? nextRef.current.focus() : answerField.current?.focus()));
          }}
        />
      )}

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-surface px-4 py-3 shadow-panel">
        {practiceOnly ? (
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-600">
            <span className="inline-flex items-center gap-2">
              <Icon name="eye" size={16} className="text-slate-400" />
              Practice mode
            </span>
            <span className="text-slate-400" aria-hidden>·</span>
            <span>
              <strong>{sessionRight}</strong> right this session
            </span>
          </div>
        ) : ps.isComplete ? (
          // While the banner above is up it already says so.
          celebration ? null : (
          <div className="text-sm font-medium text-emerald-800">
            <span className="inline-flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white">
                <Icon name="check" size={13} />
              </span>
              Skill complete. You got {ps.required} right.
            </span>
          </div>
          )
        ) : (
          <div className="flex min-w-0 items-center gap-3 text-sm text-slate-600">
            {/* Progress, drawn. A student should see how close they are
                without reading a sentence. A miss never empties a pip. */}
            <SolvedPips done={ps.solved} total={ps.required} />
            <span className="min-w-0">
              {ps.solved === 0 ? (
                <>
                  {t("Get {n} right on the first try to finish this skill. A miss never takes one away.", { n: ps.required })}
                </>
              ) : (
                <>
                  <strong>
                    {ps.solved} of {ps.required}
                  </strong>{" "}
                  {t("right · {n} to go", { n: ps.problemsNeeded })}
                </>
              )}
            </span>
          </div>
        )}
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {mounted && !practiceOnly ? (
            <RunHud combo={combo} pay={pay} broke={broke} />
          ) : (
            combo >= 2 && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-100">
                <Icon name="flame" size={14} />
                {t("{n} in a row", { n: combo })}
              </span>
            )
          )}
          {mounted && !practiceOnly && (
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                daily.met ? "bg-emerald-50 text-emerald-800 ring-emerald-100" : "bg-surface text-slate-700 ring-slate-200"
              }`}
              title={`Daily goal: ${daily.goal} right answers, +${BRIDGEY_REWARDS.dailyGoal} Bridgeys`}
            >
              <DailyGoalRing right={daily.right} goal={daily.goal} size={20} stroke={3} />
              {daily.met ? t("Daily goal met") : t("{right}/{goal} today", { right: daily.right, goal: daily.goal })}
            </span>
          )}
        </div>
      </div>

      {mounted && (
        <p className="px-1 text-xs text-slate-500">
          {ownTopics ? (
            <>
              {t("Your interests:")} {listTopics(topics)}.{" "}
              <button
                type="button"
                onClick={openInterestsPicker}
                className="-my-1 rounded px-1 py-1 font-semibold text-bridge-700 hover:underline"
              >
                {t("Change")}
              </button>
            </>
          ) : (
            <>
              {t("Set in popular interests until you pick your own.")}{" "}
              <button
                type="button"
                onClick={openInterestsPicker}
                className="-my-1 rounded px-1 py-1 font-semibold text-bridge-700 hover:underline"
              >
                {t("Pick yours")}
              </button>
            </>
          )}
        </p>
      )}

      {/* Problem card. A story takes the color of the interest it is set in,
          so a Minecraft problem and a basketball one look like different
          places; a plain problem keeps the page's neutral card. */}
      <div
        style={hueVars(scene?.topic ? topicHue(scene.topic) : HUES.blue)}
        data-verdict={feedback ?? undefined}
        data-beat={feedbackSeed % 2}
        className={`feel-card relative overflow-hidden rounded-2xl border bg-surface p-4 shadow-panel sm:p-6 ${scene?.topic ? "hue-line" : "border-slate-200"}`}
      >
        {scene?.topic && <span aria-hidden className="hue-bar absolute inset-x-0 top-0 h-1.5" />}
        {xpPopup && (
          <span
            key={xpPopup.key}
            className="animate-float-up pointer-events-none absolute right-6 top-4 text-lg font-bold text-emerald-700"
          >
            +{xpPopup.amount} XP
          </span>
        )}
        <div className="flex items-center justify-between gap-3">
          <p className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
            {t("Problem {n}", { n: (problemIndex % allProblems.length) + 1 })}
            {scene?.topic && <span className="hue-wash rounded-full px-2 py-0.5 font-semibold normal-case tracking-normal">{scene.topic}</span>}
          </p>
          <div className="flex shrink-0 items-center">
            {/* Working out, on the screen: marks clear with the next problem. */}
            <ScratchpadButton className="mr-1" />
            {speechSupported && !pending && (
              <button
                type="button"
                onClick={() => (speaking ? stopSpeech() : speak(scene?.lead ? `${trLead} ${trPrompt}` : trPrompt, voice))}
                title={speaking ? t("Stop reading aloud") : t("Read the problem aloud")}
                aria-label={speaking ? "Stop reading the problem aloud" : "Read the problem aloud"}
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-slate-100 ${
                  speaking ? "animate-pulse text-bridge-600" : "text-slate-400 hover:text-slate-600"
                }`}
              >
                <Icon name="speaker" size={19} />
              </button>
            )}
          </div>
        </div>

        {pending ? (
          <div className="mt-3 space-y-3" aria-live="polite">
            <div className="animate-pulse space-y-2">
              <div className="h-4 w-11/12 rounded bg-slate-200" />
              <div className="h-4 w-2/3 rounded bg-slate-100" />
            </div>
            <p className="text-sm text-slate-500">
              {ownTopics && lang === "en" ? `Setting your problems in ${listTopics(topics)}...` : t("Loading your problems...")}
            </p>
            {waitingOn && (
              <button type="button" onClick={() => setExpiredFor(waitingOn)} className="btn-ghost btn-sm -ml-2">
                {t("Show the problem now")}
              </button>
            )}
          </div>
        ) : (
          <div key={problemIndex} className="feel-arrive flex items-start gap-3">
            <div id={promptId} dir={textDir} className="min-w-0 flex-1">
              {scene?.lead && <SceneLine lead={trLead} className="mt-3 -mb-1.5" />}
              <PromptText text={trPrompt} className="mt-3 text-lg leading-relaxed text-slate-800 [text-wrap:pretty] sm:text-xl" />
              {lang !== "en" && (
                <p className="mt-2 flex flex-wrap items-center gap-x-3 text-xs text-slate-500" aria-live="polite">
                  {translated.status === "loading" && <span>{t("Translating...")}</span>}
                  {translated.status === "failed" && <span>{t("Translation unavailable right now, showing English.")}</span>}
                  <button
                    type="button"
                    onClick={() => setInEnglish((v) => !v)}
                    className="-my-1 rounded px-1 py-1 font-semibold text-bridge-700 hover:underline"
                  >
                    {inEnglish ? t("Show translation") : t("Show in English")}
                  </button>
                </p>
              )}
            </div>
            {storyPlayer && (
              <figure className="mt-2 flex w-16 shrink-0 flex-col items-center sm:w-20">
                <JerseyArt pick={storyPlayer} className="h-16 w-16 drop-shadow-sm sm:h-20 sm:w-20" />
                <figcaption className="mt-0.5 text-center text-[10px] font-semibold leading-tight text-slate-500">{storyPlayer.kit.club}</figcaption>
              </figure>
            )}
          </div>
        )}

        {figure && (
          <figure className="mt-3 rounded-xl border border-slate-200 bg-surface p-3">
            <FigureView p={figure} />
            <figcaption className="mt-1 text-center text-xs text-slate-500">
              {t("Drawn to scale.")}{JSON.stringify(figure).includes("?") ? ` ${t("? marks what you are finding.")}` : ""}
            </figcaption>
          </figure>
        )}

        {/* A graph to read is the question itself. */}
        {!pending && problem?.graph && !isGraphForm(problem.answerForm) && <GraphFigure graph={problem.graph} className="mt-4" />}

        {/* A graph to draw: the card's answer is what is on the grid. */}
        {!pending && problem && isGraphForm(problem.answerForm) && (
          <GraphGrid
            key={`${problemIndex}:${problem.id}`}
            form={problem.answerForm}
            value={userAnswer}
            onChange={(text) => {
              setUserAnswer(text);
              setNudge(null);
            }}
            onEnter={() => {
              if (feedback !== "correct") handleSubmit();
            }}
            given={problem.graph}
            answer={revealed ? String(problem.answer) : undefined}
            tone={feedback === "correct" ? "right" : feedback === "wrong" ? "wrong" : "idle"}
            locked={over}
            note={nudge}
            describedBy={promptId}
            className="mt-4"
          />
        )}

        {/* Visualize it: the problem drawn, like graph paper under the question. A drawing that
            would give the answer away (the graph of the line asked about) waits for the first try. */}
        {picture && picture.reveals && attempts === 0 && !over && (
          <p className="mt-3 inline-flex items-center gap-1.5 px-2 py-1 text-sm font-semibold text-slate-400">
            <Icon name="shapes" size={15} />
            {t("Visualize it")} <span className="font-normal">{t("after your first try")}</span>
          </p>
        )}
        {picture && (!picture.reveals || attempts > 0 || over) && (
          vizOpen ? (
            <div className="animate-pop-in mt-4 rounded-xl border border-slate-200 bg-surface p-3 sm:p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Icon name="shapes" size={15} className="text-bridge-600" />
                  {t("Visualize it")}
                </p>
                <button
                  type="button"
                  onClick={() => toggleViz(false)}
                  className="rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500"
                >
                  {t("Hide")}
                </button>
              </div>
              <ProblemPicture picture={picture} />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => toggleViz(true)}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-bridge-700 transition hover:bg-bridge-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bridge-500"
            >
              <Icon name="shapes" size={15} />
              {t("Visualize it")}
            </button>
          )
        )}

        {/* The answer, written as math: a square root with its bar, a fraction stacked. */}
        {/* A system's answer: both values, as a point or one variable at a time. */}
        {!pending && problem.type === "numeric" && problem.answerForm && !isGraphForm(problem.answerForm) && (
          <PointAnswer
            key={`${problemIndex}:${problem.id}`}
            steps={problem.answerForm === "point-steps"}
            value={userAnswer}
            onChange={(text) => {
              setUserAnswer(text);
              setNudge(null);
            }}
            onEnter={() => {
              if (feedback !== "correct") handleSubmit();
            }}
            describedBy={promptId}
            tone={feedback === "correct" ? "right" : feedback === "wrong" ? "wrong" : "idle"}
            locked={over}
            note={nudge}
            className="mt-4 max-w-md"
          />
        )}

        {!pending && problem.type === "numeric" && !problem.answerForm && (
          <AnswerField
            key={`${problemIndex}:${problem.id}`}
            handle={answerField}
            value={userAnswer}
            onChange={(text) => {
              setUserAnswer(text);
              setNudge(null);
            }}
            onEnter={() => {
              if (feedback !== "correct") handleSubmit();
            }}
            label={t("Your answer")}
            placeholder={
              t("decimalPlaces" in problem && typeof problem.decimalPlaces === "number" ? "Your answer, rounded" : "Your answer")
            }
            describedBy={promptId}
            tone={feedback === "correct" ? "right" : feedback === "wrong" ? "wrong" : "idle"}
            locked={over}
            note={nudge}
            className="mt-4 max-w-md"
          />
        )}

        {/* Multiple choice */}
        {!pending && problem.type === "multiple-choice" && problem.choices && (
          <div role="radiogroup" aria-label={t("Answer choices")} className="mt-4 space-y-2">
            {problem.choices.map((choice, i) => {
              const out = eliminated.includes(choice);
              const isAnswer = revealed && answerIsRight(problem, choice);
              const picked = selectedChoice === choice && !revealed;
              // One Tab stop for the group: the pick, or else the first choice still open.
              const first = problem.choices!.findIndex((c) => !eliminated.includes(c));
              const stop = (picked && !out) || ((selectedChoice === null || eliminated.includes(selectedChoice)) && i === first);
              return (
                <button
                  key={`${i}-${choice}`}
                  type="button"
                  disabled={over || out}
                  onClick={() => {
                    setSelectedChoice(choice);
                    setNudge(null);
                  }}
                  onKeyDown={onChoiceKey}
                  data-choice=""
                  role="radio"
                  aria-checked={picked}
                  tabIndex={stop ? 0 : -1}
                  aria-label={out ? `${choice}, already tried` : undefined}
                  className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition ${
                    isAnswer
                      ? "border-emerald-400 bg-emerald-50 font-medium text-emerald-900"
                      : out
                        ? "cursor-not-allowed border-red-100 bg-red-50/50 text-slate-400"
                        : picked
                          ? "hue-tint hue-ink font-medium"
                          : "border-slate-200 hover:bg-slate-50"
                  } ${over ? "cursor-default" : ""}`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                      isAnswer
                        ? "bg-emerald-500 text-white"
                        : out
                          ? "bg-red-100 text-red-500"
                          : picked
                            ? "hue-solid"
                            : "border border-slate-300 text-slate-400"
                    }`}
                  >
                    {isAnswer ? <Icon name="check" size={12} /> : out ? <Icon name="close" size={11} /> : String.fromCharCode(65 + i)}
                  </span>
                  <span className={out ? "line-through decoration-red-300" : ""}>
                    <MathText text={choice} />
                  </span>
                </button>
              );
            })}
            {/* Keyboard tips only where there is a keyboard: not on phones or touch screens. */}
            <p className="hidden text-xs text-slate-400 sm:block [@media(hover:none)]:hidden">Tip: press A-{String.fromCharCode(64 + problem.choices.length)} to pick an answer.</p>
          </div>
        )}

        {/* Error analysis */}
        {!pending && problem.type === "error-analysis" && getProblemSteps(problem) && (
          <div role="radiogroup" aria-labelledby={stepsLabelId} className="mt-4 space-y-2">
            <p id={stepsLabelId} className="text-sm text-slate-500">
              Choose the step that contains the error:
            </p>
            {getProblemSteps(problem)!.map((step, i) => {
              const out = eliminatedSteps.includes(i);
              const isError = revealed && "wrongStepIndex" in problem && problem.wrongStepIndex === i;
              const first = getProblemSteps(problem)!.findIndex((_, j) => !eliminatedSteps.includes(j));
              const stop = (selectedStep === i && !out) || ((selectedStep === null || eliminatedSteps.includes(selectedStep)) && i === first);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={over || out}
                  onClick={() => {
                    setSelectedStep(i);
                    setNudge(null);
                  }}
                  onKeyDown={onChoiceKey}
                  data-choice=""
                  role="radio"
                  aria-checked={selectedStep === i && !revealed}
                  tabIndex={stop ? 0 : -1}
                  className={`block w-full rounded-xl border px-4 py-3 text-left font-mono text-sm ${
                    isError
                      ? "border-amber-400 bg-amber-50 text-amber-950"
                      : out
                        ? "cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400"
                        : selectedStep === i && !revealed
                          ? "border-red-400 bg-red-50 ring-2 ring-red-400"
                          : "border-slate-200 hover:border-red-200"
                  }`}
                >
                  Step {i + 1}:{" "}
                  <span className={out ? "line-through" : ""}>
                    <MathText text={step} />
                  </span>
                  {out && <span className="ml-2 font-sans text-xs text-slate-400">{t("this step is right")}</span>}
                  {isError && <span className="ml-2 font-sans text-xs font-semibold text-amber-700">{t("the mistake is here")}</span>}
                </button>
              );
            })}
          </div>
        )}

        {/* Step ordering */}
        {!pending && problem.type === "step-order" && getProblemSteps(problem) && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-slate-500">
              Use arrows to put steps in the correct order:
            </p>
            {stepOrder.map((stepIdx, position) => (
              <div
                key={stepIdx}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
              >
                <span className="hue-solid flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                  {position + 1}
                </span>
                <span className="flex-1 text-sm">
                  <MathText text={getProblemSteps(problem)![stepIdx]} />
                </span>
                <button
                  ref={(el) => {
                    stepArrows.current[`${stepIdx}-up`] = el;
                  }}
                  type="button"
                  disabled={over || position === 0}
                  onClick={() => moveStep(position, -1)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-surface hover:text-slate-700 disabled:opacity-30"
                  aria-label={`Move "${getProblemSteps(problem)![stepIdx]}" up`}
                >
                  <Icon name="chevron-up" size={18} />
                </button>
                <button
                  ref={(el) => {
                    stepArrows.current[`${stepIdx}-down`] = el;
                  }}
                  type="button"
                  disabled={over || position === stepOrder.length - 1}
                  onClick={() => moveStep(position, 1)}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-surface hover:text-slate-700 disabled:opacity-30"
                  aria-label={`Move "${getProblemSteps(problem)![stepIdx]}" down`}
                >
                  <Icon name="chevron-down" size={18} />
                </button>
              </div>
            ))}
            <p role="status" className="sr-only">
              {stepNote}
            </p>
          </div>
        )}

        {!pending && problem.type !== "numeric" && nudge && !over && (
          <p role="status" className="animate-pop-in mt-3 text-sm font-medium text-slate-600">
            {nudge}
          </p>
        )}

        {/* Always on the page, so a screen reader reads each new problem and each verdict as it lands. */}
        <p role="status" className="sr-only">
          {[
            !pending && !feedback && !revealed ? `Problem ${(problemIndex % allProblems.length) + 1}. ${displayPrompt}` : "",
            feedback && !revealed ? feedbackLine(feedback, feedbackSeed, season) : "",
            celebration ? `${celebration.unitNumber ? `Unit ${celebration.unitNumber}` : "Skill"} complete. ${skill.title} is done.` : "",
          ]
            .filter(Boolean)
            .join(" ")}
        </p>

        {/* Feedback */}
        {feedback && !revealed && (
          <div className="mt-4">
            {feedback === "wrong" && (mistake?.note || showHint || slipDrawable) ? (
              // One coach note, not a stack of warnings: the verdict, what went
              // wrong, and from the second miss the hint, in one box.
              <div key={`wrong-${feedbackSeed}`} className="animate-pop-in overflow-hidden rounded-xl border border-amber-200 bg-amber-50">
                <AnswerFeedback state="wrong" seed={feedbackSeed} flush />
                {mistake?.note && <MistakeNote diagnosis={mistake} flush />}
                {slipDrawable && (
                  <div className="border-t border-amber-200/70 px-4 pb-3">
                    <SlipSteps explanation={trExplanation} at={mistake?.step} />
                  </div>
                )}
                {showHint && hintRow(true)}
              </div>
            ) : (
              <AnswerFeedback state={feedback} seed={feedbackSeed} />
            )}
            {feedback === "correct" && !practiceOnly && pay && pay.amount > 0 && (
              // The pay, where the student is looking, with the run that earned it.
              <p key={pay.key} className="animate-pop-in mt-2 flex items-center gap-2 px-1 text-sm font-semibold text-amber-800">
                <BridgeysLogo size={15} />+{pay.amount} {pay.amount === 1 ? "Bridgey" : "Bridgeys"}
                {combo >= 2 && (
                  <span className="inline-flex items-center gap-1 text-orange-600">
                    <Icon name="flame" size={14} />
                    {combo} in a row
                  </span>
                )}
              </p>
            )}
            {feedback === "correct" && answerJersey && sport && (
              <div className="animate-pop-in mt-2 flex justify-center">
                <JerseyAnswer text={answerJersey} seed={displayPrompt} sport={sport} />
              </div>
            )}
            {feedback === "correct" && showExplanation && (
              <div className="mt-2 px-1 text-sm text-slate-600">
                <div dir={textDir}><WorkedSteps text={trExplanation} /></div>
              </div>
            )}
            {practiceOnly && fastOffer !== null && onOpenSkill && (
              <div className="hue-tint animate-pop-in mt-4 rounded-xl border px-4 py-3" role="status">
                <p className="flex items-center gap-2 font-semibold text-slate-900">
                  <Icon name="flame" size={17} className="hue-ink" />
                  {fastOffer} in a row, each in under {FAST_SECONDS} seconds
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  You already know {skill.title}. Open it now and your answers start counting toward it, right where you are.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFastOffer(null);
                      onOpenSkill();
                    }}
                    className="hue-solid inline-flex items-center justify-center rounded-lg px-3.5 py-2 text-sm font-semibold shadow-sm transition hover:brightness-110"
                  >
                    Open this skill
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      // A fresh run earns the offer again.
                      fastRunRef.current = 0;
                      setFastOffer(null);
                    }}
                    className="btn-ghost btn-sm"
                  >
                    Keep practicing
                  </button>
                </div>
              </div>
            )}
            {feedback === "wrong" && attempts === 1 && !ps.isComplete && !practiceOnly && (
              <p className="mt-2 px-1 text-xs text-slate-500">
                {t("Try it again for practice, or skip it. Your next first try counts toward the {n}.", { n: ps.required })}
              </p>
            )}
          </div>
        )}

        {revealed && (
          <div className="animate-pop-in mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-950">
            <p className="flex items-center gap-2 font-semibold">
              <Icon name="hint" size={16} className="text-sky-600" />
              {t("Here is how it goes")}
            </p>
            {answerText(problem) && (
              <p className="mt-1.5">
                {t("The answer:")} <strong className="font-semibold"><MathText text={answerText(problem)!} /></strong>
              </p>
            )}
            {mistake?.note && (
              <p className="mt-1.5 leading-relaxed">
                {typed && (
                  <>
                    {t("You put")} <strong className="font-semibold"><MathText text={saidAs(typed)} /></strong>.{" "}
                  </>
                )}
                {mistake.note}
                {mistake.fix ? ` ${mistake.fix}` : ""}
              </p>
            )}
            <div className="mt-2">
              <div dir={textDir}><WorkedSteps text={trExplanation} /></div>
            </div>
            {skill.keyIdea && (
              <p className="mt-2.5 border-t border-sky-200 pt-2 text-xs leading-relaxed text-sky-900">
                <span className="font-semibold">{t("Key idea:")}</span> {trKeyIdea}
              </p>
            )}
            {!practiceOnly && !ps.isComplete && (
              <p className="mt-2 text-xs text-sky-800">{t("The next first try counts toward the {n}.", { n: ps.required })}</p>
            )}
          </div>
        )}

        {/* Under a wrong answer the hint is part of the note above; it stands
            alone only once a later answer has replaced that note. */}
        {showHint && !revealed && feedback !== "wrong" && hintRow(false)}

        {/* A few misses in, the AI helper is offered, opened on this problem. */}
        {showNudge && !over && (
          <div className="mt-4 rounded-xl border border-bridge-100 bg-bridge-50 px-4 py-3 sm:flex sm:items-center sm:gap-3">
            <div className="min-w-0 sm:flex-1">
              <p className="text-sm font-semibold text-bridge-900">{t("Stuck? Talk it through with Archie.")}</p>
              <p className="mt-0.5 text-xs text-bridge-800">
                {t("Archie, your AI study buddy, can see this problem and coaches you one step at a time.")}
              </p>
            </div>
            <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
              <button
                type="button"
                onClick={() => {
                  requestHelperOpen();
                  setNudgeDismissedAt(misses);
                }}
                className="btn-primary btn-sm"
              >
                {t("Ask Archie")}
              </button>
              <button
                type="button"
                onClick={() => setNudgeDismissedAt(misses)}
                className="btn-ghost btn-sm"
              >
                {t("Later")}
              </button>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-6 flex flex-wrap gap-3">
          {!over ? (
            <button
              type="button"
              onClick={(e) => {
                releaseAfterPointer(e);
                handleSubmit();
              }}
              disabled={pending}
              className="btn-primary feel-cta"
            >
              {t("Check answer")}
            </button>
          ) : (
            <button
              ref={nextRef}
              type="button"
              onClick={(e) => {
                nextProblem();
                releaseAfterPointer(e);
              }}
              className="btn-primary feel-cta feel-next"
            >
              {t("Next problem")}
              <Icon name="arrow-right" size={16} />
            </button>
          )}

          {attempts >= 2 && !over && (
            <button type="button" onClick={showMeHow} className="btn-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="hint" size={15} />
                {t("Show me how")}
              </span>
            </button>
          )}

          {/* A student who cannot start has a move: a hint before any miss, and a skip. */}
          {!showHint && !over && !pending && problem.hint && (
            <button type="button" onClick={() => setShowHint(true)} className="btn-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="hint" size={15} />
                {t("Hint")}
              </span>
            </button>
          )}

          {!over && !pending && (
            <button type="button" onClick={nextProblem} className="btn-ghost">
              {t("Skip this one")}
            </button>
          )}

          {/* A fresh bank, once the skill is done. Before that, Skip and Next
              problem already move on, and three look-alike buttons in a row
              could not be told apart. The finish banner has its own. */}
          {ps.isComplete && !celebration && sessionProblems.length > 1 && (
            <button type="button" onClick={loadMoreProblems} className="btn-secondary">
              <span className="inline-flex items-center gap-1.5">
                <Icon name="review" size={15} />
                {t("Keep practicing")}
              </span>
            </button>
          )}
          <p className="ml-auto hidden self-center text-xs text-slate-400 sm:block [@media(hover:none)]:hidden">
            {t(over ? "Press Enter to continue" : "Press Enter to check")
              .split("Enter")
              .map((part, i) => (i === 0 ? part : <span key={i}><kbd className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5">Enter</kbd>{part}</span>))}
          </p>
        </div>
        {/* A problem that reads wrong is worth hearing about, from the card it is on. */}
        <div className="mt-3 text-right">
          <Link
            href={`/feedback?kind=problem&about=${encodeURIComponent(`${skill.title}: ${displayPrompt.slice(0, 140)}`)}`}
            className="-my-1 inline-block rounded px-1 py-1 text-xs font-medium text-slate-500 hover:text-slate-700 hover:underline"
          >
            {t("Something off with this problem? Tell us")}
          </Link>
        </div>
      </div>

      {/* The skill's rules, under the card on a phone; the side column has them on a wide screen. */}
      <SkillRules skillId={skill.id} variant="fold" />

    </div>
  );
}

/** Problems banked so far: filled for each one right, hollow for what is still owed. */
function SolvedPips({ done, total }: { done: number; total: number }) {
  return (
    <span role="img" className="feel-pips" data-many={total > 6} aria-label={`${done} of ${total} right`}>
      {Array.from({ length: total }, (_, i) => (
        // The newest segment is keyed by the count, so it fills each time one is earned.
        <span
          key={i === done - 1 ? `new-${done}` : i}
          aria-hidden
          className={`feel-pip ${i < done ? "feel-pip-on" : ""} ${i === done - 1 ? "feel-pip-new" : ""}`}
        />
      ))}
    </span>
  );
}
