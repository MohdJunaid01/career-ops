"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Check,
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
  CertificateEvidence,
  CourseEntry,
  MilestoneStatus,
  ProjectSubmission,
  ProposedRevision,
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

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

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
      <section className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
        <Map className="mx-auto h-9 w-9 text-white/45" />
        <h2 className="mt-3 text-lg font-semibold text-white">
          Complete Onboarding First
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
          Set your stage and domain first so Career Ops can build your roadmap, skills, projects, certifications, and coursework.
        </p>
        <button
          type="button"
          onClick={onGoRecommendations}
          className={`mt-4 rounded-xl border border-white/30 bg-[#0C2042] px-4 py-2 text-sm font-semibold text-white hover:border-white/60 ${FOCUS_RING}`}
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

  const subtabs: Array<{ id: RoadmapSubtab; label: string }> = [
    { id: "overview", label: "Overview" },
    { id: "skills", label: "Skills" },
    { id: "projects", label: "Projects" },
    { id: "certifications", label: "Certifications" },
    { id: "coursework", label: "Coursework" },
  ];

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Your Roadmap
          </h2>
          <p className="mt-1 text-sm text-white/60">
            {roadmap
              ? `${roadmap.pathTitle} · ${roadmap.weeklyHours} hrs/wk · ${progress.completedMilestones}/${progress.totalMilestones} milestones`
              : "A structured path of skills, projects, certifications, and coursework for your goal."}
          </p>
        </div>

        {roadmap && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-xl border border-white/25 bg-[#071329] px-3 py-1 font-medium text-white">
              {roadmap.provider === "agy-cli"
                ? "Antigravity CLI (Local)"
                : roadmap.provider === "demo"
                  ? "Demo Sample"
                  : "Gemini API"}
            </span>
            <span className="rounded-xl border border-white/15 bg-[#050508] px-3 py-1 tabular-nums text-white/80">
              {progress.percentComplete}% complete
            </span>
          </div>
        )}
      </div>

      {/* Shared Five Tabs Above Content */}
      <div
        role="tablist"
        aria-label="Roadmap Views"
        className="flex flex-wrap gap-1.5 rounded-xl border border-white/15 bg-[#050508] p-1.5"
      >
        {subtabs.map((tab) => {
          const active = activeSubtab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSubtabChange(tab.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition duration-200 sm:px-4 sm:py-2 ${FOCUS_RING} ${
                active
                  ? "border border-white/35 bg-[#0C2042] text-white"
                  : "border border-transparent text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Pending Revision Alert (when viewing other tabs) */}
      {pendingRevision && activeSubtab !== "overview" && (
        <div className="co-focal-panel flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/40 px-5 py-3 text-xs text-white">
          <div>
            <strong>Pending Approval:</strong> Proposed revision ({pendingRevision.previousWeeklyHours} → {pendingRevision.newWeeklyHours} hrs/wk) awaits review in Overview.
          </div>
          <button
            type="button"
            onClick={() => onSubtabChange("overview")}
            className={`rounded-xl border border-white bg-white px-3 py-1.5 font-semibold text-black hover:bg-white/90 ${FOCUS_RING}`}
          >
            Review in Overview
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
        <div className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
          <Map className="mx-auto h-9 w-9 text-white/45" />
          <h3 className="mt-3 text-lg font-semibold text-white">
            No Active Roadmap Yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
            Choose a recommended career path to build your branching prerequisite skill tree. Skills, Certifications, and Coursework tabs remain available anytime.
          </p>
          <button
            type="button"
            onClick={onGoRecommendations}
            className={`mt-4 rounded-xl border border-white/35 bg-[#0C2042] px-4 py-2 text-sm font-semibold text-white hover:border-white/70 ${FOCUS_RING}`}
          >
            View Career Paths
          </button>
        </div>
      )}

      {activeSubtab === "overview" && roadmap && (
        <>
          <SkillTreeOverview
            roadmap={roadmap}
            domain={domain}
            projects={projects}
            onMilestoneStatusChange={onMilestoneStatusChange}
            onJumpToProjects={() => onSubtabChange("projects")}
          />

          {/* First-Class Availability & Revision Approval Card */}
          <div className="rounded-xl border border-white/15 bg-[#050508] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="mt-0.5 h-5 w-5 shrink-0 text-white" />
              <div className="flex-1">
                <h3 className="text-base font-semibold text-white">
                  Adjust Weekly Availability (Approval-Gated Revision)
                </h3>
                <p className="mt-1 text-xs text-white/65">
                  Propose a re-paced roadmap when your schedule shifts. Your{" "}
                  <strong className="text-white">
                    {progress.completedMilestones} completed milestone
                    {progress.completedMilestones === 1 ? "" : "s"}
                  </strong>{" "}
                  stay locked verbatim until you explicitly approve.
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-medium text-white/50">
                    Examples:
                  </span>
                  {revisionExamples.map((ex) => (
                    <button
                      key={ex.label}
                      type="button"
                      onClick={() => {
                        setTargetHours(ex.hours);
                        setReason(ex.reason);
                      }}
                      className={`rounded-xl border border-white/15 bg-black px-2.5 py-1 text-[11px] font-medium text-white/80 hover:border-white/40 hover:text-white ${FOCUS_RING}`}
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
                  className="block text-xs font-semibold uppercase tracking-wider text-white/65"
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
                  className={`mt-2.5 w-full accent-white ${FOCUS_RING}`}
                />
                <div className="mt-1 flex justify-between text-[11px] text-white/45">
                  <span>2 hrs</span>
                  <span>Current: {roadmap.weeklyHours} hrs</span>
                  <span>40 hrs</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="revise-reason"
                  className="block text-xs font-semibold uppercase tracking-wider text-white/65"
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
                  className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 ${FOCUS_RING}`}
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
                className={`inline-flex items-center justify-center gap-2 rounded-xl border border-white/35 bg-[#0C2042] px-4 py-2.5 text-xs font-semibold text-white transition duration-200 hover:border-white/70 disabled:cursor-not-allowed disabled:opacity-45 ${FOCUS_RING}`}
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
                className="mt-4 flex items-start gap-2 rounded-xl border border-dashed border-white/45 bg-[#071329] px-4 py-3 text-xs text-white"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Explicit Approval Gate */}
            {pendingRevision && (
              <div className="co-focal-panel mt-5 rounded-xl border border-white/45 p-5">
                <div className="flex flex-col gap-3 border-b border-white/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-black/60 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Pending Approval · Not Yet Applied
                    </div>
                    <h4 className="mt-2 text-base font-semibold text-white">
                      Proposed Roadmap Revision ({pendingRevision.previousWeeklyHours} →{" "}
                      {pendingRevision.newWeeklyHours} hrs/wk)
                    </h4>
                    <p className="mt-1 text-xs text-white/75">
                      {pendingRevision.rationale}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={onDiscardRevision}
                      className={`inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-black px-3.5 py-2 text-xs font-semibold text-white hover:border-white/55 ${FOCUS_RING}`}
                    >
                      <X className="h-3.5 w-3.5" />
                      Discard
                    </button>
                    <button
                      type="button"
                      onClick={onApproveRevision}
                      className={`inline-flex items-center gap-1.5 rounded-xl border border-white bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-white/90 ${FOCUS_RING}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve &amp; Apply Revision
                    </button>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-white/25 bg-black/50 p-3 text-white">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Lock className="h-3.5 w-3.5" />
                      Preserved Completed Work
                    </div>
                    <p className="mt-1 text-white/75">
                      {pendingRevision.preservedCompletedIds.length} completed milestone
                      {pendingRevision.preservedCompletedIds.length === 1 ? "" : "s"} remain 100% untouched.
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/20 bg-black/50 p-3 text-white">
                    <div className="font-semibold">
                      Timeline Impact (~{pendingRevision.newHorizonWeeks} weeks)
                    </div>
                    <p className="mt-1 text-white/75">
                      {pendingRevision.timelineImpact}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-white/65">
                    Proposed Changes to Remaining Milestones
                  </h5>
                  <ul className="space-y-1.5">
                    {pendingRevision.changesSummary.map((change, idx) => (
                      <li
                        key={`${change.milestoneId}-${idx}`}
                        className="rounded-xl border border-white/12 bg-black/60 px-3 py-2 text-xs text-white/85"
                      >
                        <span className="mr-2 rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          {change.changeType}
                        </span>
                        <span className="font-semibold text-white">
                          {change.title}
                        </span>
                        <span className="ml-2 text-white/65">— {change.note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          {revisionHistory.length > 0 && (
            <div className="rounded-xl border border-white/12 bg-[#050508] p-5">
              <h3 className="text-sm font-semibold text-white">
                Approved Revision Log
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-white/65">
                {revisionHistory.map((item) => (
                  <li key={item.id}>
                    {new Date(item.appliedAt).toLocaleString()} ·{" "}
                    <strong className="text-white">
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
