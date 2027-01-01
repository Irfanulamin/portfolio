import type { CSSProperties } from "react";
import { projects } from "@/content";
import { FitPreview } from "./fit-preview";
import { FolderStack } from "./folder-stack";
import { Key } from "./key";
import { CrumbPreview } from "./previews/crumb";
import { MidnightuxPreview } from "./previews/midnightux";
import { OligoliPreview } from "./previews/oligoli";

const previews = { oligoli: OligoliPreview, crumb: CrumbPreview, midnightux: MidnightuxPreview };

/** Three folders. The previews are drawn in HTML, they are not screenshots. */
export function Projects() {
  return (
    <section id="projects">
      <h2>{projects.title}</h2>
      <FolderStack>
        {projects.list.map((p, i) => {
          const Preview = previews[p.id];
          return (
            <article className="fo" style={{ "--i": i } as CSSProperties} key={p.id}>
              <div className="tab">
                <svg viewBox="0 0 250 49" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M0 49V14C0 6 6 0 14 0H194C202 0 206 3 211 9L234 40C239 46 243 49 250 49Z" />
                </svg>
                <span>{p.name}</span>
              </div>
              <div className="bd">
                <div className="tx">
                  <h2>{p.title}</h2>
                  <p>{p.text}</p>
                  <p className="m">{p.stack}</p>
                  {p.note && <div className="note tape">{p.note}</div>}
                  <div className="links">
                    <Key className={p.open.light ? "light" : undefined} href={p.open.href} track={`click_${p.id}_site`}>
                      {p.open.label}
                    </Key>
                    <Key className="two" href={p.source.href} track={`click_${p.id}_source`}>
                      {p.source.label}
                    </Key>
                  </div>
                </div>
                <div className="pv">
                  <FitPreview>
                    <Preview />
                  </FitPreview>
                </div>
              </div>
            </article>
          );
        })}
      </FolderStack>
    </section>
  );
}
