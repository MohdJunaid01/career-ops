import type {
  AiProvider,
  CareerRecommendation,
  ProposedRevision,
  RevisionChangeSummary,
  RoadmapMilestone,
  RoadmapPlan,
  StudentProfile,
} from "../domain-config";

/**
 * Strips control characters and delimiter closing tags before embedding untrusted
 * user input into LLM prompts.
 */
export function sanitizeUntrustedData(value: unknown): string {
  const raw = JSON.stringify(value);
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/<\/?untrusted_student_input>/gi, "");
}

export function sanitizeCitationUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  return trimmed;
}

export function splitRoadmapMilestonesForRevision(currentRoadmap: RoadmapPlan): {
  completedMilestones: RoadmapMilestone[];
  upcomingMilestones: RoadmapMilestone[];
} {
  return {
    completedMilestones: currentRoadmap.milestones.filter(
      (m) => m.status === "completed"
    ),
    upcomingMilestones: currentRoadmap.milestones.filter(
      (m) => m.status !== "completed"
    ),
  };
}

export function buildRoadmapPlanFromPayload(params: {
  idPrefix: string;
  profile: StudentProfile;
  selectedPath: CareerRecommendation;
  summary: string;
  milestones: Array<Omit<RoadmapMilestone, "status" | "completedAt">>;
  provider: AiProvider;
  model: string;
}): RoadmapPlan {
  const { idPrefix, profile, selectedPath, summary, milestones, provider, model } =
    params;
  return {
    id: `${idPrefix}-${Date.now()}`,
    pathId: selectedPath.id,
    pathTitle: selectedPath.title,
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    summary,
    generatedAt: new Date().toISOString(),
    provider,
    model,
    milestones: milestones.map((m, idx) => ({
      ...m,
      id: m.id || `ms-${idx + 1}`,
      status: "todo" as const,
    })),
  };
}

export function buildProposedRevisionFromPayload(params: {
  idPrefix: string;
  currentRoadmap: RoadmapPlan;
  completedMilestones: RoadmapMilestone[];
  upcomingMilestones: RoadmapMilestone[];
  newWeeklyHours: number;
  newHorizonWeeks: number;
  rationale: string;
  timelineImpact: string;
  updatedUpcomingMilestones: Array<
    Omit<RoadmapMilestone, "completedAt" | "status"> & {
      status?: RoadmapMilestone["status"];
    }
  >;
  changesSummary: RevisionChangeSummary[];
  provider: AiProvider;
  model: string;
}): ProposedRevision {
  const {
    idPrefix,
    currentRoadmap,
    completedMilestones,
    upcomingMilestones,
    newWeeklyHours,
    newHorizonWeeks,
    rationale,
    timelineImpact,
    updatedUpcomingMilestones,
    changesSummary,
    provider,
    model,
  } = params;

  const completedIdSet = new Set(completedMilestones.map((m) => m.id));
  const inProgressSet = new Set(
    upcomingMilestones.filter((m) => m.status === "in_progress").map((m) => m.id)
  );

  const filteredUpcoming = updatedUpcomingMilestones
    .filter((m) => !completedIdSet.has(m.id))
    .map((m) => ({
      ...m,
      status: inProgressSet.has(m.id) ? ("in_progress" as const) : ("todo" as const),
    }));

  return {
    id: `${idPrefix}-${Date.now()}`,
    previousWeeklyHours: currentRoadmap.weeklyHours,
    newWeeklyHours,
    newHorizonWeeks,
    rationale,
    timelineImpact,
    preservedCompletedIds: completedMilestones.map((m) => m.id),
    updatedUpcomingMilestones: filteredUpcoming,
    changesSummary,
    createdAt: new Date().toISOString(),
    provider,
    model,
  };
}
