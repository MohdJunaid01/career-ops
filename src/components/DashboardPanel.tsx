"use client";

import {
  Activity,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Calendar,
  Compass,
  FolderGit2,
  GitBranch,
  Layers,
  LayoutDashboard,
  Radar,
  Sparkles,
  Trash2,
  UserCheck,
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
  runtimeLabel: string;
  onNavigateTab: (tab: WorkspaceTab) => void;
  onNavigateRoadmapSubtab: (subtab: RoadmapSubtab) => void;
  onLoadStarterDemoActivity: () => void;
  onClearStarterDemoActivity: () => void;
  onGoOnboarding: () => void;
}

function CharcoalProgressRing({
  percent,
  valueLabel,
  title,
  subtitle,
  strokeClass,
}: {
  percent: number;
  valueLabel: string;
  title: string;
  subtitle: string;
  strokeClass: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  const r = 30;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center gap-3.5 rounded-xl border border-zinc-800 bg-[#17191c] p-4">
      <div className="relative h-16 w-16 shrink-0">
        <svg viewBox="0 0 74 74" className="h-16 w-16 -rotate-90">
          <circle
            cx="37"
            cy="37"
            r={r}
            fill="none"
            strokeWidth="6.5"
            className="stroke-zinc-800"
          />
          <circle
            cx="37"
            cy="37"
            r={r}
            fill="none"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`${strokeClass} transition-all duration-300`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[11px] font-bold text-zinc-100">
          {valueLabel}
        </div>
      </div>

      <div className="min-w-0">
        <div className="text-[11px] font-medium text-zinc-400">{title}</div>
        <div className="mt-1 truncate text-sm font-semibold text-zinc-100">
          {subtitle}
        </div>
      </div>
    </div>
  );
}

export function DashboardPanel({
  state,
  runtimeLabel,
  onNavigateTab,
  onNavigateRoadmapSubtab,
  onLoadStarterDemoActivity,
  onClearStarterDemoActivity,
  onGoOnboarding,
}: DashboardPanelProps) {
  if (!state.profile) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <BarChart3 className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          Complete Onboarding to Unlock Your Dashboard
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Start at Class 10 or choose a 1st-Year Engineering, Medicine, or Commerce preset to track progress, skills, projects, and coursework.
        </p>
        <button
          type="button"
          onClick={onGoOnboarding}
          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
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

  const hoursPercent =
    progress.totalHours > 0
      ? Math.round((progress.completedHours / progress.totalHours) * 100)
      : 0;

  const coursework = computeCourseworkSummary(state.courses);
  const gpaPercent =
    coursework.courseCount > 0 ? Math.round((coursework.gpa / 4.0) * 100) : 0;

  const series = buildActivitySeries(state.activityLog, 7);
  const maxEvents = Math.max(1, ...series.map((b) => b.events));
  const hasStarterDemo = state.activityLog.some((e) => e.isStarterDemo);
  const hasRealActivity = state.activityLog.some((e) => !e.isStarterDemo);
  const nextAction = computeNextAction(state);

  // Smooth SVG polyline coordinates for Activity Over Time chart
  const chartW = 420;
  const chartH = 120;
  const padX = 24;
  const padY = 14;
  const points = series.map((b, i) => {
    const x =
      series.length <= 1
        ? chartW / 2
        : padX + (i / (series.length - 1)) * (chartW - padX * 2);
    const y =
      chartH -
      padY -
      (b.events > 0 ? (b.events / maxEvents) * (chartH - padY * 2) : 0);
    return { x, y, bucket: b };
  });
  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${chartH - padY} L ${points[0].x.toFixed(1)} ${chartH - padY} Z`
      : "";

  return (
    <section
      aria-label="Career Ops Charcoal Dashboard"
      className="overflow-hidden rounded-2xl border border-zinc-800 bg-[#101214] text-zinc-100 shadow-md"
    >
      <div className="flex flex-col lg:flex-row">
        {/* Compact Left Sidebar (Inspired by Reference 2) */}
        <aside className="flex shrink-0 flex-col justify-between border-b border-zinc-800 bg-[#0c0d0f] p-4 lg:w-56 lg:border-b-0 lg:border-r">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-zinc-100">
                  {state.profile.name || "Student Workspace"}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-zinc-400">
                  {state.profile.stage} · {state.profile.domain ?? "Engineering"}
                </div>
              </div>
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            </div>

            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Workspace
              </div>
              <nav className="mt-1.5 grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab("dashboard")}
                  className="flex items-center gap-2 rounded-lg bg-zinc-800/90 px-2.5 py-2 text-left text-xs font-medium text-zinc-100"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-emerald-400" />
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("recommendations")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <Compass className="h-3.5 w-3.5" />
                  Career Paths
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("overview");
                    onNavigateTab("roadmap");
                  }}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  Skill Tree
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("events")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <Calendar className="h-3.5 w-3.5" />
                  Events
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab("radar")}
                  className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <Radar className="h-3.5 w-3.5" />
                  Jobs & Radar
                </button>
              </nav>
            </div>

            <div>
              <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                Roadmap Modules
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1 sm:grid-cols-4 lg:grid-cols-1">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("skills");
                    onNavigateTab("roadmap");
                  }}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <span className="flex items-center gap-2">
                    <Layers className="h-3.5 w-3.5" />
                    Skills
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {verifiedSkillCount}/{skills.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("projects");
                    onNavigateTab("roadmap");
                  }}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <span className="flex items-center gap-2">
                    <FolderGit2 className="h-3.5 w-3.5" />
                    Projects
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {state.projects.filter((p) => p.passed).length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("certifications");
                    onNavigateTab("roadmap");
                  }}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <span className="flex items-center gap-2">
                    <Award className="h-3.5 w-3.5" />
                    Certifications
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {state.certificates.filter((c) => c.status === "confirmed").length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateRoadmapSubtab("coursework");
                    onNavigateTab("roadmap");
                  }}
                  className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="h-3.5 w-3.5" />
                    Coursework
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {state.courses.length}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-4 hidden rounded-xl border border-zinc-800 bg-[#141619] p-3 text-[11px] lg:block">
            <div className="font-semibold text-zinc-300">Runtime Status</div>
            <div className="mt-1 text-zinc-400">{runtimeLabel}</div>
            <button
              type="button"
              onClick={() => onNavigateTab("onboarding")}
              className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:underline"
            >
              <UserCheck className="h-3 w-3" />
              Edit Onboarding
            </button>
          </div>
        </aside>

        {/* Main Charcoal Dashboard Content */}
        <div className="flex-1 space-y-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-zinc-100">Dashboard</h2>
              <p className="text-xs text-zinc-400">
                {state.profile.targetGoal}
              </p>
            </div>
            <span className="rounded-lg border border-zinc-800 bg-[#17191c] px-3 py-1 text-xs font-medium text-zinc-300">
              Capacity: {state.profile.weeklyHours} hrs/wk · {state.profile.budget}
            </span>
          </div>

          {/* 4 Circular Progress Rings */}
          <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <CharcoalProgressRing
              percent={progress.percentComplete}
              valueLabel={`${progress.percentComplete}%`}
              title="Milestones"
              subtitle={
                state.roadmap
                  ? `${progress.completedMilestones}/${progress.totalMilestones} complete`
                  : "Pick a path"
              }
              strokeClass="stroke-emerald-400"
            />
            <CharcoalProgressRing
              percent={skillPercent}
              valueLabel={`${verifiedSkillCount}/${skills.length}`}
              title="Verified Skills"
              subtitle={`${skillPercent}% evidenced`}
              strokeClass="stroke-sky-400"
            />
            <CharcoalProgressRing
              percent={hoursPercent}
              valueLabel={`${progress.completedHours}h`}
              title="Roadmap Hours"
              subtitle={
                state.roadmap
                  ? `${progress.completedHours}/${progress.totalHours} hrs`
                  : `${state.profile.weeklyHours}h/wk plan`
              }
              strokeClass="stroke-violet-400"
            />
            <CharcoalProgressRing
              percent={gpaPercent}
              valueLabel={
                coursework.courseCount > 0 ? coursework.gpa.toFixed(2) : "—"
              }
              title={`GPA (${coursework.scaleName})`}
              subtitle={
                coursework.courseCount > 0
                  ? `${coursework.totalCredits} cr · ${coursework.totalCourseworkHours}h/wk`
                  : "Log coursework"
              }
              strokeClass="stroke-amber-400"
            />
          </div>

          {/* Activity Over Time Chart (Charcoal Surface, Calm Colors) */}
          <div className="rounded-xl border border-zinc-800 bg-[#17191c] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Activity className="h-4 w-4 text-emerald-400" />
                  <h3 className="text-sm font-semibold text-zinc-100">
                    Activity Over Time (Last 7 Days)
                  </h3>
                  {hasStarterDemo && (
                    <span className="rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                      Starter Demo Record (Sample)
                    </span>
                  )}
                  {hasRealActivity && !hasStarterDemo && (
                    <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                      Real Stored Activity
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-zinc-400">
                  Derived from stored milestones, project evaluations, confirmed certificates, coursework, and approved revisions.
                </p>
              </div>

              {hasStarterDemo && (
                <button
                  type="button"
                  onClick={onClearStarterDemoActivity}
                  className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-zinc-800"
                >
                  <Trash2 className="h-3 w-3" />
                  Clear Starter Demo
                </button>
              )}
            </div>

            {state.activityLog.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-zinc-700 bg-[#121417] p-6 text-center">
                <p className="text-sm font-medium text-zinc-200">
                  No stored activity yet
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs text-zinc-400">
                  Complete a skill tree node, evaluate a GitHub project, confirm a certificate, or add coursework to record real activity—or preview starter demo records.
                </p>
                <button
                  type="button"
                  onClick={onLoadStarterDemoActivity}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Load Labeled Starter Demo Activity
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="h-32 w-full min-w-[320px]"
                    role="img"
                    aria-label="7-day activity over time chart"
                  >
                    <defs>
                      <linearGradient id="calm-charcoal-area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.02" />
                      </linearGradient>
                    </defs>
                    {[0.25, 0.5, 0.75, 1].map((frac) => {
                      const y = chartH - padY - frac * (chartH - padY * 2);
                      return (
                        <line
                          key={frac}
                          x1={padX}
                          y1={y}
                          x2={chartW - padX}
                          y2={y}
                          stroke="#27272a"
                          strokeDasharray="3 3"
                          strokeWidth="1"
                        />
                      );
                    })}
                    {areaPath && (
                      <path d={areaPath} fill="url(#calm-charcoal-area)" />
                    )}
                    {linePath && (
                      <path
                        d={linePath}
                        fill="none"
                        stroke="#cbd5e1"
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
                          fill={
                            pt.bucket.events === 0
                              ? "#52525b"
                              : pt.bucket.hasStarterDemo
                                ? "#fbbf24"
                                : "#34d399"
                          }
                        />
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
                  {series.map((b) => (
                    <div
                      key={b.date}
                      className={`rounded-md px-1 py-1 ${
                        b.events > 0
                          ? "bg-zinc-800 text-zinc-100"
                          : "text-zinc-500"
                      }`}
                    >
                      <div className="font-semibold">{b.label}</div>
                      <div className="text-zinc-400">
                        {b.events}ev · {b.hours}h
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Split: Next Action + Module Readiness Breakdown */}
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-[#17191c] p-5">
              <div>
                <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-300">
                  Next Action · {nextAction.badge}
                </span>
                <h3 className="mt-2.5 text-base font-semibold text-zinc-100">
                  {nextAction.title}
                </h3>
                <p className="mt-1 text-xs text-zinc-400">{nextAction.detail}</p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab(nextAction.targetTab)}
                className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-900 transition hover:bg-white"
              >
                {nextAction.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="rounded-xl border border-zinc-800 bg-[#17191c] p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-100">
                  Evidence & Recent Activity
                </h3>
                <span className="text-[11px] text-zinc-400">
                  {state.activityLog.length} total log{state.activityLog.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg border border-zinc-800 bg-[#121417] p-3">
                  <div className="text-zinc-400">Projects Passed</div>
                  <div className="mt-1 text-base font-bold text-zinc-100">
                    {state.projects.filter((p) => p.passed).length} / {state.projects.length}
                  </div>
                </div>
                <div className="rounded-lg border border-zinc-800 bg-[#121417] p-3">
                  <div className="text-zinc-400">Confirmed Certs</div>
                  <div className="mt-1 text-base font-bold text-zinc-100">
                    {state.certificates.filter((c) => c.status === "confirmed").length} /{" "}
                    {state.certificates.length}
                  </div>
                </div>
              </div>

              {state.activityLog.length > 0 && (
                <ul className="mt-3 space-y-1.5 text-xs">
                  {state.activityLog.slice(0, 3).map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[#121417] px-3 py-1.5 text-zinc-300"
                    >
                      <span className="truncate">
                        {ev.isStarterDemo ? "[Starter Demo] " : ""}
                        {ev.label}
                      </span>
                      <span className="shrink-0 text-[10px] text-zinc-500">
                        {ev.date}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
