import {
  ACADEMIC_STAGES,
  BUDGET_TIERS,
  CAREER_DOMAINS,
  resolveProfileDomain,
  type ActivityEvent,
  type CertificateEvidence,
  type CourseEntry,
  type MilestoneStatus,
  type ProjectSubmission,
  type ProposedRevision,
  type RecommendationsResponse,
  type RoadmapMilestone,
  type RoadmapPlan,
  type StudentProfile,
} from "./domain-config";

export const STORAGE_KEY = "careerops.workspace.v1";

export type WorkspaceTab =
  | "onboarding"
  | "dashboard"
  | "recommendations"
  | "roadmap"
  | "twin"
  | "events"
  | "radar";

export interface PersistedWorkspaceState {
  version: 1;
  profile: StudentProfile | null;
  recommendations: RecommendationsResponse | null;
  selectedPathId: string | null;
  roadmap: RoadmapPlan | null;
  pendingRevision: ProposedRevision | null;
  taskProgress?: Record<string, string>;
  savedOpportunityIds?: string[];
  revisionHistory: Array<{
    id: string;
    appliedAt: string;
    previousWeeklyHours: number;
    newWeeklyHours: number;
    preservedCompletedCount: number;
    timelineImpact: string;
  }>;
  projects: ProjectSubmission[];
  certificates: CertificateEvidence[];
  courses: CourseEntry[];
  activityLog: ActivityEvent[];
  updatedAt: string;
}

export function createEmptyWorkspaceState(): PersistedWorkspaceState {
  return {
    version: 1,
    profile: null,
    recommendations: null,
    selectedPathId: null,
    roadmap: null,
    pendingRevision: null,
    savedOpportunityIds: [],
    revisionHistory: [],
    projects: [],
    certificates: [],
    courses: [],
    activityLog: [],
    updatedAt: new Date().toISOString(),
  };
}

export interface RoadmapProgress {
  totalMilestones: number;
  completedMilestones: number;
  inProgressMilestones: number;
  todoMilestones: number;
  percentComplete: number;
  completedHours: number;
  remainingHours: number;
  totalHours: number;
  estimatedWeeksRemaining: number;
  currentPhase: string;
  nextMilestone: RoadmapMilestone | null;
}

export function computeRoadmapProgress(roadmap: RoadmapPlan | null): RoadmapProgress {
  if (!roadmap || roadmap.milestones.length === 0) {
    return {
      totalMilestones: 0,
      completedMilestones: 0,
      inProgressMilestones: 0,
      todoMilestones: 0,
      percentComplete: 0,
      completedHours: 0,
      remainingHours: 0,
      totalHours: 0,
      estimatedWeeksRemaining: 0,
      currentPhase: "Not started",
      nextMilestone: null,
    };
  }

  let completedMilestones = 0;
  let inProgressMilestones = 0;
  let todoMilestones = 0;
  let completedHours = 0;
  let totalHours = 0;

  for (const m of roadmap.milestones) {
    totalHours += m.estimatedHours;
    if (m.status === "completed") {
      completedMilestones += 1;
      completedHours += m.estimatedHours;
    } else if (m.status === "in_progress") {
      inProgressMilestones += 1;
    } else {
      todoMilestones += 1;
    }
  }

  const remainingHours = Math.max(0, totalHours - completedHours);
  const percentComplete = Math.round(
    (completedMilestones / roadmap.milestones.length) * 100
  );
  const estimatedWeeksRemaining =
    remainingHours === 0
      ? 0
      : Math.max(1, Math.ceil(remainingHours / Math.max(1, roadmap.weeklyHours)));

  const nextMilestone =
    roadmap.milestones.find((m) => m.status === "in_progress") ??
    roadmap.milestones.find((m) => m.status === "todo") ??
    null;

  const currentPhase = nextMilestone
    ? nextMilestone.phase
    : "All milestones completed";

  return {
    totalMilestones: roadmap.milestones.length,
    completedMilestones,
    inProgressMilestones,
    todoMilestones,
    percentComplete,
    completedHours,
    remainingHours,
    totalHours,
    estimatedWeeksRemaining,
    currentPhase,
    nextMilestone,
  };
}

export function updateMilestoneStatus(
  roadmap: RoadmapPlan,
  milestoneId: string,
  status: MilestoneStatus
): RoadmapPlan {
  const now = new Date().toISOString();
  return {
    ...roadmap,
    milestones: roadmap.milestones.map((m) => {
      if (m.id !== milestoneId) return m;
      return {
        ...m,
        status,
        completedAt: status === "completed" ? m.completedAt ?? now : undefined,
      };
    }),
  };
}

/**
 * Deterministically applies an explicitly approved revision while preserving
 * EVERY completed milestone verbatim (immutable history & progress protection).
 */
export function applyApprovedRevision(
  currentRoadmap: RoadmapPlan,
  proposal: ProposedRevision
): RoadmapPlan {
  const completedMilestones = currentRoadmap.milestones.filter(
    (m) => m.status === "completed"
  );
  const completedIds = new Set(completedMilestones.map((m) => m.id));

  const existingInProgressIds = new Set(
    currentRoadmap.milestones
      .filter((m) => m.status === "in_progress")
      .map((m) => m.id)
  );

  // Guard against duplicate IDs or accidentally re-marking completed items
  const sanitizedUpcoming: RoadmapMilestone[] = [];
  const seenIds = new Set<string>(completedIds);

  for (const candidate of proposal.updatedUpcomingMilestones) {
    if (completedIds.has(candidate.id)) {
      continue;
    }
    let uniqueId = candidate.id;
    if (seenIds.has(uniqueId)) {
      uniqueId = `${candidate.id}-rev`;
    }
    seenIds.add(uniqueId);

    sanitizedUpcoming.push({
      ...candidate,
      id: uniqueId,
      status: existingInProgressIds.has(candidate.id)
        ? "in_progress"
        : candidate.status === "completed"
          ? "todo"
          : candidate.status,
      completedAt: undefined,
    });
  }

  return {
    ...currentRoadmap,
    weeklyHours: proposal.newWeeklyHours,
    horizonWeeks: proposal.newHorizonWeeks,
    lastRevisedAt: new Date().toISOString(),
    milestones: [...completedMilestones, ...sanitizedUpcoming],
  };
}

