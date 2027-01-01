/* eslint-disable @next/next/no-img-element -- small, already sized files that must keep the design's exact markup */
import { Fragment } from "react";
import { bio, contact, offHours, person, polaroids, socials } from "@/content";
import { CopyLabel } from "./copy-label";
import { Key } from "./key";
import { PhotoSwing } from "./photo-swing";
import { socialIcons } from "./social-icons";
import { Wash } from "./wash";

export function Hero() {
  return (
    <div className="hero">
      <div>
        <h1>{person.name}</h1>
        <p className="m" style={{ fontSize: "17px" }}>{person.role}</p>
        <p className="lead">
          {bio.map((part, i) =>
            typeof part === "string" ? (
              <Fragment key={i}>{part}</Fragment>
            ) : (
              <Wash key={i} href={part.href}>
                {part.text}
              </Wash>
            ),
          )}
        </p>
        <p style={{ color: "var(--muted)" }}>{offHours}</p>
        <div className="pills">
          <Key copy={person.email} track="click_gmail" label={`Copy email address ${person.email}`}>
            {socialIcons.Gmail}
            <CopyLabel label="Gmail" done={contact.copied} />
          </Key>
          {socials.map((s) => (
            <Key key={s.label} href={s.href} track={`click_${s.label.toLowerCase()}`}>
              {socialIcons[s.label]}
              {s.label}
            </Key>
          ))}
        </div>
      </div>
      <PhotoSwing>
        <figure className="pol">
          <img draggable={false} alt={polaroids.now.alt} src={polaroids.now.src} />
          <figcaption>{polaroids.now.caption}</figcaption>
        </figure>
        <figure className="pol two">
          <img draggable={false} alt={polaroids.kid.alt} src={polaroids.kid.src} />
          <figcaption>{polaroids.kid.caption}</figcaption>
        </figure>
      </PhotoSwing>
    </div>
  );
}
