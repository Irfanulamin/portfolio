"use client";

import { useEffect, useRef, type CSSProperties, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { PageLink } from "./page-link";

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  id?: string;
  href?: string;
  /** Text to copy on click. The label then needs a <CopyLabel>. */
  copy?: string;
  label?: string;
  /** Name of the click in Google Analytics. */
  track?: string;
};

/** The heavy moulded button. It is a link with `href`, and a button without. */
export function Key({ children, className = "", style, id, href, copy, label, track }: Props) {
  const timers = useRef<{ on?: ReturnType<typeof setTimeout>; done?: ReturnType<typeof setTimeout> }>({});

  useEffect(() => {
    const t = timers.current;
    return () => {
      clearTimeout(t.on);
      clearTimeout(t.done);
    };
  }, []);

  const press = (el: HTMLElement) => {
    clearTimeout(timers.current.on);
    el.classList.add("on");
  };
  const release = (el: HTMLElement, wait: number) => {
    clearTimeout(timers.current.on);
    timers.current.on = setTimeout(() => el.classList.remove("on"), wait);
  };
  const shared = {
    id,
    style,
    className: `hw ${className}`.trim(),
    "aria-label": label,
    "data-track": track,
    onPointerEnter: (e: PointerEvent<HTMLElement>) => press(e.currentTarget),
    onPointerLeave: (e: PointerEvent<HTMLElement>) => release(e.currentTarget, e.pointerType === "touch" ? 700 : 0),
    onFocus: (e: FocusEvent<HTMLElement>) => {
      if (e.currentTarget.matches(":focus-visible")) press(e.currentTarget);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => release(e.currentTarget, 0),
  };
  const face = (
    <span className="fc">
      <span className="t">{children}</span>
    </span>
  );

  if (href?.startsWith("/"))
    return (
      <PageLink {...shared} href={href}>
        {face}
      </PageLink>
    );
  if (href)
    return (
      <a {...shared} href={href}>
        {face}
      </a>
    );
  return (
    <button
      {...shared}
      type="button"
      onClick={
        copy === undefined
          ? undefined
          : async (e) => {
              const el = e.currentTarget;
              try {
                await navigator.clipboard.writeText(copy);
                el.classList.add("done");
                clearTimeout(timers.current.done);
                timers.current.done = setTimeout(() => el.classList.remove("done"), 1800);
              } catch {}
            }
      }
    >
      {face}
    </button>
  );
}
