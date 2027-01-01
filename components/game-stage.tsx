"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { startBugHunt } from "@/lib/bug-hunt/game";

/** Brings the game page to life. The markup itself comes from the server. */
export function GameStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => startBugHunt(ref.current!), []);
  return (
    <main id="dot" ref={ref}>
      {children}
    </main>
  );
}
