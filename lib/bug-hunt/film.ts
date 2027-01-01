import { createFrames, prefersStill } from "@/lib/frames";
import { C, DEN, DIR, HOME, INK, LV, R, parts, shell, thing, type Piece, type Room, type Vec } from "./room";
import { beast, coin, css, flip, guy, trail } from "./sketch";

type Walker = { x: number; y: number; tx: number; ty: number; p: number; d: Vec };
/** Me x, me y, bug x, bug y, the angle of the bug, my direction. */
type Step = [number, number, number, number, number, Vec];
type Times = Record<"wall" | "dot" | "bug" | "me" | "play" | "end" | "sun" | "day" | "sleep" | "stop", number>;
type Theme = Record<"bg" | "fg" | "me" | "eye", string> & { room: Room };
type Film = {
  w: number;
  parts: Piece[];
  dots: number[][];
  ate: Map<number, number>;
  path: Step[];
  T: Times;
  key: (x: number, y: number) => number;
};

const ez = (x: number) => 1 - (1 - Math.max(0, Math.min(1, x))) ** 4,
  lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// where the film stopped, so coming back from /play does not start it over
const tape = { ft: 0, done: false };

/** Plays the night once on `nc`. Returns a function that stops it. */
export function startNightFilm(nc: HTMLCanvasElement) {
  const still = prefersStill(),
    frames = createFrames();
  let live = true;
  // the night film: planned once, then drawn as a function of time
  const nx = nc.getContext("2d")!,
    nap = 3.4;
  let film: Film | null = null,
    ft = 0,
    fl = 0,
    fon = false;
  const rooms = new Map<Theme, HTMLCanvasElement>();
  const shoot = () => {
    const w = nc.clientWidth,
      W = LV[0].map,
      ok = (x: number, y: number) => !W[y]?.[x] && W[y] !== undefined && x >= 0 && x < C,
      key = (x: number, y: number) => y * C + x;
    const dots: number[][] = [],
      ate = new Map<number, number>(),
      path: Step[] = [];
    for (let y = 0; y < R; y++)
      for (let x = 0; x < C; x++) {
        if (!W[y][x] && (x !== HOME[0] || y !== HOME[1]))
          dots.push([x, y, Math.hypot(x - C / 2, (y - R / 2) * 1.6) / C]);
      }
    const flow = (x: number, y: number, bar?: (k: number) => boolean) => {
      const d = new Map([[key(x, y), 0]]),
        from = new Map<number, [number, number, Vec]>(),
        q: Vec[] = [[x, y]];
      for (const [a, b] of q)
        for (const v of DIR) {
          const c = a + v[0],
            e = b + v[1],
            k = key(c, e);
          if (!ok(c, e) || d.has(k) || bar?.(k)) continue;
          d.set(k, d.get(key(a, b))! + 1);
          from.set(k, [a, b, v]);
          q.push([c, e]);
        }
      return { d, from, q };
    };
    const left = new Set(dots.map(([x, y]) => key(x, y))),
      mk = (x: number, y: number, d: Vec): Walker => ({ x, y, tx: x, ty: y, p: 0, d }),
      me = mk(...HOME, [1, 0]),
      bug = mk(...DEN, [-1, 0]),
      pos = (e: Walker): Vec => [lerp(e.x, e.tx, e.p), lerp(e.y, e.ty, e.p)];
    const go = (e: Walker, n: number, pick: () => Vec, arrive?: () => void) => {
      while (n > 0) {
        if (e.x === e.tx && e.y === e.ty) {
          e.d = pick();
          e.tx = e.x + e.d[0];
          e.ty = e.y + e.d[1];
          e.p = 0;
        }
        const q = Math.min(n, 1 - e.p);
        e.p += q;
        n -= q;
        if (e.p > 0.999) {
          e.x = e.tx;
          e.y = e.ty;
          e.p = 0;
          arrive?.();
        }
      }
    };
    for (let t = 0; t < 15; t += 1 / 60) {
      // the player gets tired near the morning, the bug does not
      go(
        me,
        (t < 6 ? 5.4 : Math.max(2.2, 5.4 - (t - 6) * 1.1)) / 60,
        () => {
          const f = flow(bug.tx, bug.ty).d,
            n = DIR.filter((v) => ok(me.x + v[0], me.y + v[1])),
            safe = flow(me.x, me.y, (k) => (f.get(k) ?? 9) < 4);
          const hit = safe.q.find(([x, y]) => left.has(key(x, y)));
          if (hit && (hit[0] !== me.x || hit[1] !== me.y)) {
            let c: Vec = hit,
              v: Vec = me.d;
            while (c[0] !== me.x || c[1] !== me.y) {
              const p = safe.from.get(key(c[0], c[1]))!;
              v = p[2];
              c = [p[0], p[1]];
            }
            return v;
          }
          return n.reduce((p, c) =>
            (f.get(key(me.x + c[0], me.y + c[1])) ?? 0) > (f.get(key(me.x + p[0], me.y + p[1])) ?? 0) ? c : p,
          );
        },
        () => {
          const k = key(me.x, me.y);
          if (left.delete(k)) ate.set(k, t);
        },
      );
      go(bug, (3.3 + t * 0.28) / 60, () => {
        const f = flow(me.tx, me.ty).d;
        return DIR.filter((v) => ok(bug.x + v[0], bug.y + v[1])).reduce((p, c) =>
          (f.get(key(bug.x + c[0], bug.y + c[1])) ?? 99) < (f.get(key(bug.x + p[0], bug.y + p[1])) ?? 99)
            ? c
            : p,
        );
      });
      const a = pos(me),
        b = pos(bug);
      path.push([...a, ...b, Math.atan2(bug.d[1], bug.d[0]), me.d]);
      if (t > 2 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.6) break;
    }
    const play = path.length / 60,
      T: Times = { wall: 0.7, dot: 3.5, bug: 4.5, me: 5.6, play: 7, end: 0, sun: 0, day: 0, sleep: 0, stop: 0 };
    T.end = T.play + play;
    T.sun = T.play + play * 0.34;
    T.day = T.play + play * 0.64;
    T.sleep = T.end + nap;
    T.stop = T.sleep + 1.4;
    film = { w, parts: parts(W).sort((a, b) => a.x + a.w / 2 - b.x - b.w / 2), dots, ate, path, T, key };
    ft = 0;
  };
  const themes = {
    night: { bg: "--ink", fg: "#fff", me: "--pop", eye: "--ink" },
    dawn: { bg: "--pop", fg: "--ink", me: "#fff", eye: "--pop" },
    day: { bg: "--surface", fg: "--ink", me: "--pop", eye: "#fff" },
  };
  const look = (k: keyof typeof themes, room: Room): Theme => {
    const v = (n: string) => (n[0] === "-" ? css(n) : n),
      o = themes[k];
    return { bg: v(o.bg), fg: v(o.fg), me: v(o.me), eye: v(o.eye), room };
  };
  const ink = { night: look("night", INK.dark), dawn: look("dawn", INK.dawn), day: look("day", INK.light) };
  const shot = (t: number) => {
    const f = film;
    if (!f) return;
    const { w, T } = f,
      c = nx,
      wide = w >= 600,
      pad = wide ? 28 : 14,
      head = wide ? 0 : 50,
      mw = wide ? Math.min(w * 0.62, 640) : w - pad * 2,
      u = mw / C,
      ox = w - pad - mw,
      oy = pad + head,
      H = oy + u * R + pad,
      k = Math.min(devicePixelRatio || 1, 2);
    if (nc.width !== Math.round(w * k) || nc.height !== Math.round(H * k)) {
      nc.width = Math.round(w * k);
      nc.height = Math.round(H * k);
      nc.style.height = H + "px";
      rooms.clear();
    }
    c.setTransform(k, 0, 0, k, 0, 0);
    const mins = Math.round((Math.min(1, t / T.end) * 720) / 5) * 5 + 1260,
      hr = Math.floor(mins / 60) % 24,
      clock = `${hr % 12 || 12}:${String(mins % 60).padStart(2, "0")} ${hr < 12 ? "AM" : "PM"}`;
    const note =
      t < T.wall
        ? "just one small idea"
        : t < T.dot
          ? "okay, my room is the map"
          : t < T.bug
            ? "coins, obviously"
            : t < T.me
              ? "added a bug. on purpose."
              : t < T.play
                ? "and that’s me"
                : t < T.sun
                  ? "it works?!"
                  : t < T.day
                    ? "wait, is that the sun"
                    : t < T.end
                      ? "one more try"
                      : t < T.sleep
                        ? "worth it"
                        : "fine, now I sleep";
    const top = (o: Theme, slim?: boolean) => {
      c.fillStyle = o.fg;
      c.textAlign = "left";
      if (wide && !slim) {
        const s = Math.min(58, w * 0.066);
        c.textBaseline = "alphabetic";
        c.font = `500 ${s}px Onest`;
        const [a, b] = clock.split(" ");
        c.fillText(a, pad + 2, H / 2 - s * 0.1);
        c.font = `500 ${s * 0.36}px Onest`;
        c.fillText(b, pad + 4, H / 2 + s * 0.42);
        c.font = "34px Reenie";
        let line = "",
          y = H / 2 + s * 0.42 + 48;
        for (const word of note.split(" ")) {
          if (line && c.measureText(line + word).width > ox - pad - 14) {
            c.fillText(line, pad + 3, y);
            y += 31;
            line = "";
          }
          line += word + " ";
        }
        c.fillText(line, pad + 3, y);
        return;
      }
      c.textBaseline = "middle";
      c.font = `500 ${w < 560 ? 18 : 24}px Onest`;
      c.fillText(clock, pad + 2, pad + 16);
      c.textAlign = "right";
      c.font = `${w < 560 ? 23 : 32}px Reenie`;
      c.fillText(note, w - pad - 2, pad + 18);
    };
    const P = f.path,
      i = Math.max(0, Math.min(P.length - 1, Math.floor((t - T.play) * 60))),
      [mx, my, bx, by, ba, md] = P[i],
      X = (v: number) => ox + u * (v + 0.5),
      Y = (v: number) => oy + u * (v + 0.5);
    const room = (o: Theme) => {
      let pic = rooms.get(o);
      if (!pic) {
        pic = document.createElement("canvas");
        pic.width = nc.width;
        pic.height = nc.height;
        const r = pic.getContext("2d")!;
        r.setTransform(k * u, 0, 0, k * u, k * X(0), k * Y(0));
        shell(r, o.room);
        f.parts.forEach((g) => thing(r, o.room, g));
        rooms.set(o, pic);
      }
      return pic;
    };
    // the morning rooms are painted ahead, while nothing much moves, so the sunrise does not hitch
    if (t > T.bug) room(ink.dawn);
    if (t > T.me) room(ink.day);
    const scene = (o: Theme) => {
      c.fillStyle = o.bg;
      c.fillRect(0, 0, w, H);
      top(o);
      // once the room is built it never changes, so from then on one finished picture of it is enough
      if (t >= T.dot) c.drawImage(room(o), 0, 0, w, H);
      else {
        const q = ez((t - T.wall) / 0.9);
        if (q > 0) {
          c.save();
          c.beginPath();
          c.rect(ox, oy - u * 0.3, mw * q, u * (R + 0.6));
          c.clip();
          c.translate(X(0), Y(0));
          c.scale(u, u);
          shell(c, o.room);
          c.restore();
        }
        f.parts.forEach((g, n) => {
          const e = (t - T.wall - 0.45 - (n * (T.dot - T.wall - 1)) / f.parts.length) / 0.5;
          if (e <= 0) return;
          const z = e < 1 ? 1 - Math.cos(e * 7) * Math.exp(-e * 4.5) : 1;
          c.save();
          c.translate(X(0), Y(0));
          c.scale(u, u);
          thing(c, o.room, g, z);
          c.restore();
        });
      }
      for (const [a, b, s] of f.dots) {
        const q = ez((t - T.dot - s * 0.7) / 0.4),
          g = f.ate.get(f.key(a, b));
        if (q <= 0) continue;
        const z = g !== undefined && t > T.play + g ? 1 - ez((t - T.play - g) / 0.18) : q;
        if (z > 0.01)
          coin(
            c,
            X(a),
            Y(b),
            u * (u < 30 ? 0.19 : 0.155) * z,
            flip(t, a + b),
            o === ink.dawn ? "#ffffff" : "#ff9d57",
          );
      }
      const bq = ez((t - T.bug) / 0.6);
      if (bq > 0)
        beast(
          c,
          X(bx),
          Y(by),
          u * lerp(2.6, 1.02, bq) * Math.min(1, bq * 3),
          ba,
          o.fg,
          o.eye,
          t > T.play || t < T.bug + 0.9 ? Math.sin(t * 22) * 3 : 0,
        );
      const mq = (t - T.me) / 0.6;
      if (t > T.sleep) {
        guy(c, X(9.15), Y(2.5), u * 1.12, { d: [0, 0] });
        c.fillStyle = o.fg;
        c.textAlign = "left";
        c.textBaseline = "alphabetic";
        [
          [0.62, -0.42, 0.62],
          [0.98, -0.74, 0.5],
        ].forEach(([a, b, z]) => {
          c.font = `${u * z}px Reenie`;
          c.fillText("z", X(9.15 + a), Y(2.5 + b));
        });
      } else if (mq > 0) {
        const pop = mq < 1 ? 1 - Math.cos(mq * 9) * Math.exp(-mq * 5) : 1;
        if (t > T.play && t < T.end)
          trail(
            c,
            P.slice(Math.max(0, i - 26), i + 1).map((q) => [X(q[0]), Y(q[1])]),
            u,
            o.bg,
            o.me,
          );
        guy(c, X(mx), Y(my), u * 1.2 * pop, {
          d: t > T.play ? md : [1, 0],
          walk: t > T.play && t < T.end ? t * 13 : 0,
          hit: t > T.end ? ez((t - T.end) / 0.5) : 0,
        });
      }
    };
    const flood = (x: number, y: number, q: number, fn: () => void) => {
      if (q <= 0) return;
      const r = Math.hypot(Math.max(x, w - x), Math.max(y, H - y)) * q;
      c.save();
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.clip();
      fn();
      c.restore();
    };
    const day = t >= T.day + 1.5,
      sun = t >= T.sun + 1.5;
    if (!day) {
      if (!sun) scene(ink.night);
      if (t > T.sun) flood(w * 0.86, H, ez((t - T.sun) / 1.5), () => scene(ink.dawn));
      if (t > T.day) flood(w * 0.86, H, ez((t - T.day) / 1.5), () => scene(ink.day));
    } else scene(ink.day);
    // gotcha
    const g = t - T.end - 0.55;
    if (g > 0)
      flood(X(bx), Y(by), ez(g / 1), () => {
        const o = ink.dawn;
        c.fillStyle = o.bg;
        c.fillRect(0, 0, w, H);
        top(o, true);
        const s = Math.min(w * 0.15, 138),
          word = "Gotcha";
        c.font = `600 ${s}px Onest`;
        c.textBaseline = "alphabetic";
        c.textAlign = "left";
        const step = [...word].map((_, n) => c.measureText(word.slice(0, n)).width * 0.955),
          len = c.measureText(word).width * 0.955,
          bw = s * 1.25,
          x0 = (w - len - bw - s * 0.2) / 2,
          y0 = H / 2 + s * 0.42,
          q = ez((g - 0.1) / 0.8);
        beast(
          c,
          lerp(X(bx), x0 + bw / 2, q),
          lerp(Y(by), y0 - s * 0.34, q),
          lerp(u, bw, q),
          lerp(ba, 0, q),
          o.fg,
          o.bg,
          Math.sin(t * (g > 1 ? 9 : 22)) * 3,
        );
        c.save();
        c.beginPath();
        c.rect(0, y0 - s * 0.95, w, s * 1.25);
        c.clip();
        c.fillStyle = o.fg;
        [...word].forEach((l, n) =>
          c.fillText(l, x0 + bw + s * 0.2 + step[n], y0 + s * 1.3 * (1 - ez((g - 0.3 - n * 0.055) / 0.6))),
        );
        c.restore();
      });
    if (t > T.sleep) flood(X(9.1), Y(2.5), ez((t - T.sleep) / 1.3), () => scene(ink.day));
  };
  let done = tape.done,
    first = true;
  const reel = (n: number): void => {
    if (!fon || !film) return;
    // fast screens do not need every frame of the film, and the page scrolls smoother without them
    if (n - fl < 10) return frames.next(reel);
    ft += Math.min(n - fl, 50) / 1000;
    fl = n;
    if (ft >= film.T.stop) {
      done = true;
      fon = false;
      return shot(film.T.stop);
    }
    shot(ft);
    frames.next(reel);
  };
  const cut = new ResizeObserver(() => {
    if (!nc.clientWidth || film?.w === nc.clientWidth) return;
    shoot();
    if (!film) return;
    if (first) ft = tape.ft;
    first = false;
    if (still) ft = film.T.day + 1.6;
    if (done) ft = film.T.stop;
    shot(ft);
  });
  cut.observe(nc);
  document.fonts?.ready.then(() => live && film && shot(ft));
  const seen = new IntersectionObserver(
    ([e]) => {
      if (still || done) return;
      const was = fon;
      fon = e.isIntersecting && !!film;
      if (fon && !was) {
        fl = performance.now();
        frames.next(reel);
      }
    },
    { threshold: 0.35 },
  );
  seen.observe(nc);

  return () => {
    live = false;
    tape.ft = ft;
    tape.done = done;
    frames.stop();
    cut.disconnect();
    seen.disconnect();
  };
}
