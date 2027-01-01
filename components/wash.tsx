"use client";

import type { CSSProperties, PointerEvent, ReactNode } from "react";

const wash = (e: PointerEvent<HTMLElement>, on: boolean) => {
  if (e.pointerType === "touch") return;
  const el = e.currentTarget,
    b = el.getBoundingClientRect(),
    x = e.clientX - b.left,
    y = e.clientY - b.top;
  el.style.setProperty("--x", x + "px");
  el.style.setProperty("--y", y + "px");
  el.style.setProperty(
    "--r",
    on ? Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y)) + 3 + "px" : "0px",
  );
};

/** A link that fills with color from where the pointer came in. */
export function Wash(props: { href: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const { href, className = "", style, children } = props;
  return (
    <a
      className={`wash ${className}`.trim()}
      style={style}
      href={href}
      onPointerEnter={(e) => wash(e, true)}
      onPointerLeave={(e) => wash(e, false)}
      onPointerCancel={(e) => wash(e, false)}
    >
      {children}
    </a>
  );
}
