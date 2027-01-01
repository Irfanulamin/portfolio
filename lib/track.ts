declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/** Counts something in Google Analytics. Does nothing where Analytics is not loaded, such as on localhost. */
export function track(event: string, details?: Record<string, string | number>) {
  window.gtag?.("event", event, details);
}
