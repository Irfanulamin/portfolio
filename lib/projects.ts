export type Project = {
  name: string;
  description: string;
  href: string;
  logo: string;
  /** Shown in the cursor pill when hovering the project. [Text] is underlined. */
  cursor: string;
  /** What it's built with. Names with a known icon get one. */
  stack: string[];
  /** Source code, if public. */
  repo?: string;
};

export const projects: Project[] = [
  {
    name: "Crumb",
    description:
      "A creator-economy SaaS for chefs: free recipes build the audience, paid cookbooks earn the money, with Stripe checkout and earnings dashboards for chefs and admins. Designed, built and shipped solo, from data model to deployment.",
    href: "https://crumb.irfanulamin.dev/",
    logo: "/projects/crumb-logo.svg",
    cursor: "Visit [crumb.irfanulamin.dev]",
    stack: ["Next.js", "TypeScript", "Tailwind", "shadcn/ui", "NestJS", "MongoDB", "Stripe", "Socket.IO"],
    repo: "https://github.com/Irfanulamin/crumb",
  },
  {
    name: "MidnightUX",
    description:
      "A design and development studio building brand-led sites and product interfaces. Worked across the front end, from layout and motion through to production deployment.",
    href: "https://www.midnightux.com/",
    logo: "/projects/midnightux-logo.png",
    cursor: "Visit [midnightux.com]",
    stack: ["Next.js", "TypeScript", "Tailwind", "GSAP", "Motion", "Lenis"],
    repo: "https://github.com/Irfanulamin/midnightux",
  },
];
