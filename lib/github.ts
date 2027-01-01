/** One string per week, Sunday first. Each character is a level from 0 to 4, "." is a day outside the year. */
export type Graph = { weeks: string[]; months: [week: number, name: string][]; total: number };

const WEEKS = 53;

// shown only when the live numbers cannot be loaded, taken on 1 January 2027
const SNAPSHOT: Graph = {
  weeks:
    "0000000 0010001 0001000 0000000 0000000 0002000 0001100 1100000 1000000 0011111 1111021 1110000 0000000 3111211 1010220 0000101 1021110 1000010 0101041 0010101 0000001 1111101 0000101 2010000 1101111 1000100 0000101 1010100 0110111 0101110 1111111 1111111 1011111 0001010 0100000 0000000 0000000 0010110 0110000 0010110 0000011 0000000 0000000 0111101 0010021 1100000 0000000 0001001 0000110 1100310 1100010 0110000 021140.".split(
      " ",
    ),
  months: [
    [1, "Jan"],
    [5, "Feb"],
    [9, "Mar"],
    [14, "Apr"],
    [18, "May"],
    [23, "Jun"],
    [27, "Jul"],
    [31, "Aug"],
    [36, "Sep"],
    [40, "Oct"],
    [44, "Nov"],
    [49, "Dec"],
  ],
  total: 1032,
};

type Day = { date: string; count: number; level: number };

const utc = (date: string) => new Date(`${date}T00:00:00Z`);

function toGraph(days: Day[], total: number): Graph {
  const line = ".".repeat(utc(days[0].date).getUTCDay()) + days.map((d) => d.level).join("");
  const full = line.padEnd(Math.ceil(line.length / 7) * 7, ".");
  const weeks = (full.match(/.{7}/g) ?? []).slice(-WEEKS);
  while (weeks.length < WEEKS) weeks.unshift(".......");

  // a month is named above the first week that starts in it
  const sunday = utc(days[days.length - 1].date);
  sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay() - (WEEKS - 1) * 7);
  const months: Graph["months"] = [];
  let before = sunday.getUTCMonth();
  for (let week = 1; week < WEEKS; week++) {
    sunday.setUTCDate(sunday.getUTCDate() + 7);
    const month = sunday.getUTCMonth();
    // a name in the last two columns would stick out on the right
    if (month !== before && week < WEEKS - 2)
      months.push([week, sunday.toLocaleString("en-US", { month: "short", timeZone: "UTC" })]);
    before = month;
  }
  return { weeks, months, total };
}

export async function getGraph(user: string): Promise<Graph> {
  try {
    const response = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return SNAPSHOT;
    const data: { contributions?: Day[]; total?: { lastYear?: number } } = await response.json();
    if (!data.contributions?.length) return SNAPSHOT;
    return toGraph(
      data.contributions,
      data.total?.lastYear ?? data.contributions.reduce((sum, d) => sum + d.count, 0),
    );
  } catch {
    return SNAPSHOT;
  }
}
