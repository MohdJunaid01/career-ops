"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Columns3, RefreshCw, Sparkles } from "lucide-react";
import {
  resolveProfileDomain,
  type CareerDomain,
  type CareerRecommendation,
  type RecommendationsResponse,
  type StudentProfile,
} from "@/lib/domain-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton, StateNotice } from "@/components/ui/skeleton";

export function RecommendationsPanel({
  profile,
  recommendations,
  selectedPathId,
  isGeneratingRecs,
  generatingPathId,
  errorMessage,
  onRetryRecommendations,
  onExplain,
  explanationStatus,
  onSelectPath,
  onSwitchDomain,
  onGoOnboarding,
}: {
  profile: StudentProfile | null;
  recommendations: RecommendationsResponse | null;
  selectedPathId: string | null;
  isGeneratingRecs: boolean;
  generatingPathId: string | null;
  errorMessage: string | null;
  onRetryRecommendations: () => Promise<void>;
  onExplain?: () => Promise<void>;
  explanationStatus?: "loading" | "unavailable";
  onSelectPath: (path: CareerRecommendation) => Promise<void>;
  onSwitchDomain: (domain: CareerDomain) => Promise<void>;
  onGoOnboarding: () => void;
}) {
  const [showCompareTable, setShowCompareTable] = useState(false);

  if (!profile) {
    return (
      <StateNotice
        title="Onboarding required"
        description="Set your academic stage, pathway, and weekly study hours before comparing career paths."
        action={
          <Button size="sm" onClick={onGoOnboarding}>
            Start Onboarding
          </Button>
        }
      />
    );
  }

  const domain = resolveProfileDomain(profile.stage, profile.domain);
  const streamChoices: Array<{ id: CareerDomain; label: string }> = [
    ...(profile.stage === "Class 10"
      ? [{ id: "Exploring" as const, label: "All Streams" }]
      : []),
    { id: "Engineering", label: "Engineering" },
    { id: "Medicine", label: "Medicine" },
    { id: "Commerce", label: "Commerce" },
  ];

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Career Discovery</Badge>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {profile.stage} · {domain} · {profile.weeklyHours}h/wk · {profile.budget}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Compare Career Paths
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            {recommendations
              ? recommendations.studentSummary
              : "Evaluating fit scores, prerequisites, and skill gaps for your profile."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Change Stream:
            </span>
            {streamChoices.map((choice) => {
              const active = domain === choice.id;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={isGeneratingRecs || active}
                  onClick={() => void onSwitchDomain(choice.id)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors disabled:cursor-default ${
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {choice.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {recommendations && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowCompareTable((v) => !v)}
            >
              <Columns3 className="h-3.5 w-3.5" />
              {showCompareTable ? "Card View" : "Comparison Matrix"}
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            loading={isGeneratingRecs}
            onClick={onRetryRecommendations}
          >
            {!isGeneratingRecs && <RefreshCw className="h-3.5 w-3.5" />}
            {recommendations ? "Re-analyze" : "Generate Paths"}
          </Button>
        </div>
      </header>

      {errorMessage && (
        <StateNotice
          tone="error"
          title="Recommendation request failed"
          description={errorMessage}
          action={
            <Button size="sm" variant="secondary" onClick={onRetryRecommendations}>
              Retry
            </Button>
          }
        />
      )}

      {isGeneratingRecs && !recommendations && (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <Card key={idx} className="p-5 space-y-3">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-24 w-full" />
            </Card>
          ))}
        </div>
      )}

      {recommendations && showCompareTable && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Pathway</th>
                  <th className="px-4 py-3 font-semibold">Fit Score</th>
                  <th className="px-4 py-3 font-semibold">Time to Ready</th>
                  <th className="px-4 py-3 font-semibold">Prerequisites</th>
                  <th className="px-4 py-3 font-semibold">Key Gaps</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {recommendations.recommendations.map((rec) => {
                  const isSelected = selectedPathId === rec.id;
                  return (
                    <tr key={rec.id} className="hover:bg-[var(--bg-hover)]">
                      <td className="px-4 py-3 font-medium text-[var(--text-primary)]">
                        {rec.title}
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[var(--accent-bright)]">
                        {rec.fitScore}/100
                      </td>
                      <td className="px-4 py-3 font-mono text-[var(--text-secondary)]">
                        ~{rec.estimatedWeeksToReady} wks
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {rec.prerequisites[0]}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {rec.gaps[0]}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant={isSelected ? "secondary" : "primary"}
                          loading={generatingPathId === rec.id}
                          onClick={() => onSelectPath(rec)}
                        >
                          {isSelected ? "Open Plan" : "Choose"}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {recommendations && !showCompareTable && (
        <div className="grid gap-4 lg:grid-cols-3">
          {recommendations.recommendations.map((rec, idx) => {
            const isSelected = selectedPathId === rec.id;
            const isBuilding = generatingPathId === rec.id;
            return (
              <Card
                key={rec.id}
                className={`flex flex-col justify-between transition-colors ${
                  isSelected
                    ? "border-[var(--accent-border)] ring-1 ring-[var(--accent-border)]"
                    : "hover:border-[var(--border-default)]"
                }`}
              >
                <div>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={idx === 0 ? "accent" : "neutral"}>
                        {rec.fitScore}/100 Fit {idx === 0 ? "· Top Match" : ""}
                      </Badge>
                      <span className="font-mono text-[11px] text-[var(--text-muted)]">
                        ~{rec.estimatedWeeksToReady} wks
                      </span>
                    </div>
                    <CardTitle className="mt-2 text-lg leading-snug">
                      {rec.title}
                    </CardTitle>
                    <CardDescription className="text-xs leading-relaxed">
                      {rec.tagline}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {rec.targetRoles.map((role) => (
                        <Badge key={role} variant="neutral">
                          {role}
                        </Badge>
                      ))}
                    </div>

                    <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                      <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Compatibility Reasons
                      </h4>
                      <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
                        {rec.reasons.map((r, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-bright)]" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                      <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Prerequisites
                      </h4>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                        {rec.prerequisites.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
                      <h4 className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                        Skills to Build
                      </h4>
                      <ul className="list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                        {rec.gaps.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </div>

                <div className="p-5 pt-2">
                  <Button
                    className="w-full"
                    variant={isSelected ? "secondary" : "primary"}
                    disabled={Boolean(generatingPathId)}
                    loading={isBuilding}
                    onClick={() => onSelectPath(rec)}
                  >
                    {isBuilding
                      ? "Building Roadmap..."
                      : isSelected
                        ? "Open Current Plan"
                        : "Choose Path & Build Roadmap"}
                    {!isBuilding && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {recommendations && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-[var(--text-secondary)]">
            <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" />
            {recommendations.optionalExplanation ? (
              <span>
                <strong className="text-[var(--text-primary)]">
                  Antigravity explanation:
                </strong>{" "}
                {recommendations.optionalExplanation.text}
              </span>
            ) : (
              <span>
                Fit scores use deterministic heuristics on your stage, domain, interests, and hours.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {profile.stage === "Class 10" && (
              <a
                href="https://cbseacademic.nic.in/curriculum_2027.html"
                target="_blank"
                rel="noreferrer"
                className="font-medium text-[var(--accent-bright)] underline underline-offset-4"
              >
                CBSE Curriculum
              </a>
            )}
            {onExplain && !recommendations.optionalExplanation && (
              <Button
                size="sm"
                variant="secondary"
                loading={explanationStatus === "loading"}
                onClick={onExplain}
              >
                Explain top match (Local AI)
              </Button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
