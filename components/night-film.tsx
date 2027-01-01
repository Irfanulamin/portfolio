"use client";

import { useEffect, useRef } from "react";
import { startNightFilm } from "@/lib/bug-hunt/film";

export function NightFilm({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => startNightFilm(ref.current!), []);
  return (
    <div className="night" role="img" aria-label={label}>
      <canvas ref={ref} />
    </div>
  );
}
