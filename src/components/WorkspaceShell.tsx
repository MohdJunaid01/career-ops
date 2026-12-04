"use client";

import type { ReactNode } from "react";
import {
  Moon,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import {
  resolveProfileDomain,
  type CareerDomain,
  type RuntimeMode,
  type StudentProfile,
} from "@/lib/domain-config";
import type { WorkspaceTab } from "@/lib/workspace-state";
import CareerNavigation from "./CareerNavigation";
import { Preloader } from "./Preloader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Full-width application shell with the left-anchored StaggeredMenu overlay,
 * top-right utility controls, collapsible AI Career Agent drawer, and Settings dialog.
 */
export function WorkspaceShell({
  isLandingView,
  profile,
  hasRoadmap,
  activeTab,
  runtimeMode,
  theme,
  agentOpen,
  settingsOpen,
  onToggleAgent,
  onOpenPalette,
  onToggleTheme,
  onSetSettingsOpen,
  onNavigateTab,
  onBrandClick,
  onResetWorkspace,
  onSwitchDomain,
  agentDrawer,
  children,
}: {
  isLandingView: boolean;
  profile: StudentProfile | null;
  hasRoadmap: boolean;
  activeTab: WorkspaceTab;
  runtimeMode: RuntimeMode;
  theme: "dark" | "light";
  sidebarCollapsed?: boolean;
  mobileDrawerOpen?: boolean;
  agentOpen: boolean;
  settingsOpen: boolean;
  onToggleSidebar?: () => void;
  onSetMobileDrawerOpen?: (open: boolean) => void;
  onToggleAgent: () => void;
  onOpenPalette: () => void;
  onToggleTheme: () => void;
  onSetSettingsOpen: (open: boolean) => void;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onBrandClick: () => void;
  onResetWorkspace: () => void;
  onSwitchDomain: (domain: CareerDomain) => void;
  agentDrawer: ReactNode;
  children: ReactNode;
}) {
  const runtimeLabel =
    runtimeMode === "local-agy"
      ? "Local Antigravity CLI"
      : runtimeMode === "gemini-api"
        ? "Gemini API"
        : "Public Demo Mode";

  return (
    <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Preloader theme={theme} />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-16 focus:z-50 focus:rounded-md focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-xs"
      >
        Skip to main content
      </a>

      {/* Left-anchored Animated StaggeredMenu Navigation */}
      <CareerNavigation
        activeTab={activeTab}
        hasRoadmap={hasRoadmap}
        agentOpen={agentOpen}
        settingsOpen={settingsOpen}
        theme={theme}
        profile={profile}
        onNavigateTab={onNavigateTab}
        onToggleAgent={onToggleAgent}
        onOpenSettings={() => onSetSettingsOpen(true)}
        onBrandClick={onBrandClick}
      />

      {/* Top Utility Header (left area reserved for fixed StaggeredMenu toggle + logo) */}
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="flex h-14 w-full items-center justify-end gap-2 px-4 pl-52 sm:px-6 sm:pl-64">
          {!isLandingView && profile && (
            <Badge
              variant={runtimeMode === "local-agy" ? "accent" : "neutral"}
              className="hidden sm:inline-flex"
            >
              {runtimeLabel}
            </Badge>
          )}

          <Button
            size="sm"
            variant="ghost"
            aria-label="Open command palette"
            onClick={onOpenPalette}
            className="hidden sm:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="font-mono text-[11px] text-[var(--text-muted)]">⌘K</span>
          </Button>

          {!isLandingView && (
            <Button
              size="sm"
              variant={agentOpen ? "accent" : "secondary"}
              onClick={onToggleAgent}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Career Agent</span>
            </Button>
          )}

          <button
            type="button"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            onClick={onToggleTheme}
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
            onClick={() => onSetSettingsOpen(true)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Full-width main content + optional AI Career Agent panel */}
      <div className="flex min-w-0 flex-1">
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-16 pt-6 outline-none sm:px-6"
        >
          {children}
        </main>

        {agentOpen && !isLandingView && (
          <div className="fixed inset-y-0 right-0 z-40 w-80 max-w-full shadow-[var(--shadow-modal)] lg:static lg:z-auto lg:shadow-none">
            {agentDrawer}
          </div>
        )}
      </div>

      {/* Settings Dialog */}
      <Dialog open={settingsOpen} onOpenChange={onSetSettingsOpen}>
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
            {profile && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="font-medium text-[var(--text-primary)]">
                  Change Stream / Pathway
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(
                    [
                      ...(profile.stage === "Class 10"
                        ? [{ id: "Exploring" as const, label: "All Streams" }]
                        : []),
                      { id: "Engineering" as const, label: "Engineering" },
                      { id: "Medicine" as const, label: "Medicine" },
                      { id: "Commerce" as const, label: "Commerce" },
                    ] as const
                  ).map((item) => {
                    const active =
                      resolveProfileDomain(profile.stage, profile.domain) ===
                      item.id;
                    return (
                      <Button
                        key={item.id}
                        size="sm"
                        variant={active ? "accent" : "secondary"}
                        disabled={active}
                        onClick={() => onSwitchDomain(item.id)}
                      >
                        {item.label}
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {profile && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    onSetSettingsOpen(false);
                    onNavigateTab("onboarding");
                  }}
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Edit Student Profile
                </Button>
              )}
              <Button size="sm" variant="danger" onClick={onResetWorkspace}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Workspace
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
