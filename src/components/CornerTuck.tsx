"use client";

import { useEffect } from "react";

/**
 * On a phone the calculator and Archie buttons sit in the bottom right corner
 * over whatever is scrolling past, and they covered the right edge of problem
 * text. While the reader scrolls down (reading on), both tuck away; scrolling
 * up, stopping near the top, or reaching the end of the page brings them back.
 * Wider screens never tuck: there the buttons sit beside the content.
 * Styles: helper.css, html[data-corners-tucked].
 */
export function CornerTuck() {
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 639.98px)");
    const root = document.documentElement;
    let last = window.scrollY;
    let frame = 0;

    const set = (tucked: boolean) => {
      if (tucked) root.setAttribute("data-corners-tucked", "");
      else root.removeAttribute("data-corners-tucked");
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - last;
        if (!phone.matches || y < 80) {
          set(false);
        } else if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) {
          set(false);
        } else if (delta > 6) {
          set(true);
        } else if (delta < -6) {
          set(false);
        } else {
          return;
        }
        last = y;
      });
    };

    const onChange = () => {
      if (!phone.matches) set(false);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    phone.addEventListener("change", onChange);
    return () => {
      window.removeEventListener("scroll", onScroll);
      phone.removeEventListener("change", onChange);
      if (frame) cancelAnimationFrame(frame);
      set(false);
    };
  }, []);

  return null;
}
