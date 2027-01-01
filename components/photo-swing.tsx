"use client";

import { useEffect, useRef, type ReactNode, type SyntheticEvent } from "react";
import { createFrames, prefersStill } from "@/lib/frames";

const block = (e: SyntheticEvent) => e.preventDefault();

/** The photos hang from their tape: each one swings a little when the pointer goes past, then settles. */
export function PhotoSwing({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersStill()) return;
    const frames = createFrames();
    // the small one hangs lighter: it reacts from closer by, a bit stronger, and starts the other way
    const photos = [...ref.current!.querySelectorAll<HTMLElement>(".pol")].map((el) => {
      const small = el.classList.contains("two");
      return { el, an: 0, av: small ? 26 : -22, reach: small ? 190 : 240, push: small ? 0.75 : 0.55 };
    });
    let lx: number | null = null,
      pt = 0,
      going = false;
    const swing = (t: number) => {
      const dt = Math.min(0.03, (t - pt) / 1000 || 0);
      pt = t;
      going = false;
      for (const p of photos) {
        p.av += (-p.an * 46 - p.av * 2.6) * dt;
        p.an += p.av * dt;
        p.an = Math.max(-16, Math.min(16, p.an));
        // at rest it stops working until the pointer comes by again
        if (Math.abs(p.an) > 0.002 || Math.abs(p.av) > 0.02) going = true;
        else p.an = p.av = 0;
        p.el.style.setProperty("--sw", p.an.toFixed(3) + "deg");
      }
      if (going) frames.next(swing);
    };
    const go = () => {
      if (going) return;
      going = true;
      pt = performance.now();
      frames.next(swing);
    };
    const onMove = (e: globalThis.PointerEvent) => {
      if (lx != null)
        for (const p of photos) {
          const r = p.el.getBoundingClientRect(),
            q = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2);
          if (q >= p.reach) continue;
          p.av += Math.max(-26, Math.min(26, e.clientX - lx)) * (1 - q / p.reach) * p.push;
          go();
        }
      lx = e.clientX;
    };
    addEventListener("pointermove", onMove);
    go();
    return () => {
      removeEventListener("pointermove", onMove);
      frames.stop();
    };
  }, []);

  return (
    <div className="duo" ref={ref} onContextMenu={block} onDragStart={block} onCopy={block}>
      {children}
    </div>
  );
}
