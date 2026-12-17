export const categoryKeys = [
  "ai", "development", "automation", "itsm", "projects", "creative", "hr",
] as const;

type Category = (typeof categoryKeys)[number];
type Level = "beginner" | "intermediate" | "advanced";
type ProgramRecord = {
  category: Category;
  level: Level;
  hours: number;
  published: boolean;
};

// Stable keys link translated content, public routes and proposal requests.
export const records = {
  "ai-for-business": { category: "ai", level: "beginner", hours: 3, published: true },
  "ai-for-employees": { category: "ai", level: "beginner", hours: 5, published: true },
  "vibe-coding": { category: "development", level: "beginner", hours: 6, published: true },
  "vibe-coding-for-developers": { category: "development", level: "advanced", hours: 6, published: true },
  "ai-for-lawyers": { category: "ai", level: "beginner", hours: 5, published: true },
  "ai-for-finance": { category: "automation", level: "intermediate", hours: 5, published: true },
  "ai-for-hr": { category: "ai", level: "beginner", hours: 5, published: true },
  "ai-for-marketing": { category: "ai", level: "beginner", hours: 5, published: true },
  "ai-video": { category: "creative", level: "beginner", hours: 6, published: true },
  "ai-agents": { category: "automation", level: "intermediate", hours: 6, published: true },
  "excel-kpi": { category: "automation", level: "intermediate", hours: 6, published: true },
  "ai-governance": { category: "ai", level: "intermediate", hours: 4, published: true },
  itil: { category: "itsm", level: "beginner", hours: 16, published: true },
  "project-management": { category: "projects", level: "beginner", hours: 16, published: true },
  "ai-project-management": { category: "projects", level: "intermediate", hours: 6, published: true },
  "hr-performance": { category: "hr", level: "intermediate", hours: 6, published: true },
  "hr-team": { category: "hr", level: "beginner", hours: 6, published: true },
  "hr-strategy": { category: "hr", level: "intermediate", hours: 6, published: true },
  "hr-analytics": { category: "hr", level: "intermediate", hours: 6, published: true },
  "hr-model": { category: "hr", level: "intermediate", hours: 6, published: true },
  "hr-culture": { category: "hr", level: "beginner", hours: 5, published: true },
  "hr-management": { category: "hr", level: "beginner", hours: 6, published: true },
} satisfies Record<string, ProgramRecord>;

export type Slug = keyof typeof records;

export type CatalogDictionary = {
  categories: Record<Category, string>;
  levels: Record<Level, string>;
  format: string;
  labels: {
    title: string;
    subtitle: string;
    category: string;
    level: string;
    duration: string;
    format: string;
    anyCategory: string;
    anyLevel: string;
    anyDuration: string;
    reset: string;
    count: string;
    empty: string;
    showAll: string;
    details: string;
    proposal: string;
    result: string;
    durationNote: string;
    onRequest: string;
    home: string;
    catalog: string;
    breadcrumbs: string;
    topics: string;
    tools: string;
    related: string;
    location: string;
    itilNote: string;
  };
  programs: Record<Slug, {
    title: string;
    description: string;
    result: string;
  }>;
};
