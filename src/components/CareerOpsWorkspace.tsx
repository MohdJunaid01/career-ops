"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Compass,
  HardDrive,
  Map,
  Radar,
  RotateCcw,
  Sparkles,
  UserCheck,
} from "lucide-react";
import {
  applyApprovedRevision,
  clearWorkspaceState,
  computeNextAction,
  computeRoadmapProgress,
  createEmptyWorkspaceState,
  loadWorkspaceState,
  saveWorkspaceState,
  updateMilestoneStatus,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/career-ops";
import type {
  CareerRecommendation,
  MilestoneStatus,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  RuntimeMode,
  StudentProfile,
} from "@/lib/schemas";
import { OnboardingPanel } from "./OnboardingPanel";
import { OpportunityRadarPanel } from "./OpportunityRadarPanel";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { RoadmapPanel } from "./RoadmapPanel";

interface HealthStatus {
  mode: RuntimeMode;
  aiAvailable: boolean;
  demoMode: boolean;
  geminiConfigured: boolean;
  model: string;
}

export function CareerOpsWorkspace() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<PersistedWorkspaceState>(() =>
    createEmptyWorkspaceState()
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("onboarding");
  const [health, setHealth] = useState<HealthStatus | null>(null);

  const [isGeneratingRecs, setIsGeneratingRecs] = useState(false);
  const [generatingPathId, setGeneratingPathId] = useState<string | null>(null);
  const [isProposingRevision, setIsProposingRevision] = useState(false);

  const [recsError, setRecsError] = useState<string | null>(null);
  const [revisionError, setRevisionError] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadWorkspaceState();
    setState(loaded);
    if (loaded.roadmap) {
      setActiveTab("roadmap");
    } else if (loaded.recommendations) {
      setActiveTab("recommendations");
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

  const updateAndPersist = (
    updater: (prev: PersistedWorkspaceState) => PersistedWorkspaceState
  ) => {
    setState((prev) => {
      const next = updater(prev);
      saveWorkspaceState(next);
      return next;
    });
  };

  const fetchRecommendations = async (profile: StudentProfile) => {
    setIsGeneratingRecs(true);
    setRecsError(null);
    setActiveTab("recommendations");

    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      if (!res.ok) {
        setRecsError(data?.error || "Failed to generate recommendations from Gemini.");
        return;
      }
      const typed = data as RecommendationsResponse;
      updateAndPersist((prev) => ({
        ...prev,
        profile,
        recommendations: typed,
      }));
    } catch {
      setRecsError("Network error while reaching the Gemini recommendations route.");
    } finally {
      setIsGeneratingRecs(false);
    }
  };

  const handleSaveAndAnalyze = async (profile: StudentProfile) => {
    updateAndPersist((prev) => ({
      ...prev,
      profile,
    }));
    await fetchRecommendations(profile);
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
        setRecsError(data?.error || "Failed to generate roadmap from Gemini.");
        return;
      }
      const roadmap = data as RoadmapPlan;
      updateAndPersist((prev) => ({
        ...prev,
        selectedPathId: selectedPath.id,
        roadmap,
        pendingRevision: null,
      }));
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
      return {
        ...prev,
        roadmap: updateMilestoneStatus(prev.roadmap, milestoneId, status),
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
            preservedCompletedCount: prev.pendingRevision.preservedCompletedIds.length,
            timelineImpact: prev.pendingRevision.timelineImpact,
          },
          ...prev.revisionHistory,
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

  const handleResetWorkspace = () => {
    const empty = clearWorkspaceState();
    setState(empty);
    setRecsError(null);
    setRevisionError(null);
    setActiveTab("onboarding");
  };

  const nextAction = computeNextAction(state);
  const progress = computeRoadmapProgress(state.roadmap);

  const tabs: Array<{
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
  }> = [
    {
      id: "onboarding",
      label: "1. Onboarding",
      icon: UserCheck,
      badge: state.profile ? state.profile.stage : undefined,
    },
    {
      id: "recommendations",
      label: "2. Career Paths",
      icon: Compass,
      badge: state.recommendations
        ? `${state.recommendations.recommendations.length}`
        : undefined,
    },
    {
      id: "roadmap",
      label: "3. Roadmap",
      icon: Map,
      badge: state.roadmap ? `${progress.percentComplete}%` : undefined,
    },
    {
      id: "radar",
      label: "4. Opportunity Radar",
      icon: Radar,
      badge: state.profile ? "Official" : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 font-bold text-white shadow-sm">
              CO
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                Career Ops
              </h1>
              <p className="text-xs text-slate-600">
                Adaptive Career & Education Intelligence Across Class 10, Engineering, Medicine & Commerce
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
                health === null
                  ? "border-slate-200 bg-slate-50 text-slate-600"
                  : health.mode === "local-agy" && health.aiAvailable
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : health.mode === "gemini-api" && health.aiAvailable
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : health.mode === "demo"
                        ? "border-amber-200 bg-amber-50 text-amber-800"
                        : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {health === null
                ? "Checking Runtime..."
                : health.mode === "local-agy"
                  ? health.aiAvailable
                    ? `Antigravity CLI (Local · ${health.model})`
                    : "Local Antigravity CLI Unavailable"
                  : health.mode === "gemini-api"
                    ? `Gemini API Live (${health.model})`
                    : "Public Demo Mode (Curated Sample)"}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 font-medium text-slate-700">
              <HardDrive className="h-3.5 w-3.5 text-slate-500" />
              {hydrated && state.profile
                ? `Saved Locally · ${state.profile.domain ?? "Engineering"} · ${state.profile.weeklyHours} hrs/wk`
                : "Browser-Local Persistence"}
            </span>

            {hydrated && state.profile && (
              <button
                type="button"
                onClick={handleResetWorkspace}
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 font-medium text-slate-600 hover:bg-slate-100"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {health?.mode === "demo" && (
          <div
            role="status"
            className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
          >
            <strong>Public Demo Mode:</strong> Hosted deployments do not use personal Antigravity CLI credentials. Recommendations, roadmaps, and revisions below use deterministic sample plans clearly labeled as Demo Mode.
          </div>
        )}

        {/* Contextual Next Action Banner */}
        <section
          aria-label="Recommended Next Action"
          className={`rounded-2xl border p-4 shadow-sm sm:p-5 ${
            nextAction.urgency === "approval"
              ? "border-amber-300 bg-amber-50"
              : nextAction.urgency === "complete"
                ? "border-emerald-300 bg-emerald-50"
                : "border-teal-200 bg-gradient-to-r from-teal-50 via-white to-slate-50"
          }`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-teal-800 ring-1 ring-teal-200">
                Next Action · {nextAction.badge}
              </span>
              <h2 className="mt-1.5 text-base font-semibold text-slate-900">
                {nextAction.title}
              </h2>
              <p className="mt-0.5 text-xs text-slate-700">{nextAction.detail}</p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab(nextAction.targetTab)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {nextAction.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Step Navigation */}
        <nav
          aria-label="Career Ops Workflow"
          className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "border-teal-700 bg-teal-700 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </span>
                {tab.badge && (
                  <span
                    className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-[11px] ${
                      active
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        {activeTab === "onboarding" && (
          <OnboardingPanel
            key={state.profile ? `profile-${state.updatedAt}` : "empty-profile"}
            initialProfile={state.profile}
            isGenerating={isGeneratingRecs}
            onSaveAndAnalyze={handleSaveAndAnalyze}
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
                ? fetchRecommendations(state.profile)
                : Promise.resolve()
            }
            onSelectPath={handleSelectPath}
            onGoOnboarding={() => setActiveTab("onboarding")}
          />
        )}

        {activeTab === "roadmap" && (
          <RoadmapPanel
            profile={state.profile}
            roadmap={state.roadmap}
            pendingRevision={state.pendingRevision}
            revisionHistory={state.revisionHistory}
            isProposingRevision={isProposingRevision}
            errorMessage={revisionError}
            onMilestoneStatusChange={handleMilestoneStatusChange}
            onProposeRevision={handleProposeRevision}
            onApproveRevision={handleApproveRevision}
            onDiscardRevision={handleDiscardRevision}
            onGoRecommendations={() => setActiveTab("recommendations")}
          />
        )}

        {activeTab === "radar" && (
          <OpportunityRadarPanel
            profile={state.profile}
            roadmap={state.roadmap}
            geminiConfigured={Boolean(health?.geminiConfigured)}
            onGoOnboarding={() => setActiveTab("onboarding")}
          />
        )}
      </main>
    </div>
  );
}
