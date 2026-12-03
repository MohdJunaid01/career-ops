import { resolveProfileDomain, type CareerRecommendation } from "./domain-config";
import { evaluateOpportunities } from "./opportunities";
import {
  computeRoadmapProgress,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "./workspace-state";

export * from "./workspace-state";

export interface ContextualNextAction {
  badge: string;
  title: string;
  detail: string;
  ctaLabel: string;
  targetTab: WorkspaceTab;
  urgency: "action" | "approval" | "ready" | "complete";
}

export function computeNextAction(
  state: PersistedWorkspaceState
): ContextualNextAction {
  if (!state.profile) {
    return {
      badge: "Step 1 · Onboarding",
      title:
        "Start at Class 10 or pick a 1st-Year Engineering, Medicine, or Commerce preset",
      detail:
        "Explore Class 10 streams across Engineering, Medicine & Commerce, or load one of the 3 first-year bachelor's presets with weekly hours and budget.",
      ctaLabel: "Complete Onboarding",
      targetTab: "onboarding",
      urgency: "action",
    };
  }

  const domain = resolveProfileDomain(state.profile.stage, state.profile.domain);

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
    const topRec: CareerRecommendation | undefined =
      state.recommendations.recommendations[0];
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
    const completedCount = state.roadmap.milestones.filter(
      (m) => m.status === "completed"
    ).length;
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
