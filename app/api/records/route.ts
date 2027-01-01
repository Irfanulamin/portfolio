import { LV } from "@/lib/bug-hunt/room";

/**
 * The quickest clear of every Bug Hunt level, shared by everybody: {"Easy":21.4,"Medium":33}.
 * They live in one sorted set in Redis, spoken to over plain HTTP. Without a database it answers null,
 * and the game falls back to the records in the browser.
 */
const KEY = "bug-hunt:records";
const SPEED = 6.2; // tiles a second, the same as in lib/bug-hunt/game.ts

// nobody can be quicker than one coin after the other without a single turn back
const quickest = new Map(LV.map((l) => [l.name, (l.map.flat().filter((wall) => !wall).length - 1) / SPEED]));

async function redis(...commands: (string | number)[][]) {
  const url = process.env.KV_REST_API_URL,
    token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(commands),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!res.ok) throw new Error(`Redis answered ${res.status}`);
  return ((await res.json()) as { result: unknown }[]).map((r) => r.result);
}

const read = ["ZRANGE", KEY, 0, -1, "WITHSCORES"];

const answer = async (...before: (string | number)[][]) => {
  try {
    const list = (await redis(...before, read))?.at(-1) as string[] | undefined;
    if (!list) return Response.json(null);
    const records: Record<string, number> = {};
    for (let i = 0; i < list.length; i += 2) records[list[i]] = Number(list[i + 1]);
    return Response.json(records);
  } catch (e) {
    console.error("Bug Hunt records:", e);
    return Response.json(null);
  }
};

export async function GET(request: Request) {
  void request.url; // reading the request keeps this route from being saved at build time
  return answer();
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { level?: unknown; time?: unknown } | null;
  const least = typeof body?.level === "string" ? quickest.get(body.level) : undefined,
    time = body?.time;
  if (least === undefined || typeof time !== "number" || !(time >= least && time < 3600))
    return Response.json({ error: "That time is not possible." }, { status: 400 });
  // LT: a slower time never replaces a quicker one, also when two people finish at once
  return answer(["ZADD", KEY, "LT", Math.round(time * 10) / 10, body!.level as string]);
}
