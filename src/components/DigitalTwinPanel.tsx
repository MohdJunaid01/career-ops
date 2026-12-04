"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Award, CheckCircle2, Compass, FolderGit2, Layers, Sparkles } from "lucide-react";
import { resolveProfileDomain } from "@/lib/domain-config";
import {
  computeCourseworkSummary,
  computeSkillsMatrix,
} from "@/lib/workspace-extras";
import {
  computeRoadmapProgress,
  type PersistedWorkspaceState,
} from "@/lib/workspace-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StateNotice } from "@/components/ui/skeleton";

export function DigitalTwinPanel({ state }: { state: PersistedWorkspaceState }) {
  if (!state.profile) {
    return (
      <StateNotice
        title="Digital Twin awaits onboarding"
        description="Complete onboarding to initialize your evolving skill graph, strengths, interests, and verified progress history."
      />
    );
  }

  const profile = state.profile;
  const domain = resolveProfileDomain(profile.stage, profile.domain);
  const progress = computeRoadmapProgress(state.roadmap);
  const skills = computeSkillsMatrix(
    profile,
    state.roadmap,
    state.projects,
    state.certificates
  );
  const coursework = computeCourseworkSummary(state.courses);

  const verifiedCount = skills.filter((s) => s.status === "verified").length;
  const inProgressCount = skills.filter((s) => s.status === "in_progress").length;
  const missingCount = skills.filter((s) => s.status === "missing").length;

  const radarData = [
    {
      axis: "Execution",
      score: progress.percentComplete,
    },
    {
      axis: "Skills",
      score: skills.length
        ? Math.round(((verifiedCount + inProgressCount * 0.5) / skills.length) * 100)
        : 0,
    },
    {
      axis: "Projects",
      score: Math.min(100, state.projects.filter((p) => p.passed).length * 50),
    },
    {
      axis: "Certs",
      score: Math.min(
        100,
        state.certificates.filter((c) => c.status === "confirmed").length * 50
      ),
    },
    {
      axis: "Academics",
      score: coursework.courseCount > 0 ? Math.round((coursework.gpa / 4) * 100) : 0,
    },
  ];

  const skillStatusBars = [
    { label: "Verified", count: verifiedCount },
    { label: "In Progress", count: inProgressCount },
    { label: "Gap", count: missingCount },
  ];

  const confirmedCerts = state.certificates.filter((c) => c.status === "confirmed").length;
  const passedProjects = state.projects.filter((p) => p.passed).length;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="accent">Student Digital Twin</Badge>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {profile.stage} · {domain}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {profile.name ? `${profile.name.split(" (")[0]}'s Career Twin` : "Your Career Twin"}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            Live state computed strictly from your onboarding profile, roadmap progress, rubric-evaluated projects, confirmed certificates, and coursework.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 font-mono text-xs">
          <Badge variant="neutral">{profile.weeklyHours}h/wk capacity</Badge>
          <Badge variant="neutral">{profile.horizonWeeks}w horizon</Badge>
          <Badge variant="neutral">{profile.budget}</Badge>
        </div>
      </header>

      {/* Top Radar + Skill Distribution */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>5-Axis Readiness Profile</CardTitle>
            <CardDescription>
              Computed from actual milestones, skill evidence, projects, certificates, and GPA.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="72%">
                  <PolarGrid stroke="var(--border-default)" />
                  <PolarAngleAxis
                    dataKey="axis"
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                  />
                  <Radar
                    dataKey="score"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.25}
                    strokeWidth={2}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-elevated)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skill Evidence Breakdown</CardTitle>
            <CardDescription>
              {skills.length} total skills tracked across onboarding and roadmap milestones.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillStatusBars} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--bg-elevated)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="count" name="Skills" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
                <span className="block text-base font-semibold text-[var(--status-success)]">
                  {verifiedCount}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Verified</span>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
                <span className="block text-base font-semibold text-[var(--accent-bright)]">
                  {inProgressCount}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Active</span>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
                <span className="block text-base font-semibold text-[var(--text-primary)]">
                  {missingCount}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">Gaps</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Relationships: Strengths, Interests, Gaps, Verified Evidence */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-[var(--accent-bright)]" />
              <CardTitle>Interests &amp; Target Goal</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <p className="leading-relaxed text-[var(--text-secondary)]">
              {profile.targetGoal}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {profile.interests.map((interest) => (
                <Badge key={interest} variant="accent">
                  {interest}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-[var(--accent-bright)]" />
              <CardTitle>Strengths &amp; Priority Gaps</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Verified &amp; Declared Strengths
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {skills
                  .filter((s) => s.status !== "missing")
                  .slice(0, 8)
                  .map((s) => (
                    <Badge
                      key={s.skill}
                      variant={s.status === "verified" ? "success" : "neutral"}
                    >
                      {s.skill}
                    </Badge>
                  ))}
              </div>
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Remaining Gaps
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {skills
                  .filter((s) => s.status === "missing")
                  .slice(0, 8)
                  .map((s) => (
                    <Badge key={s.skill} variant="warning">
                      {s.skill}
                    </Badge>
                  ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" />
              <CardTitle>Evidence &amp; History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <FolderGit2 className="h-3.5 w-3.5" /> Passed Projects
              </span>
              <span className="font-mono font-semibold">{passedProjects}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Award className="h-3.5 w-3.5" /> Confirmed Certs
              </span>
              <span className="font-mono font-semibold">{confirmedCerts}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Schedule Revisions
              </span>
              <span className="font-mono font-semibold">
                {state.revisionHistory.length}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
