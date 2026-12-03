import type { ProposedRevision, RoadmapMilestone, RoadmapPlan } from "./domain-config";

const day = 86_400_000;

export function scheduleMilestones(
  milestones: RoadmapMilestone[],
  hours: number,
  anchor: string,
  completedTasks: string[] = [],
  alreadyLogged = 0,
) {
  let effort = Math.min(hours, alreadyLogged);
  const start = Date.parse(anchor.slice(0, 10));
  const scheduled = milestones.map((milestone, index) => {
    const prerequisiteId = milestones[index - 1]?.id;
    const remaining = Math.max(0, milestone.estimatedHours - completedTasks.filter(
      (id) => id.startsWith(milestone.id + ":"),
    ).length);
    if (milestone.status === "completed" || remaining === 0) return milestone;
    const firstWeek = Math.floor(effort / hours) + 1;
    effort += remaining;
    const lastWeek = Math.ceil(effort / hours);
    return {
      ...milestone,
      prerequisiteId,
      dueDate: new Date(start + (lastWeek * 7 - 1) * day).toISOString().slice(0, 10),
      weekRange: firstWeek === lastWeek ? `Week ${firstWeek}` : `Weeks ${firstWeek}–${lastWeek}`,
    };
  });
  return { milestones: scheduled, weeks: Math.ceil(effort / hours) };
}

export function studyWeek(date: Date) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - (start.getDay() + 6) % 7);
  return [start.getFullYear(), String(start.getMonth() + 1).padStart(2, "0"), String(start.getDate()).padStart(2, "0")].join("-");
}

const starters = {
  engineering: [
    ["Open the project repository", "Save a README naming your project and the problem it solves."],
    ["Run a first automated test", "Save one passing test and its output."],
    ["Prepare for an open-source programme", "Use the contributor guide to shortlist one project and write down its setup steps."],
    ["Set up continuous integration", "Link one successful CI run in your README."],
    ["Document the setup", "Run your setup instructions in a fresh folder and record any fixes."],
  ],
  class10: [
    ["Check your school's subject combinations", "Write down the combinations your school actually offers."],
    ["Check official subject guidance", "Record one subject prerequisite for each stream you are considering."],
    ["Compare the streams", "Complete a matrix with one advantage and one trade-off per stream."],
  ],
  medicine: [
    ["Outline a study topic", "Write five questions from one first-year syllabus topic."],
    ["Practise active recall", "Answer the five questions from memory and mark corrections."],
    ["Prepare a literature search", "Save a PubMed search and one relevant article title."],
  ],
  commerce: [
    ["Set up a case workbook", "Create labeled sheets for income, balance sheet and cash flow."],
    ["Enter and reconcile transactions", "Record five entries and check that assets equal liabilities plus equity."],
    ["Prepare an accounting practice exercise", "Use the ICAI study portal to choose and attempt one practice question."],
  ],
  python: [
    ["Create a Python workspace", "Save a README with setup instructions and run a short Python script."],
    ["Run a data validation test", "Save a test showing one accepted row and one rejected row."],
    ["Prepare for an open-source programme", "Shortlist one Python project and record the steps to run its tests."],
    ["Load data into SQLite", "Save a script that loads a small public or sample dataset."],
    ["Query the dataset", "Save two SQL queries and explain what each result means."],
  ],
};

export function getWeeklyTasks(
  roadmap: RoadmapPlan,
  completions: Record<string, string>,
  week: string,
) {
  const nextMilestone = roadmap.milestones.find((item) => item.status !== "completed");
  const spent = Object.values(completions).filter((date) => date === week).length;
  const domain = roadmap.pathId.startsWith("class10") ? "class10"
    : roadmap.pathId.startsWith("med-") ? "medicine"
    : roadmap.pathId.startsWith("comm-") ? "commerce" : "engineering";
  const source = {
    engineering: "https://summerofcode.withgoogle.com/get-started",
    class10: "https://cbseacademic.nic.in/curriculum_2027.html",
    medicine: "https://pubmed.ncbi.nlm.nih.gov/",
    commerce: "https://www.icai.org/post/bos-knowledge-portal",
  }[domain];
  const tasks = roadmap.milestones.flatMap((milestone) => Array.from({ length: milestone.estimatedHours }, (_, index) => {
    const starterTrack = roadmap.pathId === "demo-python-ai-systems" ? "python" : domain;
    const starter = milestone.id === "ms-1" ? starters[starterTrack][index] : undefined;
    const last = index === milestone.estimatedHours - 1;
    return {
      id: milestone.id + ":" + index,
      milestoneId: milestone.id,
      milestoneTitle: milestone.title,
      title: starter?.[0] ?? (last ? "Review and save the deliverable" : `Work session ${index + 1}: ${milestone.title}`),
      doneWhen: starter?.[1] ?? (last ? milestone.deliverable : `Save one change or finding toward: ${milestone.deliverable}`),
      source: starter && index === (domain === "class10" ? 1 : 2) ? source : undefined,
      hours: 1,
    };
  }));
  return tasks.filter((task) => completions[task.id] === week).slice(0, 5).concat(
    tasks.filter((task) => task.milestoneId === nextMilestone?.id && !completions[task.id])
      .slice(0, Math.max(0, Math.min(5, roadmap.weeklyHours) - spent)),
  ).slice(0, 5);
}

export function proposeWeeklyRevision(
  roadmap: RoadmapPlan,
  hours: number,
  reason: string,
  progress: Record<string, string>,
  week: string,
): ProposedRevision {
  const completedThisWeek = Object.values(progress).filter((date) => date === week).length;
  const effectiveHours = Math.max(1, Math.min(5, hours));
  const scheduled = scheduleMilestones(roadmap.milestones, effectiveHours, week, Object.keys(progress), completedThisWeek);
  const upcoming = scheduled.milestones.filter((milestone) => milestone.status !== "completed");
  return {
    id: globalThis.crypto.randomUUID(),
    previousWeeklyHours: roadmap.weeklyHours,
    newWeeklyHours: hours,
    newHorizonWeeks: Math.max(4, scheduled.weeks),
    rationale: `${hours} hours available per week${reason ? ` · ${reason}` : ""}. Effort estimates stay fixed.`,
    timelineImpact: `${Math.max(0, hours - completedThisWeek)} hours still available this week. Remaining milestones span ${scheduled.weeks} weeks.`,
    preservedCompletedIds: roadmap.milestones.filter((milestone) => milestone.status === "completed").map((milestone) => milestone.id),
    updatedUpcomingMilestones: upcoming,
    changesSummary: upcoming.map((milestone) => {
      const previous = roadmap.milestones.find((item) => item.id === milestone.id);
      return {
        milestoneId: milestone.id,
        title: milestone.title,
        changeType: previous?.dueDate === milestone.dueDate ? "unchanged" : "re-paced",
        note: `Due ${previous?.dueDate ?? "date unset"} → ${milestone.dueDate ?? "date unset"}`,
      };
    }),
    createdAt: new Date().toISOString(),
    provider: "demo",
    model: "careerops-calendar-v1",
  };
}
