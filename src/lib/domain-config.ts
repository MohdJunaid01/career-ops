export const ACADEMIC_STAGES = [
  "Class 10",
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Recent Grad",
] as const;

export type AcademicStage = (typeof ACADEMIC_STAGES)[number];

export const ACADEMIC_STAGE_LABELS: Record<AcademicStage, string> = {
  "Class 10": "Class 10 (High School — Stream & Foundations)",
  "1st Year": "1st Year Bachelor's",
  "2nd Year": "2nd Year Bachelor's",
  "3rd Year": "3rd Year Bachelor's",
  "Final Year": "Final Year Bachelor's",
  "Recent Grad": "Recent Graduate",
};

export const CAREER_DOMAINS = [
  "Exploring",
  "Engineering",
  "Medicine",
  "Commerce",
] as const;

export type CareerDomain = (typeof CAREER_DOMAINS)[number];

export const CAREER_DOMAIN_LABELS: Record<CareerDomain, string> = {
  Exploring: "Exploring All Streams (Engineering, Medicine, Commerce)",
  Engineering: "Engineering & Computer Science",
  Medicine: "Medicine & Biomedical Education (Non-Clinical Prep)",
  Commerce: "Commerce, Finance & Economics",
};

export const BUDGET_TIERS = [
  "$0 / Free only",
  "Low (< $25/mo)",
  "Flexible",
] as const;

export type BudgetTier = (typeof BUDGET_TIERS)[number];

export const MILESTONE_STATUSES = ["todo", "in_progress", "completed"] as const;
export type MilestoneStatus = (typeof MILESTONE_STATUSES)[number];

export const AI_PROVIDERS = ["agy-cli", "gemini", "demo"] as const;
export type AiProvider = (typeof AI_PROVIDERS)[number];

export const RUNTIME_MODES = ["local-agy", "gemini-api", "demo"] as const;
export type RuntimeMode = (typeof RUNTIME_MODES)[number];

export interface StudentProfile {
  name: string;
  stage: AcademicStage;
  domain: CareerDomain;
  targetGoal: string;
  interests: string[];
  skills: string[];
  weeklyHours: number;
  horizonWeeks: number;
  budget: BudgetTier;
}

export interface CareerRecommendation {
  id: string;
  title: string;
  tagline: string;
  fitScore: number;
  reasons: string[];
  prerequisites: string[];
  gaps: string[];
  targetRoles: string[];
  estimatedWeeksToReady: number;
}

export interface RecommendationsResponse {
  studentSummary: string;
  optionalExplanation?: { text: string; model: string };
  recommendations: CareerRecommendation[];
  provider: AiProvider;
  model: string;
  generatedAt: string;
}

export interface RoadmapMilestone {
  id: string;
  phase: string;
  weekRange: string;
  title: string;
  description: string;
  estimatedHours: number;
  deliverable: string;
  resourceTitle: string;
  resourceCost: string;
  skillsGained: string[];
  status: MilestoneStatus;
  completedAt?: string;
  prerequisiteId?: string;
  dueDate?: string;
}

export interface RoadmapPlan {
  id: string;
  pathId: string;
  pathTitle: string;
  weeklyHours: number;
  horizonWeeks: number;
  summary: string;
  generatedAt: string;
  lastRevisedAt?: string;
  provider: AiProvider;
  model: string;
  milestones: RoadmapMilestone[];
}

export interface RevisionChangeSummary {
  milestoneId: string;
  title: string;
  changeType: "rescoped" | "re-paced" | "added" | "removed" | "unchanged";
  note: string;
}

export interface ProposedRevision {
  id: string;
  previousWeeklyHours: number;
  newWeeklyHours: number;
  newHorizonWeeks: number;
  rationale: string;
  timelineImpact: string;
  preservedCompletedIds: string[];
  updatedUpcomingMilestones: RoadmapMilestone[];
  changesSummary: RevisionChangeSummary[];
  createdAt: string;
  provider: AiProvider;
  model: string;
}

