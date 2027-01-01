import { tools } from "@/content";
import { toolIcons } from "./tool-icons";

export function Tools() {
  return (
    <section className="row" id="tools">
      <h2>{tools.title}</h2>
      <ul className="tools">
        {tools.list.map((name) => (
          <li key={name}>
            <span className="ico">{toolIcons[name]}</span>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
