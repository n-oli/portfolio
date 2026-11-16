// Small bits of text and settings used across the site.
// Posts, projects and research threads live as Markdown files in src/content instead.

export const person = {
  name: "Nabin Oli",
  location: "Branford, Connecticut",
  email: "oli.nabin1729@gmail.com",
  github: "https://github.com/n-oli",
  linkedin: "https://linkedin.com/in/n-oli",
  resume: "/resume.pdf",
  description:
    "Nabin Oli studies mathematics and computer science, and keeps his projects, research and writing here.",
};

// The main areas of the site. Each one has its own colour.
export const sections = [
  {
    href: "/projects",
    label: "Projects",
    accent: "blue",
    blurb: "Things I built, some of which still work.",
  },
  {
    href: "/research",
    label: "Research",
    accent: "green",
    blurb: "Questions I got to chase properly.",
  },
  {
    href: "/blog",
    label: "Writing",
    accent: "coral",
    blurb: "Notes, explanations and half-finished thoughts.",
  },
  {
    href: "/lab",
    label: "Lab",
    accent: "pink",
    blurb: "Small simulations you are allowed to poke.",
  },
  {
    href: "/about",
    label: "About",
    accent: "violet",
    blurb: "The person typing all of this.",
  },
] as const;

// The "Now" list on the home and about pages. Change it whenever life changes.
export const nowUpdated = "November 2026";
export const now = [
  "Settling in at Southern Connecticut State University after two years at Caldwell.",
  "Rebuilding this site from scratch. You are looking at the result.",
];

// Papers, posters and talks. Add an entry here and it appears on the research page.
export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  kind: "paper" | "poster" | "talk" | "preprint";
  link?: string;
};

export const publications: Publication[] = [
  {
    title: "Adversarial Attacks on Dynamic Malware Detection",
    authors: "Nabin Oli, Kshitiz Aryal, Sushil Poudel",
    venue: "9th Annual Research and Creative Arts Day, Caldwell University, April 22",
    year: 2026,
    kind: "poster",
    link: "/posters/adversarial-attacks-dynamic-malware.pdf",
  },
];
