/* ------------------------------------------------------------------
   About-page documentary — central config.
   1) IMAGES: every photo the film uses. Swap a file name here and the
      whole film updates. `replace` marks photos to replace with
      client-provided originals.
   2) FOUNDER DETAILS: items with `confirm: true` come from the
      handwritten notes and are NOT verified. While SHOW_UNCONFIRMED is
      true they show with a dashed "confirm" tag so you can review them.
      Set it to false (or fix the text and set confirm:false) before
      publishing and unconfirmed items disappear from the page.
------------------------------------------------------------------- */

export const SHOW_UNCONFIRMED = false;

const I = (n: string) => `/images/${n}`;

export const IMG = {
  open: I("real-kund.webp"), // atmospheric steps + pond
  rahul: I("founder-rahul.webp"), // true-alpha cut-out based on the supplied charcoal blazer / blue shirt portrait
  jayram: I("founder-jayram.webp"), // true-alpha cut-out based on the supplied navy suit / white shirt portrait
  classroom: I("group-banner.webp"), // real photo: students & volunteers
  community: I("real-kund-2.webp"), // landscape photo: volunteers cleaning at the kund
  buildPlant: I("real-plant.webp"),
  buildTarp: I("clean-group-2.webp"),
  buildRun: I("gallery/photo-28.webp"), // real photo: street cleanup
  turnA: I("real-kund-2.webp"),
  turnB: I("real-kund.webp"),
  turnC: I("real-group.webp"),
  begin: I("real-rally.webp"), // real photo: awareness rally (swap for an early-batch photo if you have one)
  beginGroup: I("real-group.webp"),
  kund: I("clean-group-1.webp"), // Rameshwar Kund
  kund2: I("real-kund-2.webp"),
  pShiksha: I("group-banner.webp"),
  pSwachhata: I("real-kund-2.webp"),
  pParyavaran: I("real-plant.webp"),
  pSwasthya: I("init-rally-photo.webp"), // landscape photo: awareness rally
  todayA: I("gallery/photo-22.webp"), // real photo: volunteers at a drive
  todayB: I("gallery/photo-31.webp"), // real photo: volunteers on the street
  todayC: I("team-gloves.webp"),
  todayD: I("gallery/photo-17.webp"), // real photo: street cleanup
  finalA: I("init-environment.webp"),
  finalB: I("real-group.webp"),
  finalC: I("clean-group-1.webp"),
} as const;

/* Final scene: the whole stage is filled with these photos (swap names to change the wall). */
export const FINAL_WALL = [IMG.finalA, IMG.finalB, IMG.finalC, IMG.turnA, IMG.pShiksha, IMG.buildTarp, IMG.community, IMG.kund2];

export type Detail = { text: string; confirm?: boolean; note?: string };

/* Rahul — three distinct areas of expertise. */
export const RAHUL = {
  engineering: [
    "Engineering Mechanics", "Theory of Machines", "Strength of Materials", "Thermodynamics",
    "Fluid Mechanics", "Machine Design", "Heat and Mass Transfer", "Manufacturing Processes",
  ] as string[],
  exam: ["Current Affairs", "Static GK", "Quantitative Aptitude", "Advanced Mathematics", "Reasoning", "History", "Geography", "Polity"] as string[],
  teaching: [
    { text: "Polytechnic Guest Faculty", note: "Approximately 2 years — exact duration and institution still need confirmation" },
  ] as Detail[],
};

/* Jayram — details taken from a separate, partly unclear handwritten note.
   Confirm the names and context before publication. */
export const JAYRAM = {
  skills: [
    { text: "AutoCAD" },
    { text: "Revit" },
    { text: "3D Design Skills" },
    { text: "Science and Technology" },
  ] as Detail[],
  numbers: [
    { value: 5, suffix: " years", label: "Industry Experience" },
    { value: 10, suffix: "+ years", label: "Teaching Experience" },
  ],
  execution: { text: "His role in turning ideas into action" } as Detail,
};

