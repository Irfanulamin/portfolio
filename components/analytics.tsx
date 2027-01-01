"use client";

import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/track";

/**
 * Google Analytics. Page views are counted by Google's own "Enhanced measurement", also when Next changes the page.
 * This adds the clicks on everything that carries data-track="name_of_the_event".
 * Only the live site loads it, see app/layout.tsx.
 */
export function Analytics({ id }: { id: string }) {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[data-track], a[href^='mailto:']");
      if (el) track(el.dataset.track ?? "click_email");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return (
    <>
      <Script id="ga-start">
        {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("set",{allow_google_signals:false,allow_ad_personalization_signals:false});gtag("js",new Date())`}
      </Script>
      <Script src={`https://www.googletagmanager.com/gtm.js?id=${id}`} />
    </>
  );
}
