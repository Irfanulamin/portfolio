import type { Ctx, Vec } from "./room";

/** Reads a color token such as --pop. */
export const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

// a coin in the same ink: black line, orange face, one shine, and it turns now and then
export const flip = (t: number, n: number) => {
    const q = (((t * 0.11 - n * 0.018) % 1) + 1) % 1,
      e = q < 0.1 ? q / 0.1 : 0;
    return 0.42 + e * e * (3 - 2 * e) * Math.PI * 2;
  },
  coin = (
    c: Ctx,
    x: number,
    y: number,
    r: number,
    a: number,
    face = "#ff9d57",
    ink = face === "#ffffff" ? "#b85c1e" : "#c9651f",
  ) => {
    const co = Math.cos(a),
      w = Math.max(0.06, Math.abs(co)) * r,
      d = r * 0.2 * Math.sin(a) * (co < 0 ? -1 : 1),
      el = (X: number, k = 1) => {
        c.beginPath();
        c.ellipse(X, y, w * k, r * k, 0, 0, 7);
      };
    c.fillStyle = c.strokeStyle = ink;
    c.lineWidth = r * 0.26;
    el(x - d);
    c.fill();
    c.stroke();
    el(x + d);
    c.stroke();
    c.fillStyle = face;
    el(x + d);
    c.fill();
    if (w > r * 0.5) {
      c.lineCap = "round";
      c.strokeStyle = ink;
      c.lineWidth = r * 0.17;
      c.beginPath();
      c.moveTo(x + d, y - r * 0.36);
      c.lineTo(x + d, y + r * 0.36);
      c.stroke();
      c.strokeStyle = "#fff";
      c.lineWidth = r * 0.17;
      c.beginPath();
      c.ellipse(x + d, y, w * 0.66, r * 0.66, 0, 3.5, 4.4);
      c.stroke();
    }
  };
const tint = (a: string, b: string, q: number) => {
  const p = (s: string) =>
      (s.length === 4 ? [1, 2, 3].map((i) => s[i] + s[i]) : [1, 3, 5].map((i) => s.slice(i, i + 2))).map(
        (x) => parseInt(x, 16),
      ),
    m = p(a),
    n = p(b);
  return `rgb(${m.map((v, i) => Math.round(v + (n[i] - v) * q))})`;
};
// trail: a soft line that fades into the background
export const trail = (c: Ctx, pts: number[][], u: number, bg: string, col: string) => {
  pts.forEach(([x, y], i) => {
    const q = (i + 1) / pts.length;
    c.fillStyle = tint(bg, col, q * q * 0.9);
    c.beginPath();
    c.arc(x, y, u * 0.17 * (0.3 + 0.7 * q), 0, 7);
    c.fill();
  });
};
// me, drawn from my photo
// four takes on one head, all on a 100 x 100 grid: parted hair that falls to the left, half-rim glasses, soft jaw
// made on first use, because Path2D does not exist on the server
const Q = (s: string) => new Path2D(s),
  makeHead = () => ({
    face: Q("M24 42C22 60 27 74 38 81C47 86.500 57 86.500 66 81C76 74 80 60 78 42V30H24Z"),
    ear: Q("M25 50C19 46 15 50 16 57C17 64 22 67 27 65Z"),
    ear2: Q("M77 50C83 46 86 50 85 57C84 63 80 66 76 64Z"),
    back: Q("M22 54C14 40 16 23 28 15C41 6 64 6 75 16C86 26 86 42 80 54L76 46L26 46Z"),
    left: Q(
      "M60 15C44 7 27 13 20 27C15 38 17 50 23 59C24 54 25 51 27 49C32 53 40 53 47 49C44 48 43 47 42 46C51 42 58 33 60 21Z",
    ),
    right: Q(
      "M58 15C70 9 82 19 84 32C86 43 83 51 79 57C79 51 77 47 74 44C72 47 69 48 66 47C68 45 68 43 67 41C61 36 58 28 58 19Z",
    ),
    st1: Q("M54 17C42 17 31 25 26 41"),
    st2: Q("M57 21C50 32 42 39 32 44"),
    st3: Q("M65 19C72 23 77 31 77 40"),
  });
