// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the site
//  and the CV page (/cv) at the same time.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Amit Sharma",
  firstName: "Amit",
  lastName: "Sharma",
  nickname: "Anshu",
  role: "MERN Stack & Flutter Developer",
  shortRole: "Full-stack developer",
  location: "Himachal Pradesh, India",
  town: "Ghumarwin, HP",
  coords: "31.44° N · 76.71° E",
  timezone: "Asia/Kolkata",
  email: "amitsharma.workspace@gmail.com",
  github: "https://github.com/AmitSharma-web",
  linkedin: "https://www.linkedin.com/in/amit-sharma-820a2b2b0/",
  cvPdf: "/Amit-Sharma-CV.pdf",
  photo: "/me.jpg",
  intro:
    "BCA graduate from the hills of Himachal. I build full-stack web apps with the MERN stack and Next.js, and small games with Flutter. Right now I'm shipping live projects for real users.",
};

export const socials = [
  { label: "GitHub", href: site.github },
  { label: "LinkedIn", href: site.linkedin },
  { label: "Email", href: `mailto:${site.email}` },
];

export const about = {
  statement:
    "I grew up surrounded by mountains, and I build software the way people here build homes: patiently, by hand, and meant to last. I like taking an idea from a blank folder to a deployed product: the database, the API, the interface and the small details in between.",
  facts: [
    { k: "Based in", v: "Himachal Pradesh" },
    { k: "Graduated", v: "BCA · 2026" },
    { k: "Focus", v: "MERN · Next.js" },
    { k: "Also", v: "Flutter games" },
  ],
  now: "Currently building and maintaining live projects: a storefront with an admin panel, and a full-stack shop with Redis caching.",
};

export const skillGroups = [
  {
    title: "Frontend",
    note: "Interfaces people enjoy using",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "HTML & CSS"],
  },
  {
    title: "Backend",
    note: "APIs, auth and data",
    items: ["Node.js", "Express", "MongoDB", "PHP", "Redis", "JWT Auth"],
  },
  {
    title: "Mobile & Games",
    note: "Cross-platform apps",
    items: ["Flutter", "Dart", "2D game loops", "State management"],
  },
  {
    title: "Tools",
    note: "How the work ships",
    items: ["Git & GitHub", "Vercel", "Vite", "Postman", "Gemini API","Antigravity IDE" , "Claude"],
  },
];

export type Project = {
  slug: string;
  title: string;
  kind: string;
  year: string;
  summary: string;
  stack: string[];
  live?: string;
  code?: string;
  /** screenshot in /public/projects, if one exists */
  image?: string;
  /** colours for the generated cover when there is no screenshot */
  palette: [string, string];
};

export const projects: Project[] = [
  {
    slug: "staybite",
    title: "StayBite",
    kind: "PG stays + tiffin service",
    year: "2026",
    summary:
      "One platform to find PGs and rooms, book them, and order home-style tiffin. Full MERN build with JWT auth, bcrypt-hashed passwords and an admin flow.",
    stack: ["React", "Express 5", "MongoDB", "JWT"],
    live: "https://stay-bite.vercel.app/",
    code: "https://github.com/AmitSharma-web/staybite-backend",
    image: "/projects/staybite.png",
    palette: ["#e9a23b", "#3b2a1a"],
  },
  {
    slug: "haat",
    title: "Haat",
    kind: "Editorial storefront",
    year: "2026",
    summary:
      "Shop, cart and product pages backed by Express and MongoDB, with Redis cache-aside caching, httpOnly-cookie auth and a dark/light theme.",
    stack: ["React 19", "Express", "MongoDB", "Redis"],
    code: "https://github.com/AmitSharma-web/HAAT-Demo-",
    palette: ["#c2643b", "#2a1d16"],
  },
  {
    slug: "meri-bulbul",
    title: "Meri Bulbul",
    kind: "Fabric house store + admin",
    year: "2026",
    summary:
      "A luxury storefront and private admin panel for a fabric and clothing house, with WhatsApp and phone enquiries instead of a cart.",
    stack: ["React", "Express", "JSON DB", "Admin"],
    code: "https://github.com/AmitSharma-web/Jain-Store",
    palette: ["#b8456b", "#2b1424"],
  },
  {
    slug: "shopease",
    title: "ShopEase",
    kind: "E-commerce",
    year: "2026",
    summary:
      "Full-stack e-commerce app: product catalogue, cart and checkout flow on React, Node.js, Express and MongoDB.",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    live: "https://shopease-brown-omega.vercel.app",
    code: "https://github.com/AmitSharma-web/ShopEase",
    image: "/projects/shopease.png",
    palette: ["#3b7be9", "#101c33"],
  },
  {
    slug: "ai-quote",
    title: "Changing AI Quote",
    kind: "AI + OCR app",
    year: "2026",
    summary:
      "Generates text with Google Gemini, refreshes it on a schedule with node-cron, and reads text from uploaded images with Tesseract.js OCR.",
    stack: ["MERN", "Gemini", "node-cron", "Tesseract.js"],
    code: "https://github.com/AmitSharma-web/Changing-Ai-Quote",
    palette: ["#7b5cff", "#160f33"],
  },
  {
    slug: "job-tracker",
    title: "Job Tracker",
    kind: "Productivity",
    year: "2026",
    summary:
      "Track job applications and their status, and keep the whole search organised in one place.",
    stack: ["React", "Local state", "Vercel"],
    live: "https://job-tracker-ten-pearl.vercel.app",
    code: "https://github.com/AmitSharma-web/Job-Tracker",
    palette: ["#2fa37a", "#0c2a20"],
  },
  {
    slug: "flutter-games",
    title: "Flutter Games",
    kind: "Mobile games",
    year: "2025",
    summary:
      "A handful of small games built locally with Flutter and Dart: game loops, input handling, scoring and simple physics.",
    stack: ["Flutter", "Dart"],
    palette: ["#36b3d9", "#0b2530"],
  },
];

export const journey = [
  {
    when: "Now",
    title: "Building live projects",
    where: "Independent",
    text: "Shipping real storefronts and full-stack apps, from the API to the deployed interface.",
  },
  {
    when: "2026",
    title: "Bachelor of Computer Applications",
    where: "SVGC Ghumarwin, Himachal Pradesh",
    text: "Graduated this year. Programming fundamentals, databases, web development and software engineering.",
  },
  {
    when: "2025 — 26",
    title: "MERN stack, deep dive",
    where: "Self-driven",
    text: "Daily JavaScript practice, a DSA sprint of 112 problems, then full apps: StayBite, ShopEase and an AI quote generator.",
  },
  {
    when: "2025",
    title: "Flutter & Dart",
    where: "Side projects",
    text: "Built a few local games to learn Flutter: rendering, game loops and state.",
  },
];
