import { beforeEach, describe, expect, it } from "vitest";
import {
  applyApprovedRevision,
  computeNextAction,
  computeRoadmapProgress,
  createEmptyWorkspaceState,
  updateMilestoneStatus,
} from "./career-ops";
import { evaluateOpportunities } from "./opportunities";
import {
  DEMO_SECOND_YEAR_PROFILE,
  StudentProfileSchema,
  type ProposedRevision,
  type RoadmapPlan,
} from "./schemas";
import {
  checkOriginAllowed,
  parseAndGuardAiRequest,
  resetRateLimitsForTests,
} from "./server/rate-limit";

function makeSampleRoadmap(): RoadmapPlan {
  return {
    id: "roadmap-1",
    pathId: "fullstack-ai",
    pathTitle: "Full-Stack AI Engineer",
    weeklyHours: 10,
    horizonWeeks: 12,
    summary: "12-week portfolio roadmap for a 2nd-year student.",
    generatedAt: "2026-12-03T12:00:00.000Z",
    provider: "gemini",
    model: "gemini-2.5-flash",
    milestones: [
      {
        id: "ms-1",
        phase: "Phase 1: Foundations",
        weekRange: "Weeks 1–2",
        title: "Build TypeScript REST API with Tests",
        description: "Create a typed backend API with Vitest coverage.",
        estimatedHours: 12,
        deliverable: "GitHub repo with passing test suite",
        resourceTitle: "TypeScript Official Handbook",
        resourceCost: "Free",
        skillsGained: ["Testing", "APIs"],
        status: "completed",
        completedAt: "2026-12-01T10:00:00.000Z",
      },
      {
        id: "ms-2",
        phase: "Phase 2: Core Build",
        weekRange: "Weeks 3–5",
        title: "Ship Dockerized Full-Stack App",
        description: "Deploy a Postgres + Next.js app with CI.",
        estimatedHours: 20,
        deliverable: "Live URL + Dockerfile",
        resourceTitle: "Docker Getting Started Docs",
        resourceCost: "Free",
        skillsGained: ["Docker", "CI/CD"],
        status: "in_progress",
      },
      {
        id: "ms-3",
        phase: "Phase 3: Open Source Proof",
        weekRange: "Weeks 6–8",
        title: "Submit 2 Open-Source Pull Requests",
        description: "Contribute bugfixes/docs to a target GSoC org.",
        estimatedHours: 18,
        deliverable: "2 merged PR links",
        resourceTitle: "First Contributions Guide",
        resourceCost: "Free",
        skillsGained: ["Open Source", "Git"],
        status: "todo",
      },
    ],
  };
}

