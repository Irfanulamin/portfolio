export type Vec = [number, number];
export type Ctx = CanvasRenderingContext2D;
export type Maze = boolean[][];
export type Level = { name: string; speed: number; miss: number; map: Maze };
export type Room = Record<"floor" | "plank" | "ink" | "fill" | "soft" | "white" | "acc", string>;
/** One piece of furniture: a group of wall cells that touch. */
export type Piece = {
  x: number;
  y: number;
  w: number;
  h: number;
  cells: Vec[];
  full: boolean;
  k: string;
  i: number;
};

// the three maps from the first version of the game
export const LV: Level[] = [
    {
      name: "Easy",
      speed: 3,
      miss: 0.34,
      map: "############### #......#......# #.####...####.# #.####...####.# #.....###.....# #.###.###.###.# #.....###.....# #.####...####.# #.####...####.# #......#......# ###############",
    },
    {
      name: "Medium",
      speed: 3.9,
      miss: 0.17,
      map: "############### #......#......# #.#.##.#.##.#.# #.#.........#.# #.#.#.###.#.#.# #...#..#..#...# #.#.#.###.#.#.# #.#.........#.# #.#.##.#.##.#.# #......#......# ###############",
    },
    {
      name: "Hard",
      speed: 4.8,
      miss: 0.06,
      map: "############### #.....#.#.....# #.###.#.#.###.# #...#.....#...# ##.#.#.#.#.#.## #......#......# ##.#.#.#.#.#.## #...#.....#...# #.###.#.#.###.# #.....#.#.....# ###############",
    },
  ].map((l) => ({ ...l, map: l.map.split(" ").map((r) => [...r].map((c) => c === "#")) }));
export const C = 15,
  R = 11,
  HOME: Vec = [1, 9],
  DEN: Vec = [7, 3],
  DIR: Vec[] = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

