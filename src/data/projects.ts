// Language-neutral project data. Translated copy (category, description, …)
// lives in src/i18n/{en,vi}.ts under `projects.<id>`.
export type Project = {
  id: "triagedesk" | "v-aim" | "appmeter" | "hcmut-tutor" | "wine-quality";
  title: string;
  year: string;
  technologies: string[];
  links?: { demo?: string; github?: string };
  featured: boolean;
  /** Temporarily taken off the page without deleting the entry. */
  hidden?: boolean;
  /** Grid span on desktop: wide cards take 7 of 12 columns. */
  size: "wide" | "narrow";
};

export const projects: Project[] = [
  {
    id: "appmeter",
    title: "AppMeter",
    year: "2026",
    technologies: ["Angular", "PrimeNG", "ASP.NET Core", "SQL Server"],
    featured: true,
    size: "wide",
  },
  {
    id: "v-aim",
    title: "V-AIM",
    year: "2026",
    technologies: ["React", "TypeScript", "Python"],
    featured: true,
    hidden: true,
    size: "narrow",
  },
  {
    id: "hcmut-tutor",
    title: "Tutor–Mentee",
    year: "2025",
    technologies: ["ReactJS", "FastAPI", "PostgreSQL", "JWT"],
    featured: true,
    size: "narrow",
  },
  {
    id: "wine-quality",
    title: "Wine Quality",
    year: "2025",
    technologies: ["ReactJS", "Node.js", "MySQL", "Python", "XGBoost"],
    featured: true,
    size: "wide",
  },
  {
    id: "triagedesk",
    title: "TriageDesk",
    year: "2026",
    technologies: ["React", "TypeScript", "Node.js", "PostgreSQL", "Python", "FastAPI"],
    links: { github: "https://github.com/KH-915/triagedesk" },
    featured: true,
    size: "narrow",
  },
];
