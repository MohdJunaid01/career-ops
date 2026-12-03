"use client";

import {
  Activity,
  ArrowRight,
  BarChart3,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  computeNextAction,
  computeRoadmapProgress,
  type PersistedWorkspaceState,
  type WorkspaceTab,
} from "@/lib/career-ops";
import {
  buildActivitySeries,
  computeCourseworkSummary,
  computeSkillsMatrix,
} from "@/lib/workspace-extras";
import type { RoadmapSubtab } from "./RoadmapPanel";

interface DashboardPanelProps {
  state: PersistedWorkspaceState;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onNavigateRoadmapSubtab: (subtab: RoadmapSubtab) => void;
  onLoadStarterDemoActivity: () => void;
  onClearStarterDemoActivity: () => void;
  onGoOnboarding: () => void;
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

function MonochromeRing({
  percent,
  valueLabel,
  title,
  subtitle,
}: {
  percent: number;
  valueLabel: string;
  title: string;
  subtitle: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/12 bg-[#050508] p-4 sm:p-5">
      <div className="relative h-20 w-20 shrink-0">
        <svg viewBox="0 0 84 84" className="h-20 w-20 -rotate-90">
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.14)"
            strokeWidth="7"
          />
          <circle
            cx="42"
            cy="42"
            r={r}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-200"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-sm font-bold tabular-nums text-white">
          {valueLabel}
        </div>
      </div>

      <div className="min-w-0">
        <div className="text-sm font-semibold text-white">{title}</div>
        <div className="mt-0.5 truncate text-xs text-white/60">{subtitle}</div>
      </div>
    </div>
  );
}

export function DashboardPanel({
  state,
  onNavigateTab,
  onNavigateRoadmapSubtab,
  onLoadStarterDemoActivity,
  onClearStarterDemoActivity,
  onGoOnboarding,
}: DashboardPanelProps) {
  if (!state.profile) {
    return (
      <section className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
        <BarChart3 className="mx-auto h-9 w-9 text-white/45" />
        <h2 className="mt-3 text-lg font-semibold text-white">
          Complete Onboarding to Unlock Your Dashboard
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
          Start at Class 10 or pick a 1st-Year Engineering, Medicine, or Commerce preset to track progress, skills, projects, and coursework.
        </p>
        <button
          type="button"
          onClick={onGoOnboarding}
          className={`mt-4 rounded-xl border border-white/30 bg-[#0C2042] px-4 py-2 text-sm font-semibold text-white hover:border-white/60 ${FOCUS_RING}`}
        >
          Go to Onboarding
        </button>
      </section>
    );
  }

  const progress = computeRoadmapProgress(state.roadmap);
  const skills = computeSkillsMatrix(
    state.profile,
    state.roadmap,
    state.projects,
    state.certificates
  );
  const verifiedSkillCount = skills.filter((s) => s.status === "verified").length;
  const skillPercent =
    skills.length > 0 ? Math.round((verifiedSkillCount / skills.length) * 100) : 0;

  const coursework = computeCourseworkSummary(state.courses);
  const gpaPercent =
    coursework.courseCount > 0 ? Math.round((coursework.gpa / 4.0) * 100) : 0;

  const series = buildActivitySeries(state.activityLog, 7);
  const maxEvents = Math.max(4, ...series.map((b) => b.events));
  const yTicks = [0, Math.round(maxEvents / 2), maxEvents];
  const hasStarterDemo = state.activityLog.some((e) => e.isStarterDemo);
  const hasRealActivity = state.activityLog.some((e) => !e.isStarterDemo);
  const nextAction = computeNextAction(state);

  // Wide SVG chart geometry
  const chartW = 680;
  const chartH = 190;
  const padL = 36;
  const padR = 20;
  const padT = 18;
  const padB = 30;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const points = series.map((b, i) => {
    const x =
      series.length <= 1
        ? padL + plotW / 2
        : padL + (i / (series.length - 1)) * plotW;
    const y =
      padT + plotH - (b.events > 0 ? (b.events / maxEvents) * plotH : 0);
    return { x, y, bucket: b };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  const displayName = state.profile.name
    ? state.profile.name.replace(/\s*\(Demo.*\)$/i, "")
    : "Student";

  return (
    <section aria-label="Career Ops Dashboard" className="space-y-6">
      {/* Greeting Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-white/55">Welcome back,</p>
          <h2 className="mt-0.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {displayName}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-xl border border-white/15 bg-[#071329] px-3 py-1 font-medium text-white/85">
            {state.profile.stage} · {state.profile.domain ?? "Engineering"}
          </span>
          <span className="rounded-xl border border-white/12 bg-[#050508] px-3 py-1 tabular-nums text-white/70">
            {state.profile.weeklyHours} hrs/wk · {state.profile.budget}
          </span>
        </div>
      </div>

      {/* Focal Next Action Hero (Off-axis black-to-dark-blue gradient) */}
      <div className="co-focal-panel rounded-xl border border-white/20 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <span className="inline-block text-xs font-semibold uppercase tracking-wider text-white/65">
              Next Action · {nextAction.badge}
            </span>
            <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              {nextAction.title}
            </h3>
            <p className="max-w-2xl text-sm text-white/70">
              {nextAction.detail}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab(nextAction.targetTab)}
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/40 bg-black/40 px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:border-white hover:bg-[#0C2042] ${FOCUS_RING}`}
          >
            {nextAction.ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Progress Rings Row (Real Derived Metrics Only — Zero Invented Metrics) */}
      <div className="grid gap-4 md:grid-cols-3">
        <MonochromeRing
          percent={progress.percentComplete}
          valueLabel={`${progress.percentComplete}%`}
          title="Roadmap Progress"
          subtitle={
            state.roadmap
              ? `${progress.completedMilestones} of ${progress.totalMilestones} milestones`
              : "Choose a path to start"
          }
        />
        <MonochromeRing
          percent={skillPercent}
          valueLabel={`${skillPercent}%`}
          title="Skill Completion"
          subtitle={`${verifiedSkillCount} of ${skills.length} skills verified`}
        />
        <MonochromeRing
          percent={gpaPercent}
          valueLabel={
            coursework.courseCount > 0 ? coursework.gpa.toFixed(2) : "—"
          }
          title="Coursework GPA"
          subtitle={
            coursework.courseCount > 0
              ? `${coursework.gpa.toFixed(2)} / 4.00 (${coursework.totalCredits} cr)`
              : "No courses logged yet"
          }
        />
      </div>

      {/* Wide Activity Over Time Chart */}
      <div className="rounded-xl border border-white/12 bg-[#050508] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Activity className="h-4 w-4 text-white/80" />
              <h3 className="text-base font-semibold text-white">
                Your Activity
              </h3>
              {hasStarterDemo && (
                <span className="rounded-xl border border-dashed border-white/40 bg-[#071329] px-2.5 py-0.5 text-[11px] font-medium text-white/85">
                  Starter Demo Record (Sample)
                </span>
              )}
              {hasRealActivity && !hasStarterDemo && (
                <span className="rounded-xl border border-white/25 bg-[#0C2042] px-2.5 py-0.5 text-[11px] font-medium text-white">
                  Stored Activity
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-white/55">
              Events logged across milestones, project evaluations, confirmed certificates, coursework, and revisions (last 7 days).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-white/55">Last 7 days</span>
            {hasStarterDemo && (
              <button
                type="button"
                onClick={onClearStarterDemoActivity}
                className={`inline-flex items-center gap-1 rounded-xl border border-white/20 px-2.5 py-1 text-[11px] font-medium text-white/80 hover:border-white/45 hover:text-white ${FOCUS_RING}`}
              >
                <Trash2 className="h-3 w-3" />
                Clear Starter Demo
              </button>
            )}
          </div>
        </div>

        {state.activityLog.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/20 bg-black/60 p-7 text-center">
            <p className="text-sm font-semibold text-white">
              No activity recorded yet
            </p>
            <p className="mx-auto mt-1 max-w-lg text-xs text-white/60">
              Complete a roadmap node, submit a GitHub project rubric, confirm a certificate, or add coursework to plot real activity here—or preview labeled starter demo records.
            </p>
            <button
              type="button"
              onClick={onLoadStarterDemoActivity}
              className={`mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-[#071329] px-3.5 py-2 text-xs font-semibold text-white transition duration-200 hover:border-white/60 hover:bg-[#0C2042] ${FOCUS_RING}`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Load Labeled Starter Demo Activity
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${chartW} ${chartH}`}
                className="h-48 w-full min-w-[440px]"
                role="img"
                aria-label="Your activity over time line and area chart"
              >
                <defs>
                  <linearGradient id="co-navy-area" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0C2042" stopOpacity="0.88" />
                    <stop offset="100%" stopColor="#050508" stopOpacity="0.05" />
                  </linearGradient>
                </defs>

                {/* Y-axis gridlines & numeric labels */}
                {yTicks.map((val) => {
                  const y = padT + plotH - (val / maxEvents) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={chartW - padR}
                        y2={y}
                        stroke="rgba(255,255,255,0.10)"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 3.5}
                        textAnchor="end"
                        fill="rgba(255,255,255,0.55)"
                        fontSize="10"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Baseline X-axis */}
                <line
                  x1={padL}
                  y1={padT + plotH}
                  x2={chartW - padR}
                  y2={padT + plotH}
                  stroke="rgba(255,255,255,0.18)"
                  strokeWidth="1"
                />

                {areaPath && <path d={areaPath} fill="url(#co-navy-area)" />}
                {linePath && (
                  <path
                    d={linePath}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                )}

                {points.map((pt) => (
                  <g key={pt.bucket.date}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={pt.bucket.events > 0 ? 4 : 2.5}
                      fill={pt.bucket.events > 0 ? "#FFFFFF" : "rgba(255,255,255,0.35)"}
                      stroke="#050508"
                      strokeWidth="1.5"
                    />
                    <text
                      x={pt.x}
                      y={chartH - 8}
                      textAnchor="middle"
                      fill="rgba(255,255,255,0.55)"
                      fontSize="10"
                    >
                      {pt.bucket.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Recent Logged Events */}
            <div className="grid gap-2 sm:grid-cols-2">
              {state.activityLog.slice(0, 4).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/60 px-3.5 py-2 text-xs"
                >
                  <span className="truncate text-white/85">
                    {ev.isStarterDemo ? "[Starter Demo] " : ""}
                    {ev.label}
                  </span>
                  <span className="shrink-0 tabular-nums text-[11px] text-white/50">
                    {ev.date} · +{ev.hoursDelta}h
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick Module Access Row */}
      <div className="grid gap-3 sm:grid-cols-4">
        {(
          [
            {
              label: "Skill Tree",
              meta: `${progress.completedMilestones}/${progress.totalMilestones} nodes`,
              onClick: () => {
                onNavigateRoadmapSubtab("overview");
                onNavigateTab("roadmap");
              },
            },
            {
              label: "Projects",
              meta: `${state.projects.filter((p) => p.passed).length} rubric passed`,
              onClick: () => {
                onNavigateRoadmapSubtab("projects");
                onNavigateTab("roadmap");
              },
            },
            {
              label: "Certifications",
              meta: `${state.certificates.filter((c) => c.status === "confirmed").length} confirmed`,
              onClick: () => {
                onNavigateRoadmapSubtab("certifications");
                onNavigateTab("roadmap");
              },
            },
            {
              label: "Events",
              meta: "Ideathons & hackathons",
              onClick: () => onNavigateTab("events"),
            },
          ] as const
        ).map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            className={`flex items-center justify-between rounded-xl border border-white/12 bg-[#050508] px-4 py-3 text-left transition duration-200 hover:border-white/35 hover:bg-[#071329]/50 ${FOCUS_RING}`}
          >
            <div>
              <div className="text-xs font-semibold text-white">
                {card.label}
              </div>
              <div className="mt-0.5 text-[11px] text-white/55">
                {card.meta}
              </div>
            </div>
            <ArrowRight className="h-3.5 w-3.5 text-white/60" />
          </button>
        ))}
      </div>
    </section>
  );
}
