"use client";

import { useEffect, useRef, useState } from "react";
import {
  DOMAIN_CONTEXT_RULES,
  getDefaultGoalForContext,
  getProfileAnalysisKey,
  resolveProfileDomain,
  type ActivityEvent,
  type CareerDomain,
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
import type { OpportunitiesView } from "@/components/OpportunityRadarPanel";
import type { RoadmapSubtab } from "@/components/RoadmapPanel";

export interface HealthStatus {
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

/**
 * Manages persisted Career Ops workspace state, runtime health, theme preference,
 * guarded AI API calls, and deterministic schedule/evidence mutations.
 */
export function useCareerOpsWorkspace() {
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

  useEffect(() => {
    try {
      const storedTheme = localStorage.getItem("careerops.theme.v1");
      if (storedTheme === "light" || storedTheme === "dark") {
        setTheme(storedTheme);
      }
    } catch {
      // Optional theme persistence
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
      // Optional theme persistence
    }
  };

  const navigateToTab = (tab: WorkspaceTab) => {
    setShowLanding(false);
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
    if (!profile || !recommendations || explanationRequest?.status === "loading") {
      return;
    }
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

  const handleSwitchDomain = async (nextDomain: CareerDomain) => {
    if (!state.profile) return;
    const effective = resolveProfileDomain(state.profile.stage, nextDomain);
    const rules = DOMAIN_CONTEXT_RULES[effective];
    await handleSaveAndAnalyze({
      ...state.profile,
      domain: nextDomain,
      targetGoal: getDefaultGoalForContext(state.profile.stage, nextDomain),
      interests: rules.interestPresets.slice(0, 2),
    });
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

  const handleToggleWeeklyTask = (id: string, week: string) => {
    setState((prev) => {
      if (!prev.roadmap) return prev;
      const progress = { ...prev.taskProgress };
      const task = getWeeklyTasks(prev.roadmap, progress, week).find(
        (item) => item.id === id
      );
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
          ? updateMilestoneStatus(prev.roadmap, milestone.id, "completed")
          : prev.roadmap;

      return { ...prev, roadmap, taskProgress: progress, pendingRevision: null };
    });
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

      return { ...prev, roadmap: nextRoadmap, activityLog: nextLog };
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
        return { ...c, status: decision, reviewedAt: new Date().toISOString() };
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

      return { ...prev, certificates: nextCerts, activityLog: nextLog };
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
      setLiveStatusNote("Showing cached live grounding results for visible opportunities.");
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
      setLiveStatusNote(`Verified live search grounding via ${data.model}.`);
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
    setShowLanding(true);
    setActiveTab("onboarding");
  };

  return {
    state,
    showLanding,
    setShowLanding,
    activeTab,
    setActiveTab,
    roadmapSubtab,
    setRoadmapSubtab,
    linkedMilestoneId,
    setLinkedMilestoneId,
    opportunitiesView,
    setOpportunitiesView,
    theme,
    toggleTheme,
    health,
    explanationRequest,
    isGeneratingRecs,
    generatingPathId,
    isCheckingLive,
    recsError,
    liveStatusNote,
    groundedUpdates,
    navigateToTab,
    fetchRecommendations,
    handleExplainRecommendations,
    handleSaveAndAnalyze,
    handleSwitchDomain,
    handleSelectPath,
    handleToggleWeeklyTask,
    handleMilestoneStatusChange,
    handleProposeRevision,
    handleApproveRevision,
    handleDiscardRevision,
    handleProjectEvaluated,
    handleAttachCertificate,
    handleReviewCertificate,
    handleUpdateCourses,
    handleToggleSaveOpportunity,
    handleLoadStarterDemoActivity,
    handleClearStarterDemoActivity,
    handleCheckLiveDeadlines,
    handleResetWorkspace,
  };
}
