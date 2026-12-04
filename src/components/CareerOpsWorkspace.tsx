"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "motion/react";
import {
  Briefcase,
  Calendar,
  Compass,
  GitBranch,
  House,
  Layers,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  UserCheck,
  X,
} from "lucide-react";
import {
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
  clearWorkspaceState,
  createEmptyWorkspaceState,
  decideRevision,
  loadWorkspaceState,
  saveWorkspaceState,
  updateMilestoneStatus,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/workspace-state";
import { getWeeklyTasks, proposeWeeklyRevision, studyWeek } from "@/lib/weekly-plan";
import { LandingPage } from "./LandingPage";
import { OnboardingPanel } from "./OnboardingPanel";
import { DashboardPanel } from "./DashboardPanel";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { WeeklyPanel } from "./WeeklyPanel";
import { CommandPalette } from "./CommandPalette";
import { CareerAgentPanel } from "./CareerAgentPanel";
import type { OpportunitiesView } from "./OpportunityRadarPanel";
import type { RoadmapSubtab } from "./RoadmapPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

const PanelFallback = () => (
  <div className="space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
    <Skeleton className="h-6 w-48" />
    <Skeleton className="h-40 w-full" />
  </div>
);

const RoadmapPanel = dynamic(
  () => import("./RoadmapPanel").then((m) => m.RoadmapPanel),
  { loading: PanelFallback }
);
const DigitalTwinPanel = dynamic(
  () => import("./DigitalTwinPanel").then((m) => m.DigitalTwinPanel),
  { loading: PanelFallback }
);
const OpportunityRadarPanel = dynamic(
  () => import("./OpportunityRadarPanel").then((m) => m.OpportunityRadarPanel),
  { loading: PanelFallback }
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
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("onboarding");
  const [roadmapSubtab, setRoadmapSubtab] = useState<RoadmapSubtab>("overview");
  const [linkedMilestoneId, setLinkedMilestoneId] = useState<string>();
  const [opportunitiesView, setOpportunitiesView] =
    useState<OpportunitiesView>("jobs");

  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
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
  const mainContentRef = useRef<HTMLElement>(null);

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("careerops.theme.v1");
      if (storedTheme === "light" || storedTheme === "dark") {
        setTheme(storedTheme);
      }
    } catch {
      // ignore
    }

    const loaded = loadWorkspaceState();
    setState(loaded);
    if (loaded.profile && loaded.recommendations) {
      recsKeyRef.current = getProfileAnalysisKey(loaded.profile);
    }
    if (loaded.profile) {
      setShowLanding(false);
      setActiveTab(loaded.roadmap ? "dashboard" : "recommendations");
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

  useEffect(() => {
    if (!hydrated || !didHydrateRef.current) return;
    saveWorkspaceState(state);
  }, [hydrated, state]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem("careerops.theme.v1", next);
      document.documentElement.dataset.theme = next;
      document.documentElement.classList.toggle("dark", next === "dark");
      document.documentElement.classList.toggle("light", next === "light");
    } catch {
      // ignore
    }
  };

  const navigateToTab = (tab: WorkspaceTab) => {
    setShowLanding(false);
    setMobileDrawerOpen(false);
    if (tab === "events") {
      setOpportunitiesView("events");
      setActiveTab("events");
    } else if (tab === "radar") {
      setOpportunitiesView("jobs");
      setActiveTab("radar");
    } else {
      setActiveTab(tab);
    }
  };

  const fetchRecommendations = async (
    profile: StudentProfile,
    forceRefresh = false,
    focusRecsTab = false
  ) => {
    const analysisKey = getProfileAnalysisKey(profile);
    if (!forceRefresh && recsKeyRef.current === analysisKey && state.recommendations) {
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
      setShowLanding(false);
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
      const { explanation } = (await response.json()) as {
        explanation: NonNullable<RecommendationsResponse["optionalExplanation"]>;
      };
      setState((current) =>
        current.recommendations !== recommendations
          ? current
          : {
              ...current,
              recommendations: {
                ...recommendations,
                optionalExplanation: explanation,
              },
            }
      );
      setExplanationRequest(null);
    } catch {
      setExplanationRequest({ recommendations, status: "unavailable" });
    }
  };

  const handleSaveAndAnalyze = async (profile: StudentProfile) => {
    setShowLanding(false);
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
    setActiveTab(state.roadmap && !contextChanged ? "dashboard" : "recommendations");

    if (!analysisUnchanged) {
      await fetchRecommendations(profile, false, true);
    }
  };

  const handleSelectPath = async (selectedPath: CareerRecommendation) => {
    if (!state.profile || roadmapInFlightRef.current) return;
    if (state.roadmap?.pathId === selectedPath.id) {
      navigateToTab("dashboard");
      return;
    }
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
    setState((prev) =>
      prev.roadmap
        ? {
            ...prev,
            pendingRevision: proposeWeeklyRevision(
              prev.roadmap,
              hours,
              reason,
              prev.taskProgress ?? {},
              week
            ),
          }
        : prev
    );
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

  const handleToggleSaveOpportunity = (opportunityId: string) => {
    setState((prev) => {
      const current = prev.savedOpportunityIds ?? [];
      const exists = current.includes(opportunityId);
      return {
        ...prev,
        savedOpportunityIds: exists
          ? current.filter((id) => id !== opportunityId)
          : [...current, opportunityId],
      };
    });
  };

  const handleLoadStarterDemoActivity = () => {
    const today = new Date();
    const dayStr = (offsetDays: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() - offsetDays);
      return d.toISOString().slice(0, 10);
    };
    const starter: ActivityEvent[] = [
      { id: "demo-act-1", date: dayStr(6), type: "onboarding", label: "Sample: Set study profile", hoursDelta: 1, isStarterDemo: true },
      { id: "demo-act-2", date: dayStr(4), type: "milestone", label: "Sample: Completed setup checklist", hoursDelta: 2, isStarterDemo: true },
      { id: "demo-act-3", date: dayStr(2), type: "coursework", label: "Sample: Logged term subjects", hoursDelta: 2, isStarterDemo: true },
      { id: "demo-act-4", date: dayStr(1), type: "project", label: "Sample: Drafted starter repo", hoursDelta: 3, isStarterDemo: true },
    ];
    setState((prev) => ({
      ...prev,
      activityLog: [...prev.activityLog.filter((e) => !e.isStarterDemo), ...starter],
    }));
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
        "Showing cached live grounding results for visible opportunities."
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
            "Live search did not return verified dates — continuing with Curated Official Directory."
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
        `Verified live search grounding via ${data.model}.`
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
    setSettingsOpen(false);
    setShowLanding(true);
    setActiveTab("onboarding");
  };

  const isOpportunitiesTab = activeTab === "events" || activeTab === "radar";
  const runtimeMode: RuntimeMode = health?.mode ?? "demo";
  const runtimeLabel =
    runtimeMode === "local-agy"
      ? "Local Antigravity CLI"
      : runtimeMode === "gemini-api"
        ? "Gemini API"
        : "Public Demo Mode";

  const navItems: Array<{
    id: WorkspaceTab;
    label: string;
    icon: typeof House;
    requiresRoadmap?: boolean;
  }> = [
    { id: "dashboard", label: "Command Center", icon: House, requiresRoadmap: true },
    { id: "recommendations", label: "Career Discovery", icon: Compass },
    { id: "roadmap", label: "Roadmap", icon: GitBranch, requiresRoadmap: true },
    { id: "twin", label: "Digital Twin", icon: Layers },
    { id: "radar", label: "Opportunities", icon: Briefcase },
    { id: "events", label: "Events", icon: Calendar },
  ];

  const visibleNav = navItems.filter(
    (item) => !item.requiresRoadmap || Boolean(state.roadmap)
  );

  const isLandingView = showLanding && !state.profile;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-xs"
        >
          Skip to main content
        </a>

        {/* Desktop OS Sidebar (when inside workspace) */}
        {!isLandingView && state.profile && (
          <aside
            aria-label="Workspace navigation"
            className={`hidden shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] transition-[width] duration-200 md:flex ${
              sidebarCollapsed ? "w-16" : "w-60"
            }`}
          >
            <div className="space-y-4 p-3">
              <div className="flex items-center justify-between px-1.5 py-1">
                {!sidebarCollapsed && (
                  <button
                    type="button"
                    onClick={() =>
                      navigateToTab(state.roadmap ? "dashboard" : "recommendations")
                    }
                    className="flex items-center gap-2 text-sm font-semibold tracking-tight"
                  >
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
                    <span>Career Ops</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                  onClick={() => setSidebarCollapsed((c) => !c)}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                >
                  {sidebarCollapsed ? (
                    <PanelLeftOpen className="h-4 w-4" />
                  ) : (
                    <PanelLeftClose className="h-4 w-4" />
                  )}
                </button>
              </div>

              {!sidebarCollapsed && (
                <button
                  type="button"
                  onClick={() => setPaletteOpen(true)}
                  className="flex w-full items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5" />
                    Search / Jump
                  </span>
                  <kbd className="font-mono text-[10px]">⌘K</kbd>
                </button>
              )}

              <nav className="space-y-1">
                {visibleNav.map((item) => {
                  const Icon = item.icon;
                  const active =
                    activeTab === item.id ||
                    (item.id === "radar" && activeTab === "radar");
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => navigateToTab(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                        active
                          ? "bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {!sidebarCollapsed && <span>{item.label}</span>}
                    </button>
                  );
                })}
              </nav>
            </div>

            {!sidebarCollapsed && (
              <div className="space-y-2 border-t border-[var(--border-subtle)] p-3 text-xs">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5">
                  <p className="truncate font-medium text-[var(--text-primary)]">
                    {state.profile.name || "Student Profile"}
                  </p>
                  <p className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                    {state.profile.stage} · {state.profile.weeklyHours}h/wk
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => navigateToTab("onboarding")}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Edit Profile
                </Button>
              </div>
            )}
          </aside>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top OS Utility Bar */}
          <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                {!isLandingView && state.profile && (
                  <button
                    type="button"
                    aria-label="Open menu"
                    onClick={() => setMobileDrawerOpen(true)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] md:hidden"
                  >
                    <Menu className="h-4 w-4" />
                  </button>
                )}

                {(isLandingView || !state.profile) && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowLanding(true);
                      setActiveTab("onboarding");
                    }}
                    className="flex items-center gap-2 text-sm font-semibold tracking-tight"
                  >
                    <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
                    <span>Career Ops</span>
                  </button>
                )}

                {!isLandingView && state.profile && (
                  <div className="flex items-center gap-2">
                    <Badge variant={runtimeMode === "local-agy" ? "accent" : "neutral"}>
                      {runtimeLabel}
                    </Badge>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Open command palette"
                  onClick={() => setPaletteOpen(true)}
                  className="hidden sm:inline-flex"
                >
                  <Search className="h-3.5 w-3.5" />
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">⌘K</span>
                </Button>

                {!isLandingView && (
                  <Button
                    size="sm"
                    variant={agentOpen ? "accent" : "secondary"}
                    onClick={() => setAgentOpen((o) => !o)}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Career Agent</span>
                  </Button>
                )}

                <button
                  type="button"
                  aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
                  onClick={toggleTheme}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Settings and help"
                  onClick={() => setSettingsOpen(true)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <Settings className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          {/* Content + Optional Agent Side Panel */}
          <div className="flex min-w-0 flex-1">
            <main
              ref={mainContentRef}
              id="main-content"
              tabIndex={-1}
              className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 pt-6 outline-none sm:px-6 sm:pb-12"
            >
              {isLandingView ? (
                <LandingPage
                  isGenerating={isGeneratingRecs}
                  onGetStarted={() => {
                    setShowLanding(false);
                    setActiveTab("onboarding");
                  }}
                  onSelectPreset={handleSaveAndAnalyze}
                />
              ) : (
                <>
                  {activeTab === "onboarding" && (
                    <OnboardingPanel
                      key={state.profile ? "has-profile" : "empty-profile"}
                      initialProfile={state.profile}
                      isGenerating={isGeneratingRecs}
                      onSaveAndAnalyze={handleSaveAndAnalyze}
                      onBackToLanding={() => {
                        if (!state.profile) setShowLanding(true);
                        else navigateToTab(state.roadmap ? "dashboard" : "recommendations");
                      }}
                    />
                  )}

                  {activeTab === "dashboard" && state.roadmap && (
                    <div className="space-y-6">
                      <WeeklyPanel
                        key={state.roadmap.id}
                        state={state}
                        onComplete={(id, week) =>
                          setState((prev) => {
                            if (!prev.roadmap) return prev;
                            const progress = { ...prev.taskProgress };
                            const task = getWeeklyTasks(
                              prev.roadmap,
                              progress,
                              week
                            ).find((item) => item.id === id);
                            if (!task) return prev;
                            if (progress[id]) delete progress[id];
                            else progress[id] = week;
                            const milestone = prev.roadmap.milestones.find(
                              (item) => item.id === task.milestoneId
                            );
                            const finished = Object.keys(progress).filter((key) =>
                              key.startsWith(task.milestoneId + ":")
                            ).length;
                            const roadmap =
                              milestone && finished === milestone.estimatedHours
                                ? updateMilestoneStatus(
                                    prev.roadmap,
                                    milestone.id,
                                    "completed"
                                  )
                                : prev.roadmap;
                            return {
                              ...prev,
                              roadmap,
                              taskProgress: progress,
                              pendingRevision: null,
                            };
                          })
                        }
                        onReview={handleProposeRevision}
                        onApprove={handleApproveRevision}
                        onDecline={handleDiscardRevision}
                        onRoadmap={(id) => {
                          setLinkedMilestoneId(id);
                          setRoadmapSubtab("overview");
                          navigateToTab("roadmap");
                        }}
                      />
                      <DashboardPanel
                        state={state}
                        onNavigateTab={navigateToTab}
                        onNavigateRoadmapSubtab={setRoadmapSubtab}
                        onLoadStarterDemoActivity={handleLoadStarterDemoActivity}
                        onClearStarterDemoActivity={handleClearStarterDemoActivity}
                      />
                    </div>
                  )}

                  {activeTab === "recommendations" && (
                    <RecommendationsPanel
                      profile={state.profile}
                      recommendations={state.recommendations}
                      selectedPathId={state.selectedPathId}
                      isGeneratingRecs={isGeneratingRecs}
                      generatingPathId={generatingPathId}
                      errorMessage={recsError}
                      onExplain={
                        runtimeMode === "local-agy"
                          ? handleExplainRecommendations
                          : undefined
                      }
                      explanationStatus={
                        explanationRequest?.recommendations === state.recommendations
                          ? explanationRequest?.status
                          : undefined
                      }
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

                  {activeTab === "twin" && <DigitalTwinPanel state={state} />}

                  {isOpportunitiesTab && (
                    <OpportunityRadarPanel
                      profile={state.profile}
                      roadmap={state.roadmap}
                      activeView={opportunitiesView}
                      onViewChange={setOpportunitiesView}
                      savedIds={state.savedOpportunityIds ?? []}
                      onToggleSave={handleToggleSaveOpportunity}
                      geminiConfigured={Boolean(health?.geminiConfigured)}
                      isCheckingLive={isCheckingLive}
                      liveStatusNote={liveStatusNote}
                      groundedUpdates={groundedUpdates}
                      onCheckLiveDeadlines={handleCheckLiveDeadlines}
                      onGoOnboarding={() => navigateToTab("onboarding")}
                    />
                  )}
                </>
              )}
            </main>

            {/* Collapsible AI Career Agent Panel */}
            {agentOpen && !isLandingView && (
              <div className="fixed inset-y-0 right-0 z-40 w-80 max-w-full shadow-[var(--shadow-modal)] lg:static lg:z-auto lg:shadow-none">
                <CareerAgentPanel
                  state={state}
                  runtimeMode={runtimeMode}
                  isExplaining={explanationRequest?.status === "loading"}
                  onExplainTopMatch={
                    runtimeMode === "local-agy"
                      ? handleExplainRecommendations
                      : undefined
                  }
                  onNavigateTab={navigateToTab}
                  onNavigateRoadmapSubtab={setRoadmapSubtab}
                  onClose={() => setAgentOpen(false)}
                />
              </div>
            )}
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        {!isLandingView && state.profile && (
          <nav
            aria-label="Mobile workspace"
            className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
          >
            {visibleNav.slice(0, 5).map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => navigateToTab(item.id)}
                  className={`flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
                    active
                      ? "text-[var(--accent-bright)]"
                      : "text-[var(--text-secondary)]"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="truncate">{item.label.split(" ")[0]}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Mobile Drawer */}
        {mobileDrawerOpen && state.profile && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/60"
              onClick={() => setMobileDrawerOpen(false)}
            />
            <div className="relative z-10 flex w-64 flex-col justify-between border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Career Ops</span>
                  <button
                    type="button"
                    aria-label="Close menu"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="rounded-md p-1 text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {visibleNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateToTab(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium ${
                          activeTab === item.id
                            ? "bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </nav>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setMobileDrawerOpen(false);
                  navigateToTab("onboarding");
                }}
              >
                Edit Student Profile
              </Button>
            </div>
          </div>
        )}

        {/* Command Palette (Cmd+K) */}
        <CommandPalette
          open={paletteOpen}
          onOpenChange={setPaletteOpen}
          hasProfile={Boolean(state.profile)}
          hasRoadmap={Boolean(state.roadmap)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onNavigate={navigateToTab}
          onToggleAgent={() => setAgentOpen((o) => !o)}
          onLoadPreset={(preset) => void handleSaveAndAnalyze(preset)}
        />

        {/* Settings & Help Dialog */}
        <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Career Ops Settings</DialogTitle>
              <DialogDescription>
                {runtimeLabel}. Student profiles, roadmaps, and evidence stay in your browser.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-4 space-y-3 text-xs text-[var(--text-secondary)]">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="font-medium text-[var(--text-primary)]">
                  Active Runtime: {runtimeLabel}
                </p>
                <p className="mt-1">
                  {runtimeMode === "demo"
                    ? "Public Demo Mode uses deterministic ranking, curated official opportunities, and labeled sample events."
                    : runtimeMode === "local-agy"
                      ? "Local Antigravity CLI is enabled locally with tool-restricted structured output."
                      : "Gemini API is configured server-side for live grounding."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {state.profile && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSettingsOpen(false);
                      navigateToTab("onboarding");
                    }}
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Edit Student Profile
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  onClick={handleResetWorkspace}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Workspace
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MotionConfig>
  );
}
