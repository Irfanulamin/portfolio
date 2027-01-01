import { createFrames, prefersStill } from "./frames";

// One engine moves the page, for the mouse wheel and for links to a section, so they never fight.
// The wheel eases by elapsed time and not per frame, so it feels the same at 60, 120 and 144 Hz.
const WEIGHT = 6.5; // higher follows the wheel more closely, lower feels heavier

const frames = createFrames();
let mode: "rest" | "wheel" | "link" = "rest",
  to = 0,
  cur = 0,
  last = 0,
  seen = 0,
  limit = 0;

// Asking for the scroll position or the page height inside a frame makes the browser lay the page out again.
// So both are read once at the start, and after that the scroll event says where the page is.
const read = () => {
  cur = seen = scrollY;
  limit = document.documentElement.scrollHeight - innerHeight;
};
export const onScroll = () => {
  seen = scrollY;
};
const put = (y: number) => scrollTo({ top: y, behavior: "instant" });
// somebody else moved the page: the scrollbar, a key or a new route
const taken = () => Math.abs(seen - cur) > 4;

export function stopGlide() {
  mode = "rest";
  frames.stop();
}

const follow = (t: number) => {
  if (mode !== "wheel") return;
  if (taken()) return stopGlide();
  const dt = Math.min(50, Math.max(1, t - last)) / 1000;
  last = t;
  cur = to + (cur - to) * Math.exp(-WEIGHT * dt);
  if (Math.abs(to - cur) < 0.4) {
    cur = to;
    mode = "rest";
  }
  put(cur);
  if (mode === "wheel") frames.next(follow);
};

export function push(delta: number) {
  if (mode !== "wheel") {
    stopGlide();
    read();
    to = cur;
    last = performance.now();
    mode = "wheel";
    frames.next(follow);
  }
  to = Math.max(0, Math.min(limit, to + delta));
}

/** Glides to a section with a soft start and a soft stop. `top` is the top of the page. */
export function glideTo(id: string) {
  const el = id === "top" ? null : document.getElementById(id);
  if (!el && id !== "top") return;
  const goal = () =>
    el
      ? Math.max(
          0,
          Math.min(limit, el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0)),
        )
      : 0;
  stopGlide();
  read();
  const from = cur,
    aim = goal();
  if (prefersStill()) return put(aim);
  const start = performance.now(),
    time = Math.min(1600, 850 + Math.abs(aim - from) * 0.16);
  mode = "link";
  const step = (t: number) => {
    if (mode !== "link") return;
    if (taken()) return stopGlide();
    const p = Math.min(1, Math.max(0, (t - start) / time)),
      e = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    // measured once more at the end, so it still lands right when something above changed its height
    cur = p < 1 ? from + (aim - from) * e : goal();
    put(cur);
    if (p < 1) frames.next(step);
    else mode = "rest";
  };
  frames.next(step);
}
