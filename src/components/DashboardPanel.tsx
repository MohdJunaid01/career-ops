"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Layers,
  Sparkles,
  Trash2,
} from "lucide-react";
import { computeNextAction } from "@/lib/career-ops";
import { resolveProfileDomain } from "@/lib/domain-config";
import { evaluateOpportunities } from "@/lib/opportunities";
import {
  buildActivitySeries,
  computeCourseworkSummary,
  computeSkillsMatrix,
} from "@/lib/workspace-extras";
import {
  computeRoadmapProgress,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/workspace-state";
import type { RoadmapSubtab } from "./RoadmapPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StateNotice } from "@/components/ui/skeleton";

export function DashboardPanel({
  state,
  onNavigateTab,
  onNavigateRoadmapSubtab,
  onLoadStarterDemoActivity,
  onClearStarterDemoActivity,
}: {
  state: PersistedWorkspaceState;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onNavigateRoadmapSubtab: (subtab: RoadmapSubtab) => void;
  onLoadStarterDemoActivity: () => void;
  onClearStarterDemoActivity: () => void;
}) {
  if (!state.profile) return null;

  const progress = computeRoadmapProgress(state.roadmap);
  const skills = computeSkillsMatrix(
    state.profile,
    state.roadmap,
    state.projects,
    state.certificates
  );
  const coursework = computeCourseworkSummary(state.courses);
  const nextAction = computeNextAction(state);
  const series = buildActivitySeries(state.activityLog);
  const hasAnyActivity = state.activityLog.length > 0;
  const hasStarterDemo = state.activityLog.some((e) => e.isStarterDemo);
  const domain = resolveProfileDomain(state.profile.stage, state.profile.domain);

  const verifiedSkills = skills.filter(
    (s) => s.status === "verified" || s.status === "in_progress"
  ).length;
  const skillReadiness = skills.length
    ? Math.round((verifiedSkills / skills.length) * 100)
    : 0;
  const gapSkills = skills.filter((s) => s.status === "missing").slice(0, 5);
  const upcomingMilestones = (state.roadmap?.milestones ?? [])
    .filter((m) => m.status !== "completed")
    .slice(0, 3);
  const topOpportunities = evaluateOpportunities(state.profile, state.roadmap).slice(0, 2);

  return (
    <div className="space-y-5">
      {/* Command Center Header Strip: Next Best Action + Key Telemetry */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Card className="border-[var(--accent-border)] bg-[var(--bg-surface)]">
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <Badge variant="accent">Next Best Action</Badge>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {state.profile.stage} · {domain}
              </span>
            </div>
            <CardTitle className="mt-1 text-lg">{nextAction.title}</CardTitle>
            <CardDescription className="text-xs leading-relaxed">
              {nextAction.detail}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              size="sm"
              onClick={() => {
                if (nextAction.targetTab === "roadmap") {
                  onNavigateRoadmapSubtab("overview");
                }
                onNavigateTab(nextAction.targetTab);
              }}
            >
              {nextAction.ctaLabel}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => onNavigateTab("twin")}
            >
              <Layers className="h-3.5 w-3.5" />
              Open Digital Twin
            </Button>
          </CardContent>
        </Card>

        {/* Core Readiness & Direction Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Roadmap Progress</CardDescription>
              <CardTitle className="font-mono text-2xl tabular-nums">
                {progress.percentComplete}%
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-xs text-[var(--text-muted)]">
              {progress.completedMilestones}/{progress.totalMilestones} milestones ·{" "}
              {progress.estimatedWeeksRemaining}w left
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Skill Readiness</CardDescription>
              <CardTitle className="font-mono text-2xl tabular-nums">
                {skillReadiness}%
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-xs text-[var(--text-muted)]">
              {verifiedSkills}/{skills.length} tracked skills active
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Current Direction</CardDescription>
              <CardTitle className="truncate text-sm">
                {state.roadmap?.pathTitle ?? "Select a career path"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-xs text-[var(--text-muted)]">
              {state.profile.weeklyHours}h/wk · {state.profile.budget}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="p-4 pb-1">
              <CardDescription>Coursework GPA</CardDescription>
              <CardTitle className="font-mono text-2xl tabular-nums">
                {coursework.courseCount > 0 ? coursework.gpa.toFixed(2) : "—"}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0 text-xs text-[var(--text-muted)]">
              {coursework.courseCount > 0
                ? `${coursework.courseCount} subjects · 4.0 scale`
                : "No courses logged yet"}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Middle Bento: Activity Chart + Skill Gaps & Upcoming Milestones */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Weekly Study Activity</CardTitle>
                {hasStarterDemo && <Badge variant="warning">Sample Demo Records</Badge>}
              </div>
              <CardDescription>
                Derived from logged milestones, rubric checks, certifications, and coursework.
              </CardDescription>
            </div>
            {hasStarterDemo ? (
              <Button size="sm" variant="ghost" onClick={onClearStarterDemoActivity}>
                <Trash2 className="h-3.5 w-3.5" />
                Clear sample
              </Button>
            ) : !hasAnyActivity ? (
              <Button size="sm" variant="secondary" onClick={onLoadStarterDemoActivity}>
                Load starter activity
              </Button>
            ) : null}
          </CardHeader>
          <CardContent>
            {hasAnyActivity ? (
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="coHoursGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--bg-elevated)",
                        border: "1px solid var(--border-default)",
                        borderRadius: "8px",
                        fontSize: "12px",
                        color: "var(--text-primary)",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="hours"
                      name="Hours logged"
                      stroke="#8b5cf6"
                      strokeWidth={2}
                      fill="url(#coHoursGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <StateNotice
                title="No activity recorded yet"
                description="Complete a task in This Week, submit a project URL, or load starter demo records to preview the activity timeline."
              />
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          {/* Skill Gaps */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Priority Skill Gaps</CardTitle>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("skills");
                    onNavigateTab("roadmap");
                  }}
                  className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
                >
                  Skills matrix →
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {gapSkills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {gapSkills.map((s) => (
                    <Badge key={s.skill} variant="neutral">
                      {s.skill}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-[var(--status-success)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All tracked roadmap skills have evidence or active progress.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Milestones */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Upcoming Milestones</CardTitle>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("overview");
                    onNavigateTab("roadmap");
                  }}
                  className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
                >
                  Open tree →
                </button>
              </div>
            </CardHeader>
            <CardContent className="space-y-2">
              {upcomingMilestones.length > 0 ? (
                upcomingMilestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {m.title}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
                      {m.estimatedHours}h
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  Choose a career path to populate your milestone sequence.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Bottom Row: AI Insights + Relevant Opportunities */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" />
                <CardTitle>Path Insights</CardTitle>
              </div>
              {state.recommendations && (
                <Badge variant="neutral">
                  {state.recommendations.provider === "agy-cli"
                    ? "Local Antigravity"
                    : state.recommendations.provider === "gemini"
                      ? "Gemini API"
                      : "Curated Demo"}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
            {state.recommendations ? (
              <>
                <p>{state.recommendations.studentSummary}</p>
                {state.recommendations.optionalExplanation && (
                  <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-3 text-[var(--text-primary)]">
                    <span className="font-semibold text-[var(--accent-bright)]">
                      Antigravity note:{" "}
                    </span>
                    {state.recommendations.optionalExplanation.text}
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <span>Generate your path comparison to unlock tailored insights.</span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onNavigateTab("recommendations")}
                >
                  <Compass className="h-3.5 w-3.5" />
                  Compare Paths
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-[var(--accent-bright)]" />
                <CardTitle>Relevant Opportunities</CardTitle>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab("radar")}
                className="text-xs font-medium text-[var(--accent-bright)] hover:underline"
              >
                View all →
              </button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            {topOpportunities.map((opp) => (
              <div
                key={opp.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[var(--text-primary)]">
                    {opp.title}
                  </p>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    {opp.organization} ·{" "}
                    {opp.isStageEligible
                      ? "Eligible Now"
                      : opp.isPreparationTarget
                        ? "Prepare First"
                        : "Future Stage"}
                  </p>
                </div>
                <Badge variant={opp.readinessScore >= 70 ? "success" : "neutral"}>
                  {opp.readinessScore}% ready
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
