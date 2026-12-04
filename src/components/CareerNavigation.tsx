"use client";

import StaggeredMenu, { type StaggeredMenuItem } from "./StaggeredMenu";
import type { StudentProfile } from "@/lib/domain-config";
import type { WorkspaceTab } from "@/lib/workspace-state";

/**
 * Global left-anchored animated Career Ops navigation using StaggeredMenu.
 * Maps the 7 numbered items directly to existing workspace views and panels.
 */
export default function CareerNavigation({
  activeTab,
  hasRoadmap,
  agentOpen,
  settingsOpen,
  theme,
  profile,
  onNavigateTab,
  onToggleAgent,
  onOpenSettings,
  onBrandClick,
}: {
  activeTab: WorkspaceTab;
  hasRoadmap: boolean;
  agentOpen: boolean;
  settingsOpen: boolean;
  theme: "dark" | "light";
  profile: StudentProfile | null;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onToggleAgent: () => void;
  onOpenSettings: () => void;
  onBrandClick: () => void;
}) {
  const isOpportunities = activeTab === "radar" || activeTab === "events";

  const menuItems: StaggeredMenuItem[] = [
    {
      id: "overview",
      label: "Overview",
      ariaLabel: "Open career overview dashboard",
      active: !agentOpen && !settingsOpen && activeTab === "dashboard",
      onSelect: () => onNavigateTab(hasRoadmap ? "dashboard" : "recommendations"),
    },
    {
      id: "discovery",
      label: "Career Discovery",
      ariaLabel: "Explore and compare career paths",
      active: !agentOpen && !settingsOpen && activeTab === "recommendations",
      onSelect: () => onNavigateTab("recommendations"),
    },
    {
      id: "roadmap",
      label: "Roadmap",
      ariaLabel: "View interactive career roadmap",
      active: !agentOpen && !settingsOpen && activeTab === "roadmap",
      onSelect: () => onNavigateTab("roadmap"),
    },
    {
      id: "twin",
      label: "Digital Twin",
      ariaLabel: "Explore your career digital twin",
      active: !agentOpen && !settingsOpen && activeTab === "twin",
      onSelect: () => onNavigateTab("twin"),
    },
    {
      id: "opportunities",
      label: "Opportunities",
      ariaLabel: "Explore career opportunities and events",
      active: !agentOpen && !settingsOpen && isOpportunities,
      onSelect: () => onNavigateTab("radar"),
    },
    {
      id: "agent",
      label: "AI Career Agent",
      ariaLabel: "Open your AI career assistant",
      active: agentOpen,
      onSelect: onToggleAgent,
    },
    {
      id: "settings",
      label: "Settings",
      ariaLabel: "Manage your preferences and profile",
      active: settingsOpen,
      onSelect: onOpenSettings,
    },
  ];

  const isDark = theme === "dark";

  return (
    <StaggeredMenu
      className="career-navigation"
      position="left"
      isFixed={true}
      items={menuItems}
      displayItemNumbering={true}
      menuButtonColor={isDark ? "#F5F5F7" : "#18181B"}
      openMenuButtonColor={isDark ? "#B497CF" : "#5227FF"}
      changeMenuColorOnOpen={true}
      closeOnClickAway={true}
      colors={["#B497CF", "#5227FF"]}
      logoUrl="/career-ops-logo.svg"
      onLogoClick={onBrandClick}
      accentColor={isDark ? "#B497CF" : "#5227FF"}
      footerSlot={
        profile ? (
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-medium text-[var(--nav-text)]">
                {profile.name || "Student Profile"}
              </p>
              <p className="font-mono text-[11px] text-[var(--nav-muted)]">
                {profile.stage} · {profile.weeklyHours}h/wk
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab("onboarding")}
              className="rounded-md border border-[var(--border-default)] px-2.5 py-1 text-[11px] font-medium text-[var(--nav-text)] hover:border-[var(--sm-accent)]"
            >
              Edit Profile
            </button>
          </div>
        ) : (
          <span>Press Esc or click outside to close.</span>
        )
      }
    />
  );
}
