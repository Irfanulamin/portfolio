"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Tells each folder its own height. On small screens a folder is taller than the screen,
 * so the CSS lets it scroll to its end before it stays put and the next one slides over it.
 */
export function FolderStack({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const size = new ResizeObserver((entries) =>
      entries.forEach(({ target }) => {
        const folder = target as HTMLElement;
        folder.style.setProperty("--fh", folder.offsetHeight + "px");
      }),
    );
    [...ref.current!.children].forEach((folder) => size.observe(folder));
    return () => size.disconnect();
  }, []);
  return (
    <div className="folders" ref={ref}>
      {children}
    </div>
  );
}
