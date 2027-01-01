"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createFrames, prefersStill } from "@/lib/frames";
import { BugMark } from "./bug-mark";

/** The bug walks along the middle row of the graph, eats it, then starts again. */
export function GraphBug({ children, snack: words }: { children: ReactNode; snack: string }) {
  const graphRef = useRef<HTMLDivElement>(null),
    bugRef = useRef<HTMLDivElement>(null),
    snackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const graph = graphRef.current!,
      bug = bugRef.current!,
      snack = snackRef.current!,
      cells = graph.querySelector<HTMLElement>(".cells")!,
      months = graph.querySelectorAll<HTMLElement>(".mo span"),
      lane = [...cells.children].filter((_, i) => i % 7 === 3),
      still = prefersStill(),
      frames = createFrames();
    let pos = 21,
      last = 0,
      on = false,
      rest = 0;
    // measured only when the size changes, so walking never makes the browser lay the page out again
    let from = 0,
      w = 0,
      y = 0,
      edge = 0,
      eaten = -1;
    const place = () => {
      const x = (pos - from + 0.5) * w;
      bug.style.transform = `translate(${x}px,${y}px)`;
      snack.style.transform = `translateX(${Math.min(x - 8, edge)}px)`;
      const now = rest ? -1 : Math.floor(pos);
      if (now === eaten) return;
      eaten = now;
      lane.forEach((c, i) => c.classList.toggle("ate", i <= now));
    };
    const measure = () => {
      const small = getComputedStyle(graph).getPropertyValue("--n").trim() === "26";
      from = small ? 27 : 0;
      w = cells.clientWidth / (53 - from);
      months.forEach((s) => (s.style.left = (Number(s.dataset.w) - from) * w + "px"));
      if (pos < from) pos = from + 6;
      const r = lane[52].getBoundingClientRect(),
        g = graph.getBoundingClientRect();
      y = r.top - g.top + r.height / 2;
      edge = graph.clientWidth - snack.offsetWidth;
      place();
    };
    const tick = (t: number) => {
      if (!on) return;
      const dt = Math.min(t - last, 60);
      last = t;
      if (rest > 0) {
        rest -= dt;
        if (rest <= 0) {
          rest = 0;
          pos = 0;
        }
      } else {
        pos += dt * 0.0022;
        if (pos > 52.4) rest = 1600;
      }
      place();
      frames.next(tick);
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        if (still) return;
        const was = on;
        on = e.isIntersecting;
        bug.classList.toggle("walk", on);
        if (on && !was) {
          last = performance.now();
          frames.next(tick);
        }
      },
      { threshold: 0.2 },
    );
    seen.observe(graph);
    const redo = new ResizeObserver(measure);
    redo.observe(graph);
    measure();
    // the handwriting is wider once its font has loaded
    document.fonts?.ready.then(() => graph.isConnected && measure());
    return () => {
      seen.disconnect();
      redo.disconnect();
      frames.stop();
    };
  }, []);

  return (
    <>
      <div id="g" ref={graphRef}>
        {children}
        <div className="bug" ref={bugRef}>
          <BugMark />
        </div>
      </div>
      <div className="note snack" ref={snackRef}>
        <svg viewBox="0 0 70 46">
          <path d="M66 38C40 44 14 34 10 6M3 14L10 5L18 12" />
        </svg>
        {words}
      </div>
    </>
  );
}