/* Only figures already published on the website (Home / Impact). */
export const TODAY = {
  students: "1,000+",
  volunteers: "60+",
  trees: "120",
  waste: "420",
  events: "25+",
};

export const PILLARS = [
  { id: "shiksha", hi: "Education", title: "Eklavya Batch", line: "Free, regular academic support for students who need it.", img: IMG.pShiksha, pos: "50% 40%" },
  { id: "swachhata", hi: "Cleanliness", title: "Kunds and Public Spaces", line: "Volunteers work together to clean these places and return regularly.", img: IMG.pSwachhata, pos: "50% 55%" },
  { id: "paryavaran", hi: "Environment", title: "Trees and Water Sources", line: "Planting trees and protecting shared water sources.", img: IMG.pParyavaran, pos: "50% 62%" },
  { id: "swasthya", hi: "Mental Health", title: "Digital Habits and Well-being", line: "Open conversations with students about phone use and mental health.", img: IMG.pSwasthya, pos: "50% 50%" },
] as const;

export const FAQ = [
  { q: "Who leads Empirical Shiksha Abhiyan Samiti?", a: "The organisation was founded by Rahul Gite Sir, with Jayram Malakar Sir as Co-Founder, supported by a team of 60+ volunteers in Khandwa." },
  { q: "Do you accept donations?", a: "No. Our founders personally cover the organisation’s expenses. We do not request or accept public donations." },
  { q: "What is the Eklavya Batch?", a: "A free, regular academic support programme for students from middle-income and economically disadvantaged families in Khandwa." },
  { q: "How can I become a volunteer?", a: "Send us a message on WhatsApp or through the Contact page. Students, teachers and neighbours who can spare time each week are welcome." },
  { q: "When was the organisation registered?", a: "Empirical Shiksha Abhiyan Samiti was registered on 13 July 2026 in Khandwa, Madhya Pradesh." },
];

/* ------------------------------------------------------------------
   Founder sections (chapters 3 & 4). Rahul = photo on the LEFT,
   Jayram = photo on the RIGHT. `confirm: true` → shows a "pending confirmation" tag
   while SHOW_UNCONFIRMED is on, and is hidden once it is turned off.
------------------------------------------------------------------- */
export type IconName = "Settings" | "Target" | "BookOpen" | "Users" | "GraduationCap" | "Trophy" | "Briefcase" | "Mountain" | "Monitor" | "BarChart3";
export type Tone = "yellow" | "blue" | "pink" | "green" | "cream";
export type Stat = { icon: IconName; big: string; label: string; tone: Tone; confirm?: boolean };
export type Panel = { icon: IconName; title: string; sub?: string; items: string[]; two?: boolean; mark?: "blue" | "orange" };
export type Card = { icon: IconName; title: string; sub?: string; chips?: string[]; items?: string[]; tone: Tone; confirm?: boolean };
export type FounderData = {
  id: "rahul" | "jayram"; side: "l" | "r"; img: string; alt: string; name: string; role: string; tag: string;
  head: [string, string]; intro: string; decor: "books" | "building"; books?: string[]; note?: string;
  by?: string; stats: Stat[]; cta?: { label: string; page: "contact" }; panels: Panel[]; cards: Card[];
  bottom?: { tag: string; quote: string; chips: { icon: IconName; label: string }[] };
};

