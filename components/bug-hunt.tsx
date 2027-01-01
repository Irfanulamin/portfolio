import { bugHunt } from "@/content";
import { LV } from "@/lib/bug-hunt/room";
import { BugMark } from "./bug-mark";
import { GameStage } from "./game-stage";
import { Key } from "./key";

const pad = [
  { label: "Up", d: "0,-1", path: "M12 19V5M6 11l6-6 6 6" },
  { label: "Left", d: "-1,0", path: "M19 12H5M11 6l-6 6 6 6" },
  { label: "Down", d: "0,1", path: "M12 5v14M6 13l6 6 6-6" },
  { label: "Right", d: "1,0", path: "M5 12h14M13 6l6 6-6 6" },
];
// every open tile has a coin, except the one Irfan starts on
const coins = LV[0].map.flat().filter((wall) => !wall).length - 1;

/** The markup of the game page as it looks before the first run. lib/bug-hunt/game.ts takes over from here. */
export function BugHunt() {
  return (
    <GameStage>
      <div className="gt">
        <div>
          <h1 style={{ fontSize: "clamp(32px,3.4vw,46px)" }}>{bugHunt.title}</h1>
          <p>{bugHunt.text}</p>
          <p className="m">{bugHunt.keys}</p>
        </div>
        <div className="note tape">{bugHunt.note}</div>
        <div className="rec">
          <h2>{bugHunt.records}</h2>
          <dl>
            {LV.map((l) => (
              <div key={l.name}>
                <dt>{l.name}</dt>
                <dd>{bugHunt.nobody}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="hud">
        <div className="seg" role="group" aria-label="Level">
          {LV.map((l, i) => (
            <button key={l.name} type="button" aria-pressed={i === 0}>
              {l.name}
            </button>
          ))}
        </div>
        <p>
          {"Coins "}
          <span>
            <b id="tok">0</b>
            {" of "}
            <span id="tot">{coins}</span>
          </span>
        </p>
        <p>
          {"Time "}
          <b id="tim">0.0</b>
        </p>
        <p>
          {"Record "}
          <b id="bst">none</b>
        </p>
      </div>
      <div className="board">
        <canvas id="cv" role="img" aria-label={bugHunt.maze} />
        <div className="say ready" aria-live="polite">
          <div className="bits" aria-hidden="true" />
          <canvas id="vs" aria-hidden="true" />
          <div className="big">
            <BugMark />
          </div>
          <h2 id="sayt">{bugHunt.start[0].title}</h2>
          <p id="sayp">{bugHunt.start[0].text(coins)}</p>
          <Key className="mini" id="go">
            {bugHunt.run}
          </Key>
        </div>
      </div>
      <div className="pad">
        {pad.map((b) => (
          <button key={b.label} type="button" aria-label={b.label} data-d={b.d}>
            <svg viewBox="0 0 24 24">
              <path d={b.path} />
            </svg>
          </button>
        ))}
      </div>
      <Key className="two" style={{ marginTop: "34px" }} href="/#sidequest">
        {bugHunt.back}
      </Key>
    </GameStage>
  );
}
