import { nav, person, sayHi } from "@/content";
import { Key } from "./key";
import { Logo } from "./logo";
import { PageLink } from "./page-link";

export function Header() {
  return (
    <header>
      <PageLink href="/#top" aria-label={person.home}>
        <Logo height={26} />
      </PageLink>
      <nav>
        {nav.map((l) => (
          <PageLink key={l.href} className={l.small ? undefined : "w"} href={l.href}>
            {l.label}
          </PageLink>
        ))}
        <Key className="hi" href={sayHi.href} track="click_say_hi">
          {sayHi.label}
        </Key>
      </nav>
    </header>
  );
}
