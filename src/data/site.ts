// Small bits of text and settings used across the site.
// Posts, projects and research notes live as Markdown files in src/content instead.

export const person = {
  name: "Nabin Oli",
  email: "oli.nabin1729@gmail.com",
  github: "https://github.com/n-oli",
  linkedin: "https://linkedin.com/in/n-oli",
  resume: "/resume.pdf",
  description:
    "Nabin Oli is a Computer Science and Mathematics student at Southern Connecticut State University, working on adversarial machine learning, GPU-accelerated molecular dynamics and statistical replication.",
};

// The links in the header. Writing stays hidden until the first post is published.
export const sections = [
  { href: "/projects", label: "Projects" },
  { href: "/research", label: "Research" },
  { href: "/blog", label: "Writing" },
  { href: "/about", label: "About" },
];

export type Link = { label: string; href: string };

// "Selected work" on the home page. A link that starts with / and is not a file stays on the site.
export type Work = { when: string; title: string; result: string; links: Link[] };

export const selectedWork: Work[] = [
  {
    when: "2026 · Research",
    title: "Adversarial Attacks on Dynamic Malware Detection",
    result:
      "Trained a 99.40% accurate hybrid classifier on 45,121 API traces, broke it with PGD (86.4% evasion), and halved evasion to 42.23% via adversarial training.",
    links: [
      { label: "Read details", href: "/research#fooling-malware-detectors" },
      { label: "Poster PDF", href: "/posters/adversarial-attacks-dynamic-malware.pdf" },
    ],
  },
  {
    when: "2026 · Engineering",
    title: "GROMACS for Colab",
    result:
      "Packaged a precompiled CUDA build of GROMACS 2026.3 for Google Colab T4 GPUs so ten high school fellows could run protein-folding simulations without a cluster.",
    links: [
      { label: "Project", href: "/projects#gromacs-colab" },
      { label: "GitHub", href: "https://github.com/n-oli/gromacs-colab-cuda" },
    ],
  },
  {
    when: "2026 · MSR DS3",
    title: "Do College Football Games Really Raise Crime?",
    result:
      "Replicated Rees & Schnepel (2009) across 26 programs using FBI NIBRS data and showed the headline crime spike hinges on negative binomial vs. linear modeling.",
    links: [
      { label: "Read details", href: "/research#football-and-crime" },
      { label: "Repo", href: "https://github.com/msr-ds3/sports-crime-2026-group-3" },
    ],
  },
  {
    when: "2025 · IoT & Mobile",
    title: "Cougar Express",
    result:
      "Real-time campus shuttle tracker combining a React Native app with ESP32 microcontrollers and LCD displays, built at Cougar Hacks.",
    links: [
      { label: "Project", href: "/projects#cougar-express" },
      { label: "GitHub", href: "https://github.com/n-oli/Cougar" },
    ],
  },
];

// Papers, posters and talks. Add an entry here and it appears on the research page.
export type Publication = {
  title: string;
  authors: string;
  venue: string;
  year: number;
  link: string;
  linkLabel: string;
};

export const publications: Publication[] = [
  {
    title: "Adversarial Attacks on Dynamic Malware Detection",
    authors: "Nabin Oli, Kshitiz Aryal, Sushil Poudel",
    venue:
      "9th Annual Research and Creative Arts Day, Caldwell University · April 22, 2026 · Research Poster",
    year: 2026,
    link: "/posters/adversarial-attacks-dynamic-malware.pdf",
    linkLabel: "Download Poster PDF",
  },
];

// The timeline on the about page, newest first.
export type Moment = { when: string; what: string; where: string; note?: string };

export const timeline: Moment[] = [
  {
    when: "Aug 2026 – May 2028",
    what: "B.S. in Computer Science & Mathematics",
    where: "Southern Connecticut State University (Expected)",
  },
  {
    when: "Jul – Aug 2026",
    what: "Lab Assistant & Research Mentor",
    where: "Biotechnology Research Fellowship (BRFP), Caldwell University",
  },
  {
    when: "May – Jun 2026",
    what: "Data Science Summer School (DS3) Fellow",
    where: "Microsoft Research NYC",
    note: "Statistical inference, regression, MovieLens & Google Books N-grams, and sports-crime replication",
  },
  {
    when: "Aug 2025 – May 2026",
    what: "Teaching Assistant & Supplemental Instructor",
    where: "Caldwell University",
    note: "Data Structures, Algorithms, Calculus, Pre-Calculus",
  },
  {
    when: "May – Sep 2025",
    what: "STEM Advance Summer Researcher",
    where: "Caldwell University",
    note: "Adversarial ML for dynamic malware detection",
  },
  {
    when: "Dec 2024 – Jan 2025",
    what: "Virtual Training & Internship Program (VTIP)",
    where: "STAR Lab",
    note: "Rocket design, orbital mechanics, NASA GMAT lunar landing",
  },
  {
    when: "Aug 2024 – Aug 2026",
    what: "B.S. in Computer Science & Mathematics",
    where: "Caldwell University",
    note: "GPA 3.98 / 4.0",
  },
];
