"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/display";

/*
 * How the page moves. Three rules:
 *   1. Nothing waits on this file. The page arrives complete, and only pieces
 *      still below the screen are set aside to rise in as they are reached.
 *      Sponsor logos and photos slide, and are never hidden.
 *   2. Nothing runs while the page is still. The scroll loop starts with the
 *      wheel and stops when the page settles.
 *   3. Anyone who asked for reduced motion gets none of it.
 * The entrance, the photo drift and the hovers are in competition.css.
 */

const EASE = "cubic-bezier(0.16, 0.84, 0.3, 1)";

/** Text and small pieces: fade and rise. */
const RISE = [
  ".pr-h2",
  ".pr-body",
  ".pr-house-name",
  ".pr-house-line",
  ".pr-house li",
  ".pr-toy",
  ".pr-cut-guest",
  ".pr-cut-eq",
  ".pr-cut-foot",
  ".pr-prize",
  ".pr-prizes li > p:not(.pr-prize)",
  ".pr-tools",
  ".pr-rules li",
  ".pr-coaches p",
  ".pr-coaches .pr-btn",
  ".pr-who p",
].join(",");
/** Logos and the pie: slide only, so they are on screen the whole time. */
const SLIDE = ".pr-plate, .pr-cut-pie";

export function Flow() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".pr");
    if (!root || prefersReducedMotion()) return;
    const undo: (() => void)[] = [];

    /* Pieces rise in as they are reached, one after another. */
    const waiting = Array.from(root.querySelectorAll<HTMLElement>(`${RISE},${SLIDE}`)).filter(
      (el) => el.getBoundingClientRect().top > window.innerHeight,
    );
    const slides = new Set<Element>(root.querySelectorAll(SLIDE));
    waiting.forEach((el) => {
      if (!slides.has(el)) el.dataset.flow = "wait";
    });
    const seen = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            seen.unobserve(el);
            delete el.dataset.flow;
            // Already scrolled past: it is simply there.
            if (e.boundingClientRect.bottom < 0) return;
            const slide = slides.has(el);
            el.animate(
              [
                { opacity: slide ? 1 : 0, transform: `translateY(${slide ? 46 : 30}px)` },
                { opacity: 1, transform: "none" },
              ],
              { duration: slide ? 900 : 780, delay: Math.min(i, 7) * 65, easing: EASE, fill: "backwards" },
            );
          });
      },
      // The top margin counts everything above the screen as reached, so a fast
      // scroll or a jump leaves nothing hidden behind it.
      { rootMargin: "100000px 0px -6% 0px" },
    );
    waiting.forEach((el) => seen.observe(el));
    undo.push(() => {
      seen.disconnect();
      waiting.forEach((el) => delete el.dataset.flow);
    });

    /* The wheel glides, and links within the page glide to their section. */
    let gone = false;
    import("lenis").then(({ default: Lenis }) => {
      if (gone) return;
      const lenis = new Lenis({ lerp: 0.11, smoothWheel: true, syncTouch: false });
      let raf = 0;
      let still = 0;
      const run = (now: number) => {
        lenis.raf(now);
        still = lenis.isScrolling ? 0 : still + 1;
        raf = still < 10 ? requestAnimationFrame(run) : 0;
      };
      const wake = () => {
        still = 0;
        if (raf) return;
        lenis.time = 0;
        raf = requestAnimationFrame(run);
      };
      lenis.on("virtual-scroll", wake);

      const onClick = (e: MouseEvent) => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const hash = (e.target as Element).closest?.('a[href^="#"]')?.getAttribute("href");
        const to = hash && document.getElementById(hash.slice(1));
        if (!to) return;
        e.preventDefault();
        const far = Math.abs(to.getBoundingClientRect().top) / window.innerHeight;
        wake();
        lenis.scrollTo(to, {
          duration: Math.min(1.9, 0.8 + far * 0.18),
          easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
          onComplete: () => {
            // The keyboard carries on from the section, as with a plain link.
            to.tabIndex = -1;
            to.focus({ preventScroll: true });
          },
        });
        // Around the router, for the same reason as in CleanAddress.
        History.prototype.replaceState.call(window.history, window.history.state, "", hash);
      };
      root.addEventListener("click", onClick);
      undo.push(() => {
        cancelAnimationFrame(raf);
        root.removeEventListener("click", onClick);
        lenis.destroy();
      });
    });

    return () => {
      gone = true;
      undo.forEach((f) => f());
    };
  }, []);

  return null;
}

/** Follows a number smoothly instead of jumping to it. `pull` is how fast. */
export function useGlide(target: number, pull = 14) {
  const [shown, setShown] = useState(target);
  const at = useRef(target);
  useEffect(() => {
    if (at.current === target) return;
    if (prefersReducedMotion()) {
      at.current = target;
      setShown(target);
      return;
    }
    let last = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const left = target - at.current;
      at.current = Math.abs(left) < 0.2 ? target : at.current + left * (1 - Math.exp(-pull * dt));
      setShown(at.current);
      if (at.current !== target) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, pull]);
  return shown;
}