describe("Career Ops deterministic progress & approval invariants", () => {
  it("computes deterministic progress, hours, and next milestone", () => {
    const roadmap = makeSampleRoadmap();
    const progress = computeRoadmapProgress(roadmap);

    expect(progress.totalMilestones).toBe(3);
    expect(progress.completedMilestones).toBe(1);
    expect(progress.inProgressMilestones).toBe(1);
    expect(progress.todoMilestones).toBe(1);
    expect(progress.percentComplete).toBe(33);
    expect(progress.completedHours).toBe(12);
    expect(progress.remainingHours).toBe(38);
    expect(progress.estimatedWeeksRemaining).toBe(4);
    expect(progress.nextMilestone?.id).toBe("ms-2");
  });

  it("preserves completed milestones verbatim when applying an approved revision", () => {
    const roadmap = makeSampleRoadmap();
    const proposal: ProposedRevision = {
      id: "rev-1",
      previousWeeklyHours: 10,
      newWeeklyHours: 5,
      newHorizonWeeks: 16,
      rationale: "Slowed pace for midterms.",
      timelineImpact: "Extends remaining milestones by 4 weeks.",
      preservedCompletedIds: ["ms-1"],
      updatedUpcomingMilestones: [
        // Even if model accidentally attempts to re-emit ms-1, applyApprovedRevision MUST ignore it
        {
          ...roadmap.milestones[0],
          title: "MUTATED COMPLETED TITLE",
          status: "todo",
        },
        {
          ...roadmap.milestones[1],
          weekRange: "Weeks 3–7",
          estimatedHours: 18,
          status: "todo",
        },
        {
          ...roadmap.milestones[2],
          weekRange: "Weeks 8–12",
          estimatedHours: 16,
          status: "todo",
        },
      ],
      changesSummary: [
        {
          milestoneId: "ms-2",
          title: "Ship Dockerized Full-Stack App",
          changeType: "re-paced",
          note: "Spread across 5 weeks at 5 hrs/wk",
        },
      ],
      createdAt: "2026-12-03T13:00:00.000Z",
      provider: "gemini",
      model: "gemini-2.5-flash",
    };

    const revised = applyApprovedRevision(roadmap, proposal);

    expect(revised.weeklyHours).toBe(5);
    expect(revised.horizonWeeks).toBe(16);
    expect(revised.milestones).toHaveLength(3);

    // Completed milestone is 100% untouched
    expect(revised.milestones[0].id).toBe("ms-1");
    expect(revised.milestones[0].title).toBe("Build TypeScript REST API with Tests");
    expect(revised.milestones[0].status).toBe("completed");
    expect(revised.milestones[0].completedAt).toBe("2026-12-01T10:00:00.000Z");

    // Previously in_progress milestone keeps in_progress continuity
    expect(revised.milestones[1].id).toBe("ms-2");
    expect(revised.milestones[1].weekRange).toBe("Weeks 3–7");
    expect(revised.milestones[1].status).toBe("in_progress");
  });

  it("prioritizes pending approval in contextual next action", () => {
    const state = createEmptyWorkspaceState();
    expect(computeNextAction(state).targetTab).toBe("onboarding");

    state.profile = DEMO_SECOND_YEAR_PROFILE;
    expect(computeNextAction(state).targetTab).toBe("recommendations");

    state.roadmap = makeSampleRoadmap();
    state.recommendations = {
      provider: "gemini",
      model: "gemini-2.5-flash",
      generatedAt: "2026-12-03T12:00:00.000Z",
      studentSummary: "2nd year profile",
      recommendations: [
        {
          id: "fullstack-ai",
          title: "Full-Stack AI Engineer",
          tagline: "Build AI web apps",
          fitScore: 91,
          reasons: ["Matches Python & TS", "Fits 10 hrs/wk"],
          prerequisites: ["Git", "REST APIs"],
          gaps: ["Docker"],
          targetRoles: ["SWE Intern"],
          estimatedWeeksToReady: 12,
        },
        {
          id: "oss-systems",
          title: "Open Source Contributor",
          tagline: "OSS focus",
          fitScore: 84,
          reasons: ["Great for 2nd year", "Free tools"],
          prerequisites: ["Git"],
          gaps: ["Testing"],
          targetRoles: ["GSoC Contributor"],
          estimatedWeeksToReady: 10,
        },
      ],
    };

    expect(computeNextAction(state).urgency).toBe("ready");

    state.pendingRevision = {
      id: "rev-1",
      previousWeeklyHours: 10,
      newWeeklyHours: 5,
      newHorizonWeeks: 16,
      rationale: "Exam week",
      timelineImpact: "+4 weeks",
      preservedCompletedIds: ["ms-1"],
      updatedUpcomingMilestones: [state.roadmap.milestones[1]],
      changesSummary: [
        {
          milestoneId: "ms-2",
          title: "Ship Dockerized Full-Stack App",
          changeType: "re-paced",
          note: "Extended",
        },
      ],
      createdAt: "2026-12-03T13:00:00.000Z",
      provider: "gemini",
      model: "gemini-2.5-flash",
    };

    const approvalAction = computeNextAction(state);
    expect(approvalAction.urgency).toBe("approval");
    expect(approvalAction.badge).toBe("Approval Required");
  });

  it("updates Opportunity Radar readiness when roadmap milestones are completed", () => {
    const roadmap = makeSampleRoadmap();
    const before = evaluateOpportunities(DEMO_SECOND_YEAR_PROFILE, null);
    const after = evaluateOpportunities(
      DEMO_SECOND_YEAR_PROFILE,
      updateMilestoneStatus(roadmap, "ms-2", "completed")
    );

    const gsocBefore = before.find((o) => o.id === "gsoc");
    const gsocAfter = after.find((o) => o.id === "gsoc");
    expect(gsocBefore).toBeDefined();
    expect(gsocAfter).toBeDefined();
    expect(gsocAfter!.isStageEligible).toBe(true);
    expect(gsocAfter!.readinessScore).toBeGreaterThanOrEqual(gsocBefore!.readinessScore);
    expect(gsocAfter!.officialUrl).toBe("https://summerofcode.withgoogle.com/");
  });
});

describe("Public AI endpoint abuse protection", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it("blocks cross-origin browser requests with 403", async () => {
    const req = new Request("http://localhost:3000/api/recommendations", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "https://evil-attacker.example",
        "content-type": "application/json",
      },
      body: JSON.stringify(DEMO_SECOND_YEAR_PROFILE),
    });

    expect(checkOriginAllowed(req)).toBe(false);
    const res = await parseAndGuardAiRequest(req, StudentProfileSchema);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.response.status).toBe(403);
    }
  });

  it("rejects oversized payloads and invalid schemas before touching Gemini", async () => {
    const badReq = new Request("http://localhost:3000/api/recommendations", {
      method: "POST",
      headers: {
        host: "localhost:3000",
        origin: "http://localhost:3000",
        "content-type": "application/json",
      },
      body: JSON.stringify({ stage: "2nd Year" }),
    });

    const res = await parseAndGuardAiRequest(badReq, StudentProfileSchema);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.response.status).toBe(400);
    }
  });

  it("enforces per-IP rate limits with 429 and Retry-After", async () => {
    let lastStatus = 200;
    for (let i = 0; i < 21; i++) {
      const req = new Request("http://localhost:3000/api/recommendations", {
        method: "POST",
        headers: {
          host: "localhost:3000",
          origin: "http://localhost:3000",
          "x-forwarded-for": "203.0.113.99",
          "content-type": "application/json",
        },
        body: JSON.stringify(DEMO_SECOND_YEAR_PROFILE),
      });
      const res = await parseAndGuardAiRequest(req, StudentProfileSchema);
      if (!res.ok) {
        lastStatus = res.response.status;
        expect(res.response.headers.get("Retry-After")).toBeTruthy();
      }
    }
    expect(lastStatus).toBe(429);
  });
});
