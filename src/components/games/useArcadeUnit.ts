"use client";

import { useEffect, type RefObject } from "react";
import { useCurrentCourse } from "@/components/CourseSwitch";
import { getContinueLearning, unitsOfCourse, PROGRESS_UPDATED_EVENT } from "@/lib/progress";
import { readPool, UNIT_POOL_KEY, type UnitPool } from "@/lib/arcade/unit-questions";

/** A pool for the same unit and lesson is reused for this long before fresh questions are fetched. */
const FRESH_MS = 6 * 60 * 60 * 1000;

function cachedPool(): UnitPool | null {
  try {
    return readPool(JSON.parse(localStorage.getItem(UNIT_POOL_KEY) ?? "null"));
  } catch {
    return null;
  }
}

/**
 * Hands the game in the frame the questions of the unit the student is on:
 * the course they last opened, at the first lesson they have not finished
 * (the same place Continue takes them). The pool is kept in localStorage,
 * which the kit reads as it loads (so it is there before the first question
 * even when the frame opens first), and posted into the frame whenever it
 * changes (progress arriving from the account, a lesson finished, Algebra 2
 * opening for its tester), so the next question is always from the right unit.
 */
export function useArcadeUnit(frame: RefObject<HTMLIFrameElement | null>) {
  const course = useCurrentCourse();

  useEffect(() => {
    let alive = true;
    let timer = 0;
    const post = (pool: UnitPool) => frame.current?.contentWindow?.postMessage({ source: "algebridge-site", type: "unit", pool }, window.location.origin);

    const run = () => {
      const courseUnits = unitsOfCourse(course);
      const target = getContinueLearning(courseUnits);
      // A finished course plays its last unit.
      const lastUnit = courseUnits[courseUnits.length - 1];
      const unitId = target?.unitId ?? lastUnit?.id;
      const upto = target?.skillId ?? lastUnit?.skills[lastUnit.skills.length - 1]?.id ?? "";
      if (!unitId) return;
      const cached = cachedPool();
      if (cached && cached.unitId === unitId && cached.upto === upto && Date.now() - cached.at < FRESH_MS) {
        post(cached);
        return;
      }
      fetch(`/api/arcade/questions?unit=${encodeURIComponent(unitId)}&upto=${encodeURIComponent(upto)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((raw) => {
          const pool = readPool(raw);
          if (!alive || !pool) return;
          try {
            localStorage.setItem(UNIT_POOL_KEY, JSON.stringify(pool));
          } catch {
            /* storage full or blocked: the message below still reaches the game */
          }
          post(pool);
        })
        .catch(() => {
          /* offline: the game keeps the last pool it had, or its own quick math */
        });
    };
    // The course settles a moment after the page opens (it is read from storage in an effect), so wait for it.
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(run, 250);
    };
    later();
    window.addEventListener(PROGRESS_UPDATED_EVENT, later);
    return () => {
      alive = false;
      window.clearTimeout(timer);
      window.removeEventListener(PROGRESS_UPDATED_EVENT, later);
    };
  }, [course, frame]);
}
