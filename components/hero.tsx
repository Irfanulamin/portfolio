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
          <Key copy={person.email} label={`Copy email address ${person.email}`}>
            {socialIcons.Gmail}
            <CopyLabel label="Gmail" done={contact.copied} />
          </Key>
          {socials.map((s) => (
            <Key key={s.label} href={s.href}>
              {socialIcons[s.label]}
              {s.label}
            </Key>
          ))}
        </div>
      </div>
      <PhotoSwing>
        <figure className="pol">
          <img draggable={false} alt={polaroids.me.alt} src={polaroids.me.src} />
          <figcaption>{polaroids.me.caption}</figcaption>
        </figure>
        <figure className="pol two">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <rect width="120" height="120" fill="#e4e3df" />
            <g transform="translate(60 62) rotate(-24) scale(2.1) translate(-20 -16)">
              <path
                d="M12 9L8 3M28 9L32 3M20 24V30M20 8V2M12 23L8 29M28 23L32 29"
                fill="none"
                stroke="#121211"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <rect x="6" y="7" width="28" height="18" rx="9" fill="#121211" />
              <circle cx="26" cy="13" r="2" fill="#fff" />
              <circle cx="26" cy="19" r="2" fill="#fff" />
            </g>
          </svg>
          <figcaption>{polaroids.bug.caption}</figcaption>
        </figure>
      </PhotoSwing>
    </div>
  );
}
