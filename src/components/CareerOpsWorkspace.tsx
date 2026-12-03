"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Briefcase, Compass, GitBranch, House, Settings } from "lucide-react";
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
  createEmptyWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
  updateMilestoneStatus,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/workspace-state";
import { getWeeklyTasks, proposeWeeklyRevision, studyWeek } from "@/lib/weekly-plan";
const WeeklyPanel = dynamic(() => import("./WeeklyPanel").then((m) => m.WeeklyPanel));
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
  const [showSettings, setShowSettings] = useState(false);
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
  const previousTabRef = useRef<WorkspaceTab>("onboarding");

  useEffect(() => {
    const loaded = loadWorkspaceState();
    setState(loaded);
    if (loaded.profile && loaded.recommendations) {
      recsKeyRef.current = getProfileAnalysisKey(loaded.profile);
    }
    if (loaded.profile) {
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

  // Persist workspace state cleanly outside React state updaters
  useEffect(() => {
    if (!hydrated || !didHydrateRef.current) return;
    saveWorkspaceState(state);
  }, [hydrated, state]);

  useEffect(() => {
    if (previousTabRef.current === activeTab) return;
    previousTabRef.current = activeTab;
    window.scrollTo(0, 0);
    mainContentRef.current?.focus({ preventScroll: true });
  }, [activeTab]);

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
    setShowSettings(false);
    setActiveTab("onboarding");
  };

  const isOpportunitiesTab = activeTab === "events" || activeTab === "radar";
  const nav = [
    { id: "dashboard", label: "This Week", icon: House },
    { id: "roadmap", label: "Roadmap", icon: GitBranch },
    { id: "radar", label: "Opportunities", icon: Briefcase },
    { id: "recommendations", label: "Career Paths", icon: Compass },
  ] as const;
  const runtimeLabel = health?.mode === "local-agy" ? "Local Antigravity"
    : health?.mode === "gemini-api" ? "Gemini API" : health ? "Public Demo Mode" : "Checking runtime";

  return (
    <div className="min-h-screen bg-black text-white">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:bg-black focus:p-3">Skip to main content</a>
      <header className="border-b border-white/12">
        <div className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          {state.profile ? <button type="button" className="font-semibold tracking-tight" onClick={() => navigateToTab(state.roadmap ? "dashboard" : "recommendations")}>Career Ops</button>
            : <span className="font-semibold tracking-tight">Career Ops</span>}
          {state.profile && (
            <nav aria-label="Workspace" className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-white/15 bg-black/95 px-1 pb-[env(safe-area-inset-bottom)] sm:static sm:gap-2 sm:border-0 sm:bg-transparent sm:p-0">
              {nav.filter(({ id }) => id !== "dashboard" && id !== "roadmap" || state.roadmap).map(({ id, icon: Icon, label }) => {
                const active = activeTab === id || id === "radar" && isOpportunitiesTab;
                return <button key={id} type="button" aria-current={active ? "page" : undefined}
                  onClick={() => navigateToTab(id)} className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-md px-1.5 text-[11px] transition-colors duration-200 sm:flex-row sm:gap-2 sm:px-3 sm:text-sm ${active ? "bg-[#071329] text-white" : "text-white/65 hover:text-white"}`}>
                  <Icon size={16} aria-hidden="true" /><span>{label}</span>
                </button>;
              })}
            </nav>
          )}
          <button type="button" className="co-quiet px-2!" aria-label="Settings and help" aria-expanded={showSettings} onClick={() => setShowSettings(!showSettings)}><Settings size={18} /></button>
        </div>
      </header>
      {showSettings && (
        <section aria-label="Settings" className="co-enter mx-auto max-w-6xl border-b border-white/15 px-4 py-4 sm:px-8">
          <h2 className="font-semibold">Settings and help</h2>
          <p className="mt-1 text-sm text-white/75">{runtimeLabel}. Student plans and drafts are saved in this browser.</p>
          {health?.mode === "demo" && <p className="mt-1 text-sm text-white/65">Public demo uses curated guidance, sample events and simulated rubric checks.</p>}
          {state.profile && <div className="mt-2 flex gap-2">
            <button type="button" className="co-quiet" onClick={() => { setShowSettings(false); navigateToTab("onboarding"); }}>Edit student profile</button>
            <button type="button" className="co-quiet" onClick={handleResetWorkspace}>Reset workspace</button>
          </div>}
        </section>
      )}
      <div className="min-w-0">
        <main ref={mainContentRef} id="main-content" tabIndex={-1} className="mx-auto max-w-6xl space-y-6 px-4 pb-24 pt-5 outline-none sm:px-8 sm:pb-10 sm:pt-7">
          {state.profile?.name.includes("(Demo") && activeTab !== "onboarding" && (
            <p className="text-xs font-medium text-white/65">Sample plan · {state.profile.name.split(" (")[0]}</p>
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

          {activeTab === "dashboard" && state.roadmap && (
            <DashboardPanel
              state={state}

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
