import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../schemas";

/**
 * Deterministic, clearly labeled public Demo Mode responses.
 * Never claims to be live Antigravity CLI (`agy`) or live Gemini API.
 */
export function generateDemoRecommendations(
  profile: StudentProfile
): RecommendationsResponse {
  const skillPreview = profile.skills.slice(0, 3).join(", ");
  const hasPython = profile.skills.some((s) => /python/i.test(s));
  const hasTs = profile.skills.some((s) => /typescript|react|js/i.test(s));

  return {
    provider: "demo",
    model: "demo-sample-v1",
    generatedAt: new Date().toISOString(),
    studentSummary: `[Demo Mode Sample] Tailored for ${profile.stage} (${profile.weeklyHours} hrs/wk, ${profile.horizonWeeks} wks, ${profile.budget}) building from ${skillPreview}.`,
    recommendations: [
      {
        id: "demo-fullstack-ai",
        title: "Full-Stack Product & AI Engineer",
        tagline: "Build deployed TypeScript web apps backed by reliable APIs and evals.",
        fitScore: hasTs ? 92 : 84,
        reasons: [
          `Uses your ${skillPreview} foundation without requiring paid tools (${profile.budget}).`,
          `Fits ${profile.weeklyHours} hrs/wk across ${profile.horizonWeeks} weeks with shippable weekly deliverables.`,
          `Strong alignment with ${profile.stage} internship and MLH Fellowship portfolios.`,
        ],
        prerequisites: [
          "Git branching and pull request workflow",
          "Typed HTTP APIs and async state management",
        ],
        gaps: [
          "End-to-end automated testing and CI checks",
          "Containerization / reproducible deployment hygiene",
        ],
        targetRoles: ["SWE Intern", "MLH Fellow", "Full-Stack Intern"],
        estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
      },
      {
        id: "demo-oss-contributor",
        title: "Open-Source Systems & Tooling Contributor",
        tagline: "Earn merged PRs in active GSoC and LFX repositories.",
        fitScore: 87,
        reasons: [
          "Ideal for 2nd-year students seeking verifiable public proof before summer hiring.",
          "Zero-cost workflow using GitHub issues, tests, and mentor feedback.",
        ],
        prerequisites: [
          "Comfortable reading unfamiliar codebases and writing unit tests",
          "Consistent Git commit and issue triage habits",
        ],
        gaps: [
          "Reproducing bugs with minimal test cases",
          "Navigating CI logs and contributor guidelines",
        ],
        targetRoles: ["GSoC Contributor", "LFX Mentee", "Developer Tools Intern"],
        estimatedWeeksToReady: 10,
      },
      {
        id: "demo-backend-ml",
        title: "Backend & Applied ML Systems Track",
        tagline: "Design data pipelines, APIs, and reproducible model evaluation services.",
        fitScore: hasPython ? 86 : 78,
        reasons: [
          "Builds directly on Python and SQL skills for data-heavy engineering roles.",
          "Scales cleanly inside free cloud tiers and local containers.",
        ],
        prerequisites: [
          "Relational SQL queries and schema modeling",
          "Python virtual environments and API serialization",
        ],
        gaps: [
          "API latency/rate-limit protection and structured logging",
          "Automated benchmark & dataset validation scripts",
        ],
        targetRoles: ["Backend Intern", "AI Systems Intern", "Data Engineering Intern"],
        estimatedWeeksToReady: 12,
      },
    ],
  };
}

