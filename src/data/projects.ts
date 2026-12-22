// Projects shown first on the home page, most notable first.
// `doodle` names an SVG in src/doodles/; `article` is an article slug.

export interface Project {
  name: string;
  /** One line: what it does, for whom. */
  summary: string;
  /** The main place to see it: the live site, or the code. */
  url: string;
  urlLabel: string;
  code?: string;
  article?: string;
  /** Other places to see it, like social channels. */
  links?: { label: string; href: string }[];
  doodle?: string;
  stack: string[];
}

export const projects: Project[] = [
  {
    name: "Madgrades",
    summary:
      "Grade distributions for every UW–Madison course and instructor, back to 1996. Used by about 30,000 students a month, with 30 million searches in total since 2018.",
    url: "https://madgrades.com",
    urlLabel: "madgrades.com",
    code: "https://github.com/Madgrades",
    article: "madgrades-transparency-report-2026",
    doodle: "madgrades",
    stack: ["Rust", "React", "Postgres"],
  },
  {
    name: "Skol",
    summary:
      "Split a restaurant bill. Scan the receipt, tap who had what, and send everyone a link with their exact share of tax and tip.",
    url: "https://getskol.com",
    urlLabel: "getskol.com",
    doodle: "skol",
    stack: ["Rust", "React", "Android"],
  },
  {
    name: "gedcheck",
    summary:
      "Checks a GEDCOM family tree against its sources and builds a static family-history site from it.",
    url: "https://github.com/thekeenant/gedcheck",
    urlLabel: "GitHub",
    article: "gedcheck",
    doodle: "gedcheck",
    stack: ["Rust", "TypeScript"],
  },
  {
    name: "Subway shelf sign",
    summary:
      "An LED board on my shelf that shows when the next trains leave my stop. Rust on an ESP32, in a 3D-printed case. The code is Matrix Hub.",
    url: "https://github.com/thekeenant/matrix-hub",
    urlLabel: "GitHub",
    article: "matrix-hub",
    doodle: "matrix-hub",
    stack: ["Rust", "ESP32"],
  },
  {
    name: "NYC Train Cal",
    summary:
      "Planned subway service changes as a calendar you can subscribe to, one per line.",
    url: "https://nyctraincal.com",
    urlLabel: "nyctraincal.com",
    code: "https://github.com/thekeenant/nyctraincal.com",
    article: "nyctraincal",
    doodle: "nyctraincal",
    stack: ["Rust"],
  },
  {
    name: "Kiln Labs",
    summary:
      "Short videos made with tools I built with Claude. They stage scenes in a game, film them and edit them with sound and captions.",
    url: "https://www.youtube.com/@KILNLABS/shorts",
    urlLabel: "YouTube",
    links: [
      { label: "TikTok", href: "https://www.tiktok.com/@kilnlabs" },
      { label: "Instagram", href: "https://www.instagram.com/kilnlabs/" },
    ],
    doodle: "kilnlabs",
    stack: ["Kotlin", "Claude"],
  },
];
