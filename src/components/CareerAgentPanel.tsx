"use client";

import { useState } from "react";
import { ArrowRight, Sparkles, X } from "lucide-react";
import { computeNextAction } from "@/lib/career-ops";
import { resolveProfileDomain, type RuntimeMode } from "@/lib/domain-config";
import { evaluateOpportunities } from "@/lib/opportunities";
import { computeSkillsMatrix } from "@/lib/workspace-extras";
import type { PersistedWorkspaceState, WorkspaceTab } from "@/lib/workspace-state";
import type { RoadmapSubtab } from "./RoadmapPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function CareerAgentPanel({
  state,
  runtimeMode,
  isExplaining,
  onExplainTopMatch,
  onNavigateTab,
  onNavigateRoadmapSubtab,
  onClose,
}: {
  state: PersistedWorkspaceState;
  runtimeMode: RuntimeMode;
  isExplaining: boolean;
  onExplainTopMatch?: () => Promise<void>;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onNavigateRoadmapSubtab: (subtab: RoadmapSubtab) => void;
  onClose: () => void;
}) {
  const [selectedPrompt, setSelectedPrompt] = useState<string>("next");

  const nextAction = computeNextAction(state);
  const topRec = state.recommendations?.recommendations[0];
  const skills = state.profile
    ? computeSkillsMatrix(state.profile, state.roadmap, state.projects, state.certificates)
    : [];
  const gaps = skills.filter((s) => s.status === "missing").slice(0, 4);
  const topOpps = state.profile
    ? evaluateOpportunities(state.profile, state.roadmap).slice(0, 2)
    : [];

  const replyText = (() => {
    if (!state.profile) {
      return "Complete onboarding or launch a preset to initialize your Career Twin, path fit scores, and weekly schedule.";
    }
    if (selectedPrompt === "match") {
      return topRec
        ? `Top match: ${topRec.title} (${topRec.fitScore}/100 fit). Reasons: ${topRec.reasons.join(" ")}`
        : "Generate career recommendations first to inspect compatibility explanations.";
    }
    if (selectedPrompt === "gaps") {
      return gaps.length > 0
        ? `Priority skill gaps to close: ${gaps.map((g) => g.skill).join(", ")}. You can verify skills in Roadmap → Projects or Certifications.`
        : "All tracked skills in your current roadmap have active progress or verified evidence.";
    }
    if (selectedPrompt === "opps") {
      return topOpps.length > 0
        ? `Top matched opportunities for ${state.profile.stage} (${resolveProfileDomain(state.profile.stage, state.profile.domain)}): ${topOpps.map((o) => `${o.title} (${o.readinessScore}% ready, ${o.isStageEligible ? "Eligible Now" : o.isPreparationTarget ? "Prepare First" : "Future Stage"})`).join("; ")}.`
        : "Open Opportunities to inspect stage-filtered listings.";
    }
    return `${nextAction.title} — ${nextAction.detail}`;
  })();

  return (
    <aside
      aria-label="AI Career Agent"
      className="flex h-full w-full flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:w-80"
    >
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" />
          <span className="text-sm font-semibold text-[var(--text-primary)]">
            Career Agent
          </span>
        </div>
        <button
          type="button"
          aria-label="Close AI Career Agent"
          onClick={onClose}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Grounded Runtime
          </span>
          <Badge variant={runtimeMode === "local-agy" ? "accent" : "neutral"}>
            {runtimeMode === "local-agy"
              ? "Local Antigravity CLI"
              : runtimeMode === "gemini-api"
                ? "Gemini API"
                : "Deterministic Demo"}
          </Badge>
        </div>

        {/* Contextual Answer Box */}
        <div className="rounded-xl border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-3.5 leading-relaxed text-[var(--text-primary)]">
          {replyText}
        </div>

        {state.recommendations?.optionalExplanation && (
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] p-3 text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">
              Antigravity Explanation
            </p>
            <p className="mt-1 leading-relaxed">
              {state.recommendations.optionalExplanation.text}
            </p>
          </div>
        )}

        {/* Contextual Question Chips */}
        <div className="space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Ask from your live state
          </p>
          <div className="grid gap-1.5">
            {[
              { id: "next", label: "What is my next best action?" },
              { id: "match", label: "Why is this my top path?" },
              { id: "gaps", label: "Which skill gaps matter most?" },
              { id: "opps", label: "Which opportunities fit now?" },
            ].map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setSelectedPrompt(q.id)}
                className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                  selectedPrompt === q.id
                    ? "border-[var(--accent-border)] bg-[var(--bg-elevated)] font-medium text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>

        {/* Suggested Executable Actions */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Suggested Actions
          </p>
          <Button
            size="sm"
            className="w-full justify-between"
            onClick={() => {
              if (nextAction.targetTab === "roadmap") {
                onNavigateRoadmapSubtab("overview");
              }
              onNavigateTab(nextAction.targetTab);
            }}
          >
            <span>{nextAction.ctaLabel}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>

          {onExplainTopMatch && state.recommendations && !state.recommendations.optionalExplanation && (
            <Button
              size="sm"
              variant="secondary"
              className="w-full justify-between"
              loading={isExplaining}
              onClick={onExplainTopMatch}
            >
              <span>Explain top match (Local AI)</span>
              <Sparkles className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
