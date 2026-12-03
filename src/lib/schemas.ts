import { z } from "zod";
import {
  ACADEMIC_STAGES,
  AI_PROVIDERS,
  BUDGET_TIERS,
  CAREER_DOMAINS,
  MILESTONE_STATUSES,
  parseGitHubRepoUrl,
} from "./domain-config";

export * from "./domain-config";

export const AcademicStageSchema = z.enum(ACADEMIC_STAGES);
export const CareerDomainSchema = z.enum(CAREER_DOMAINS);
export const BudgetTierSchema = z.enum(BUDGET_TIERS);
export const MilestoneStatusSchema = z.enum(MILESTONE_STATUSES);
export const AiProviderSchema = z.enum(AI_PROVIDERS);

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

export const RecommendationsPayloadSchema = z.object({
  studentSummary: z.string().trim().min(5).max(400),
  recommendations: z.array(CareerRecommendationSchema).min(2).max(4),
});

export const RecommendationsResponseSchema = RecommendationsPayloadSchema.extend({
  optionalExplanation: z.object({
    text: z.string().min(10).max(240),
    model: z.string().min(1),
  }).optional(),
  provider: AiProviderSchema,
  model: z.string().min(1),
  generatedAt: z.string().min(1),
});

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
  prerequisiteId: z.string().optional(),
  dueDate: z.string().optional(),
});

export const RoadmapGenerationPayloadSchema = z.object({
  summary: z.string().trim().min(5).max(400),
  milestones: z
    .array(RoadmapMilestoneSchema.omit({ status: true, completedAt: true }))
    .min(4)
    .max(12),
});

export const RoadmapPlanSchema = z.object({
  id: z.string().trim().min(1).max(80),
  pathId: z.string().trim().min(1).max(80),
  pathTitle: z.string().trim().min(2).max(120),
  weeklyHours: z.number().int().min(2).max(50),
  horizonWeeks: z.number().int().min(4).max(2000),
  summary: z.string().trim().min(5).max(400),
  generatedAt: z.string().min(1),
  lastRevisedAt: z.string().optional(),
  provider: AiProviderSchema,
  model: z.string().min(1),
  milestones: z.array(RoadmapMilestoneSchema).min(1).max(20),
});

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

export const ProjectEvaluationRequestSchema = z.object({
  milestoneId: z.string().trim().min(1).max(80),
  milestoneTitle: z.string().trim().min(2).max(160),
  milestoneDeliverable: z.string().trim().min(2).max(260),
  domain: CareerDomainSchema.default("Engineering"),
  repoUrl: z
    .string()
    .trim()
    .refine(
      (url) => parseGitHubRepoUrl(url) !== null,
      "Enter a valid public GitHub repository URL (https://github.com/owner/repo)"
    ),
  summary: z.string().trim().min(10).max(500),
});
