"use client";

import dynamic from "next/dynamic";
import { Map } from "lucide-react";
import {
  resolveProfileDomain,
  type CertificateEvidence,
  type CourseEntry,
  type MilestoneStatus,
  type ProjectSubmission,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/domain-config";
import { computeRoadmapProgress } from "@/lib/workspace-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton, StateNotice } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SubtabFallback = () => (
  <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
    <Skeleton className="h-5 w-48" />
    <Skeleton className="h-32 w-full" />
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
  if (!profile) {
    return (
      <StateNotice
        title="Complete onboarding first"
        description="Set your academic stage and pathway before opening your roadmap, skills matrix, projects, certifications, and coursework."
        action={
          <Button size="sm" onClick={onGoRecommendations}>
            View Career Paths
          </Button>
        }
      />
    );
  }

  const progress = computeRoadmapProgress(roadmap);
  const domain = resolveProfileDomain(profile.stage, profile.domain);

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Interactive Roadmap</Badge>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {profile.stage} · {domain}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Your Roadmap
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {roadmap
              ? `${roadmap.pathTitle} · ${roadmap.weeklyHours}h/wk · ${progress.completedMilestones}/${progress.totalMilestones} milestones`
              : "Choose a recommended path to build your interactive prerequisite graph."}
          </p>
        </div>

        {roadmap && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="neutral">
              {roadmap.provider === "agy-cli"
                ? "Antigravity CLI (Local)"
                : roadmap.provider === "demo"
                  ? "Demo Sample"
                  : "Gemini API"}
            </Badge>
            <Badge variant="success" className="font-mono">
              {progress.percentComplete}% complete
            </Badge>
          </div>
        )}
      </header>

      <Tabs
        value={activeSubtab}
        onValueChange={(val) => onSubtabChange(val as RoadmapSubtab)}
      >
        <TabsList aria-label="Roadmap views">
          {SUBTABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-5">
          {!roadmap ? (
            <Card className="p-8 text-center">
              <Map className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
                No Active Roadmap Yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-[var(--text-secondary)]">
                Choose a career path to generate your interactive React Flow milestone graph. Skills, Certifications, and Coursework remain available anytime.
              </p>
              <Button className="mt-4" size="sm" onClick={onGoRecommendations}>
                View Career Paths
              </Button>
            </Card>
          ) : (
            <>
              <SkillTreeOverview
                roadmap={roadmap}
                domain={domain}
                projects={projects}
                linkedMilestoneId={linkedMilestoneId}
                onMilestoneStatusChange={onMilestoneStatusChange}
                onJumpToProjects={() => onSubtabChange("projects")}
              />

              {revisionHistory.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Approved Revision History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                      {revisionHistory.map((item) => (
                        <li key={item.id}>
                          {new Date(item.appliedAt).toLocaleString()} ·{" "}
                          <strong className="font-mono text-[var(--text-primary)]">
                            {item.previousWeeklyHours} → {item.newWeeklyHours}h/wk
                          </strong>{" "}
                          · Preserved {item.preservedCompletedCount} completed milestone(s)
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        <TabsContent value="skills">
          <SkillsEvidenceTab
            profile={profile}
            roadmap={roadmap}
            projects={projects}
            certificates={certificates}
          />
        </TabsContent>

        <TabsContent value="projects">
          <ProjectsTab
            profile={profile}
            roadmap={roadmap}
            projects={projects}
            onProjectEvaluated={onProjectEvaluated}
          />
        </TabsContent>

        <TabsContent value="certifications">
          <CertificationsTab
            profile={profile}
            certificates={certificates}
            onAttachCertificate={onAttachCertificate}
            onReviewCertificate={onReviewCertificate}
          />
        </TabsContent>

        <TabsContent value="coursework">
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
        </TabsContent>
      </Tabs>
    </section>
  );
}
