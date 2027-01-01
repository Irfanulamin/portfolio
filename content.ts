// Every text and link on the site. Change them here, the components only lay them out.

export const person = {
  /** What a screen reader says for the logo in the header. */
  home: "Irfan, home",
  name: "Irfanul Amin Maruf",
  role: "Junior Software Engineer",
  email: "irfanulamin10@gmail.com",
  github: "https://github.com/Irfanulamin",
  githubUser: "Irfanulamin",
};

/** The website in Google Analytics. Public, it is in the code of every page. */
export const analyticsId = "G-BWDYER35CV";

export const meta = {
  title: "Irfanul Amin Maruf",
  description:
    "Junior software engineer at CreateDevs, finishing a BSc in CSE at Southeast University. Work, projects, and the stack I build with.",
  play: {
    title: "Bug Hunt - Irfanul Amin Maruf",
    description: "A maze game where the bug hunts you, made in 12 hours.",
  },
};

/** `small: false` hides the link on phones. */
export const nav = [
  { label: "Experience", href: "/#experience", small: false },
  { label: "Projects", href: "/#projects", small: true },
  { label: "GitHub", href: "/#github", small: false },
  { label: "Bug Hunt", href: "/play", small: false },
];
export const sayHi = { label: "Say hi", href: "/#contact" };

/** Plain text, or a link that fills with color. */
export const bio: (string | { text: string; href: string })[] = [
  "I’m Irfan, a junior software engineer at ",
  { text: "CreateDevs", href: "https://createdevs.com/" },
  ". I’m also finishing my BSc in CSE at ",
  { text: "Southeast University", href: "https://seu.edu.bd/" },
  ", so most days are split between work and university. Outside of the day job I’m usually building something on the side.",
];
export const offHours =
  "When I’m not working I’m playing something competitive, or sinking way too many hours into a single player game with a good story. Usually with music on.";

export const socials = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/irfanul-amin/" },
  { label: "GitHub", href: person.github },
  { label: "Instagram", href: "https://www.instagram.com/notirf4n/" },
];

export const polaroids = {
  now: {
    src: "/images/looking-ahead.jpg",
    alt: "Irfan in glasses by a brick wall, looking off to the side",
    caption: "thinking in TypeScript",
  },
  kid: {
    src: "/images/kid.jpg",
    alt: "Irfan as a kid, pulling a face at the camera",
    caption: "before deadlines",
  },
};

export const experience = {
  title: "Experience",
  jobs: [
    {
      company: "CreateDevs",
      role: "Junior Software Engineer",
      when: "Jun 2025 to now",
      where: "New York, remote",
      text: "Front end, back end and AI. I build the button, and whatever happens after you press it.",
      logo: "/images/createdevs-bw.jpg",
      logoColor: "/images/createdevs-color.jpg",
    },
    {
      company: "Perseverance Enterprise",
      role: "Full Stack Developer",
      when: "Dec 2024 to Mar 2025",
      where: "Pune, remote",
      text: "Full stack on microservices. React out front, Supabase in the back, Nginx directing traffic.",
      logo: "/images/perseverance-bw.jpg",
      logoColor: "/images/perseverance-color.jpg",
    },
  ],
};

export type Project = {
  id: "oligoli" | "crumb" | "midnightux";
  name: string;
  title: string;
  text: string;
  stack: string;
  note?: string;
  open: { label: string; href: string; light: boolean };
  source: { label: string; href: string };
};
export const projects: { title: string; list: Project[] } = {
  title: "Projects",
  list: [
    {
      id: "oligoli",
      name: "Oligoli",
      title: "Every agency’s roadworks on one map.",
      text: "Water, gas, power and internet all dig up the same roads. Here they see each other’s plans first, so a road gets closed once.",
      stack: "Next.js, MapLibre, works offline",
      note: "made in 24 hours",
      open: { label: "Open the map", href: "https://oligoli-bd.vercel.app/", light: true },
      source: { label: "Source", href: "https://github.com/Irfanulamin/oligoli" },
    },
    {
      id: "crumb",
      name: "Crumb",
      title: "Chefs give away recipes, then sell cookbooks to everyone who got hungry.",
      text: "I built the whole thing solo, from the database to the last button. Stripe handles the money. I handle the crumbs.",
      stack: "Next.js, NestJS, MongoDB, Stripe, Socket.IO",
      open: { label: "Get hungry", href: "https://crumb.irfanulamin.dev/", light: false },
      source: { label: "Source", href: "https://github.com/Irfanulamin/crumb" },
    },
    {
      id: "midnightux",
      name: "MidnightUX",
      title: "A studio site that scrolls like butter.",
      text: "I worked on the front end, from layout to motion to deployment. If an animation made you go “ooh”, you can thank me.",
      stack: "Next.js, TypeScript, GSAP, Motion, Lenis",
      open: { label: "Scroll it", href: "https://www.midnightux.com/", light: true },
      source: { label: "Source", href: "https://github.com/Irfanulamin/midnightux" },
    },
  ],
};

/** A new tool also needs an icon in components/tool-icons.tsx. */
export const tools = {
  title: "What I use daily",
  list: [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "shadcn/ui",
    "GSAP",
    "Motion",
    "Three.js",
    "Node.js",
    "Python",
    "FastAPI",
    "Django",
    "PostgreSQL",
    "MongoDB",
    "Docker",
    "Git",
    "Vercel",
  ],
};

export const github = {
  title: "GitHub",
  text: (total: string) => `${total} contributions in the last year. The bug eats them, I make more.`,
  label: (total: string) => `GitHub contribution graph, ${total} contributions in the last year`,
  snack: "he thinks these are snacks",
  link: "See it on GitHub",
};

export const sideQuest = {
  title: "Instead of sleeping",
  heading: "I built Bug Hunt, a maze game where the bug hunts you.",
  text: "It’s late, my coins are all over my room, and there’s a bug in here who wants them more than I do. I got curious about what a mini game takes to make, and twelve hours later I had one.",
  film: "A short film of one night. From 9 PM to 9 AM Irfan turns his room into a maze, fills it with coins, adds a bug, and the sun comes up while it chases him. Then it catches him.",
  play: "Play Bug Hunt",
  note: "made in 12 hours",
};

export const contact = {
  text: "Want to build something together, or just talk games? Email me.",
  copy: "Copy my email",
  copied: "Copied",
};

export const footer = { left: "© 2027 Irfanul Amin Maruf", right: "Made with music on." };

export const bugHunt = {
  title: "Bug Hunt",
  text: "It’s 3 AM, my coins are all over my room, and there’s a bug in here. That’s me in the orange glasses. Help me grab every one before he gets me.",
  keys: "Arrow keys or WASD. On a phone, swipe or use the pad.",
  note: "made in 12 hours",
  records: "Quickest so far",
  nobody: "nobody yet",
  maze: "Maze. Move Irfan around, collect every coin and avoid the bug.",
  back: "Back to the rest of it",
  run: "Run",
  /** The start screen of Easy, Medium and Hard. */
  start: [
    { title: "Bug Hunt", text: (coins) => `It’s 9 PM. Get all ${coins} coins before he gets you.` },
    { title: "Faster bug", text: () => "It’s 1 AM. He has had coffee. You have not." },
    { title: "Good luck", text: () => "It’s 4 AM. He knows where you live." },
  ] as { title: string; text: (coins: number) => string }[],
  roasts: [
    "Syntax error on line you.",
    "Works on his machine.",
    "Have you tried turning yourself off and on again?",
    "He says thanks for the snack.",
    "That was a feature, not a bug.",
    "You walked right into production.",
    "Even the intern saw that coming.",
  ],
};
