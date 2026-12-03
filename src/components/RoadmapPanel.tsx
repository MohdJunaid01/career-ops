"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  Loader2,
  Map,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { computeRoadmapProgress } from "@/lib/career-ops";
import type {
  MilestoneStatus,
  ProposedRevision,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/schemas";

interface RoadmapPanelProps {
  profile: StudentProfile | null;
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
  isProposingRevision: boolean;
  errorMessage: string | null;
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onProposeRevision: (newWeeklyHours: number, reason: string) => Promise<void>;
  onApproveRevision: () => void;
  onDiscardRevision: () => void;
  onGoRecommendations: () => void;
}

export function RoadmapPanel({
  profile,
  roadmap,
  pendingRevision,
  revisionHistory,
  isProposingRevision,
  errorMessage,
  onMilestoneStatusChange,
  onProposeRevision,
  onApproveRevision,
  onDiscardRevision,
  onGoRecommendations,
}: RoadmapPanelProps) {
  const [targetHours, setTargetHours] = useState<number>(roadmap?.weeklyHours ?? 8);
  const [reason, setReason] = useState<string>("");

  useEffect(() => {
    if (roadmap) {
      setTargetHours(roadmap.weeklyHours);
    }
  }, [roadmap?.weeklyHours]);

  if (!roadmap || !profile) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <Map className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          No Active Roadmap Yet
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Pick one of Gemini&apos;s recommended career tracks to generate your phased, budget-aligned roadmap.
        </p>
        <button
          type="button"
          onClick={onGoRecommendations}
          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Career Recommendations
        </button>
      </section>
    );
  }

  const progress = computeRoadmapProgress(roadmap);
  const hasUpcomingMilestones =
    progress.inProgressMilestones + progress.todoMilestones > 0;

  const domain = profile.domain ?? "Engineering";
  const revisionExamples =
    profile.stage === "Class 10"
      ? [
          {
            label: "Board Exam Prep (4 hrs/wk)",
            hours: 4,
            reason: "Class 10 board exam revision month",
          },
          {
            label: "Post-Exam Break (14 hrs/wk)",
            hours: 14,
            reason: "School break after exams",
          },
        ]
      : domain === "Medicine"
        ? [
            {
              label: "Anatomy Block Exam (4 hrs/wk)",
              hours: 4,
              reason: "1st-year Anatomy & Physiology block assessment",
            },
            {
              label: "Semester Break (14 hrs/wk)",
              hours: 14,
              reason: "Term break research reading sprint",
            },
          ]
        : domain === "Commerce"
          ? [
              {
                label: "Accounting Finals (5 hrs/wk)",
                hours: 5,
                reason: "Semester accounting & economics finals",
              },
              {
                label: "Summer Break (15 hrs/wk)",
                hours: 15,
                reason: "Holiday spreadsheet modeling sprint",
              },
            ]
          : [
              {
                label: "Midterm Labs (5 hrs/wk)",
                hours: 5,
                reason: "Midterm exams and lab deadlines",
              },
              {
                label: "Break Sprint (15 hrs/wk)",
                hours: 15,
                reason: "Semester break project sprint",
              },
            ];

  return (
    <section className="space-y-6">
      {/* Header & Progress Overview */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                Active Path
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  roadmap.provider === "demo"
                    ? "bg-amber-100 text-amber-900"
                    : "bg-emerald-50 text-emerald-800"
                }`}
              >
                {roadmap.provider === "agy-cli"
                  ? "Antigravity CLI (Local)"
                  : roadmap.provider === "demo"
                    ? "Demo Sample"
                    : "Gemini API"}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {roadmap.weeklyHours} hrs/wk · {roadmap.horizonWeeks}-wk plan
              </span>
              {roadmap.lastRevisedAt && (
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                  Revised
                </span>
              )}
            </div>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {roadmap.pathTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">{roadmap.summary}</p>
          </div>

          <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-right">
            <div className="text-2xl font-bold text-slate-900">
              {progress.percentComplete}%
            </div>
            <div className="text-xs text-slate-600">
              {progress.completedMilestones}/{progress.totalMilestones} milestones
            </div>
          </div>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
            style={{ width: `${progress.percentComplete}%` }}
          />
        </div>

        <div className="mt-4 grid gap-3 text-xs sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3">
            <span className="text-slate-500">Hours Logged</span>
            <div className="mt-0.5 font-semibold text-slate-900">
              {progress.completedHours} / {progress.totalHours} hrs
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <span className="text-slate-500">Remaining Effort</span>
            <div className="mt-0.5 font-semibold text-slate-900">
              {progress.remainingHours} hrs (~{progress.estimatedWeeksRemaining} wks)
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <span className="text-slate-500">Current Phase</span>
            <div className="mt-0.5 truncate font-semibold text-slate-900">
              {progress.currentPhase}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <span className="text-slate-500">Resource Budget</span>
            <div className="mt-0.5 font-semibold text-slate-900">
              {profile.budget}
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Availability Change & Proposed Revision Simulator */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-start gap-3">
          <SlidersHorizontal className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
          <div className="flex-1">
            <h3 className="text-base font-semibold text-slate-900">
              Adjust Weekly Availability (Approval-Gated Revision)
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Schedule changed (exams, clinical/lab blocks, or break)? Propose a re-paced roadmap. Your{" "}
              <strong className="text-slate-900">
                {progress.completedMilestones} completed milestone
                {progress.completedMilestones === 1 ? "" : "s"}
              </strong>{" "}
              stay locked, and changes apply only after your explicit approval.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500">
                Revision examples:
              </span>
              {revisionExamples.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setTargetHours(ex.hours);
                    setReason(ex.reason);
                  }}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 hover:border-teal-300 hover:bg-teal-50"
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end">
          <div>
            <label
              htmlFor="revise-hours"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              New Weekly Hours: {targetHours} hrs/wk
            </label>
            <input
              id="revise-hours"
              type="range"
              min={2}
              max={40}
              value={targetHours}
              onChange={(e) => setTargetHours(Number(e.target.value))}
              className="mt-2.5 w-full accent-teal-700"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>2 hrs</span>
              <span>Current: {roadmap.weeklyHours} hrs</span>
              <span>40 hrs</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="revise-reason"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Reason (Optional)
            </label>
            <input
              id="revise-reason"
              type="text"
              maxLength={200}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g., Midterm exams for next 3 weeks"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={
              isProposingRevision ||
              !hasUpcomingMilestones ||
              targetHours === roadmap.weeklyHours
            }
            onClick={() => onProposeRevision(targetHours, reason)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isProposingRevision ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Drafting Proposal...
              </>
            ) : (
              <>
                <Clock className="h-3.5 w-3.5" />
                Propose Revision ({roadmap.weeklyHours} → {targetHours} hrs)
              </>
            )}
          </button>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Explicit Approval Gate */}
        {pendingRevision && (
          <div className="mt-5 rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5">
            <div className="flex flex-col gap-3 border-b border-amber-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-950">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Pending Approval · Not Yet Applied
                </div>
                <h4 className="mt-2 text-base font-semibold text-slate-900">
                  Proposed Roadmap Revision ({pendingRevision.previousWeeklyHours} →{" "}
                  {pendingRevision.newWeeklyHours} hrs/wk)
                </h4>
                <p className="mt-1 text-xs text-slate-700">
                  {pendingRevision.rationale}
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onDiscardRevision}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" />
                  Discard
                </button>
                <button
                  type="button"
                  onClick={onApproveRevision}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-800"
                >
                  <Check className="h-3.5 w-3.5" />
                  Approve & Apply Revision
                </button>
              </div>
            </div>

            <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-900">
                <div className="flex items-center gap-1.5 font-semibold">
                  <Lock className="h-3.5 w-3.5" />
                  Preserved Completed Work
                </div>
                <p className="mt-1">
                  {pendingRevision.preservedCompletedIds.length} completed milestone
                  {pendingRevision.preservedCompletedIds.length === 1 ? "" : "s"} will remain 100% untouched.
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-white p-3 text-slate-800">
                <div className="font-semibold">
                  Timeline Impact (~{pendingRevision.newHorizonWeeks} weeks)
                </div>
                <p className="mt-1 text-slate-600">{pendingRevision.timelineImpact}</p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <h5 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Proposed Changes to Remaining Milestones
              </h5>
              <ul className="space-y-1.5">
                {pendingRevision.changesSummary.map((change, idx) => (
                  <li
                    key={`${change.milestoneId}-${idx}`}
                    className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-amber-200/80 bg-white px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="mr-2 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                        {change.changeType}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {change.title}
                      </span>
                      <span className="ml-2 text-slate-600">— {change.note}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Milestones List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-900">
            Actionable Milestones
          </h3>
          <span className="text-xs text-slate-500">
            Progress auto-saved locally in browser
          </span>
        </div>

        {roadmap.milestones.map((m, index) => {
          const isCompleted = m.status === "completed";
          const isInProgress = m.status === "in_progress";

          return (
            <article
              key={m.id}
              className={`rounded-2xl border p-5 transition ${
                isCompleted
                  ? "border-emerald-200 bg-emerald-50/40"
                  : isInProgress
                    ? "border-teal-300 bg-white shadow-sm ring-1 ring-teal-500/20"
                    : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-400">
                      #{index + 1}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {m.phase}
                    </span>
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                      {m.weekRange}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                      {m.estimatedHours} hrs
                    </span>
                    <span className="rounded-md bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                      {m.resourceCost}
                    </span>
                  </div>

                  <h4
                    className={`text-base font-semibold ${
                      isCompleted ? "text-emerald-950" : "text-slate-900"
                    }`}
                  >
                    {m.title}
                  </h4>
                  <p className="text-sm text-slate-600">{m.description}</p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
                  {(["todo", "in_progress", "completed"] as MilestoneStatus[]).map(
                    (statusOption) => {
                      const active = m.status === statusOption;
                      const label =
                        statusOption === "todo"
                          ? "To Do"
                          : statusOption === "in_progress"
                            ? "In Progress"
                            : "Completed";

                      return (
                        <button
                          key={statusOption}
                          type="button"
                          onClick={() => onMilestoneStatusChange(m.id, statusOption)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? statusOption === "completed"
                                ? "bg-emerald-700 text-white"
                                : statusOption === "in_progress"
                                  ? "bg-teal-700 text-white"
                                  : "bg-slate-800 text-white"
                              : "text-slate-600 hover:bg-white"
                          }`}
                        >
                          {statusOption === "completed" && active && (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          )}
                          {label}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-3 border-t border-slate-100 pt-3 text-xs sm:grid-cols-2">
                <div>
                  <span className="font-semibold text-slate-500">Deliverable: </span>
                  <span className="text-slate-800">{m.deliverable}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Resource: </span>
                  <span className="text-slate-800">{m.resourceTitle}</span>
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {m.skillsGained.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                  >
                    +{skill}
                  </span>
                ))}
              </div>
            </article>
          );
        })}
      </div>

      {revisionHistory.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="text-sm font-semibold text-slate-900">
            Approved Revision Log
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
            {revisionHistory.map((item) => (
              <li key={item.id}>
                {new Date(item.appliedAt).toLocaleString()} ·{" "}
                <strong>
                  {item.previousWeeklyHours} → {item.newWeeklyHours} hrs/wk
                </strong>{" "}
                · Preserved {item.preservedCompletedCount} completed milestone(s) ·{" "}
                {item.timelineImpact}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
