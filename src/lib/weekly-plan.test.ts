import { describe, expect, it, vi } from "vitest";
import { DEMO_FIRST_YEAR_PRESETS } from "./domain-config";
import { generateDemoRecommendations, generateDemoRoadmap } from "./server/demo";
import { decideRevision, createEmptyWorkspaceState } from "./workspace-state";
import { getWeeklyTasks, proposeWeeklyRevision, scheduleMilestones } from "./weekly-plan";

const week = "2026-11-30";
const profile = DEMO_FIRST_YEAR_PRESETS.engineering;
const path = generateDemoRecommendations(profile).recommendations[0];
const roadmap = generateDemoRoadmap(profile, path);

describe("weekly companion", () => {
  it("fits at most five tasks, counts work already logged, and returns smaller plans", () => {
    expect(getWeeklyTasks(roadmap, {}, week)).toHaveLength(5);
    const plan = { ...roadmap, weeklyHours: 3 };
    const tasks = getWeeklyTasks(plan, { "ms-1:0": week }, week);
    expect(tasks).toHaveLength(3);
    expect(tasks.filter((task) => task.id !== "ms-1:0").reduce((sum, task) => sum + task.hours, 0)).toBe(2);
    const short = { ...plan, milestones: [{ ...plan.milestones[0], estimatedHours: 1 }] };
    expect(getWeeklyTasks(short, {}, week)).toHaveLength(1);
  });

  it("gates upcoming tasks on the previous milestone and assigns ordered dates", () => {
    const { milestones } = scheduleMilestones(roadmap.milestones, 3, week);
    expect(milestones[0].dueDate).toBe("2026-12-20");
    expect(milestones[1].prerequisiteId).toBe(milestones[0].id);
    expect(milestones[1].dueDate! > milestones[0].dueDate!).toBe(true);
    expect(getWeeklyTasks({ ...roadmap, milestones }, {}, week).every((task) => task.milestoneId === "ms-1")).toBe(true);
  });

  it("declines cleanly and accepts a reduction only once while preserving work", () => {
    const completed = { ...roadmap.milestones[0], status: "completed" as const, completedAt: week };
    const accepted = { ...roadmap, milestones: [completed, ...roadmap.milestones.slice(1)] };
    const taskProgress = { "ms-2:0": week };
    const pendingRevision = proposeWeeklyRevision(accepted, 3, "Exam week", taskProgress, week);
    const state = { ...createEmptyWorkspaceState(), profile, roadmap: accepted, taskProgress, pendingRevision };
    expect(decideRevision(state, "decline").roadmap).toBe(accepted);
    const revised = decideRevision(state, "approve");
    expect(revised.roadmap?.weeklyHours).toBe(3);
    expect(revised.roadmap?.milestones[0]).toBe(completed);
    expect(revised.roadmap?.milestones[1].estimatedHours).toBe(accepted.milestones[1].estimatedHours);
    expect(revised.taskProgress).toBe(taskProgress);
    expect(decideRevision(revised, "approve")).toBe(revised);
    const replay = { ...revised, pendingRevision };
    expect(decideRevision(replay, "approve")).toBe(replay);
  });

  it("keeps curated recommendations available during enrichment and after a timeout", async () => {
    vi.resetModules();
    vi.doMock("./server/env", async (importOriginal) => ({
      ...await importOriginal<typeof import("./server/env")>(),
      getRuntimeMode: () => "local-agy",
    }));
    let rejectExplanation!: (error: Error) => void;
    const started = vi.fn(() => new Promise<never>((_, reject) => { rejectExplanation = reject; }));
    vi.doMock("./server/agy", () => ({ explainRecommendationWithAgy: started }));
    try {
      const { routeRecommendations } = await import("./server/ai-service");
      const { AgyUpstreamError } = await import("./server/error-response");
      const { POST } = await import("@/app/api/recommendations/explanation/route");
      const pending = POST(new Request("http://localhost/api/recommendations/explanation", {
        method: "POST",
        body: JSON.stringify(profile),
      }));
      await vi.waitFor(() => expect(started).toHaveBeenCalledOnce());
      const result = await routeRecommendations(profile);
      expect(result.recommendations).toEqual(generateDemoRecommendations(profile).recommendations);
      expect(result.provider).toBe("demo");
      rejectExplanation(new AgyUpstreamError("Timed out", { code: "AGY_TIMEOUT", status: 504 }));
      const response = await pending;
      expect(response.status).toBe(504);
      expect(await response.json()).toMatchObject({ code: "AGY_TIMEOUT" });
    } finally {
      vi.doUnmock("./server/env");
      vi.doUnmock("./server/agy");
    }
  });
});
