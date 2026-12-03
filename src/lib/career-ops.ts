import { evaluateOpportunities } from "./opportunities";
import type {
  ActivityEvent,
  CareerRecommendation,
  CertificateEvidence,
  CourseEntry,
  MilestoneStatus,
  ProjectSubmission,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapMilestone,
  RoadmapPlan,
  StudentProfile,
} from "./schemas";

export const STORAGE_KEY = "careerops.workspace.v1";

export interface PersistedWorkspaceState {
  version: 1;
  profile: StudentProfile | null;
  recommendations: RecommendationsResponse | null;
  selectedPathId: string | null;
  roadmap: RoadmapPlan | null;
  pendingRevision: ProposedRevision | null;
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
  const percentComplete = Math.round((completedMilestones / roadmap.milestones.length) * 100);
  const estimatedWeeksRemaining =
    remainingHours === 0 ? 0 : Math.max(1, Math.ceil(remainingHours / Math.max(1, roadmap.weeklyHours)));

  const nextMilestone =
    roadmap.milestones.find((m) => m.status === "in_progress") ??
    roadmap.milestones.find((m) => m.status === "todo") ??
    null;

  const currentPhase = nextMilestone ? nextMilestone.phase : "All milestones completed";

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

  // Guard against any duplicate IDs or accidentally re-marking completed items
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

export type WorkspaceTab =
  | "onboarding"
  | "dashboard"
  | "recommendations"
  | "roadmap"
  | "events"
  | "radar";

export interface ContextualNextAction {
  badge: string;
  title: string;
  detail: string;
  ctaLabel: string;
  targetTab: WorkspaceTab;
  urgency: "action" | "approval" | "ready" | "complete";
}

export function computeNextAction(state: PersistedWorkspaceState): ContextualNextAction {
  if (!state.profile) {
    return {
      badge: "Step 1 · Onboarding",
      title: "Start at Class 10 or pick a 1st-Year Engineering, Medicine, or Commerce preset",
      detail:
        "Explore Class 10 streams across Engineering, Medicine & Commerce, or load one of the 3 first-year bachelor's presets with weekly hours and budget.",
      ctaLabel: "Complete Onboarding",
      targetTab: "onboarding",
      urgency: "action",
    };
  }

  const domain = state.profile.domain ?? "Engineering";

  if (!state.recommendations) {
    const isClass10 = state.profile.stage === "Class 10";
    return {
      badge: isClass10
        ? "Step 2 · Class 10 Stream Exploration"
        : `Step 2 · ${domain} Path Discovery`,
      title: isClass10
        ? `Compare Class 10 streams across Engineering, Medicine & Commerce (${state.profile.weeklyHours} hrs/wk)`
        : `Generate ${domain} matches for ${state.profile.stage} (${state.profile.weeklyHours} hrs/wk)`,
      detail: isClass10
        ? `Analyze your interests and ${state.profile.budget} constraint to compare Class 11–12 streams, subjects, and beginner prep tracks.`
        : `Analyze your ${state.profile.skills.length} skills in ${domain} within ${state.profile.budget} to uncover high-fit paths, prerequisites, and gaps.`,
      ctaLabel: isClass10
        ? "Explore Class 10 Streams"
        : `Get ${domain} Recommendations`,
      targetTab: "recommendations",
      urgency: "action",
    };
  }

  if (!state.roadmap) {
    const topRec: CareerRecommendation | undefined = state.recommendations.recommendations[0];
    return {
      badge: "Step 3 · Roadmap Setup",
      title: topRec
        ? `Choose a recommended path (top match: ${topRec.title})`
        : "Choose a career path to generate your roadmap",
      detail: `We will pace your milestones around ${state.profile.weeklyHours} hrs/week over ${state.profile.horizonWeeks} weeks within your ${state.profile.budget} budget.`,
      ctaLabel: "Choose Path & Build Roadmap",
      targetTab: "recommendations",
      urgency: "action",
    };
  }

  if (state.pendingRevision) {
    const completedCount = state.roadmap.milestones.filter((m) => m.status === "completed").length;
    return {
      badge: "Approval Required",
      title: `Review proposed revision (${state.pendingRevision.previousWeeklyHours} → ${state.pendingRevision.newWeeklyHours} hrs/wk)`,
      detail: `${completedCount} completed milestone${completedCount === 1 ? "" : "s"} will remain locked. Nothing changes until you explicitly approve.`,
      ctaLabel: "Review & Approve Revision",
      targetTab: "roadmap",
      urgency: "approval",
    };
  }

  const progress = computeRoadmapProgress(state.roadmap);
  if (progress.nextMilestone) {
    const m = progress.nextMilestone;
    const hoursNote =
      m.estimatedHours <= state.roadmap.weeklyHours
        ? `Fits within this week's ${state.roadmap.weeklyHours} hrs/wk budget`
        : `~${Math.ceil(m.estimatedHours / Math.max(1, state.roadmap.weeklyHours))} weeks at ${state.roadmap.weeklyHours} hrs/wk`;

    return {
      badge: `Next Milestone · ${m.weekRange}`,
      title: `${m.title} (${m.estimatedHours}h · ${m.resourceCost})`,
      detail: `Deliverable: ${m.deliverable} — ${hoursNote}.`,
      ctaLabel: "Open Roadmap Milestone",
      targetTab: "roadmap",
      urgency: "ready",
    };
  }

  const topOpp = evaluateOpportunities(state.profile, state.roadmap)[0];
  return {
    badge: "Roadmap Complete · Apply Now",
    title: topOpp
      ? `All milestones done — check ${topOpp.title} (${topOpp.readinessScore}% ready)`
      : "All roadmap milestones completed!",
    detail: topOpp
      ? topOpp.nextPrepAction
      : "Explore Opportunity Radar for official internships and open-source fellowships.",
    ctaLabel: "Open Opportunity Radar",
    targetTab: "radar",
    urgency: "complete",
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
    if (parsed.version !== 1) return createEmptyWorkspaceState();
    const normalizedProfile = parsed.profile
      ? {
          ...parsed.profile,
          domain:
            parsed.profile.domain ??
            (parsed.profile.stage === "Class 10" ? "Exploring" : "Engineering"),
        }
      : null;

    return {
      version: 1,
      profile: normalizedProfile,
      recommendations: parsed.recommendations ?? null,
      selectedPathId: parsed.selectedPathId ?? null,
      roadmap: parsed.roadmap ?? null,
      pendingRevision: parsed.pendingRevision ?? null,
      revisionHistory: Array.isArray(parsed.revisionHistory) ? parsed.revisionHistory : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      certificates: Array.isArray(parsed.certificates) ? parsed.certificates : [],
      courses: Array.isArray(parsed.courses) ? parsed.courses : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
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