export function generateDemoRoadmap(
  profile: StudentProfile,
  selectedPath: CareerRecommendation
): RoadmapPlan {
  const freeLabel = profile.budget === "$0 / Free only" ? "Free" : "Free / Low-cost";
  const scale = Math.max(0.6, Math.min(1.6, profile.weeklyHours / 10));
  const hrs = (base: number) => Math.max(4, Math.round(base * scale));

  return {
    id: `demo-roadmap-${Date.now()}`,
    pathId: selectedPath.id,
    pathTitle: selectedPath.title,
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    summary: `[Demo Mode Sample] ${profile.horizonWeeks}-week plan paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
    generatedAt: new Date().toISOString(),
    provider: "demo",
    model: "demo-sample-v1",
    milestones: [
      {
        id: "ms-1",
        phase: "Phase 1: Core Foundations",
        weekRange: "Weeks 1–2",
        title: "Set Up Typed Project Baseline & Automated Tests",
        description:
          "Initialize a clean GitHub repo with TypeScript strict mode, schema validation, and unit tests.",
        estimatedHours: hrs(14),
        deliverable: "Public GitHub repo with passing CI test workflow",
        resourceTitle: "TypeScript Handbook & Vitest Docs",
        resourceCost: freeLabel,
        skillsGained: ["Testing", "TypeScript", "Git"],
        status: "todo",
      },
      {
        id: "ms-2",
        phase: "Phase 1: Core Foundations",
        weekRange: "Weeks 3–4",
        title: "Build & Validate Relational Data + API Layer",
        description:
          "Implement REST endpoints with input validation, rate limiting, and SQL persistence.",
        estimatedHours: hrs(16),
        deliverable: "Documented API routes + integration test suite",
        resourceTitle: "MDN HTTP & PostgreSQL Tutorial",
        resourceCost: freeLabel,
        skillsGained: ["APIs", "SQL", "Testing"],
        status: "todo",
      },
      {
        id: "ms-3",
        phase: "Phase 2: Flagship Build",
        weekRange: "Weeks 5–7",
        title: `Ship ${selectedPath.title} Portfolio Project`,
        description:
          "Build and deploy a responsive end-to-end project solving a real student or developer workflow.",
        estimatedHours: hrs(24),
        deliverable: "Live free-tier deployment URL + architecture README",
        resourceTitle: "Next.js Learn & Official Docs",
        resourceCost: freeLabel,
        skillsGained: ["React", "TypeScript", "Docker"],
        status: "todo",
      },
      {
        id: "ms-4",
        phase: "Phase 2: Flagship Build",
        weekRange: "Weeks 8–9",
        title: "Add Reliability, Failure States & Observability",
        description:
          "Harden error handling, loading states, and edge-case tests across your flagship project.",
        estimatedHours: hrs(14),
        deliverable: "Zero-warning build + smoke-test report",
        resourceTitle: "Web.dev Performance & Testing Guides",
        resourceCost: freeLabel,
        skillsGained: ["Testing", "CI/CD"],
        status: "todo",
      },
      {
        id: "ms-5",
        phase: "Phase 3: Open-Source & Readiness",
        weekRange: "Weeks 10–11",
        title: "Land 2 Meaningful Open-Source Pull Requests",
        description:
          "Pick two beginner-friendly issues in target GSoC/MLH repositories and submit tested PRs.",
        estimatedHours: hrs(18),
        deliverable: "2 public PR links with test evidence",
        resourceTitle: "First Contributions & GitHub Docs",
        resourceCost: freeLabel,
        skillsGained: ["Open Source", "Git"],
        status: "todo",
      },
      {
        id: "ms-6",
        phase: "Phase 3: Open-Source & Readiness",
        weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
        title: "Package Resume & Fellowship Applications",
        description:
          "Distill project impact metrics and prepare targeted applications for 2nd-year internships and fellowships.",
        estimatedHours: hrs(10),
        deliverable: "1-page technical resume + 3 tailored applications",
        resourceTitle: "Tech Interview Handbook (Free)",
        resourceCost: freeLabel,
        skillsGained: ["DSA", "Communication"],
        status: "todo",
      },
    ],
  };
}

export function generateDemoRevision(
  currentRoadmap: RoadmapPlan,
  newWeeklyHours: number,
  reason: string
): ProposedRevision {
  const completed = currentRoadmap.milestones.filter((m) => m.status === "completed");
  const upcoming = currentRoadmap.milestones.filter((m) => m.status !== "completed");

  const remainingHours = upcoming.reduce((acc, m) => acc + m.estimatedHours, 0);
  const newWeeksNeeded = Math.max(4, Math.ceil(remainingHours / Math.max(2, newWeeklyHours)));
  const ratio = currentRoadmap.weeklyHours / Math.max(2, newWeeklyHours);

  let cursorWeek = 1;
  const updatedUpcomingMilestones = upcoming.map((m) => {
    const adjustedHours =
      ratio > 1.3
        ? Math.max(4, Math.round(m.estimatedHours * 0.85))
        : m.estimatedHours;
    const spanWeeks = Math.max(1, Math.ceil(adjustedHours / Math.max(2, newWeeklyHours)));
    const startW = cursorWeek;
    const endW = cursorWeek + spanWeeks - 1;
    cursorWeek = endW + 1;

    return {
      ...m,
      estimatedHours: adjustedHours,
      weekRange: startW === endW ? `Week ${startW}` : `Weeks ${startW}–${endW}`,
    };
  });

  return {
    id: `demo-rev-${Date.now()}`,
    previousWeeklyHours: currentRoadmap.weeklyHours,
    newWeeklyHours,
    newHorizonWeeks: Math.min(36, Math.max(4, newWeeksNeeded)),
    rationale: `[Demo Mode Sample] Re-paced ${upcoming.length} remaining milestone(s) for ${newWeeklyHours} hrs/wk${reason ? ` (${reason})` : ""}.`,
    timelineImpact: `Remaining ${remainingHours} hrs paced over ~${newWeeksNeeded} weeks at ${newWeeklyHours} hrs/wk.`,
    preservedCompletedIds: completed.map((m) => m.id),
    updatedUpcomingMilestones,
    changesSummary: updatedUpcomingMilestones.map((m) => ({
      milestoneId: m.id,
      title: m.title,
      changeType: ratio > 1.3 ? ("rescoped" as const) : ("re-paced" as const),
      note: `Updated schedule to ${m.weekRange} (${m.estimatedHours} hrs)`,
    })),
    createdAt: new Date().toISOString(),
    provider: "demo",
    model: "demo-sample-v1",
  };
}