export const RAHUL_F: FounderData = {
  id: "rahul", side: "l", img: IMG.rahul, alt: "Rahul Gite, Founder", name: "Rahul Gite Sir", role: "Founder",
  tag: "Founder's Journey",
  head: ["“Knowledge becomes meaningful when it reaches beyond a career", "and changes someone else’s life.”"],
  intro: "A teacher, mentor and technical specialist who chose to put knowledge and experience to work beyond personal gain — supporting education, cleanliness and environmental care through Empirical Shiksha Abhiyan.",
  decor: "books", books: ["SSC(CGL,CHSL,GD)", "Railway", "MPPSC", "Banking"],
  by: "— Rahul Sir",
  stats: [
    { icon: "Trophy", big: "12+ years", label: "Competitive Exam Teaching Experience", tone: "yellow" },
    { icon: "Briefcase", big: "2+ years", label: "Industry and Practical Experience", tone: "blue" },
  ],
  cta: { label: "Connect for Guidance", page: "contact" },
  panels: [
    { icon: "Settings", title: "Academic Experience", sub: "A strong command of foundational and advanced engineering concepts.", items: RAHUL.engineering, mark: "blue" },
    { icon: "Target", title: "Competitive Exam Subjects", sub: "In-depth preparation across the core subjects required for competitive examinations.", items: RAHUL.exam, mark: "orange" },
  ],
  cards: [
    { icon: "GraduationCap", title: "Competitive Exam Experience", sub: "Focused guidance for technical and state-level competitive examinations.", chips: ["SSC(CGL,CHSL,GD)", "Railway", "MPPSC", "Banking"], tone: "blue" },
    { icon: "Users", title: "Student Mentorship", sub: "Experience motivating and guiding thousands of students with sound strategy and consistent support.", tone: "pink" },
    { icon: "Mountain", title: "Our Purpose", sub: "To serve people and nature through education, cleanliness and environmental care — beyond personal interest.", tone: "green" },
  ],
};

export const JAYRAM_F: FounderData = {
  id: "jayram", side: "r", img: IMG.jayram, alt: "Jayram Malakar, Co-Founder", name: "Jayram Malakar Sir", role: "Co-Founder",
  tag: "Co-Founder's Journey",
  head: ["“A child from a small city has as much ability as one from a big city", "— they only need the right direction and practical guidance.”"],
  intro: "A mechanical engineer turned educator, with five years in industry and over ten years of teaching. He believes education is about understanding, not rote learning.",
  decor: "building",
  by: "— Jayram Sir",
  stats: [
    { icon: "Trophy", big: "10+ years", label: "Teaching Experience", tone: "yellow" },
    { icon: "Briefcase", big: "5 years", label: "Industry Experience, Pithampur", tone: "yellow" },
    { icon: "Users", big: "Since 2017", label: "With Empirical Shiksha Abhiyan", tone: "yellow" },
  ],
  panels: [
    { icon: "Monitor", title: "Design Software Knowledge", items: ["AutoCAD", "SolidWorks", "Pro-E", "3ds Max", "Google SketchUp", "Revit Architecture"], two: true, mark: "orange" },
    { icon: "BookOpen", title: "Career Journey", items: [
      "2006–2010: B.E. Mechanical Engineering, Khandwa",
      "2010–2015: Development Engineer, Porwal Auto Components Ltd., Pithampur",
      "2015–2016: Teaching in Indore",
      "Khandwa: Mechanical and Civil design software teaching",
      "2017–Present: Empirical Shiksha Abhiyan",
    ], mark: "orange" },
  ],
  cards: [
    { icon: "GraduationCap", title: "Education", sub: "B.E. Mechanical Engineering (2006–2010), Khandwa", tone: "cream" },
    { icon: "Users", title: "From Factory to Classroom", items: ["5 years as Development Engineer at Porwal Auto Components Ltd., Pithampur", "Learned how textbook knowledge works on the factory floor", "Teaching since 2015 — Indore first, then Khandwa"], tone: "cream" },
  ],
  bottom: {
    tag: "Teaching Philosophy",
    quote: "Learning should not be rote memorisation — it should become understanding.",
    chips: [
      { icon: "Monitor", label: "Design Software" }, { icon: "Briefcase", label: "Industry Experience" },
      { icon: "Settings", label: "Mechanical and Civil" }, { icon: "Users", label: "Student Mentorship" }, { icon: "Target", label: "Practical Learning" },
    ],
  },
};
