import type { Slug } from "../catalog/model";

export const choices = {
  size: ["small", "medium", "large", "enterprise"],
  industry: ["finance", "legal", "tech", "retail", "public", "other"],
  usage: ["none", "trial", "regular", "integrated"],
  policy: ["none", "draft", "approved", "reviewed"],
  task: ["documents", "reports", "content", "hr", "workflow", "development"],
  skills: ["basic", "office", "data", "advanced"],
  goal: ["productivity", "safety", "analytics", "scale"],
} as const;

export type Question = keyof typeof choices;
export type Answers = { [K in Question]: (typeof choices)[K][number] };
export const questions = Object.keys(choices) as Question[];

const industries: Record<Answers["industry"], Slug> = {
  finance: "ai-for-finance", legal: "ai-for-lawyers", tech: "vibe-coding-for-developers",
  retail: "ai-for-marketing", public: "ai-governance", other: "ai-for-business",
};

const tasks: Record<Answers["task"], Slug> = {
  documents: "ai-for-employees", reports: "excel-kpi", content: "ai-for-marketing",
  hr: "ai-for-hr", workflow: "ai-agents", development: "vibe-coding",
};

const goals: Record<Answers["goal"], Slug> = {
  productivity: "ai-for-employees", safety: "ai-governance",
  analytics: "excel-kpi", scale: "ai-project-management",
};

function complete(answers: Partial<Answers>): answers is Answers {
  return questions.every((key) => choices[key].some((option) => option === answers[key]));
}

export function diagnose(answers: Partial<Answers>) {
  if (!complete(answers)) return null;
  const { size, industry, usage, policy, task, skills, goal } = answers;
  // Only maturity signals affect the score. Context changes the proposed plan.
  const use = choices.usage.indexOf(usage);
  const rules = choices.policy.indexOf(policy);
  const ability = choices.skills.indexOf(skills);
  const score = Math.round((use + rules + ability) * 100 / 9);
  const level = score < 34 ? "start" : score < 67 ? "pilot" : score < 89 ? "growth" : "mature";
  const format = size === "enterprise" ? "trainers" : size === "large" ? "groups"
    : size === "small" ? "workshop" : "team";
  const next = rules < 2 ? "rules" : ability < 2 ? "basics" : use < 2 ? "pilot" : "measure";
  const developer = skills === "advanced" && task === "development";
  const taskSlug = developer ? "vibe-coding-for-developers" : tasks[task];
  const industrySlug = industry === "tech" && ability < 2 ? "vibe-coding" : industries[industry];
  const foundation = rules < 2 ? "ai-governance" : ability < 2 ? "ai-for-employees" : "ai-for-business";
  const programs = new Set<Slug>([
    taskSlug, goals[goal], industrySlug, foundation,
    "ai-for-business", "ai-for-employees", "ai-governance",
  ]);
  return { score, level, format, next, task, goal, programs: [...programs].slice(0, 3) } as const;
}

export type Diagnosis = NonNullable<ReturnType<typeof diagnose>>;
