import { github, person } from "@/content";
import { getGraph } from "@/lib/github";
import { GraphBug } from "./graph-bug";
import { Key } from "./key";

/** Phones show the last 26 weeks, so the first 27 carry the class that hides them there. */
const HIDDEN_ON_PHONES = 27;

export async function GithubGraph() {
  const graph = await getGraph(person.githubUser);
  const total = graph.total.toLocaleString("en-US");
  return (
    <section id="github">
      <div className="gh">
        <h2>{github.title}</h2>
        <p>{github.text(total)}</p>
      </div>
      <GraphBug snack={github.snack}>
        <div className="mo">
          {graph.months.map(([week, name]) => (
            <span key={week} data-w={week} className={week < HIDDEN_ON_PHONES ? "h" : undefined}>
              {name}
            </span>
          ))}
        </div>
        <div className="cells" role="img" aria-label={github.label(total)}>
          {graph.weeks.flatMap((days, week) =>
            [...days].map((level, day) => (
              <i
                key={`${week}-${day}`}
                className={(level === "." ? "z" : `l${level}`) + (week < HIDDEN_ON_PHONES ? " h" : "")}
              />
            )),
          )}
        </div>
      </GraphBug>
      <Key className="two" style={{ marginTop: "26px" }} href={person.github}>
        {github.link}
      </Key>
    </section>
  );
}
