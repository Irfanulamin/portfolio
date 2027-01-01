"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { glideTo } from "@/lib/glide";

/** A link inside the site. To a #section of the page you are on it glides, to another page it is a normal link. */
export function PageLink({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  return (
    <Link
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        const [path, id] = href.split("#");
        if (!id || location.pathname !== path || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (location.hash !== `#${id}`) history.pushState(null, "", href);
        glideTo(id);
      }}
    />
  );
}
