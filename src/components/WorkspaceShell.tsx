"use client";

import type { ReactNode } from "react";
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
  resolveProfileDomain,
  type CareerDomain,
  type RuntimeMode,
  type StudentProfile,
} from "@/lib/domain-config";
import type { WorkspaceTab } from "@/lib/workspace-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface NavItem {
  id: WorkspaceTab;
  label: string;
  icon: typeof House;
  requiresRoadmap?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Command Center", icon: House, requiresRoadmap: true },
  { id: "recommendations", label: "Career Discovery", icon: Compass },
  { id: "roadmap", label: "Roadmap", icon: GitBranch, requiresRoadmap: true },
  { id: "twin", label: "Digital Twin", icon: Layers },
  { id: "radar", label: "Opportunities", icon: Briefcase },
  { id: "events", label: "Events", icon: Calendar },
];

/**
 * Application shell providing the collapsible desktop rail, utility header,
 * mobile navigation drawer, bottom tab bar, and workspace settings dialog.
 */
export function WorkspaceShell({
  isLandingView,
  profile,
  hasRoadmap,
  activeTab,
  runtimeMode,
  theme,
  sidebarCollapsed,
  mobileDrawerOpen,
  agentOpen,
  settingsOpen,
  onToggleSidebar,
  onSetMobileDrawerOpen,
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
  sidebarCollapsed: boolean;
  mobileDrawerOpen: boolean;
  agentOpen: boolean;
  settingsOpen: boolean;
  onToggleSidebar: () => void;
  onSetMobileDrawerOpen: (open: boolean) => void;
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

  const visibleNav = NAV_ITEMS.filter(
    (item) => !item.requiresRoadmap || hasRoadmap
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[var(--bg-surface)] focus:px-3 focus:py-2 focus:text-xs"
      >
        Skip to main content
      </a>

      {!isLandingView && profile && (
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
                    onNavigateTab(hasRoadmap ? "dashboard" : "recommendations")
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
                onClick={onToggleSidebar}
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
                onClick={onOpenPalette}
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
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => onNavigateTab(item.id)}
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
                  {profile.name || "Student Profile"}
                </p>
                <p className="truncate font-mono text-[10px] text-[var(--text-muted)]">
                  {profile.stage} · {profile.weeklyHours}h/wk
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => onNavigateTab("onboarding")}
              >
                <UserCheck className="h-3.5 w-3.5" />
                Edit Profile
              </Button>
            </div>
          )}
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              {!isLandingView && profile && (
                <button
                  type="button"
                  aria-label="Open menu"
                  onClick={() => onSetMobileDrawerOpen(true)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] md:hidden"
                >
                  <Menu className="h-4 w-4" />
                </button>
              )}

              {(isLandingView || !profile) && (
                <button
                  type="button"
                  onClick={onBrandClick}
                  className="flex items-center gap-2 text-sm font-semibold tracking-tight"
                >
                  <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
                  <span>Career Ops</span>
                </button>
              )}

              {!isLandingView && profile && (
                <Badge variant={runtimeMode === "local-agy" ? "accent" : "neutral"}>
                  {runtimeLabel}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1.5">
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
          </div>
        </header>

        <div className="flex min-w-0 flex-1">
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 pb-24 pt-6 outline-none sm:px-6 sm:pb-12"
          >
            {children}
          </main>

          {agentOpen && !isLandingView && (
            <div className="fixed inset-y-0 right-0 z-40 w-80 max-w-full shadow-[var(--shadow-modal)] lg:static lg:z-auto lg:shadow-none">
              {agentDrawer}
            </div>
          )}
        </div>
      </div>

      {!isLandingView && profile && (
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
                onClick={() => onNavigateTab(item.id)}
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

      {mobileDrawerOpen && profile && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => onSetMobileDrawerOpen(false)}
          />
          <div className="relative z-10 flex w-64 flex-col justify-between border-r border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">Career Ops</span>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => onSetMobileDrawerOpen(false)}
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
                      onClick={() => {
                        onSetMobileDrawerOpen(false);
                        onNavigateTab(item.id);
                      }}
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
                onSetMobileDrawerOpen(false);
                onNavigateTab("onboarding");
              }}
            >
              Edit Student Profile
            </Button>
          </div>
        </div>
      )}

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
