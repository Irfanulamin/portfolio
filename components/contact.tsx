import { contact, person } from "@/content";
import { CopyLabel } from "./copy-label";
import { Key } from "./key";
import { Wash } from "./wash";

export function Contact() {
  return (
    <section id="contact">
      <p className="lead" style={{ margin: 0, color: "var(--muted)" }}>{contact.text}</p>
      <Wash className="mail" href={`mailto:${person.email}`}>
        {person.email}
      </Wash>
      <br />
      <Key className="mini" style={{ marginTop: "14px" }} copy={person.email} track="click_copy_email">
        <CopyLabel label={contact.copy} done={contact.copied} />
      </Key>
    </section>
  );
}
