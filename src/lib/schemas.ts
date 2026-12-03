import { z } from "zod";

export const ACADEMIC_STAGES = [
  "Class 10",
  "1st Year",
  "2nd Year",
  "3rd Year",
  "Final Year",
  "Recent Grad",
] as const;

export const ACADEMIC_STAGE_LABELS: Record<(typeof ACADEMIC_STAGES)[number], string> = {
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

export const CAREER_DOMAIN_LABELS: Record<(typeof CAREER_DOMAINS)[number], string> = {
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

export const MILESTONE_STATUSES = ["todo", "in_progress", "completed"] as const;
export const AI_PROVIDERS = ["agy-cli", "gemini", "demo"] as const;
export const RUNTIME_MODES = ["local-agy", "gemini-api", "demo"] as const;

export const AcademicStageSchema = z.enum(ACADEMIC_STAGES);
export const CareerDomainSchema = z.enum(CAREER_DOMAINS);
export const BudgetTierSchema = z.enum(BUDGET_TIERS);
export const MilestoneStatusSchema = z.enum(MILESTONE_STATUSES);
export const AiProviderSchema = z.enum(AI_PROVIDERS);
export type RuntimeMode = (typeof RUNTIME_MODES)[number];
export type AiProvider = z.infer<typeof AiProviderSchema>;
export type CareerDomain = z.infer<typeof CareerDomainSchema>;

export const StudentProfileSchema = z.object({
  name: z.string().trim().max(60).optional().default(""),
  stage: AcademicStageSchema,
  domain: CareerDomainSchema.optional().default("Engineering"),
  targetGoal: z.string().trim().min(3).max(180),
  interests: z.array(z.string().trim().min(1).max(60)).min(1).max(6),
  skills: z.array(z.string().trim().min(1).max(60)).min(1).max(15),
  weeklyHours: z.number().int().min(2).max(50),
  horizonWeeks: z.number().int().min(4).max(24),
  budget: BudgetTierSchema,
});

export type AcademicStage = z.infer<typeof AcademicStageSchema>;
export type BudgetTier = z.infer<typeof BudgetTierSchema>;
export type MilestoneStatus = z.infer<typeof MilestoneStatusSchema>;
export type StudentProfile = z.infer<typeof StudentProfileSchema>;

export const CareerRecommendationSchema = z.object({
  id: z.string().trim().min(1).max(80),
  title: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(200),
  fitScore: z.number().int().min(1).max(100),
  reasons: z.array(z.string().trim().min(2).max(260)).min(2).max(5),
  prerequisites: z.array(z.string().trim().min(2).max(200)).min(1).max(6),
  gaps: z.array(z.string().trim().min(2).max(200)).min(1).max(6),
  targetRoles: z.array(z.string().trim().min(2).max(100)).min(1).max(5),
  estimatedWeeksToReady: z.number().int().min(2).max(52),
});

export type CareerRecommendation = z.infer<typeof CareerRecommendationSchema>;

export const RecommendationsPayloadSchema = z.object({
  studentSummary: z.string().trim().min(5).max(400),
  recommendations: z.array(CareerRecommendationSchema).min(2).max(4),
});

export const RecommendationsResponseSchema = RecommendationsPayloadSchema.extend({
  provider: AiProviderSchema,
  model: z.string().min(1),
  generatedAt: z.string().min(1),
});

export type RecommendationsResponse = z.infer<typeof RecommendationsResponseSchema>;

export const RoadmapMilestoneSchema = z.object({
  id: z.string().trim().min(1).max(80),
  phase: z.string().trim().min(2).max(100),
  weekRange: z.string().trim().min(2).max(60),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(500),
  estimatedHours: z.number().int().min(1).max(80),
  deliverable: z.string().trim().min(3).max(240),
  resourceTitle: z.string().trim().min(2).max(140),
  resourceCost: z.string().trim().min(1).max(40),
  skillsGained: z.array(z.string().trim().min(1).max(50)).min(1).max(6),
  status: MilestoneStatusSchema.default("todo"),
  completedAt: z.string().optional(),
});

export type RoadmapMilestone = z.infer<typeof RoadmapMilestoneSchema>;

export const RoadmapGenerationPayloadSchema = z.object({
  summary: z.string().trim().min(5).max(400),
  milestones: z.array(RoadmapMilestoneSchema.omit({ status: true, completedAt: true })).min(4).max(12),
});

export const RoadmapPlanSchema = z.object({
  id: z.string().trim().min(1).max(80),
  pathId: z.string().trim().min(1).max(80),
  pathTitle: z.string().trim().min(2).max(120),
  weeklyHours: z.number().int().min(2).max(50),
  horizonWeeks: z.number().int().min(4).max(24),
  summary: z.string().trim().min(5).max(400),
  generatedAt: z.string().min(1),
  lastRevisedAt: z.string().optional(),
  provider: AiProviderSchema,
  model: z.string().min(1),
  milestones: z.array(RoadmapMilestoneSchema).min(1).max(20),
});

export type RoadmapPlan = z.infer<typeof RoadmapPlanSchema>;

export const RevisionChangeSummarySchema = z.object({
  milestoneId: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(140),
  changeType: z.enum(["rescoped", "re-paced", "added", "removed", "unchanged"]),
  note: z.string().trim().min(2).max(240),
});

export const RevisionGenerationPayloadSchema = z.object({
  newHorizonWeeks: z.number().int().min(4).max(36),
  rationale: z.string().trim().min(5).max(400),
  timelineImpact: z.string().trim().min(5).max(300),
  updatedUpcomingMilestones: z
    .array(RoadmapMilestoneSchema.omit({ completedAt: true }))
    .min(1)
    .max(15),
  changesSummary: z.array(RevisionChangeSummarySchema).min(1).max(15),
});

export const ProposedRevisionSchema = z.object({
  id: z.string().min(1),
  previousWeeklyHours: z.number().int().min(2).max(50),
  newWeeklyHours: z.number().int().min(2).max(50),
  newHorizonWeeks: z.number().int().min(4).max(36),
  rationale: z.string().min(1),
  timelineImpact: z.string().min(1),
  preservedCompletedIds: z.array(z.string()),
  updatedUpcomingMilestones: z.array(RoadmapMilestoneSchema),
  changesSummary: z.array(RevisionChangeSummarySchema),
  createdAt: z.string().min(1),
  provider: AiProviderSchema,
  model: z.string().min(1),
});

export type ProposedRevision = z.infer<typeof ProposedRevisionSchema>;

export const RoadmapRequestSchema = z.object({
  profile: StudentProfileSchema,
  selectedPath: CareerRecommendationSchema,
});

export const RevisionRequestSchema = z.object({
  profile: StudentProfileSchema,
  currentRoadmap: RoadmapPlanSchema,
  newWeeklyHours: z.number().int().min(2).max(50),
  reason: z.string().trim().max(240).optional().default(""),
});

export const OpportunityGroundingRequestSchema = z.object({
  profile: StudentProfileSchema,
  opportunityIds: z.array(z.string().trim().min(1).max(60)).min(1).max(8),
});

export interface GroundedOpportunityUpdate {
  opportunityId: string;
  verifiedDeadlineText: string;
  sourceNote: string;
  citations: Array<{ title: string; url: string }>;
  checkedAt: string;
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
    weeklyHours: 10,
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

export const GITHUB_REPO_URL_REGEX =
  /^https:\/\/github\.com\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/?$/;

export const ProjectEvaluationRequestSchema = z.object({
  milestoneId: z.string().trim().min(1).max(80),
  milestoneTitle: z.string().trim().min(2).max(160),
  milestoneDeliverable: z.string().trim().min(2).max(260),
  domain: CareerDomainSchema.default("Engineering"),
  repoUrl: z
    .string()
    .trim()
    .regex(
      GITHUB_REPO_URL_REGEX,
      "Enter a valid public GitHub repository URL (https://github.com/owner/repo)"
    ),
  summary: z.string().trim().min(10).max(500),
});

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

