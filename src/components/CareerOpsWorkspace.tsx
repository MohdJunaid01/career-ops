"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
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
  FOCUS_RING,
  getProfileAnalysisKey,
  resolveProfileDomain,
  type ActivityEvent,
  type CareerRecommendation,
  type CertificateEvidence,
  type CourseEntry,
  type GroundedOpportunityUpdate,
  type MilestoneStatus,
  type ProjectSubmission,
  type RecommendationsResponse,
  type RoadmapPlan,
  type RuntimeMode,
  type StudentProfile,
} from "@/lib/domain-config";
import {
  decideRevision,
  clearWorkspaceState,
  computeRoadmapProgress,
  createEmptyWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
  updateMilestoneStatus,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/workspace-state";
import { getWeeklyTasks, proposeWeeklyRevision, studyWeek } from "@/lib/weekly-plan";
import { WeeklyPanel } from "./WeeklyPanel";
import { OnboardingPanel } from "./OnboardingPanel";
import type { OpportunitiesView } from "./OpportunityRadarPanel";
import type { RoadmapSubtab } from "./RoadmapPanel";

const PanelLoadingFallback = () => (
  <div className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center text-sm text-white/60">
    Loading workspace panel...
  </div>
);

const DashboardPanel = dynamic(
  () => import("./DashboardPanel").then((m) => m.DashboardPanel),
  { loading: PanelLoadingFallback }
);
const RecommendationsPanel = dynamic(
  () => import("./RecommendationsPanel").then((m) => m.RecommendationsPanel),
  { loading: PanelLoadingFallback }
);
const RoadmapPanel = dynamic(
  () => import("./RoadmapPanel").then((m) => m.RoadmapPanel),
  { loading: PanelLoadingFallback }
);
const OpportunityRadarPanel = dynamic(
  () => import("./OpportunityRadarPanel").then((m) => m.OpportunityRadarPanel),
  { loading: PanelLoadingFallback }
);

interface HealthStatus {
  mode: RuntimeMode;
  aiAvailable: boolean;
  demoMode: boolean;
  geminiConfigured: boolean;
  model: string;
}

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
  const [linkedMilestoneId, setLinkedMilestoneId] = useState<string>();
  const [opportunitiesView, setOpportunitiesView] =
    useState<OpportunitiesView>("jobs");
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [explanationRequest, setExplanationRequest] = useState<{
    recommendations: RecommendationsResponse;
    status: "loading" | "unavailable";
  } | null>(null);

  const [isGeneratingRecs, setIsGeneratingRecs] = useState(false);
  const [generatingPathId, setGeneratingPathId] = useState<string | null>(null);
  const [isCheckingLive, setIsCheckingLive] = useState(false);

  const [recsError, setRecsError] = useState<string | null>(null);
  const [liveStatusNote, setLiveStatusNote] = useState<string | null>(null);
  const [groundedUpdates, setGroundedUpdates] = useState<
    Record<string, GroundedOpportunityUpdate>
  >({});

  const didHydrateRef = useRef(false);
  const recsKeyRef = useRef<string | null>(null);
  const recsAbortRef = useRef<AbortController | null>(null);
  const recsSeqRef = useRef(0);
  const roadmapInFlightRef = useRef(false);
  const groundingInFlightRef = useRef(false);
  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const wasDrawerOpenRef = useRef(false);

  useEffect(() => {
    const loaded = loadWorkspaceState();
    setState(loaded);
    if (loaded.profile && loaded.recommendations) {
      recsKeyRef.current = getProfileAnalysisKey(loaded.profile);
    }
    if (loaded.profile) {
      setActiveTab("dashboard");
    }
    didHydrateRef.current = true;
    setHydrated(true);

    const controller = new AbortController();
    fetch("/api/health", { signal: controller.signal })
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
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setHealth({
          mode: "demo",
          aiAvailable: false,
          demoMode: true,
          geminiConfigured: false,
          model: "unavailable",
        });
      });

    return () => controller.abort();
  }, []);

  // Persist workspace state cleanly outside React state updaters
  useEffect(() => {
    if (!hydrated || !didHydrateRef.current) return;
    saveWorkspaceState(state);
  }, [hydrated, state]);

  useEffect(() => {
    if (!mobileDrawerOpen) {
      if (wasDrawerOpenRef.current) {
        wasDrawerOpenRef.current = false;
        mobileMenuBtnRef.current?.focus();
      }
      return;
    }
    wasDrawerOpenRef.current = true;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileDrawerOpen]);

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
    focusRecsTab = true,
    force = false
  ) => {
    const analysisKey = getProfileAnalysisKey(profile);
    if (!force && state.recommendations && recsKeyRef.current === analysisKey) {
      if (focusRecsTab) setActiveTab("recommendations");
      return;
    }

    recsAbortRef.current?.abort();
    const controller = new AbortController();
    recsAbortRef.current = controller;
    const seq = ++recsSeqRef.current;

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
        signal: controller.signal,
      });
      const data = await res.json();
      if (seq !== recsSeqRef.current) return;
      if (!res.ok) {
        setRecsError(data?.error || "Failed to generate recommendations.");
        return;
      }
      const typed = data as RecommendationsResponse;
      recsKeyRef.current = analysisKey;
      setState((prev) => ({
        ...prev,
        profile,
        recommendations: typed,
      }));
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (seq === recsSeqRef.current) {
        setRecsError("Network error while reaching recommendations route.");
      }
    } finally {
      if (seq === recsSeqRef.current) {
        setIsGeneratingRecs(false);
      }
    }
  };

  const handleExplainRecommendations = async () => {
    const { profile, recommendations } = state;
    if (!profile || !recommendations || explanationRequest?.status === "loading") return;
    setExplanationRequest({ recommendations, status: "loading" });
    try {
      const response = await fetch("/api/recommendations/explanation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (!response.ok) throw new Error("Explanation unavailable");
      const { explanation } = await response.json() as {
        explanation: NonNullable<RecommendationsResponse["optionalExplanation"]>;
      };
      setState((current) => current.recommendations !== recommendations ? current : {
        ...current,
        recommendations: { ...recommendations, optionalExplanation: explanation },
      });
      setExplanationRequest(null);
    } catch {
      setExplanationRequest({ recommendations, status: "unavailable" });
    }
  };

  const handleSaveAndAnalyze = async (profile: StudentProfile) => {
    const prevProfile = state.profile;
    const prevDomain = prevProfile
      ? resolveProfileDomain(prevProfile.stage, prevProfile.domain)
      : null;
    const nextDomain = resolveProfileDomain(profile.stage, profile.domain);
    const contextChanged =
      !prevProfile ||
      prevProfile.stage !== profile.stage ||
      prevDomain !== nextDomain;

    const nextKey = getProfileAnalysisKey(profile);
    const analysisUnchanged =
      !contextChanged &&
      Boolean(state.recommendations) &&
      recsKeyRef.current === nextKey;

    if (contextChanged) {
      recsKeyRef.current = null;
      setGroundedUpdates({});
      setLiveStatusNote(null);
    }

    setState((prev) => ({
      ...prev,
      profile,
      ...(contextChanged
        ? {
            recommendations: null,
            selectedPathId: null,
            roadmap: null,
            pendingRevision: null,
          }
        : {}),
    }));
    setActiveTab("dashboard");
    setMobileDrawerOpen(false);

    if (!analysisUnchanged) {
      await fetchRecommendations(profile, false, true);
    }
  };

  const handleSelectPath = async (selectedPath: CareerRecommendation) => {
    if (!state.profile || roadmapInFlightRef.current) return;
    roadmapInFlightRef.current = true;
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
      setState((prev) => ({
        ...prev,
        selectedPathId: selectedPath.id,
        taskProgress: {},
        roadmap,
        pendingRevision: null,
      }));
      setRoadmapSubtab("overview");
      setActiveTab("dashboard");
    } catch {
      setRecsError("Network error while generating your roadmap.");
    } finally {
      roadmapInFlightRef.current = false;
      setGeneratingPathId(null);
    }
  };

  const handleMilestoneStatusChange = (
    milestoneId: string,
    status: MilestoneStatus
  ) => {
    setState((prev) => {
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

  const handleProposeRevision = async (hours: number, reason: string) => {
    const week = studyWeek(new Date());
    setState((prev) => prev.roadmap ? {
      ...prev,
      pendingRevision: proposeWeeklyRevision(prev.roadmap, hours, reason, prev.taskProgress ?? {}, week),
    } : prev);
    navigateToTab("dashboard");
  };

  const handleApproveRevision = () => {
    setState((prev) => {
      const accepted = decideRevision(prev, "approve");
      if (accepted === prev || !prev.pendingRevision) return prev;
      return {
        ...accepted,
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
    setState((prev) => decideRevision(prev, "decline"));
  };

  const handleProjectEvaluated = (submission: ProjectSubmission) => {
    setState((prev) => {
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
    setState((prev) => ({
      ...prev,
      certificates: [cert, ...prev.certificates],
    }));
  };

  const handleReviewCertificate = (
    certId: string,
    decision: "confirmed" | "rejected"
  ) => {
    setState((prev) => {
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
    setState((prev) => ({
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

  const handleLoadStarterDemoActivity = async () => {
    const { createStarterDemoActivity } = await import("@/lib/workspace-extras");
    setState((prev) => {
      const domain = prev.profile
        ? resolveProfileDomain(prev.profile.stage, prev.profile.domain)
        : "Engineering";
      const realOnly = prev.activityLog.filter((e) => !e.isStarterDemo);
      return {
        ...prev,
        activityLog: [...realOnly, ...createStarterDemoActivity(domain)],
      };
    });
  };

  const handleClearStarterDemoActivity = () => {
    setState((prev) => ({
      ...prev,
      activityLog: prev.activityLog.filter((e) => !e.isStarterDemo),
    }));
  };

  const handleCheckLiveDeadlines = async (opportunityIds: string[]) => {
    if (!state.profile || opportunityIds.length === 0 || groundingInFlightRef.current) {
      return;
    }
    const missingIds = opportunityIds.filter((id) => !groundedUpdates[id]);
    if (missingIds.length === 0) {
      setLiveStatusNote(
        "Showing cached live grounding results for the visible opportunities."
      );
      return;
    }

    groundingInFlightRef.current = true;
    setIsCheckingLive(true);
    setLiveStatusNote(null);
    try {
      const res = await fetch("/api/opportunities/ground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile: state.profile,
          opportunityIds: missingIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLiveStatusNote(
          data?.error ||
            "Live grounding unavailable right now — showing Curated Official Directory."
        );
        return;
      }
      if (!data.grounded || !Array.isArray(data.updates) || data.updates.length === 0) {
        setLiveStatusNote(
          data?.message ||
            "Live search did not return verified current-cycle dates — continuing with Curated Official Directory."
        );
        return;
      }
      setGroundedUpdates((prev) => {
        const nextMap = { ...prev };
        for (const u of data.updates as GroundedOpportunityUpdate[]) {
          nextMap[u.opportunityId] = u;
        }
        return nextMap;
      });
      setLiveStatusNote(
        `Verified live search grounding via ${data.model}. Only verified source citations are shown.`
      );
    } catch {
      setLiveStatusNote(
        "Network error during live grounding — showing Curated Official Directory."
      );
    } finally {
      groundingInFlightRef.current = false;
      setIsCheckingLive(false);
    }
  };

  const handleResetWorkspace = () => {
    recsAbortRef.current?.abort();
    recsKeyRef.current = null;
    const empty = clearWorkspaceState();
    setState(empty);
    setRecsError(null);
    setGroundedUpdates({});
    setLiveStatusNote(null);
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
          ? "Antigravity CLI (Local)"
          : "Local CLI Unavailable"
        : health.mode === "gemini-api"
          ? `Gemini API (${health.model})`
          : "Public Demo Mode";

  const sidebarBody = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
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
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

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
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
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

      <div className="space-y-2.5 border-t border-white/10 pt-4 text-xs">
        <div className="rounded-xl border border-white/12 bg-[#050508] p-3">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="truncate">{runtimeLabel}</span>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-white/55">
            <HardDrive className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {hydrated && state.profile
                ? `${resolveProfileDomain(state.profile.stage, state.profile.domain)} · ${state.profile.weeklyHours}h/wk`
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
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Workspace
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#000000] text-white lg:flex">
      <a
        href="#main-content"
        className={`sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:border focus:border-white focus:bg-[#0C2042] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white ${FOCUS_RING}`}
      >
        Skip to main content
      </a>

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
            ref={mobileMenuBtnRef}
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileDrawerOpen}
            aria-controls="mobile-nav-drawer"
            className={`rounded-xl border border-white/20 bg-black p-2 text-white ${FOCUS_RING}`}
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {mobileDrawerOpen && (
        <div
          id="mobile-nav-drawer"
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
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-6xl space-y-6 px-4 py-5 focus:outline-none sm:px-8 sm:py-7"
        >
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
              key={state.profile ? "has-profile" : "empty-profile"}
              initialProfile={state.profile}
              isGenerating={isGeneratingRecs}
              onSaveAndAnalyze={handleSaveAndAnalyze}
            />
          )}

          {activeTab === "dashboard" && state.roadmap && (
            <WeeklyPanel
              key={state.roadmap.id}
              state={state}
              onComplete={(id, week) => setState((prev) => {
                if (!prev.roadmap) return prev;
                const progress = { ...prev.taskProgress };
                const task = getWeeklyTasks(prev.roadmap, progress, week).find((item) => item.id === id);
                if (!task) return prev;
                if (progress[id]) delete progress[id];
                else progress[id] = week;
                const milestone = prev.roadmap.milestones.find((item) => item.id === task.milestoneId);
                const finished = Object.keys(progress).filter((key) => key.startsWith(task.milestoneId + ":")).length;
                const roadmap = milestone && finished === milestone.estimatedHours
                  ? updateMilestoneStatus(prev.roadmap, milestone.id, "completed")
                  : prev.roadmap;
                return { ...prev, roadmap, taskProgress: progress, pendingRevision: null };
              })}
              onReview={handleProposeRevision}
              onApprove={handleApproveRevision}
              onDecline={handleDiscardRevision}
              onRoadmap={(id) => { setLinkedMilestoneId(id); setRoadmapSubtab("overview"); navigateToTab("roadmap"); }}
            />
          )}

          {activeTab === "dashboard" && state.profile && !state.roadmap && (
            <section className="co-focal-panel rounded-xl border border-white/20 p-5 sm:p-7">
              <h1 className="text-2xl font-semibold text-white">Choose a career path</h1>
              {isGeneratingRecs && <p role="status" className="mt-2 text-white/80">Comparing three paths?</p>}
              {recsError && <p role="alert" className="mt-2 text-white">{recsError}</p>}
              {state.recommendations && (
                <h2 className="mt-3 text-lg text-white">
                  Choose a recommended path (top match: {state.recommendations.recommendations[0]?.title})
                </h2>
              )}
              <button type="button" className="mt-4 min-h-11 rounded bg-white px-4 font-semibold text-black"
                onClick={() => navigateToTab("recommendations")}>
                {state.recommendations ? "Choose Path & Build Roadmap" : "View Career Paths"}
              </button>
            </section>
          )}

          {activeTab === "dashboard" && (!state.profile || state.roadmap) && (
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
              onExplain={health?.mode === "local-agy" ? handleExplainRecommendations : undefined}
              explanationStatus={explanationRequest?.recommendations === state.recommendations ? explanationRequest?.status : undefined}
              onRetryRecommendations={() =>
                state.profile
                  ? fetchRecommendations(state.profile, true, true)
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
              linkedMilestoneId={linkedMilestoneId}
              onSubtabChange={setRoadmapSubtab}
              revisionHistory={state.revisionHistory}
              projects={state.projects}
              certificates={state.certificates}
              courses={state.courses}
              onMilestoneStatusChange={handleMilestoneStatusChange}
              onProposeRevision={handleProposeRevision}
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
              isCheckingLive={isCheckingLive}
              liveStatusNote={liveStatusNote}
              groundedUpdates={groundedUpdates}
              onCheckLiveDeadlines={handleCheckLiveDeadlines}
              onGoOnboarding={() => navigateToTab("onboarding")}
            />
          )}
        </main>
      </div>
    </div>
  );
}