let H: ReturnType<typeof makeHead>;
const specs = (c: Ctx, ink: string, t: number, fill?: string) => {
  for (const [x, y, w] of [
    [29, 54, 20],
    [54, 54, 20],
  ]) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + w, y);
    c.lineTo(x + w - 1.5, y + 8);
    c.quadraticCurveTo(x + w - 2.5, y + 10.5, x + w - 5, y + 10.5);
    c.lineTo(x + 5, y + 10.5);
    c.quadraticCurveTo(x + 2.5, y + 10.5, x + 1.5, y + 8);
    c.closePath();
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    c.strokeStyle = ink;
    c.lineWidth = t * 0.62;
    c.stroke();
    c.lineWidth = t * 1.5;
    c.beginPath();
    c.moveTo(x - 0.5, y);
    c.lineTo(x + w + 0.5, y);
    c.stroke();
  }
  c.lineWidth = t;
  c.beginPath();
  c.moveTo(49, 56.5);
  c.quadraticCurveTo(51.5, 54.5, 54, 56.5);
  c.moveTo(29, 55);
  c.lineTo(23, 53.5);
  c.moveTo(74, 55);
  c.lineTo(79, 53.5);
  c.stroke();
};
type Look = { d?: Vec; bob?: number; edge?: string };
const head = (c: Ctx, x: number, y: number, s: number, kind: string, o: Look = {}) => {
  H ??= makeHead();
  const { d = [0, 0], bob = 0, edge = "#fff" } = o,
    ink = "#121211",
    sm = s < 70 ? 1.5 : 1,
    fx = d[0] * 3,
    fy = d[1] * 2;
  c.save();
  c.translate(x, y + bob * s * 0.04);
  c.scale(s / 100, s / 100);
  c.rotate(d[0] * 0.06);
  c.translate(-50, -48);
  c.lineCap = c.lineJoin = "round";
  const all = ["back", "left", "right", "face", "ear", "ear2"] as const;
  if (edge) {
    c.strokeStyle = c.fillStyle = edge;
    c.lineWidth = s < 70 ? 13 : 9;
    all.forEach((k) => {
      if (kind !== "mark" || (k !== "ear" && k !== "ear2")) c.stroke(H[k]);
    });
    all.forEach((k) => c.fill(H[k]));
  }
  if (kind === "ink") {
    c.fillStyle = ink;
    c.fill(H.back);
    c.fillStyle = "#fff";
    (["ear", "ear2", "face"] as const).forEach((k) => c.fill(H[k]));
    c.strokeStyle = ink;
    c.lineWidth = 3 * sm;
    c.save();
    c.beginPath();
    c.rect(0, 46, 100, 60);
    c.clip();
    (["ear", "ear2"] as const).forEach((k) => c.stroke(H[k]));
    c.fillStyle = "#fff";
    c.fill(H.face);
    c.stroke(H.face);
    c.restore();
    c.fillStyle = ink;
    c.fill(H.left);
    c.fill(H.right);
    c.strokeStyle = "#fff";
    c.lineWidth = 2.4 * sm ** 0.5;
    c.stroke(H.st1);
    c.stroke(H.st2);
    c.stroke(H.st3);
    c.save();
    c.translate(fx, fy);
    specs(c, ink, 2.4 * sm, "#ff9d57");
    c.lineWidth = 2.6 * sm;
    c.beginPath();
    c.moveTo(46, 75);
    c.quadraticCurveTo(53, 79, 59, 74);
    c.stroke();
    c.restore();
  }
  c.restore();
};
export const guy = (
  c: Ctx,
  x: number,
  y: number,
  s: number,
  { d = [1, 0], walk = 0, hit = 0, edge = "#fff" }: { d?: Vec; walk?: number; hit?: number; edge?: string },
) => {
  c.save();
  c.translate(x, y + hit * s * 0.12);
  c.rotate(hit * 1.5);
  c.scale(1 + hit * 0.12, 1 - hit * 0.2);
  head(c, 0, 0, s, "ink", { d: hit ? [0, 0] : d, bob: -Math.abs(Math.sin(walk)), edge });
  c.restore();
};
export const beast = (
  c: Ctx,
  x: number,
  y: number,
  size: number,
  ang: number,
  fg: string,
  eye: string,
  j: number,
  edge?: string,
) => {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.scale(size / 40, size / 40);
  c.strokeStyle = c.fillStyle = fg;
  c.lineCap = "round";
  c.lineWidth = 2.6;
  c.beginPath();
  [
    [-8, -9],
    [0, -9],
    [8, -9],
  ].forEach(([a, b], i) => {
    const q = i % 2 ? -j : j;
    c.moveTo(a, b + 2);
    c.lineTo(a * 1.5 + q, -16);
    c.moveTo(a, 7);
    c.lineTo(a * 1.5 - q, 16);
  });
  c.stroke();
  c.beginPath();
  c.roundRect(-14, -9, 28, 18, 9);
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = 4;
    c.stroke();
  }
  c.fill();
  c.fillStyle = eye;
  c.beginPath();
  c.arc(6, -3.5, 2.2, 0, 7);
  c.arc(6, 3.5, 2.2, 0, 7);
  c.fill();
  c.restore();
};
