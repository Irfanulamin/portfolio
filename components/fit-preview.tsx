"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Project previews are drawn at 1100px and scaled to fit. */
export function FitPreview({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const fit = new ResizeObserver(([e]) => {
      (e.target.firstElementChild as HTMLElement).style.transform = `scale(${e.contentRect.width / 1100})`;
    });
    fit.observe(ref.current!);
    return () => fit.disconnect();
  }, []);
  return (
    <div aria-hidden="true" ref={ref}>
      {children}
    </div>
  );
}
