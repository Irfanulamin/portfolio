"use client";

import { useLayoutEffect } from "react";
import { prefersStill } from "@/lib/frames";

let path: string | null = null;

/**
 * Going from / to /play and back, the new page fades in from a little lower.
 * The very first page does the same in plain CSS, see PAGE ENTRANCE in globals.css.
 */
export function PageIn() {
  useLayoutEffect(() => {
    const before = path;
    path = location.pathname;
    if (before === null || before === path) return;
    // from here on this does the work, the CSS entrance would shift the place Next scrolls to
    document.documentElement.dataset.moved = "";
    if (prefersStill()) return;
    const page = document.querySelectorAll<HTMLElement>("main, footer");
    page.forEach((el) => (el.style.opacity = "0"));
    // one frame later, because Next has scrolled to the right place by then
    requestAnimationFrame(() =>
      page.forEach((el) => {
        el.style.opacity = "";
        el.animate(
          [
            { opacity: 0, translate: "0 28px" },
            { opacity: 1, translate: "0 0" },
          ],
          { duration: 800, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }),
    );
  }, []);
  return null;
}
