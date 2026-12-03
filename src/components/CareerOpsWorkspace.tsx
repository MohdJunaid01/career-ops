"use client";

import { useEffect, useState } from "react";
import {
  Briefcase,
  Calendar,
  Compass,
  GitBranch,
  HardDrive,
  Home,
  Menu,
  RotateCcw,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
import {
  applyApprovedRevision,
  clearWorkspaceState,
  computeRoadmapProgress,
  createEmptyWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
  updateMilestoneStatus,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/career-ops";
import type {
  ActivityEvent,
  CareerRecommendation,
  CertificateEvidence,
  CourseEntry,
  MilestoneStatus,
  ProjectSubmission,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  RuntimeMode,
  StudentProfile,
} from "@/lib/schemas";
import { createStarterDemoActivity } from "@/lib/workspace-extras";
import { DashboardPanel } from "./DashboardPanel";
import { OnboardingPanel } from "./OnboardingPanel";
import {
  OpportunityRadarPanel,
  type OpportunitiesView,
} from "./OpportunityRadarPanel";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { RoadmapPanel, type RoadmapSubtab } from "./RoadmapPanel";

interface HealthStatus {
  mode: RuntimeMode;
  aiAvailable: boolean;
  demoMode: boolean;
  geminiConfigured: boolean;
  model: string;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

function makeActivityEvent(
  type: ActivityEvent["type"],
  label: string,
  hoursDelta = 1
): ActivityEvent {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    date: new Date().toISOString().slice(0, 10),
    type,
    label,
    hoursDelta,
    isStarterDemo: false,
  };
}

export function CareerOpsWorkspace() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedWorkspaceState>(() =>
    createEmptyWorkspaceState()
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("onboarding");
  const [roadmapSubtab, setRoadmapSubtab] = useState<RoadmapSubtab>("overview");
  const [opportunitiesView, setOpportunitiesView] =
    useState<OpportunitiesView>("jobs");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [isGeneratingRecs, setIsGeneratingRecs] = useState(false);
  const [generatingPathId, setGeneratingPathId] = useState<string | null>(null);
  const [isProposingRevision, setIsProposingRevision] = useState(false);

  const [recsError, setRecsError] = useState<string | null>(null);
  const [revisionError, setRevisionError] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadWorkspaceState();
    setState(loaded);
    if (loaded.profile) {
      setActiveTab("dashboard");
    }
    setHydrated(true);

    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (typeof data?.mode === "string") {
          setHealth({
            mode: data.mode as RuntimeMode,
            aiAvailable: Boolean(data.aiAvailable),
            demoMode: Boolean(data.demoMode),
            geminiConfigured: Boolean(data.geminiConfigured),
            model: data.model || "unknown",
          });
        }
      })
      .catch(() => {
        setHealth({
          mode: "demo",
          aiAvailable: false,
          demoMode: true,
          geminiConfigured: false,
          model: "unavailable",
        });
      });
  }, []);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileDrawerOpen]);

  const updateAndPersist = (
    updater: (prev: PersistedWorkspaceState) => PersistedWorkspaceState
  ) => {
    setState((prev) => {
      const next = updater(prev);
      saveWorkspaceState(next);
      return next;
    });
  };

  const navigateToTab = (tab: WorkspaceTab) => {
    if (tab === "events") {
      setOpportunitiesView("events");
      setActiveTab("events");
    } else if (tab === "radar") {
      setOpportunitiesView("jobs");
      setActiveTab("radar");
    } else {
      setActiveTab(tab);
    }
    setMobileDrawerOpen(false);
  };

  const fetchRecommendations = async (
    profile: StudentProfile,
    focusRecsTab = true
  ) => {
    setIsGeneratingRecs(true);
    setRecsError(null);
    if (focusRecsTab) {
      setActiveTab("recommendations");
    }

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        setRecsError(data?.error || "Failed to generate recommendations.");
        return;
      }
      const typed = data as RecommendationsResponse;
      updateAndPersist((prev) => ({
        ...prev,
        profile,
        recommendations: typed,
      }));
    } catch {
      setRecsError("Network error while reaching recommendations route.");
    } finally {
      setIsGeneratingRecs(false);
    }
  };

  const handleSaveAndAnalyze = async (profile: StudentProfile) => {
    updateAndPersist((prev) => ({
      ...prev,
      profile,
    }));
    setActiveTab("dashboard");
    setMobileDrawerOpen(false);
    await fetchRecommendations(profile, false);
  };

  const handleSelectPath = async (selectedPath: CareerRecommendation) => {
    if (!state.profile) return;
    setGeneratingPathId(selectedPath.id);
    setRecsError(null);

    try {
      const res = await fetch("/api/roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          selectedPath,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRecsError(data?.error || "Failed to generate roadmap.");
        return;
      }
      const roadmap = data as RoadmapPlan;
      updateAndPersist((prev) => ({
        ...prev,
        selectedPathId: selectedPath.id,
        roadmap,
        pendingRevision: null,
      }));
      setRoadmapSubtab("overview");
      setActiveTab("roadmap");
    } catch {
      setRecsError("Network error while generating your roadmap.");
    } finally {
      setGeneratingPathId(null);
    }
  };

  const handleMilestoneStatusChange = (
    milestoneId: string,
    status: MilestoneStatus
  ) => {
    updateAndPersist((prev) => {
      if (!prev.roadmap) return prev;
      const target = prev.roadmap.milestones.find((m) => m.id === milestoneId);
      const nextRoadmap = updateMilestoneStatus(prev.roadmap, milestoneId, status);
      const nextLog =
        status === "completed" && target && target.status !== "completed"
          ? [
              makeActivityEvent(
                "milestone",
                `Completed milestone: ${target.title}`,
                Math.min(6, Math.max(1, Math.round(target.estimatedHours / 3)))
              ),
              ...prev.activityLog,
            ]
          : prev.activityLog;

      return {
        ...prev,
        roadmap: nextRoadmap,
        activityLog: nextLog,
      };
    });
  };

  const handleProposeRevision = async (
    newWeeklyHours: number,
    reason: string
  ) => {
    if (!state.profile || !state.roadmap) return;
    setIsProposingRevision(true);
    setRevisionError(null);

    try {
      const res = await fetch("/api/roadmap/revise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          currentRoadmap: state.roadmap,
          newWeeklyHours,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRevisionError(data?.error || "Could not generate proposed revision.");
        return;
      }
      const proposal = data as ProposedRevision;
      updateAndPersist((prev) => ({
        ...prev,
        pendingRevision: proposal,
      }));
    } catch {
      setRevisionError("Network error while drafting revision proposal.");
    } finally {
      setIsProposingRevision(false);
    }
  };

  const handleApproveRevision = () => {
    updateAndPersist((prev) => {
      if (!prev.roadmap || !prev.pendingRevision) return prev;
      const updatedRoadmap = applyApprovedRevision(
        prev.roadmap,
        prev.pendingRevision
      );
      const updatedProfile = prev.profile
        ? {
            ...prev.profile,
            weeklyHours: prev.pendingRevision.newWeeklyHours,
            horizonWeeks: prev.pendingRevision.newHorizonWeeks,
          }
        : null;

      return {
        ...prev,
        profile: updatedProfile,
        roadmap: updatedRoadmap,
        pendingRevision: null,
        revisionHistory: [
          {
            id: prev.pendingRevision.id,
            appliedAt: new Date().toISOString(),
            previousWeeklyHours: prev.pendingRevision.previousWeeklyHours,
            newWeeklyHours: prev.pendingRevision.newWeeklyHours,
            preservedCompletedCount:
              prev.pendingRevision.preservedCompletedIds.length,
            timelineImpact: prev.pendingRevision.timelineImpact,
          },
          ...prev.revisionHistory,
        ],
        activityLog: [
          makeActivityEvent(
            "revision",
            `Approved roadmap revision (${prev.pendingRevision.previousWeeklyHours} → ${prev.pendingRevision.newWeeklyHours} hrs/wk)`,
            1
          ),
          ...prev.activityLog,
        ],
      };
    });
  };

  const handleDiscardRevision = () => {
    updateAndPersist((prev) => ({
      ...prev,
      pendingRevision: null,
    }));
  };

  const handleProjectEvaluated = (submission: ProjectSubmission) => {
    updateAndPersist((prev) => {
      const nextRoadmap =
        submission.passed && prev.roadmap
          ? updateMilestoneStatus(prev.roadmap, submission.milestoneId, "completed")
          : prev.roadmap;

      return {
        ...prev,
        roadmap: nextRoadmap,
        projects: [submission, ...prev.projects],
        activityLog: [
          makeActivityEvent(
            "project",
            `Project rubric ${submission.passed ? "passed" : "scored"} (${submission.totalScore}/100): ${submission.milestoneTitle}`,
            submission.passed ? 3 : 1
          ),
          ...prev.activityLog,
        ],
      };
    });
  };

  const handleAttachCertificate = (cert: CertificateEvidence) => {
    updateAndPersist((prev) => ({
      ...prev,
      certificates: [cert, ...prev.certificates],
    }));
  };

  const handleReviewCertificate = (
    certId: string,
    decision: "confirmed" | "rejected"
  ) => {
    updateAndPersist((prev) => {
      let reviewedTitle = "";
      const nextCerts = prev.certificates.map((c) => {
        if (c.id !== certId) return c;
        reviewedTitle = `${c.title} (${c.linkedSkill})`;
        return {
          ...c,
          status: decision,
          reviewedAt: new Date().toISOString(),
        };
      });

      const nextLog =
        decision === "confirmed" && reviewedTitle
          ? [
              makeActivityEvent(
                "certificate",
                `Confirmed certificate evidence: ${reviewedTitle}`,
                2
              ),
              ...prev.activityLog,
            ]
          : prev.activityLog;

      return {
        ...prev,
        certificates: nextCerts,
        activityLog: nextLog,
      };
    });
  };

  const handleUpdateCourses = (courses: CourseEntry[]) => {
    updateAndPersist((prev) => ({
      ...prev,
      courses,
      activityLog: [
        makeActivityEvent(
          "coursework",
          `Updated coursework (${courses.length} subject${courses.length === 1 ? "" : "s"})`,
          1
        ),
        ...prev.activityLog,
      ],
    }));
  };

  const handleLoadStarterDemoActivity = () => {
    updateAndPersist((prev) => {
      const domain = prev.profile?.domain ?? "Engineering";
      const realOnly = prev.activityLog.filter((e) => !e.isStarterDemo);
      return {
        ...prev,
        activityLog: [...realOnly, ...createStarterDemoActivity(domain)],
      };
    });
  };

  const handleClearStarterDemoActivity = () => {
    updateAndPersist((prev) => ({
      ...prev,
      activityLog: prev.activityLog.filter((e) => !e.isStarterDemo),
    }));
  };

  const handleResetWorkspace = () => {
    const empty = clearWorkspaceState();
    setState(empty);
    setRecsError(null);
    setRevisionError(null);
    setActiveTab("onboarding");
    setMobileDrawerOpen(false);
  };

  const progress = computeRoadmapProgress(state.roadmap);

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: "dashboard",
      label: "Dashboard",
      icon: Home,
      badge: state.roadmap ? `${progress.percentComplete}%` : undefined,
    },
    {
      id: "onboarding",
      label: "Onboarding",
      icon: UserCheck,
      badge: state.profile ? state.profile.stage : undefined,
    },
    {
      id: "recommendations",
      label: "Career Paths",
      icon: Compass,
      badge: isGeneratingRecs
        ? "..."
        : state.recommendations
          ? `${state.recommendations.recommendations.length}`
          : undefined,
    },
    {
      id: "roadmap",
      label: "Roadmap",
      icon: GitBranch,
      badge: state.roadmap
        ? `${progress.completedMilestones}/${progress.totalMilestones}`
        : undefined,
    },
    {
      id: "events",
      label: "Events",
      icon: Calendar,
      badge: "Sample",
    },
    {
      id: "radar",
      label: "Opportunities",
      icon: Briefcase,
      badge: state.profile ? "Official" : undefined,
    },
  ];

  const isOpportunitiesTab = activeTab === "events" || activeTab === "radar";

  const runtimeLabel =
    health === null
      ? "Checking runtime..."
      : health.mode === "local-agy"
        ? health.aiAvailable
          ? `Antigravity CLI (Local)`
          : "Local CLI Unavailable"
        : health.mode === "gemini-api"
          ? `Gemini API (${health.model})`
          : "Public Demo Mode";

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        {/* Brand */}
        <div className="flex items-center justify-between px-2 pt-1">
          <button
            type="button"
            onClick={() => navigateToTab(state.profile ? "dashboard" : "onboarding")}
            className={`text-left ${FOCUS_RING} rounded-xl`}
          >
            <div className="text-xl font-bold leading-none tracking-tight text-white">
              Career
            </div>
            <div className="text-xl font-bold leading-none tracking-tight text-white/85">
              Ops
            </div>
          </button>

          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            aria-label="Close navigation menu"
            className={`rounded-xl border border-white/15 p-1.5 text-white lg:hidden ${FOCUS_RING}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Single Shared Primary Navigation */}
        <nav aria-label="Career Ops Workflow" className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => navigateToTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition duration-200 ${FOCUS_RING} ${
                  active
                    ? "border-white/30 bg-[#0C2042] text-white"
                    : "border-transparent text-white/65 hover:border-white/15 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge && (
                  <span
                    className={`ml-2 shrink-0 rounded-xl border px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? "border-white/35 bg-black/50 text-white"
                        : "border-white/12 bg-black/40 text-white/55"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Status */}
      <div className="space-y-2.5 border-t border-white/10 pt-4 text-xs">
        <div className="rounded-xl border border-white/12 bg-[#050508] p-3">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="truncate">{runtimeLabel}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/55">
            <HardDrive className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {hydrated && state.profile
                ? `${state.profile.domain ?? "Engineering"} · ${state.profile.weeklyHours}h/wk`
                : "Browser-local persistence"}
            </span>
          </div>
        </div>

        {hydrated && state.profile && (
          <button
            type="button"
            onClick={handleResetWorkspace}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-black px-3 py-2 text-xs font-medium text-white/75 transition duration-200 hover:border-white/40 hover:text-white ${FOCUS_RING}`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Workspace
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#000000] text-white lg:flex">
      {/* Desktop Shared Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r border-white/12 bg-[#050508] lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile Top Bar + Slide-Over Drawer */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/12 bg-[#050508]/95 px-4 py-3 backdrop-blur lg:hidden">
        <button
          type="button"
          onClick={() => navigateToTab(state.profile ? "dashboard" : "onboarding")}
          className={`flex items-center gap-2 rounded-xl text-sm font-bold text-white ${FOCUS_RING}`}
        >
          Career Ops
        </button>

        <div className="flex items-center gap-2">
          <span className="rounded-xl border border-white/15 bg-[#071329] px-2.5 py-1 text-[11px] font-medium text-white/85">
            {runtimeLabel}
          </span>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileDrawerOpen}
            className={`rounded-xl border border-white/20 bg-black p-2 text-white ${FOCUS_RING}`}
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </header>

      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative z-50 h-full w-64 border-r border-white/15 bg-[#050508]">
            {sidebarBody}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="min-w-0 flex-1">
        <main className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-8 sm:py-7">
          {health?.mode === "demo" && (
            <div
              role="status"
              className="rounded-xl border border-dashed border-white/25 bg-[#071329]/55 px-4 py-2.5 text-xs text-white/80"
            >
              <strong className="text-white">Public Demo Mode:</strong> Hosted deployments keep personal Antigravity CLI credentials local. Recommendations, roadmaps, revisions, simulated rubric checks, and sample events are clearly labeled.
            </div>
          )}

          {activeTab === "onboarding" && (
            <OnboardingPanel
              key={state.profile ? `profile-${state.updatedAt}` : "empty-profile"}
              initialProfile={state.profile}
              isGenerating={isGeneratingRecs}
              onSaveAndAnalyze={handleSaveAndAnalyze}
            />
          )}

          {activeTab === "dashboard" && (
            <DashboardPanel
              state={state}
              onNavigateTab={navigateToTab}
              onNavigateRoadmapSubtab={setRoadmapSubtab}
              onLoadStarterDemoActivity={handleLoadStarterDemoActivity}
              onClearStarterDemoActivity={handleClearStarterDemoActivity}
              onGoOnboarding={() => navigateToTab("onboarding")}
            />
          )}

          {activeTab === "recommendations" && (
            <RecommendationsPanel
              profile={state.profile}
              recommendations={state.recommendations}
              selectedPathId={state.selectedPathId}
              isGeneratingRecs={isGeneratingRecs}
              generatingPathId={generatingPathId}
              errorMessage={recsError}
              onRetryRecommendations={() =>
                state.profile
                  ? fetchRecommendations(state.profile, true)
                  : Promise.resolve()
              }
              onSelectPath={handleSelectPath}
              onGoOnboarding={() => navigateToTab("onboarding")}
            />
          )}

          {activeTab === "roadmap" && (
            <RoadmapPanel
              profile={state.profile}
              roadmap={state.roadmap}
              activeSubtab={roadmapSubtab}
              onSubtabChange={setRoadmapSubtab}
              pendingRevision={state.pendingRevision}
              revisionHistory={state.revisionHistory}
              projects={state.projects}
              certificates={state.certificates}
              courses={state.courses}
              isProposingRevision={isProposingRevision}
              errorMessage={revisionError}
              onMilestoneStatusChange={handleMilestoneStatusChange}
              onProposeRevision={handleProposeRevision}
              onApproveRevision={handleApproveRevision}
              onDiscardRevision={handleDiscardRevision}
              onProjectEvaluated={handleProjectEvaluated}
              onAttachCertificate={handleAttachCertificate}
              onReviewCertificate={handleReviewCertificate}
              onUpdateCourses={handleUpdateCourses}
              onGoRecommendations={() => navigateToTab("recommendations")}
            />
          )}

          {isOpportunitiesTab && (
            <OpportunityRadarPanel
              profile={state.profile}
              roadmap={state.roadmap}
              activeView={opportunitiesView}
              onViewChange={(view) => {
                setOpportunitiesView(view);
                setActiveTab(view === "events" ? "events" : "radar");
              }}
              geminiConfigured={Boolean(health?.geminiConfigured)}
              onGoOnboarding={() => navigateToTab("onboarding")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
