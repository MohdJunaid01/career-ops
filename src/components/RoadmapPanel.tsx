"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import {
  Map,
} from "lucide-react";
import {
  FOCUS_RING,
  resolveProfileDomain,
  type CertificateEvidence,
  type CourseEntry,
  type MilestoneStatus,
  type ProjectSubmission,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/domain-config";
import { computeRoadmapProgress } from "@/lib/workspace-state";

const SubtabFallback = () => (
  <div className="rounded-xl border border-white/12 bg-[#050508] p-6 text-xs text-white/55">
    Loading section...
  </div>
);

const SkillTreeOverview = dynamic(
  () => import("./roadmap/SkillTreeOverview").then((m) => m.SkillTreeOverview),
  { loading: SubtabFallback }
);
const SkillsEvidenceTab = dynamic(
  () => import("./roadmap/SkillsEvidenceTab").then((m) => m.SkillsEvidenceTab),
  { loading: SubtabFallback }
);
const ProjectsTab = dynamic(
  () => import("./roadmap/ProjectsTab").then((m) => m.ProjectsTab),
  { loading: SubtabFallback }
);
const CertificationsTab = dynamic(
  () => import("./roadmap/CertificationsTab").then((m) => m.CertificationsTab),
  { loading: SubtabFallback }
);
const CourseworkTab = dynamic(
  () => import("./roadmap/CourseworkTab").then((m) => m.CourseworkTab),
  { loading: SubtabFallback }
);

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
  linkedMilestoneId?: string;
  onSubtabChange: (subtab: RoadmapSubtab) => void;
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
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onProposeRevision: (newWeeklyHours: number, reason: string) => Promise<void>;
  onProjectEvaluated: (submission: ProjectSubmission) => void;
  onAttachCertificate: (cert: CertificateEvidence) => void;
  onReviewCertificate: (
    certId: string,
    decision: "confirmed" | "rejected"
  ) => void;
  onUpdateCourses: (courses: CourseEntry[]) => void;
  onGoRecommendations: () => void;
}

const SUBTABS: Array<{ id: RoadmapSubtab; label: string }> = [
  { id: "overview", label: "Overview" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "certifications", label: "Certifications" },
  { id: "coursework", label: "Coursework" },
];

export function RoadmapPanel({
  profile,
  roadmap,
  activeSubtab,
  linkedMilestoneId,
  onSubtabChange,
  revisionHistory,
  projects,
  certificates,
  courses,
  onMilestoneStatusChange,
  onProposeRevision,
  onProjectEvaluated,
  onAttachCertificate,
  onReviewCertificate,
  onUpdateCourses,
  onGoRecommendations,
}: RoadmapPanelProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  if (!profile) {
    return (
      <section className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
        <Map className="mx-auto h-9 w-9 text-white/45" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-semibold text-white">
          Complete Onboarding First
        </h1>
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
  const domain = resolveProfileDomain(profile.stage, profile.domain);

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % SUBTABS.length;
    else if (e.key === "ArrowLeft")
      nextIdx = (idx - 1 + SUBTABS.length) % SUBTABS.length;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = SUBTABS.length - 1;
    if (nextIdx === null) return;
    e.preventDefault();
    const nextTab = SUBTABS[nextIdx];
    onSubtabChange(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  return (
    <section className="co-enter space-y-4">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="co-heading">
            Your Roadmap
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {roadmap
              ? `${roadmap.pathTitle} · ${roadmap.weeklyHours} hrs/wk · ${progress.completedMilestones}/${progress.totalMilestones} milestones`
              : "A structured path of skills, projects, certifications, and coursework for your goal."}
          </p>
        </div>

      </div>

      {/* Shared Five Tabs Above Content */}
      <div
        role="tablist"
        aria-label="Roadmap Views"
        className="flex flex-wrap gap-x-3 border-b border-white/15"
      >
        {SUBTABS.map((tab, idx) => {
          const active = activeSubtab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el;
              }}
              id={`roadmap-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="roadmap-tabpanel"
              tabIndex={active ? 0 : -1}
              onClick={() => onSubtabChange(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={`min-h-10 border-b-2 px-1 text-sm font-semibold transition-colors duration-200 ${FOCUS_RING} ${
                active
                  ? "border-white text-white"
                  : "border-transparent text-white/65 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id="roadmap-tabpanel"
        role="tabpanel"
        aria-labelledby={`roadmap-tab-${activeSubtab}`}
        className="space-y-6"
      >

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
          isProposingRevision={false}
          onUpdateCourses={onUpdateCourses}
          onProposeRevisionFromCoursework={async (hours, rsn) => {
            await onProposeRevision(hours, rsn);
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
            initialMilestoneId={linkedMilestoneId}
            roadmap={roadmap}
            domain={domain}
            projects={projects}
            onMilestoneStatusChange={onMilestoneStatusChange}
            onJumpToProjects={() => onSubtabChange("projects")}
          />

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
      </div>
    </section>
  );
}