export function decideRevision(
  state: PersistedWorkspaceState,
  decision: "approve" | "decline",
  appliedAt = new Date().toISOString(),
): PersistedWorkspaceState {
  const { roadmap, pendingRevision: revision } = state;
  if (!roadmap || !revision) return state;
  if (decision === "decline") return { ...state, pendingRevision: null };
  if (state.revisionHistory.some((entry) => entry.id === revision.id)) return state;
  const updatedRoadmap = applyApprovedRevision(roadmap, revision);
  return {
    ...state,
    profile: state.profile && {
      ...state.profile,
      weeklyHours: revision.newWeeklyHours,
      horizonWeeks: Math.min(24, revision.newHorizonWeeks),
    },
    roadmap: { ...updatedRoadmap, lastRevisedAt: appliedAt },
    pendingRevision: null,
    revisionHistory: [{
      id: revision.id,
      appliedAt,
      previousWeeklyHours: revision.previousWeeklyHours,
      newWeeklyHours: revision.newWeeklyHours,
      preservedCompletedCount: updatedRoadmap.milestones.filter((milestone) => milestone.status === "completed").length,
      timelineImpact: `${revision.rationale} ${revision.timelineImpact}`,
    }, ...state.revisionHistory],
  };
}

function normalizeStoredProfile(raw: unknown): StudentProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const candidate = raw as Partial<StudentProfile>;
  if (
    typeof candidate.stage !== "string" ||
    !(ACADEMIC_STAGES as readonly string[]).includes(candidate.stage)
  ) {
    return null;
  }
  if (typeof candidate.targetGoal !== "string" || candidate.targetGoal.trim().length < 1) {
    return null;
  }
  if (!Array.isArray(candidate.interests) || !Array.isArray(candidate.skills)) {
    return null;
  }
  const stage = candidate.stage as StudentProfile["stage"];
  const domain =
    typeof candidate.domain === "string" &&
    (CAREER_DOMAINS as readonly string[]).includes(candidate.domain)
      ? candidate.domain
      : resolveProfileDomain(stage);
  const budget =
    typeof candidate.budget === "string" &&
    (BUDGET_TIERS as readonly string[]).includes(candidate.budget)
      ? candidate.budget
      : "$0 / Free only";

  return {
    name: typeof candidate.name === "string" ? candidate.name : "",
    stage,
    domain,
    targetGoal: candidate.targetGoal,
    interests: candidate.interests.filter((x): x is string => typeof x === "string"),
    skills: candidate.skills.filter((x): x is string => typeof x === "string"),
    weeklyHours:
      typeof candidate.weeklyHours === "number" && Number.isFinite(candidate.weeklyHours)
        ? candidate.weeklyHours
        : 10,
    horizonWeeks:
      typeof candidate.horizonWeeks === "number" && Number.isFinite(candidate.horizonWeeks)
        ? candidate.horizonWeeks
        : 12,
    budget,
  };
}

export function loadWorkspaceState(): PersistedWorkspaceState {
  if (typeof window === "undefined") {
    return createEmptyWorkspaceState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyWorkspaceState();
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspaceState>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      return createEmptyWorkspaceState();
    }

    const normalizedProfile = normalizeStoredProfile(parsed.profile);
    const validRoadmap =
      parsed.roadmap &&
      typeof parsed.roadmap === "object" &&
      Array.isArray(parsed.roadmap.milestones)
        ? parsed.roadmap
        : null;
    const validRecommendations =
      parsed.recommendations &&
      typeof parsed.recommendations === "object" &&
      Array.isArray(parsed.recommendations.recommendations)
        ? parsed.recommendations
        : null;

    return {
      version: 1,
      profile: normalizedProfile,
      recommendations: validRecommendations,
      selectedPathId:
        typeof parsed.selectedPathId === "string" ? parsed.selectedPathId : null,
      roadmap: validRoadmap,
      taskProgress: parsed.taskProgress && typeof parsed.taskProgress === "object"
        ? Object.fromEntries(Object.entries(parsed.taskProgress).filter(([, date]) => typeof date === "string"))
        : {},
      savedOpportunityIds: Array.isArray(parsed.savedOpportunityIds)
        ? parsed.savedOpportunityIds.filter((x): x is string => typeof x === "string")
        : [],
      pendingRevision:
        parsed.pendingRevision && typeof parsed.pendingRevision === "object"
          ? parsed.pendingRevision
          : null,
      revisionHistory: Array.isArray(parsed.revisionHistory)
        ? parsed.revisionHistory
        : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      updatedAt:
        typeof parsed.updatedAt === "string"
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return createEmptyWorkspaceState();
  }
}

export function saveWorkspaceState(state: PersistedWorkspaceState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: PersistedWorkspaceState = {
      ...state,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearWorkspaceState(): PersistedWorkspaceState {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  return createEmptyWorkspaceState();
}
