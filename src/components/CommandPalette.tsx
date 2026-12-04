"use client";

import { useEffect } from "react";
import { Command } from "cmdk";
import {
  Briefcase,
  Calendar,
  Compass,
  GitBranch,
  House,
  Layers,
  Moon,
  Search,
  Sparkles,
  Sun,
  UserCheck,
} from "lucide-react";
import {
  DEMO_CLASS_10_PROFILE,
  DEMO_FIRST_YEAR_PRESETS,
  type StudentProfile,
} from "@/lib/domain-config";
import type { WorkspaceTab } from "@/lib/workspace-state";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

export function CommandPalette({
  open,
  onOpenChange,
  hasProfile,
  hasRoadmap,
  theme,
  onToggleTheme,
  onNavigate,
  onToggleAgent,
  onLoadPreset,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hasProfile: boolean;
  hasRoadmap: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
  onNavigate: (tab: WorkspaceTab) => void;
  onToggleAgent: () => void;
  onLoadPreset: (profile: StudentProfile) => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const run = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent hideClose className="max-w-xl overflow-hidden p-0">
        <DialogTitle className="sr-only">Career Ops Command Palette</DialogTitle>
        <Command className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
            <Search className="h-4 w-4 text-[var(--text-muted)]" />
            <Command.Input
              placeholder="Jump to a screen, load a student preset, or toggle AI Agent..."
              className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            />
            <kbd className="rounded border border-[var(--border-default)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-80 overflow-y-auto p-2 text-xs">
            <Command.Empty className="py-6 text-center text-[var(--text-muted)]">
              No matching command.
            </Command.Empty>

            <Command.Group heading="Navigation" className="px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {hasRoadmap && (
                <Command.Item
                  onSelect={() => run(() => onNavigate("dashboard"))}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                >
                  <House className="h-3.5 w-3.5" />
                  Command Center &amp; This Week
                </Command.Item>
              )}
              {hasProfile && (
                <>
                  <Command.Item
                    onSelect={() => run(() => onNavigate("recommendations"))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    Career Discovery
                  </Command.Item>
                  <Command.Item
                    onSelect={() => run(() => onNavigate("roadmap"))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                  >
                    <GitBranch className="h-3.5 w-3.5" />
                    Interactive Roadmap &amp; Evidence
                  </Command.Item>
                  <Command.Item
                    onSelect={() => run(() => onNavigate("twin"))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                  >
                    <Layers className="h-3.5 w-3.5" />
                    Student Digital Twin
                  </Command.Item>
                  <Command.Item
                    onSelect={() => run(() => onNavigate("radar"))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                  >
                    <Briefcase className="h-3.5 w-3.5" />
                    Opportunities (Jobs &amp; Internships)
                  </Command.Item>
                  <Command.Item
                    onSelect={() => run(() => onNavigate("events"))}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Events (Hackathons &amp; Ideathons)
                  </Command.Item>
                </>
              )}
              <Command.Item
                onSelect={() => run(() => onNavigate("onboarding"))}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Edit Profile / Onboarding
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Assistant & Appearance" className="mt-2 px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <Command.Item
                onSelect={() => run(onToggleAgent)}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Toggle AI Career Agent Panel
              </Command.Item>
              <Command.Item
                onSelect={() => run(onToggleTheme)}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
              >
                {theme === "dark" ? (
                  <Sun className="h-3.5 w-3.5" />
                ) : (
                  <Moon className="h-3.5 w-3.5" />
                )}
                Switch to {theme === "dark" ? "Light" : "Dark"} Mode
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Sample Student Presets" className="mt-2 px-1.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {(["engineering", "medicine", "commerce"] as const).map((k) => (
                <Command.Item
                  key={k}
                  onSelect={() => run(() => onLoadPreset(DEMO_FIRST_YEAR_PRESETS[k]))}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
                >
                  <span>Load 1st-Year {DEMO_FIRST_YEAR_PRESETS[k].domain}</span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {DEMO_FIRST_YEAR_PRESETS[k].weeklyHours}h/wk
                  </span>
                </Command.Item>
              ))}
              <Command.Item
                onSelect={() => run(() => onLoadPreset(DEMO_CLASS_10_PROFILE))}
                className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs text-[var(--text-primary)] aria-selected:bg-[var(--accent-subtle)] aria-selected:text-[var(--accent-bright)]"
              >
                <span>Load Class 10 Stream Explorer</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {DEMO_CLASS_10_PROFILE.weeklyHours}h/wk
                </span>
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
