"use client";

import { useEffect } from "react";
import { prefersStill } from "@/lib/frames";
import { onScroll, push, stopGlide } from "@/lib/glide";

/** Heavy, smooth wheel scrolling. Mouse only, touch keeps its own. */
export function WheelScroll() {
  useEffect(() => {
    const off = new AbortController(),
      { signal } = off;
    // a finger or a key takes over from a glide at once
    addEventListener("touchstart", stopGlide, { passive: true, signal });
    addEventListener("keydown", stopGlide, { signal });
    addEventListener("scroll", onScroll, { passive: true, signal });
    if (!prefersStill() && matchMedia("(pointer:fine)").matches)
      addEventListener(
        "wheel",
        (e) => {
          if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
          e.preventDefault();
          push(e.deltaY * (e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? innerHeight : 1));
        },
        { passive: false, signal },
      );
    return () => {
      off.abort();
      stopGlide();
    };
  }, []);
  return null;
}
