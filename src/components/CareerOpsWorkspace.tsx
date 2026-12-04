"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { MotionConfig } from "motion/react";
import { useCareerOpsWorkspace } from "@/hooks/useCareerOpsWorkspace";
import { WorkspaceShell } from "./WorkspaceShell";
import { LandingPage } from "./LandingPage";
import { OnboardingPanel } from "./OnboardingPanel";
import { DashboardPanel } from "./DashboardPanel";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { WeeklyPanel } from "./WeeklyPanel";
import { CommandPalette } from "./CommandPalette";
import { CareerAgentPanel } from "./CareerAgentPanel";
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

/**
 * Top-level Career Ops workspace orchestrator connecting the OS shell,
 * landing experience, onboarding, command center, roadmap, digital twin,
 * opportunities, command palette, and contextual AI career agent.
 */
export function CareerOpsWorkspace() {
  const ws = useCareerOpsWorkspace();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const isLandingView = ws.showLanding && !ws.state.profile;
  const isOpportunitiesTab =
    ws.activeTab === "events" || ws.activeTab === "radar";
  const runtimeMode = ws.health?.mode ?? "demo";

  return (
    <MotionConfig reducedMotion="user">
      <WorkspaceShell
        isLandingView={isLandingView}
        profile={ws.state.profile}
        hasRoadmap={Boolean(ws.state.roadmap)}
        activeTab={ws.activeTab}
        runtimeMode={runtimeMode}
        theme={ws.theme}
        sidebarCollapsed={sidebarCollapsed}
        mobileDrawerOpen={mobileDrawerOpen}
        agentOpen={agentOpen}
        settingsOpen={settingsOpen}
        onToggleSidebar={() => setSidebarCollapsed((c) => !c)}
        onSetMobileDrawerOpen={setMobileDrawerOpen}
        onToggleAgent={() => setAgentOpen((o) => !o)}
        onOpenPalette={() => setPaletteOpen(true)}
        onToggleTheme={ws.toggleTheme}
        onSetSettingsOpen={setSettingsOpen}
        onNavigateTab={(tab) => {
          setMobileDrawerOpen(false);
          ws.navigateToTab(tab);
        }}
        onBrandClick={() => {
          ws.setShowLanding(true);
          ws.setActiveTab("onboarding");
        }}
        onResetWorkspace={() => {
          setSettingsOpen(false);
          ws.handleResetWorkspace();
        }}
        onSwitchDomain={(domain) => {
          setSettingsOpen(false);
          void ws.handleSwitchDomain(domain);
        }}
        agentDrawer={
          <CareerAgentPanel
            state={ws.state}
            runtimeMode={runtimeMode}
            isExplaining={ws.explanationRequest?.status === "loading"}
            onExplainTopMatch={
              runtimeMode === "local-agy"
                ? ws.handleExplainRecommendations
                : undefined
            }
            onNavigateTab={ws.navigateToTab}
            onNavigateRoadmapSubtab={ws.setRoadmapSubtab}
            onClose={() => setAgentOpen(false)}
          />
        }
      >
        {isLandingView ? (
          <LandingPage
            isGenerating={ws.isGeneratingRecs}
            onGetStarted={() => {
              ws.setShowLanding(false);
              ws.setActiveTab("onboarding");
            }}
            onSelectPreset={ws.handleSaveAndAnalyze}
          />
        ) : (
          <>
            {ws.activeTab === "onboarding" && (
              <OnboardingPanel
                key={ws.state.profile ? "has-profile" : "empty-profile"}
                initialProfile={ws.state.profile}
                isGenerating={ws.isGeneratingRecs}
                onSaveAndAnalyze={ws.handleSaveAndAnalyze}
                onBackToLanding={() => {
                  if (!ws.state.profile) ws.setShowLanding(true);
                  else
                    ws.navigateToTab(
                      ws.state.roadmap ? "dashboard" : "recommendations"
                    );
                }}
              />
            )}

            {ws.activeTab === "dashboard" && ws.state.roadmap && (
              <div className="space-y-6">
                <WeeklyPanel
                  key={ws.state.roadmap.id}
                  state={ws.state}
                  onComplete={ws.handleToggleWeeklyTask}
                  onReview={ws.handleProposeRevision}
                  onApprove={ws.handleApproveRevision}
                  onDecline={ws.handleDiscardRevision}
                  onRoadmap={(id) => {
                    ws.setLinkedMilestoneId(id);
                    ws.setRoadmapSubtab("overview");
                    ws.navigateToTab("roadmap");
                  }}
                />
                <DashboardPanel
                  state={ws.state}
                  onNavigateTab={ws.navigateToTab}
                  onNavigateRoadmapSubtab={ws.setRoadmapSubtab}
                  onLoadStarterDemoActivity={ws.handleLoadStarterDemoActivity}
                  onClearStarterDemoActivity={ws.handleClearStarterDemoActivity}
                />
              </div>
            )}

            {ws.activeTab === "recommendations" && (
              <RecommendationsPanel
                profile={ws.state.profile}
                recommendations={ws.state.recommendations}
                selectedPathId={ws.state.selectedPathId}
                isGeneratingRecs={ws.isGeneratingRecs}
                generatingPathId={ws.generatingPathId}
                errorMessage={ws.recsError}
                onExplain={
                  runtimeMode === "local-agy"
                    ? ws.handleExplainRecommendations
                    : undefined
                }
                explanationStatus={
                  ws.explanationRequest?.recommendations ===
                  ws.state.recommendations
                    ? ws.explanationRequest?.status
                    : undefined
                }
                onRetryRecommendations={() =>
                  ws.state.profile
                    ? ws.fetchRecommendations(ws.state.profile, true, true)
                    : Promise.resolve()
                }
                onSelectPath={ws.handleSelectPath}
                onSwitchDomain={ws.handleSwitchDomain}
                onGoOnboarding={() => ws.navigateToTab("onboarding")}
              />
            )}

            {ws.activeTab === "roadmap" && (
              <RoadmapPanel
                profile={ws.state.profile}
                roadmap={ws.state.roadmap}
                activeSubtab={ws.roadmapSubtab}
                linkedMilestoneId={ws.linkedMilestoneId}
                onSubtabChange={ws.setRoadmapSubtab}
                revisionHistory={ws.state.revisionHistory}
                projects={ws.state.projects}
                certificates={ws.state.certificates}
                courses={ws.state.courses}
                onMilestoneStatusChange={ws.handleMilestoneStatusChange}
                onProposeRevision={ws.handleProposeRevision}
                onProjectEvaluated={ws.handleProjectEvaluated}
                onAttachCertificate={ws.handleAttachCertificate}
                onReviewCertificate={ws.handleReviewCertificate}
                onUpdateCourses={ws.handleUpdateCourses}
                onGoRecommendations={() => ws.navigateToTab("recommendations")}
              />
            )}

            {ws.activeTab === "twin" && <DigitalTwinPanel state={ws.state} />}

            {isOpportunitiesTab && (
              <OpportunityRadarPanel
                profile={ws.state.profile}
                roadmap={ws.state.roadmap}
                activeView={ws.opportunitiesView}
                onViewChange={ws.setOpportunitiesView}
                savedIds={ws.state.savedOpportunityIds ?? []}
                onToggleSave={ws.handleToggleSaveOpportunity}
                geminiConfigured={Boolean(ws.health?.geminiConfigured)}
                isCheckingLive={ws.isCheckingLive}
                liveStatusNote={ws.liveStatusNote}
                groundedUpdates={ws.groundedUpdates}
                onCheckLiveDeadlines={ws.handleCheckLiveDeadlines}
                onGoOnboarding={() => ws.navigateToTab("onboarding")}
              />
            )}
          </>
        )}
      </WorkspaceShell>

      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        hasProfile={Boolean(ws.state.profile)}
        hasRoadmap={Boolean(ws.state.roadmap)}
        theme={ws.theme}
        onToggleTheme={ws.toggleTheme}
        onNavigate={ws.navigateToTab}
        onToggleAgent={() => setAgentOpen((o) => !o)}
        onLoadPreset={(preset) => void ws.handleSaveAndAnalyze(preset)}
      />
    </MotionConfig>
  );
}
