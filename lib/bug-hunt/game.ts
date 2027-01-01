import { bugHunt } from "@/content";
import { createFrames, prefersStill } from "@/lib/frames";
import { track } from "@/lib/track";
import { C, DEN, DIR, HOME, INK, LV, R, parts, shell, thing, type Maze, type Vec } from "./room";
import { beast, coin, css, flip, guy, trail } from "./sketch";

type State = "ready" | "play" | "hit" | "lost" | "won";
type Walker = { x: number; y: number; tx: number; ty: number; p: number; d: Vec; go?: boolean };
type Records = Record<string, { time: number; on: string }>;

/** Runs the game inside `root`. Returns a function that stops all of it. */
export function startBugHunt(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const still = prefersStill(),
    frames = createFrames(),
    off = new AbortController(),
    { signal } = off;
  const cv = $<HTMLCanvasElement>("#cv"),
    cx = cv.getContext("2d")!,
    say = $(".say"),
    go = $("#go .t"),
    seg = [...root.querySelectorAll<HTMLButtonElement>(".hud .seg button")],
    rows = [...root.querySelectorAll<HTMLElement>(".rec dd")];
  let lv = 0,
    wall: Maze,
    dots: Set<number>,
    me: Walker,
    bad: Walker,
    state: State = "ready",
    time = 0,
    prev = 0,
    total = 0,
    want: Vec | null = null;
  const open = (x: number, y: number) => x > 0 && y > 0 && x < C - 1 && y < R - 1 && !wall[y][x];
  const build = () => {
    wall = LV[lv].map;
    dots = new Set();
    for (let y = 0; y < R; y++)
      for (let x = 0; x < C; x++) if (!wall[y][x] && !(x === HOME[0] && y === HOME[1])) dots.add(y * C + x);
    total = dots.size;
    me = { x: HOME[0], y: HOME[1], tx: HOME[0], ty: HOME[1], p: 0, d: [1, 0] };
    bad = { x: DEN[0], y: DEN[1], tx: DEN[0], ty: DEN[1], p: 0, d: [-1, 0] };
    want = null;
    time = 0;
    past = [];
    hud();
  };
  // my own quickest clears in this browser, kept as plain JSON: {"Easy":{"time":41.2,"on":"2027-01-01"}}
  let fresh: string | null = null,
    past: number[][] = [];
  const best = (): Records => {
    try {
      return JSON.parse(localStorage.getItem("bug-hunt-records") ?? "null") || {};
    } catch {
      return {};
    }
  };
  // the quickest clears of everybody, from app/api/records. Null until they are here, or when there is no database.
  let world: Record<string, number> | null = null;
  const record = (n: string): number | undefined => (world ? world[n] : best()[n]?.time);
  const ask = async (sent?: { level: string; time: number }) => {
    try {
      const res = await fetch(
        "/api/records",
        sent ? { method: "POST", body: JSON.stringify(sent), keepalive: true } : { signal },
      );
      const all = res.ok ? await res.json() : null;
      if (!all || signal.aborted) return;
      world = all;
      board();
      hud();
    } catch {}
  };
  const save = () => {
    const b = best(),
      n = LV[lv].name,
      s = +time.toFixed(1),
      was = record(n);
    fresh = null;
    if (!(b[n]?.time <= s)) {
      b[n] = { time: s, on: new Date().toISOString().slice(0, 10) };
      try {
        localStorage.setItem("bug-hunt-records", JSON.stringify(b));
      } catch {}
    }
    if (was != null && was <= s) return { was };
    if (world) world[n] = s;
    void ask({ level: n, time: s });
    fresh = n;
    return { was, win: true };
  };
  const board = () => {
    LV.forEach(({ name: n }, i) => {
      const s = record(n);
      rows[i].className = `${s ? "set" : ""} ${fresh === n ? "new" : ""}`.trim();
      rows[i].textContent = s ? s.toFixed(1) + " seconds" : bugHunt.nobody;
    });
  };
  const hud = () => {
    $("#tok").textContent = String(total - dots.size);
    $("#tot").textContent = String(total);
    $("#tim").textContent = time.toFixed(1);
    $("#bst").textContent = record(LV[lv].name)?.toFixed(1) ?? "none";
  };
  const roasts = bugHunt.roasts;
  let roast = (Math.random() * roasts.length) | 0;
  const tell = (s: State, t: string, p: string, b: string) => {
    state = s;
    $("#sayt").textContent = t;
    $("#sayp").textContent = p;
    go.textContent = b;
    say.className = "say " + s;
    $(".bits").innerHTML =
      s === "won" && !still
        ? Array.from(
            { length: 42 },
            () =>
              `<i style="left:${Math.random() * 100}%;--dx:${(Math.random() * 160 - 80) | 0}px;--dl:${(Math.random() * 0.7).toFixed(2)}s"></i>`,
          ).join("")
        : "";
  };
  const over = () => {
    const n = dots.size;
    track("bug_hunt_lose", { level: LV[lv].name });
    roast = (roast + 1) % roasts.length;
    tell(
      "lost",
      "Game over",
      (n < 9 ? `So close. ${n} coin${n > 1 ? "s" : ""} left. ` : `You lasted ${time.toFixed(1)} seconds. `) +
        roasts[roast],
      "Play again",
    );
  };
  const clear = () => {
    const r = save(),
      s = time.toFixed(1);
    track("bug_hunt_win", { level: LV[lv].name, seconds: +s });
    board();
    const how = r.win
      ? r.was != null
        ? `${s} seconds. The old record was ${r.was.toFixed(1)}.`
        : `${s} seconds, the quickest so far.`
      : `${s} seconds. The record is still ${r.was!.toFixed(1)}.`;
    tell(
      "won",
      r.win && lv < 2 ? "New record" : lv < 2 ? "Bug free" : "You win",
      how + (lv < 2 ? " His faster cousin is next." : " You’re rich. Go to sleep."),
      lv < 2 ? "Next level" : "Play again",
    );
  };
  const level = (i: number) => {
    lv = i;
    $(".hud .seg").style.setProperty("--l", String(i));
    seg.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
    build();
    tell(
      "ready",
      bugHunt.start[i].title,
      bugHunt.start[i].text(total),
      bugHunt.run,
    );
    fresh = null;
    board();
    draw(0);
    chase();
  };
  const start = () => {
    if (state === "won") return level(lv < 2 ? lv + 1 : 0);
    if (state !== "ready") build();
    state = "play";
    track("bug_hunt_play", { level: LV[lv].name });
    say.classList.add("off");
    prev = performance.now();
    frames.next(loop);
  };
  const field = () => {
    const d = new Map([[me.ty * C + me.tx, 0]]),
      q: Vec[] = [[me.tx, me.ty]];
    for (const [x, y] of q)
      for (const [a, b] of DIR) {
        const k = (y + b) * C + x + a;
        if (open(x + a, y + b) && !d.has(k)) {
          d.set(k, d.get(y * C + x)! + 1);
          q.push([x + a, y + b]);
        }
      }
    return d;
  };
  const aim = (e: Walker, d: Vec) => {
    e.d = d;
    e.tx = e.x + d[0];
    e.ty = e.y + d[1];
  };
  const moveMe = (dt: number) => {
    const m = me,
      moving = m.tx !== m.x || m.ty !== m.y;
    if (want && moving && want[0] === -m.d[0] && want[1] === -m.d[1]) {
      [m.x, m.tx] = [m.tx, m.x];
      [m.y, m.ty] = [m.ty, m.y];
      m.p = 1 - m.p;
      m.d = want;
    }
    let left = dt * 6.2;
    while (left > 0) {
      if (m.tx === m.x && m.ty === m.y) {
        if (want && open(m.x + want[0], m.y + want[1])) aim(m, want);
        else if (m.go && open(m.x + m.d[0], m.y + m.d[1])) aim(m, m.d);
        else {
          m.go = false;
          return;
        }
        m.go = true;
        m.p = 0;
      }
      const s = Math.min(left, 1 - m.p);
      m.p += s;
      left -= s;
      if (m.p >= 0.999) {
        m.x = m.tx;
        m.y = m.ty;
        m.p = 0;
        if (dots.delete(m.y * C + m.x)) {
          if (!dots.size) {
            hud();
            clear();
          }
        }
      }
    }
  };
  const moveBad = (dt: number) => {
    const m = bad;
    let left = dt * LV[lv].speed;
    while (left > 0) {
      if (m.tx === m.x && m.ty === m.y) {
        const f = field(),
          n = DIR.filter(([a, b]) => open(m.x + a, m.y + b)),
          fw = n.filter(([a, b]) => a !== -m.d[0] || b !== -m.d[1]);
        const pool = fw.length ? fw : n;
        aim(
          m,
          Math.random() < LV[lv].miss
            ? pool[(Math.random() * pool.length) | 0]
            : n.reduce((p, c) =>
                (f.get((m.y + c[1]) * C + m.x + c[0]) ?? 99) < (f.get((m.y + p[1]) * C + m.x + p[0]) ?? 99)
                  ? c
                  : p,
              ),
        );
        m.p = 0;
      }
      const s = Math.min(left, 1 - m.p);
      m.p += s;
      left -= s;
      if (m.p >= 0.999) {
        m.x = m.tx;
        m.y = m.ty;
        m.p = 0;
      }
    }
  };
  const at = (e: Walker): Vec => [e.x + (e.tx - e.x) * e.p, e.y + (e.ty - e.y) * e.p];
  let hitAt = 0;
  const rooms = new Map<string, HTMLCanvasElement>(),
    room = (u: number, k: number) => {
      const id = lv + "|" + Math.round(u * k * 10);
      if (!rooms.has(id)) {
        if (rooms.size > 8) rooms.clear();
        const v = document.createElement("canvas"),
          z = u * k;
        v.width = Math.round(z * C);
        v.height = Math.round(z * R);
        const c = v.getContext("2d")!;
        c.setTransform(z, 0, 0, z, z / 2, z / 2);
        shell(c, INK.light);
        parts(wall).forEach((g) => thing(c, INK.light, g));
        rooms.set(id, v);
      }
      return rooms.get(id)!;
    };
  const draw = (t: number) => {
    const w = cv.clientWidth;
    if (!w) return;
    const k = Math.min(devicePixelRatio || 1, 2),
      u = w / C;
    if (cv.width !== Math.round(w * k)) {
      cv.width = Math.round(w * k);
      cv.height = Math.round(u * R * k);
    }
    cv.style.height = u * R + "px";
    cx.setTransform(k * u, 0, 0, k * u, (k * u) / 2, (k * u) / 2);
    cx.clearRect(-1, -1, C + 2, R + 2);
    cx.drawImage(room(u, k), -0.5, -0.5, C, R);
    if (past.length > 1) trail(cx, past, 1, "#ffffff", css("--pop"));
    dots.forEach((d) => {
      const x = d % C,
        y = (d / C) | 0;
      coin(cx, x, y, u < 30 ? 0.19 : 0.155, still ? 0.42 : flip(t / 1000, x + y));
    });
    const [a, b] = at(me),
      hit = state === "hit" ? Math.min(1, (t - hitAt) / 620) || 0.01 : 0;
    guy(cx, a, b, 1.16, { d: me.d, walk: state === "play" && me.go ? t / 62 : 0, hit });
    const [e, f] = at(bad);
    beast(
      cx,
      e,
      f,
      1.02,
      Math.atan2(bad.d[1], bad.d[0]),
      "#121211",
      "#fff",
      state === "play" ? Math.sin(t / 45) * 3 : hit ? Math.sin(t / 30) * 3 : 0,
      "#fff",
    );
  };
  const loop = (t: number): void => {
    if (state === "hit") {
      draw(t);
      if (t - hitAt > 820) return over();
      return frames.next(loop);
    }
    if (state !== "play") return;
    const dt = Math.min(t - prev, 50) / 1000;
    prev = t;
    time += dt;
    moveMe(dt);
    {
      const [x, y] = at(me),
        l = past[past.length - 1];
      if (!l || Math.hypot(x - l[0], y - l[1]) > 0.05) past.push([x, y]);
      else if (!me.go) past.shift();
      while (past.length > 34) past.shift();
    }
    if (state === "play") moveBad(dt);
    const [a, b] = at(me),
      [c, d] = at(bad);
    if (state === "play" && Math.hypot(a - c, b - d) < 0.62) {
      state = "hit";
      hitAt = t;
      if (still) return over();
    }
    hud();
    draw(t);
    frames.next(loop);
  };
  // start screen: me running at the coins, the bug running at me
  const vs = $<HTMLCanvasElement>("#vs"),
    vx = vs.getContext("2d")!;
  let chasing = false;
  const pose = (t: number) => {
    const w = vs.clientWidth,
      H = 96,
      k = Math.min(devicePixelRatio || 1, 2);
    if (!w) return;
    if (vs.width !== Math.round(w * k)) {
      vs.width = Math.round(w * k);
      vs.height = H * k;
    }
    vx.setTransform(k, 0, 0, k, 0, 0);
    vx.clearRect(0, 0, w, H);
    const sp = 46,
      off = (t * 0.075) % sp,
      mx = w * 0.56;
    for (let x = w + sp - off; x > mx + 42; x -= sp)
      coin(vx, x, 50, 11, flip(t / 1000, Math.round((x + off) / sp) * 3));
    guy(vx, mx, 50, 78, { walk: t / 110 });
    beast(vx, w * 0.2 + Math.sin(t / 420) * w * 0.05, 54, 70, 0, css("--ink"), "#fff", Math.sin(t / 50) * 3);
  };
  const chase = () => {
    pose(900);
    if (chasing || still) return;
    chasing = true;
    const run = (t: number) => {
      if (state !== "ready") {
        chasing = false;
        return;
      }
      pose(t);
      frames.next(run);
    };
    frames.next(run);
  };
  $("#go").addEventListener("click", start, { signal });
  seg.forEach((b, i) => b.addEventListener("click", () => level(i), { signal }));
  const keys: Record<string, Vec> = {
    arrowup: [0, -1],
    w: [0, -1],
    arrowdown: [0, 1],
    s: [0, 1],
    arrowleft: [-1, 0],
    a: [-1, 0],
    arrowright: [1, 0],
    d: [1, 0],
  };
  const onKey = (e: KeyboardEvent) => {
    const k = keys[e.key.toLowerCase()];
    if (!k || state !== "play" || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    want = k;
  };
  addEventListener("keydown", onKey, { signal });
  root.querySelectorAll<HTMLElement>(".pad button").forEach((b) =>
    b.addEventListener("pointerdown", () => (want = b.dataset.d!.split(",").map(Number) as Vec), { signal }),
  );
  let sx: number | null = null,
    sy = 0;
  cv.addEventListener("pointerdown", (e) => {
    sx = e.clientX;
    sy = e.clientY;
  }, { signal });
  cv.addEventListener("pointermove", (e) => {
    if (sx == null) return;
    const x = e.clientX - sx,
      y = e.clientY - sy;
    if (Math.hypot(x, y) < 18) return;
    want = Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
    sx = e.clientX;
    sy = e.clientY;
  }, { signal });
  ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => (sx = null), { signal }));
  const size = new ResizeObserver(() => draw(0));
  size.observe(cv);
  level(0);
  // a record set in this browser before records were shared still counts
  void ask().then(() => {
    const mine = best();
    for (const { name: n } of LV)
      if (world && mine[n] && !(world[n] <= mine[n].time)) void ask({ level: n, time: mine[n].time });
  });

  return () => {
    off.abort();
    frames.stop();
    size.disconnect();
  };
}