// the maze is my room at 3 AM: every wall is a piece of furniture, drawn in the same ink line as my face
export const INK: Record<"light" | "dark" | "dawn", Room> = {
  light: {
    floor: "#ffffff",
    plank: "#f8f7f4",
    ink: "#b9b7af",
    fill: "#faf9f7",
    soft: "#f1f0ec",
    white: "#ffffff",
    acc: "#f6eee6",
  },
  dark: {
    floor: "#121211",
    plank: "#161615",
    ink: "#5d5d58",
    fill: "#1a1a19",
    soft: "#232321",
    white: "#1e1e1c",
    acc: "#2b2521",
  },
  dawn: {
    floor: "#ff9d57",
    plank: "#fc9a54",
    ink: "#c76a28",
    fill: "#ffa562",
    soft: "#fa964e",
    white: "#ffab6c",
    acc: "#ffb47b",
  },
};
export const parts = (W: Maze): Piece[] => {
  const seen = new Set<number>(),
    out: Omit<Piece, "k" | "i">[] = [];
  for (let y = 1; y < R - 1; y++)
    for (let x = 1; x < C - 1; x++) {
      if (!W[y][x] || seen.has(y * C + x)) continue;
      const q: Vec[] = [[x, y]];
      seen.add(y * C + x);
      for (const [a, b] of q)
        for (const [i, j] of DIR) {
          const m = a + i,
            n = b + j;
          if (m > 0 && n > 0 && m < C - 1 && n < R - 1 && W[n][m] && !seen.has(n * C + m)) {
            seen.add(n * C + m);
            q.push([m, n]);
          }
        }
      const xs = q.map((v) => v[0]),
        ys = q.map((v) => v[1]),
        x0 = Math.min(...xs),
        y0 = Math.min(...ys),
        w = Math.max(...xs) - x0 + 1,
        h = Math.max(...ys) - y0 + 1;
      out.push({ x: x0, y: y0, w, h, cells: q, full: q.length === w * h });
    }
  const n: Record<string, number> = {};
  return out.map((o) => {
    const k = o.full ? [o.w, o.h].join("x") : "bend";
    n[k] = (n[k] ?? -1) + 1;
    return { ...o, k, i: n[k] };
  });
};
const pen = (c: Ctx, p: Room) => {
  const o = {
    ink: (w = 0.065) => {
      c.strokeStyle = p.ink;
      c.lineWidth = w * 0.78;
      c.stroke();
    },
    box: (x: number, y: number, w: number, h: number, r: number, f?: string | null, lw?: number) => {
      c.beginPath();
      c.roundRect(x, y, w, h, r);
      if (f) {
        c.fillStyle = f;
        c.fill();
      }
      o.ink(lw);
    },
    dot: (x: number, y: number, r: number, f?: string | null, lw?: number) => {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      if (f) {
        c.fillStyle = f;
        c.fill();
      }
      if (lw !== 0) o.ink(lw);
    },
    line: (pts: number[][], lw = 0.045) => {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      o.ink(lw);
    },
    turn: (x: number, y: number, a: number, f: () => void) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      f();
      c.restore();
    },
  };
  return o;
};
type Pen = ReturnType<typeof pen>;
const mugAt = (o: Pen, p: Room, x: number, y: number, r = 0.2) => {
  o.box(x + r * 0.7, y - r * 0.5, r * 0.85, r, r * 0.4, null, 0.05);
  o.dot(x, y, r, p.white, 0.055);
  o.dot(x, y, r * 0.6, p.acc, 0.035);
};
const THINGS: Record<string, (o: Pen, p: Room, w: number, h: number, c: Ctx) => void> = {
  desk(o, p, w, h) {
    o.box(0, 0, w, h, 0.14, p.fill);
    o.box(w / 2 - 0.85, 0.17, 1.7, 0.24, 0.08, p.soft, 0.055);
    o.line(
      [
        [w / 2 - 0.28, 0.52],
        [w / 2 + 0.28, 0.52],
      ],
      0.06,
    );
    o.box(w / 2 - 0.68, 0.76, 1.36, 0.52, 0.09, p.white, 0.055);
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 7; k++)
        if (!(i === 2 && k > 1 && k < 5))
          o.box(
            w / 2 - 0.6 + k * 0.175,
            0.84 + i * 0.135,
            0.11,
            0.07,
            0.02,
            i === 1 && k === 5 ? p.acc : p.ink,
            0.001,
          );
    o.line(
      [
        [w / 2 - 0.22, 1.14],
        [w / 2 + 0.2, 1.14],
      ],
      0.07,
    );
    o.box(w / 2 + 0.86, 0.86, 0.22, 0.34, 0.11, p.white, 0.05);
    mugAt(o, p, 0.44, 0.52);
    o.turn(w - 0.44, 0.5, 0.2, () => {
      o.box(-0.2, -0.26, 0.4, 0.52, 0.03, p.white, 0.05);
      o.line(
        [
          [-0.1, -0.1],
          [0.1, -0.1],
        ],
        0.035,
      );
      o.line(
        [
          [-0.1, 0.02],
          [0.1, 0.02],
        ],
        0.035,
      );
      o.line(
        [
          [-0.1, 0.14],
          [0.03, 0.14],
        ],
        0.035,
      );
    });
  },
  bed(o, p, w, h) {
    o.box(0, 0, w, h, 0.2, p.fill);
    o.box(0, 0, 0.26, h, 0.1, p.soft);
    o.box(0.4, 0.17, 0.66, 0.6, 0.16, p.white, 0.055);
    o.box(0.4, h - 0.77, 0.66, 0.6, 0.16, p.white, 0.055);
    o.box(1.28, 0, w - 1.28, h, 0.2, p.acc);
    o.box(1.28, 0, 0.36, h, 0.06, p.white, 0.055);
    o.line(
      [
        [2.1, 0.34],
        [2.5, 0.62],
      ],
      0.045,
    );
    o.line(
      [
        [2.3, 1.2],
        [2.9, 1.05],
      ],
      0.045,
    );
    o.line(
      [
        [3, 0.3],
        [3.2, 0.5],
      ],
      0.045,
    );
  },
  sofa(o, p, w, h) {
    o.box(0, 0, w, h, 0.28, p.soft);
    o.box(0.38, 0.44, (w - 0.76) / 2, h - 0.5, 0.14, p.white, 0.055);
    o.box(w / 2, 0.44, (w - 0.76) / 2, h - 0.5, 0.14, p.white, 0.055);
    o.line(
      [
        [0.38, 0.44],
        [w - 0.38, 0.44],
      ],
      0.05,
    );
    o.turn(0.86, 0.62, -0.25, () => o.box(-0.24, -0.24, 0.48, 0.48, 0.1, p.acc, 0.055));
    o.turn(2.65, 0.98, 0.3, () => {
      o.box(-0.34, -0.2, 0.68, 0.4, 0.19, p.ink, 0.05);
      [
        [-0.18, 0],
        [0.18, 0],
      ].forEach(([x, y]) => o.dot(x, y, 0.065, p.white, 0));
    });
  },
  pong(o, p, w, h) {
    o.box(0, 0, w, h, 0.07, p.fill);
    o.line(
      [
        [0.07, h / 2],
        [w - 0.07, h / 2],
      ],
      0.04,
    );
    o.line(
      [
        [w / 2, -0.09],
        [w / 2, h + 0.09],
      ],
      0.09,
    );
    o.dot(w / 2, -0.09, 0.07, p.ink, 0);
    o.dot(w / 2, h + 0.09, 0.07, p.ink, 0);
    o.turn(0.66, 0.56, -0.6, () => {
      o.box(-0.06, 0.16, 0.12, 0.34, 0.04, p.white, 0.045);
      o.dot(0, 0, 0.24, p.acc, 0.055);
    });
    o.turn(w - 0.66, 1.12, 2.4, () => {
      o.box(-0.06, 0.16, 0.12, 0.34, 0.04, p.white, 0.045);
      o.dot(0, 0, 0.24, p.soft, 0.055);
    });
    o.dot(1.34, 1.08, 0.075, p.white, 0.045);
  },
  pizza(o, p, w, h, c) {
    const r = w / 2;
    o.dot(r, r, r, p.fill);
    o.dot(r, r, r - 0.16, null, 0.035);
    o.turn(r - 0.14, r - 0.1, 0.12, () => {
      o.box(-0.72, -0.72, 1.44, 1.44, 0.06, p.white, 0.055);
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, 0.6, -0.55, Math.PI * 2 - 1.33);
      c.closePath();
      c.fillStyle = p.acc;
      c.fill();
      o.ink(0.06);
      for (let i = 1; i < 7; i++) {
        const a = -0.55 + i * 0.785;
        o.line(
          [
            [0, 0],
            [Math.cos(a) * 0.6, Math.sin(a) * 0.6],
          ],
          0.03,
        );
      }
      [
        [0.3, 0.02],
        [0.12, 0.32],
        [-0.2, 0.3],
        [-0.38, 0],
        [-0.24, -0.3],
        [0.06, -0.34],
        [0.36, 0.26],
      ].forEach(([x, y]) => o.dot(x, y, 0.06, p.ink, 0));
    });
    mugAt(o, p, r + 0.82, r + 0.42, 0.19);
    mugAt(o, p, r - 0.52, r + 0.98, 0.17);
  },
  books(o, p, w, h) {
    o.box(0, 0, w, h, 0.08, p.soft);
    let x = 0.12;
    [
      [0.2, 0],
      [0.15, 2],
      [0.24, 1],
      [0.17, 3],
      [0.2, 0],
      [0.14, 1],
      [0.22, 2],
      [0.18, 0],
    ].forEach(([b, k]) => {
      if (x + b < w - 0.5) o.box(x, 0.11, b, h - 0.22, 0.03, [p.white, p.acc, p.ink, p.fill][k], 0.045);
      x += b + 0.015;
    });
    o.turn(w - 0.34, h / 2, 0.28, () => o.box(-0.09, -0.2, 0.18, 0.42, 0.03, p.white, 0.045));
  },
  pad(o, p, w, h) {
    o.box(0, 0, w, h, 0.1, p.fill);
    o.box(0.12, 0.13, 0.66, h - 0.26, 0.05, p.soft, 0.05);
    o.line(
      [
        [0.24, h / 2],
        [0.52, h / 2],
      ],
      0.045,
    );
    o.dot(0.65, h / 2, 0.04, p.acc, 0.03);
    o.line(
      [
        [0.78, h / 2],
        [1.02, h * 0.3],
        [1.22, h * 0.62],
        [1.44, h / 2],
      ],
      0.04,
    );
    o.box(1.44, 0.13, 1.02, h - 0.26, 0.2, p.white, 0.055);
    o.line(
      [
        [1.64, h / 2],
        [1.84, h / 2],
      ],
      0.065,
    );
    o.line(
      [
        [1.74, h / 2 - 0.1],
        [1.74, h / 2 + 0.1],
      ],
      0.065,
    );
    o.dot(2.14, h / 2 + 0.07, 0.055, p.ink, 0);
    o.dot(2.28, h / 2 - 0.07, 0.055, p.acc, 0.03);
  },
  amp(o, p, w, h) {
    o.box(0, 0, w, h, 0.1, p.fill);
    [0.4, w - 0.4].forEach((x) => {
      o.dot(x, h / 2, 0.24, p.soft, 0.055);
      o.dot(x, h / 2, 0.09, p.ink, 0);
    });
    o.line(
      [
        [w / 2 - 0.09, h * 0.3],
        [w / 2 + 0.09, h * 0.3],
      ],
      0.045,
    );
    o.dot(w / 2, h * 0.62, 0.06, p.acc, 0.04);
  },
  keys(o, p, w, h) {
    o.box(0, 0, w, h, 0.1, p.soft);
    for (let i = 0; i < 3; i++)
      for (let k = 0; k < 7; k++) {
        if (i === 2 && k > 2 && k < 5) continue;
        const q = i === 2 && k === 2 ? 3 : 1;
        o.box(
          0.1 + k * 0.214,
          0.1 + i * 0.17,
          0.16 + (q - 1) * 0.214,
          0.12,
          0.03,
          i === 0 && k === 6 ? p.acc : p.white,
          0.03,
        );
      }
  },
  parcel(o, p, w, h) {
    o.box(0, 0, w, h, 0.05, p.fill);
    o.box(w / 2 - 0.14, 0, 0.28, h, 0.001, p.acc, 0.045);
    o.line(
      [
        [0.18, h - 0.2],
        [0.5, h - 0.2],
      ],
      0.04,
    );
    o.line(
      [
        [0.18, h - 0.32],
        [0.38, h - 0.32],
      ],
      0.04,
    );
  },
  chest(o, p, w, h) {
    o.box(0, 0, w, h, 0.06, p.fill);
    o.line(
      [
        [w / 2, 0],
        [w / 2, h],
      ],
      0.05,
    );
    o.box(w / 4 - 0.14, h / 2 - 0.05, 0.28, 0.1, 0.05, p.white, 0.04);
    o.box(w * 0.75 - 0.14, h / 2 - 0.05, 0.28, 0.1, 0.05, p.white, 0.04);
  },
  guitar(o, p, w, h) {
    const y = h / 2;
    o.box(0, 0, w, h, 0.3, p.soft);
    o.dot(0.5, y, 0.25, p.white, 0.055);
    o.dot(0.86, y, 0.19, p.white, 0.055);
    o.box(0.52, y - 0.15, 0.36, 0.3, 0.001, p.white, 0.0001);
    o.dot(0.66, y, 0.085, p.ink, 0);
    o.box(0.98, y - 0.055, 1.18, 0.11, 0.02, p.acc, 0.045);
    o.box(2.14, y - 0.12, 0.3, 0.24, 0.05, p.white, 0.05);
  },
  board(o, p, w, h) {
    o.box(0, 0, w, h, h / 2, p.fill);
    o.box(0.9, 0.0325, 0.88, h - 0.065, 0.001, p.acc, 0.045);
    [0.44, w - 0.44].forEach((x) => {
      o.dot(x - 0.1, h / 2 - 0.11, 0.04, p.ink, 0);
      o.dot(x + 0.1, h / 2 - 0.11, 0.04, p.ink, 0);
      o.dot(x - 0.1, h / 2 + 0.11, 0.04, p.ink, 0);
      o.dot(x + 0.1, h / 2 + 0.11, 0.04, p.ink, 0);
    });
  },
  plant(o, p, w, h, c) {
    const r = w / 2;
    for (let i = 0; i < 6; i++)
      o.turn(r, r, i * 1.047 + 0.3, () => {
        c.beginPath();
        c.ellipse(0.22, 0, 0.2, 0.1, 0, 0, 7);
        c.fillStyle = i % 2 ? p.white : p.soft;
        c.fill();
        o.ink(0.05);
      });
    o.dot(r, r, 0.1, p.acc, 0.05);
  },
  stool(o, p, w) {
    o.dot(w / 2, w / 2, w / 2, p.fill);
    o.dot(w / 2, w / 2, w / 2 - 0.13, p.white, 0.04);
  },
  cup(o, p, w) {
    o.dot(w / 2, w / 2, w / 2, p.soft);
    mugAt(o, p, w / 2 - 0.03, w / 2, 0.17);
  },
};
const PICK: Record<string, string[]> = {
  "4x2": ["desk", "bed", "sofa", "pong"],
  "3x3": ["pizza"],
  "3x1": ["books", "pad"],
  "2x1": ["amp", "keys", "parcel", "chest"],
  "1x3": ["books", "guitar", "board", "books", "pad", "guitar"],
  "1x2": ["amp", "chest", "parcel", "amp"],
  "1x1": ["plant", "stool", "cup", "plant", "stool", "plant", "cup", "stool"],
};
export const thing = (c: Ctx, p: Room, g: Piece, z = 1) => {
  const o = pen(c, p),
    e = 0.16;
  c.save();
  c.lineCap = c.lineJoin = "round";
  const mx = g.x + g.w / 2 - 0.5,
    my = g.y + g.h / 2 - 0.5;
  c.translate(mx, my);
  c.scale(z, z);
  if (g.full) {
    const v = g.h > g.w && g.w === 1,
      w = (v ? g.h : g.w) - e * 2,
      h = (v ? g.w : g.h) - e * 2;
    if (v) c.rotate(g.i % 2 ? -Math.PI / 2 : Math.PI / 2);
    c.translate(-w / 2, -h / 2);
    const L = PICK[g.k] || ["chest"];
    THINGS[L[g.i % L.length]](o, p, w, h, c);
  } else {
    c.translate(-mx, -my);
    const has = (x: number, y: number) => g.cells.some((q) => q[0] === x && q[1] === y),
      run = () => {
        c.beginPath();
        g.cells.forEach(([x, y]) => {
          c.moveTo(x, y);
          c.lineTo(x, y);
          if (has(x + 1, y)) c.lineTo(x + 1, y);
          if (has(x, y + 1)) {
            c.moveTo(x, y);
            c.lineTo(x, y + 1);
          }
        });
        c.stroke();
      };
    const far = g.cells.length > 5;
    for (const [w, s] of (far
      ? [
          [0.73, p.ink],
          [0.63, p.fill],
        ]
      : [
          [0.73, p.ink],
          [0.63, p.soft],
          [0.46, p.ink],
          [0.39, p.white],
        ]) as [number, string][]) {
      c.lineWidth = w;
      c.strokeStyle = s;
      run();
    }
    if (!far)
      g.cells.forEach(([x, y]) => {
        if (has(x + 1, y))
          o.line(
            [
              [x + 0.5, y - 0.2],
              [x + 0.5, y + 0.2],
            ],
            0.05,
          );
        if (has(x, y + 1))
          o.line(
            [
              [x - 0.2, y + 0.5],
              [x + 0.2, y + 0.5],
            ],
            0.05,
          );
      });
    if (far) {
      [g.y, g.y + 2].forEach((y, i) => {
        o.box(g.x + 0.72, y - 0.2, 0.56, 0.4, 0.05, p.white, 0.05);
        o.line(
          [
            [g.x + 0.82, y - 0.06],
            [g.x + 1.18, y - 0.06],
          ],
          0.04,
        );
        o.line(
          [
            [g.x + 0.82, y + 0.06],
            [g.x + 1.06, y + 0.06],
          ],
          0.04,
        );
        mugAt(o, p, g.x + (i ? 2 : 0), y, 0.14);
      });
    } else
      g.cells.slice(0, 3).forEach(([x, y], i) => {
        if (i === g.i % 3) o.turn(x, y, 0.3, () => o.box(-0.16, -0.16, 0.32, 0.32, 0.07, p.acc, 0.05));
      });
  }
  c.restore();
};
export const shell = (c: Ctx, p: Room) => {
  const o = pen(c, p),
    X = C - 1,
    Y = R - 1;
  c.lineJoin = c.lineCap = "round";
  c.fillStyle = p.floor;
  c.fillRect(0, 0, X, Y);
  c.strokeStyle = p.plank;
  c.lineWidth = 0.045;
  c.beginPath();
  for (let y = 1; y < Y; y++) {
    c.moveTo(0.4, y + 0.5);
    c.lineTo(X - 0.4, y + 0.5);
    for (let x = (y % 3) * 1.4 + 1.2; x < X - 0.5; x += 4.2) {
      c.moveTo(x, y + 0.5);
      c.lineTo(x, Math.min(Y - 0.4, y + 1.5));
    }
  }
  c.stroke();
  c.beginPath();
  c.roundRect(-0.24, -0.24, X + 0.48, Y + 0.48, 0.22);
  c.roundRect(0.36, 0.36, X - 0.72, Y - 0.72, 0.08);
  c.fillStyle = p.soft;
  c.fill("evenodd");
  c.strokeStyle = p.ink;
  c.lineWidth = 0.055;
  c.stroke();
  o.box(2.3, -0.24, 2.6, 0.6, 0.04, p.white, 0.06);
  o.line(
    [
      [3.6, -0.24],
      [3.6, 0.36],
    ],
    0.05,
  );
  o.line(
    [
      [2.3, 0.06],
      [4.9, 0.06],
    ],
    0.04,
  );
  o.box(9.4, -0.24, 2.2, 0.6, 0.04, p.white, 0.06);
  o.line(
    [
      [10.5, -0.24],
      [10.5, 0.36],
    ],
    0.05,
  );
  o.box(10, Y - 0.36, 1.5, 0.6, 0.04, p.acc, 0.06);
  o.dot(11.2, Y - 0.06, 0.06, p.ink, 0);
};
