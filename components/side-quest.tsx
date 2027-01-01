import { sideQuest } from "@/content";
import { Key } from "./key";
import { NightFilm } from "./night-film";

export function SideQuest() {
  return (
    <section className="row" id="sidequest">
      <h2>{sideQuest.title}</h2>
      <div>
        <h3>{sideQuest.heading}</h3>
        <p style={{ color: "var(--muted)", marginTop: "10px" }}>{sideQuest.text}</p>
        <NightFilm label={sideQuest.film} />
        <div className="after">
          <Key className="hot" href="/play" track="click_play_bug_hunt">
            {sideQuest.play}
          </Key>
          <div className="note tape">{sideQuest.note}</div>
        </div>
      </div>
    </section>
  );
}