export interface GroundedOpportunityUpdate {
  opportunityId: string;
  verifiedDeadlineText: string;
  sourceNote: string;
  citations: Array<{ title: string; url: string }>;
  checkedAt: string;
}

export interface ProjectRubricCriterion {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface ProjectSubmission {
  id: string;
  milestoneId: string;
  milestoneTitle: string;
  repoUrl: string;
  summary: string;
  evaluatedAt: string;
  evaluationMode: "live-github" | "demo-simulated";
  totalScore: number;
  passed: boolean;
  repoMetadata?: {
    fullName: string;
    description: string;
    stars: number;
    defaultBranch: string;
    language: string | null;
    hasReadme: boolean;
  };
  criteria: ProjectRubricCriterion[];
  verdictNote: string;
}

export const ALLOWED_CERT_MIME_TYPES = [
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export const MAX_CERT_FILE_BYTES = 1024 * 1024; // 1 MB local prototype cap

export interface CertificateEvidence {
  id: string;
  optionId: string;
  title: string;
  provider: string;
  costTier: "Free" | "Paid";
  linkedSkill: string;
  fileName: string;
  fileType: string;
  fileSizeBytes: number;
  status: "pending_review" | "confirmed" | "rejected";
  attachedAt: string;
  reviewedAt?: string;
  reviewerNote?: string;
}

export const COURSEWORK_SCALE_NAME = "4.0 GPA Scale" as const;

export const GRADE_POINTS = {
  A: 4.0,
  "A-": 3.7,
  "B+": 3.3,
  B: 3.0,
  "B-": 2.7,
  "C+": 2.3,
  C: 2.0,
  D: 1.0,
  F: 0.0,
} as const;

export type CourseLetterGrade = keyof typeof GRADE_POINTS;

export interface CourseEntry {
  id: string;
  code: string;
  title: string;
  credits: number;
  grade: CourseLetterGrade;
  weeklyHours: number;
  isStarterSample?: boolean;
}

export interface ActivityEvent {
  id: string;
  date: string; // YYYY-MM-DD
  type:
    | "onboarding"
    | "milestone"
    | "project"
    | "certificate"
    | "coursework"
    | "revision";
  label: string;
  hoursDelta: number;
  isStarterDemo?: boolean;
}

export const GITHUB_REPO_URL_REGEX =
  /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/?$/;

/**
 * Validates a public GitHub repository URL and rejects dot/traversal path segments.
 */
export function parseGitHubRepoUrl(
  rawUrl: string
): { owner: string; repo: string } | null {
  const match = rawUrl.trim().match(GITHUB_REPO_URL_REGEX);
  if (!match) return null;
  const [, owner, repo] = match;
  if (
    owner === "." ||
    owner === ".." ||
    repo === "." ||
    repo === ".." ||
    owner.includes("..") ||
    repo.includes("..")
  ) {
    return null;
  }
  return { owner, repo };
}

/**
 * Resolves the effective career domain for a stage/domain pair.
 */
export function resolveProfileDomain(
  stage: AcademicStage,
  domain?: CareerDomain
): CareerDomain {
  if (domain) return domain;
  return stage === "Class 10" ? "Exploring" : "Engineering";
}

/**
 * Stable profile fingerprint for deduplicating recommendation requests
 * (ignores display name, which does not alter path analysis).
 */
export function getProfileAnalysisKey(profile: StudentProfile): string {
  return JSON.stringify({
    stage: profile.stage,
    domain: resolveProfileDomain(profile.stage, profile.domain),
    targetGoal: profile.targetGoal.trim(),
    interests: [...profile.interests].map((s) => s.trim()).sort(),
    skills: [...profile.skills].map((s) => s.trim()).sort(),
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    budget: profile.budget,
  });
}

export const DEMO_FIRST_YEAR_PRESETS: Record<
  "engineering" | "medicine" | "commerce",
  StudentProfile
> = {
  engineering: {
    name: "Aarav (Demo · Engineering)",
    stage: "1st Year",
    domain: "Engineering",
    targetGoal:
      "Build core CS foundations and qualify for first-year open-source programs or early internships",
    interests: ["Full-Stack Engineering", "AI/ML Systems", "Developer Tools"],
    skills: ["Python", "HTML/CSS", "Git", "SQL", "TypeScript"],
    weeklyHours: 6,
    horizonWeeks: 12,
    budget: "$0 / Free only",
  },
  medicine: {
    name: "Meera (Demo · Medicine)",
    stage: "1st Year",
    domain: "Medicine",
    targetGoal:
      "Master 1st-year pre-clinical study systems and prepare for undergraduate biomedical research fellowships",
    interests: [
      "Anatomy & Physiology Foundations",
      "Biomedical Research Literacy",
      "Public Health & Epidemiology",
    ],
    skills: [
      "Biology",
      "Chemistry",
      "Academic Writing",
      "Biostatistics Basics",
      "Study Systems",
    ],
    weeklyHours: 8,
    horizonWeeks: 12,
    budget: "$0 / Free only",
  },
  commerce: {
    name: "Rohan (Demo · Commerce)",
    stage: "1st Year",
    domain: "Commerce",
    targetGoal:
      "Build accounting, spreadsheet modeling, and financial analysis skills for early finance & audit internships",
    interests: [
      "Financial Accounting & Audit",
      "Corporate Finance & Valuation",
      "Business Analytics & FinTech",
    ],
    skills: [
      "Financial Accounting",
      "Excel / Spreadsheets",
      "Economics",
      "SQL",
      "Communication",
    ],
    weeklyHours: 10,
    horizonWeeks: 12,
    budget: "$0 / Free only",
  },
};

export const DEMO_FIRST_YEAR_PROFILE: StudentProfile =
  DEMO_FIRST_YEAR_PRESETS.engineering;

export const DEMO_CLASS_10_PROFILE: StudentProfile = {
  name: "Diya (Demo · Class 10)",
  stage: "Class 10",
  domain: "Exploring",
  targetGoal:
    "Explore Class 11–12 streams across Engineering, Medicine & Commerce and build foundations",
  interests: [
    "Computer Science & Math",
    "Human Biology & Pre-Med",
    "Economics & Financial Markets",
  ],
  skills: ["Math", "Python", "Biology", "Economics", "Problem Solving"],
  weeklyHours: 6,
  horizonWeeks: 12,
  budget: "$0 / Free only",
};

export interface DomainContextRule {
  interestPresets: string[];
  skillPresets: string[];
  defaultGoal: string;
  defaultWeeklyHours: number;
  aiPromptNote: string;
  revisionExamples: Array<{ label: string; hours: number; reason: string }>;
  starterCourses: Omit<CourseEntry, "id" | "isStarterSample">[];
  starterActivityLabels: [string, string];
}

export const DOMAIN_CONTEXT_RULES: Record<CareerDomain, DomainContextRule> = {
  Exploring: {
    interestPresets: [
      "Computer Science & Math",
      "Human Biology & Pre-Med",
      "Economics & Financial Markets",
      "AI/ML Systems",
      "Public Health Education",
      "Business Analytics",
    ],
    skillPresets: [
      "Math",
      "Python",
      "Biology",
      "Chemistry",
      "Economics",
      "HTML/CSS",
      "Excel / Spreadsheets",
      "Problem Solving",
      "Academic Writing",
    ],
    defaultGoal: DEMO_CLASS_10_PROFILE.targetGoal,
    defaultWeeklyHours: 6,
    aiPromptNote:
      "Selected domain is EXPLORING across Engineering, Medicine (non-clinical education prep), and Commerce.",
    revisionExamples: [
      {
        label: "Board Exam Prep (4 hrs/wk)",
        hours: 4,
        reason: "Class 10 board exam revision month",
      },
      {
        label: "Post-Exam Break (14 hrs/wk)",
        hours: 14,
        reason: "School break after exams",
      },
    ],
    starterCourses: [
      { code: "MATH-10", title: "Class 10 Mathematics", credits: 4, grade: "A", weeklyHours: 6 },
      { code: "SCI-10", title: "Class 10 Science (Physics, Chem, Bio)", credits: 4, grade: "A-", weeklyHours: 6 },
      { code: "CS-10", title: "Computer Applications / Foundations", credits: 2, grade: "A", weeklyHours: 3 },
    ],
    starterActivityLabels: [
      "Starter Demo Record: Completed typed Git repo baseline",
      "Starter Demo Record: Verified unit tests & API schema",
    ],
  },
  Engineering: {
    interestPresets: [
      "Full-Stack Engineering",
      "AI/ML Systems",
      "Backend & Distributed Systems",
      "Developer Tools",
      "Cloud & DevOps",
      "Cybersecurity",
    ],
    skillPresets: [
      "Python",
      "TypeScript",
      "React",
      "Git",
      "SQL",
      "HTML/CSS",
      "C++",
      "Java",
      "DSA",
    ],
    defaultGoal: DEMO_FIRST_YEAR_PRESETS.engineering.targetGoal,
    defaultWeeklyHours: 10,
    aiPromptNote: "Selected domain is ENGINEERING / Computer Science.",
    revisionExamples: [
      {
        label: "Midterm Labs (5 hrs/wk)",
        hours: 5,
        reason: "Midterm exams and lab deadlines",
      },
      {
        label: "Break Sprint (15 hrs/wk)",
        hours: 15,
        reason: "Semester break project sprint",
      },
    ],
    starterCourses: [
      { code: "CS-101", title: "Intro to Programming & Problem Solving", credits: 4, grade: "A", weeklyHours: 6 },
      { code: "MATH-102", title: "Discrete Mathematics & Logic", credits: 4, grade: "A-", weeklyHours: 5 },
      { code: "ENG-103", title: "Systems & Technical Communication", credits: 3, grade: "B+", weeklyHours: 3 },
    ],
    starterActivityLabels: [
      "Starter Demo Record: Completed typed Git repo baseline",
      "Starter Demo Record: Verified unit tests & API schema",
    ],
  },
  Medicine: {
    interestPresets: [
      "Anatomy & Physiology Foundations",
      "Biomedical Research Literacy",
      "Public Health & Epidemiology",
      "Biochemistry & Genetics",
      "Medical Ethics & Communication",
    ],
    skillPresets: [
      "Biology",
      "Chemistry",
      "Academic Writing",
      "Biostatistics Basics",
      "Study Systems",
      "Research Ethics",
      "Excel / Spreadsheets",
    ],
    defaultGoal: DEMO_FIRST_YEAR_PRESETS.medicine.targetGoal,
    defaultWeeklyHours: 8,
    aiPromptNote:
      "Selected domain is MEDICINE (medical education, pre-clinical study systems, biomedical research literacy, public health only — provide ZERO clinical, diagnostic, or patient-care advice).",
    revisionExamples: [
      {
        label: "Anatomy Block Exam (4 hrs/wk)",
        hours: 4,
        reason: "1st-year Anatomy & Physiology block assessment",
      },
      {
        label: "Semester Break (14 hrs/wk)",
        hours: 14,
        reason: "Term break research reading sprint",
      },
    ],
    starterCourses: [
      { code: "ANAT-101", title: "Human Anatomy Foundations", credits: 4, grade: "A-", weeklyHours: 8 },
      { code: "PHYS-102", title: "Medical Physiology I", credits: 4, grade: "B+", weeklyHours: 7 },
      { code: "BIOC-103", title: "Biochemistry & Cellular Metabolism", credits: 3, grade: "A", weeklyHours: 5 },
    ],
    starterActivityLabels: [
      "Starter Demo Record: Set up Anatomy spaced-repetition deck",
      "Starter Demo Record: Reviewed OpenWHO epidemiology intro",
    ],
  },
  Commerce: {
    interestPresets: [
      "Financial Accounting & Audit",
      "Corporate Finance & Valuation",
      "Business Analytics & FinTech",
      "Macroeconomics & Policy",
      "CA / CFA Exam Preparation",
    ],
    skillPresets: [
      "Financial Accounting",
      "Excel / Spreadsheets",
      "Economics",
      "SQL",
      "Communication",
      "Presentation",
      "Math",
    ],
    defaultGoal: DEMO_FIRST_YEAR_PRESETS.commerce.targetGoal,
    defaultWeeklyHours: 10,
    aiPromptNote:
      "Selected domain is COMMERCE (accounting, finance, economics, business analytics, CA/CFA preparation — do NOT default to software engineering).",
    revisionExamples: [
      {
        label: "Accounting Finals (5 hrs/wk)",
        hours: 5,
        reason: "Semester accounting & economics finals",
      },
      {
        label: "Summer Break (15 hrs/wk)",
        hours: 15,
        reason: "Holiday spreadsheet modeling sprint",
      },
    ],
    starterCourses: [
      { code: "ACCT-101", title: "Financial Accounting I", credits: 4, grade: "A", weeklyHours: 5 },
      { code: "ECON-102", title: "Microeconomics & Markets", credits: 4, grade: "A-", weeklyHours: 5 },
      { code: "STAT-103", title: "Business Statistics & Excel", credits: 3, grade: "B+", weeklyHours: 4 },
    ],
    starterActivityLabels: [
      "Starter Demo Record: Built 3-statement Excel template",
      "Starter Demo Record: Analyzed 2 public annual report ratios",
    ],
  },
};

export function getDefaultGoalForContext(
  stage: AcademicStage,
  domain: CareerDomain
): string {
  if (stage === "Class 10") {
    return DOMAIN_CONTEXT_RULES.Exploring.defaultGoal;
  }
  return DOMAIN_CONTEXT_RULES[domain].defaultGoal;
}

export function getRevisionExamplesForProfile(profile: StudentProfile) {
  if (profile.stage === "Class 10") {
    return DOMAIN_CONTEXT_RULES.Exploring.revisionExamples;
  }
  const domain = resolveProfileDomain(profile.stage, profile.domain);
  return DOMAIN_CONTEXT_RULES[domain].revisionExamples;
}

/**
 * Single authoritative stage + domain guidance instruction shared by server AI adapters.
 */
export function buildStageGuidanceInstruction(
  stage: AcademicStage,
  domain: CareerDomain = "Engineering"
): string {
  const resolvedDomain = resolveProfileDomain(stage, domain);
  const domainNote = DOMAIN_CONTEXT_RULES[resolvedDomain].aiPromptNote;

  if (stage === "Class 10") {
    return `${domainNote} Student is in Class 10 (high school). Provide age-appropriate Class 11-12 stream and subject selection guidance across Engineering (PCM+CS), Medicine (PCB, education prep only), and Commerce (Accountancy/Economics/Math), keep workload board-exam safe, and do NOT recommend college-only or adult jobs.`;
  }
  if (stage === "1st Year") {
    return `${domainNote} Student is a 1st-year bachelor's undergraduate. Tailor all paths, prerequisites, gaps, resources, and target roles strictly to ${resolvedDomain} (never default to software engineering if Medicine or Commerce is selected).`;
  }
  return `${domainNote} Tailor paths, prerequisites, gaps, and target roles specifically to academic stage "${stage}" and domain "${resolvedDomain}".`;
}

export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#050508]";
