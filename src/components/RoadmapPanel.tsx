"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  FolderGit2,
  GitBranch,
  Layers,
  Lock,
  Loader2,
  Map,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  X,
} from "lucide-react";
import { computeRoadmapProgress } from "@/lib/career-ops";
import type {
  CertificateEvidence,
  CourseEntry,
  MilestoneStatus,
  ProjectSubmission,
  ProposedRevision,
  RoadmapMilestone,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/schemas";
import { CertificationsTab } from "./roadmap/CertificationsTab";
import { CourseworkTab } from "./roadmap/CourseworkTab";
import { ProjectsTab } from "./roadmap/ProjectsTab";
import { SkillsEvidenceTab } from "./roadmap/SkillsEvidenceTab";
import { SkillTreeOverview } from "./roadmap/SkillTreeOverview";

export type RoadmapSubtab =
  | "overview"
  | "skills"
  | "projects"
  | "certifications"
  | "coursework";

interface RoadmapPanelProps {
  profile: StudentProfile | null;
  roadmap: RoadmapPlan | null;
  activeSubtab: RoadmapSubtab;
  onSubtabChange: (subtab: RoadmapSubtab) => void;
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
  isProposingRevision: boolean;
  errorMessage: string | null;
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onProposeRevision: (newWeeklyHours: number, reason: string) => Promise<void>;
  onApproveRevision: () => void;
  onDiscardRevision: () => void;
  onProjectEvaluated: (submission: ProjectSubmission) => void;
  onAttachCertificate: (cert: CertificateEvidence) => void;
  onReviewCertificate: (
    certId: string,
    decision: "confirmed" | "rejected"
  ) => void;
  onUpdateCourses: (courses: CourseEntry[]) => void;
  onGoRecommendations: () => void;
}

function groupMilestonesByPhase(milestones: RoadmapMilestone[]) {
  const groups: Array<{ phase: string; items: RoadmapMilestone[] }> = [];
  for (const m of milestones) {
    const existing = groups.find((g) => g.phase === m.phase);
    if (existing) {
      existing.items.push(m);
    } else {
      groups.push({ phase: m.phase, items: [m] });
    }
  }
  return groups;
}

export function RoadmapPanel({
  profile,
  roadmap,
  activeSubtab,
  onSubtabChange,
  pendingRevision,
  revisionHistory,
  projects,
  certificates,
  courses,
  isProposingRevision,
  errorMessage,
  onMilestoneStatusChange,
  onProposeRevision,
  onApproveRevision,
  onDiscardRevision,
  onProjectEvaluated,
  onAttachCertificate,
  onReviewCertificate,
  onUpdateCourses,
  onGoRecommendations,
}: RoadmapPanelProps) {
  const [targetHours, setTargetHours] = useState<number>(roadmap?.weeklyHours ?? 8);
  const [reason, setReason] = useState<string>("");

  useEffect(() => {
    if (roadmap) {
      setTargetHours(roadmap.weeklyHours);
    }
  }, [roadmap?.weeklyHours]);

  if (!profile) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <Map className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          Complete Onboarding First
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Set your stage and domain first so Career Ops can build your roadmap, skills, projects, certifications, and coursework.
        </p>
        <button
          type="button"
          onClick={onGoRecommendations}
          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Career Paths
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

  const subtabs: Array<{
    id: RoadmapSubtab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "overview", label: "Overview (Skill Tree)", icon: GitBranch },
    { id: "skills", label: "Skills", icon: Layers },
    { id: "projects", label: "Projects", icon: FolderGit2 },
    { id: "certifications", label: "Certifications", icon: Award },
    { id: "coursework", label: "Coursework", icon: BookOpen },
  ];

  const phaseGroups = roadmap ? groupMilestonesByPhase(roadmap.milestones) : [];

  return (
    <section className="space-y-6">
      {/* Five Roadmap Sub-tabs */}
      <div
        role="tablist"
        aria-label="Roadmap Views"
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
      >
        {subtabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSubtab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSubtabChange(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-slate-900 text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Pending Approval Gate Banner (visible across subtabs if triggered from Coursework) */}
      {pendingRevision && activeSubtab !== "overview" && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 py-3 text-xs text-amber-950">
          <div>
            <strong>Pending Approval:</strong> Proposed revision ({pendingRevision.previousWeeklyHours} → {pendingRevision.newWeeklyHours} hrs/wk) is waiting in Overview.
          </div>
          <button
            type="button"
            onClick={() => onSubtabChange("overview")}
            className="rounded-lg bg-amber-900 px-3 py-1.5 font-semibold text-white hover:bg-amber-800"
          >
            Review & Approve in Overview
          </button>
        </div>
      )}

      {activeSubtab === "skills" && (
        <SkillsEvidenceTab
          profile={profile}
          roadmap={roadmap}
          projects={projects}
          certificates={certificates}
        />
      )}

      {activeSubtab === "projects" && (
        <ProjectsTab
          profile={profile}
          roadmap={roadmap}
          projects={projects}
          onProjectEvaluated={onProjectEvaluated}
        />
      )}

      {activeSubtab === "certifications" && (
        <CertificationsTab
          profile={profile}
          certificates={certificates}
          onAttachCertificate={onAttachCertificate}
          onReviewCertificate={onReviewCertificate}
        />
      )}

      {activeSubtab === "coursework" && (
        <CourseworkTab
          profile={profile}
          roadmap={roadmap}
          courses={courses}
          isProposingRevision={isProposingRevision}
          onUpdateCourses={onUpdateCourses}
          onProposeRevisionFromCoursework={async (hours, rsn) => {
            await onProposeRevision(hours, rsn);
            onSubtabChange("overview");
          }}
        />
      )}

      {activeSubtab === "overview" && !roadmap && (
        <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <Map className="mx-auto h-9 w-9 text-slate-400" />
          <h2 className="mt-3 text-lg font-semibold text-slate-900">
            No Active Roadmap Yet
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
            Choose one of the recommended career paths to unlock your game-inspired skill tree and milestones. You can still use Skills, Certifications, and Coursework tabs above right now.
          </p>
          <button
            type="button"
            onClick={onGoRecommendations}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            View Career Paths
          </button>
        </div>
      )}

      {activeSubtab === "overview" && roadmap && (
        <>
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

            {progress.nextMilestone && (
              <div className="mt-4 rounded-xl border border-teal-200 bg-teal-50/60 px-4 py-3 text-xs text-teal-950">
                <strong>Next Skill-Tree Step:</strong> {progress.nextMilestone.title} ({progress.nextMilestone.weekRange} · {progress.nextMilestone.estimatedHours}h) — Deliverable: {progress.nextMilestone.deliverable}
              </div>
            )}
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

          {/* Game-Inspired Skill Tree Overview */}
          <SkillTreeOverview
            roadmap={roadmap}
            domain={domain}
            projects={projects}
            percentComplete={progress.percentComplete}
            onMilestoneStatusChange={onMilestoneStatusChange}
            onJumpToProjects={() => onSubtabChange("projects")}
          />

          {/* Compact Tier Checklist (Quick Access) */}
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                <GitBranch className="h-4 w-4 text-teal-700" />
                Milestone Quick Checklist
              </h3>
              <span className="text-xs text-slate-500">
                Tier prerequisites unlock automatically as earlier tiers complete
              </span>
            </div>

            {phaseGroups.map((group, tierIdx) => {
              const prevGroup = tierIdx > 0 ? phaseGroups[tierIdx - 1] : null;
              const prereqsMet =
                !prevGroup ||
                prevGroup.items.every((item) => item.status === "completed");
              const tierDone = group.items.every(
                (item) => item.status === "completed"
              );

              return (
                <div
                  key={group.phase}
                  className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                        {tierIdx + 1}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-900">
                        {group.phase}
                      </h4>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        tierDone
                          ? "bg-emerald-100 text-emerald-900"
                          : prereqsMet
                            ? "bg-teal-100 text-teal-900"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {tierDone ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : prereqsMet ? (
                        <Unlock className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      {tierDone
                        ? "Tier Mastered"
                        : prereqsMet
                          ? prevGroup
                            ? `Unlocked (Prereq: ${prevGroup.phase} met)`
                            : "Starter Tier · Unlocked"
                          : `Prerequisite: Complete ${prevGroup?.phase}`}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {group.items.map((m) => {
                      const isCompleted = m.status === "completed";
                      const isInProgress = m.status === "in_progress";
                      const linkedPass = projects.some(
                        (p) => p.milestoneId === m.id && p.passed
                      );

                      return (
                        <article
                          key={m.id}
                          aria-label={`Skill tree node: ${m.title}`}
                          className={`rounded-xl border p-4 transition ${
                            isCompleted
                              ? "border-emerald-200 bg-emerald-50/40"
                              : isInProgress
                                ? "border-teal-300 bg-teal-50/20 ring-1 ring-teal-500/20"
                                : "border-slate-200 bg-slate-50/50"
                          }`}
                        >
                          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                <span className="rounded bg-teal-50 px-2 py-0.5 font-semibold text-teal-800">
                                  {m.weekRange}
                                </span>
                                <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                                  {m.estimatedHours} hrs
                                </span>
                                <span className="rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-800">
                                  {m.resourceCost}
                                </span>
                                {linkedPass && (
                                  <span className="rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                                    Project Rubric Passed
                                  </span>
                                )}
                              </div>
                              <h5 className="text-sm font-semibold text-slate-900">
                                {m.title}
                              </h5>
                              <p className="text-xs text-slate-600">
                                {m.description}
                              </p>
                            </div>

                            <div className="flex shrink-0 items-center gap-1 rounded-xl border border-slate-200 bg-white p-1">
                              {(
                                ["todo", "in_progress", "completed"] as MilestoneStatus[]
                              ).map((statusOption) => {
                                const active = m.status === statusOption;
                                const label =
                                  statusOption === "todo"
                                    ? "To Do"
                                    : statusOption === "in_progress"
                                      ? "Active"
                                      : "Completed";

                                return (
                                  <button
                                    key={statusOption}
                                    type="button"
                                    onClick={() =>
                                      onMilestoneStatusChange(m.id, statusOption)
                                    }
                                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                                      active
                                        ? statusOption === "completed"
                                          ? "bg-emerald-700 text-white"
                                          : statusOption === "in_progress"
                                            ? "bg-teal-700 text-white"
                                            : "bg-slate-800 text-white"
                                        : "text-slate-600 hover:bg-slate-100"
                                    }`}
                                  >
                                    {statusOption === "completed" && active && (
                                      <CheckCircle2 className="h-3 w-3" />
                                    )}
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-3 grid gap-2 border-t border-slate-200/70 pt-2.5 text-xs sm:grid-cols-2">
                            <div>
                              <span className="font-semibold text-slate-500">
                                Deliverable:{" "}
                              </span>
                              <span className="text-slate-800">{m.deliverable}</span>
                            </div>
                            <div>
                              <span className="font-semibold text-slate-500">
                                Resource:{" "}
                              </span>
                              <span className="text-slate-800">{m.resourceTitle}</span>
                            </div>
                          </div>

                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {m.skillsGained.map((skill) => (
                              <span
                                key={skill}
                                className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600"
                              >
                                +{skill}
                              </span>
                            ))}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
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
        </>
      )}
    </section>
  );
}
