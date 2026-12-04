"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CalendarClock, Check } from "lucide-react";
import type { PersistedWorkspaceState } from "@/lib/workspace-state";
import { getWeeklyTasks, studyWeek } from "@/lib/weekly-plan";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const weekDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function WeeklyPanel({
  state,
  onComplete,
  onReview,
  onApprove,
  onDecline,
  onRoadmap,
}: {
  state: PersistedWorkspaceState;
  onComplete: (id: string, week: string) => void;
  onReview: (hours: number, reason: string) => void;
  onApprove: () => void;
  onDecline: () => void;
  onRoadmap: (milestoneId: string) => void;
}) {
  const [hours, setHours] = useState(state.roadmap?.weeklyHours ?? 6);
  const [load, setLoad] = useState("Regular coursework");
  const [showCheckIn, setShowCheckIn] = useState(Boolean(state.pendingRevision));
  const [notice, setNotice] = useState("");
  const reviewButton = useRef<HTMLButtonElement>(null);
  const proposalRegion = useRef<HTMLElement>(null);
  const revision = state.pendingRevision;

  useEffect(() => {
    if (revision) proposalRegion.current?.focus();
  }, [revision]);

  if (!state.roadmap) return null;

  const week = studyWeek(new Date());
  const progress = state.taskProgress ?? {};
  const tasks = getWeeklyTasks(state.roadmap, progress, week);
  const upcoming = tasks.filter((task) => !progress[task.id]);
  const next = upcoming[0];
  const completed = tasks.filter((task) => progress[task.id]);
  const budget = state.roadmap.weeklyHours;
  const used = Object.values(progress).filter((date) => date === week).length;
  const remaining = Math.max(0, budget - used);
  const planned = upcoming.reduce((sum, task) => sum + task.hours, 0);
  const open = Math.max(0, remaining - planned);

  const proposedIds =
    revision &&
    new Set(
      getWeeklyTasks(
        { ...state.roadmap, weeklyHours: revision.newWeeklyHours },
        progress,
        week
      ).map((task) => task.id)
    );
  const deferred = proposedIds
    ? tasks.filter((task) => !progress[task.id] && !proposedIds.has(task.id))
    : [];
  const kept = proposedIds
    ? tasks.filter((task) => !progress[task.id] && proposedIds.has(task.id))
    : [];

  return (
    <section aria-labelledby="this-week" className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Week of{" "}
            <time dateTime={week}>{weekDateFormatter.format(new Date(week))}</time>
          </p>
          <h1
            id="this-week"
            className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl"
          >
            This Week
          </h1>
        </div>
        <Button
          size="sm"
          variant="secondary"
          aria-expanded={showCheckIn}
          aria-controls="weekly-check-in"
          onClick={() => setShowCheckIn(!showCheckIn)}
        >
          <CalendarClock className="h-3.5 w-3.5" />
          Check in
        </Button>
      </header>

      {/* Weekly Budget & Next Task Sheet */}
      <Card>
        <CardContent className="grid gap-6 p-5 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:items-center">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Study Hours Budget
              </h2>
              <p
                role="status"
                className="font-mono text-xs tabular-nums text-[var(--text-secondary)]"
              >
                {remaining}h remaining of {budget}h
              </p>
            </div>
            <div className="mt-2 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>0h</span>
              <span>{budget}h</span>
            </div>
            <div
              role="img"
              aria-label={`${budget} hour budget. ${used} hours logged, ${planned} hours planned, ${open} hours open.`}
              className="mt-1.5 flex h-10 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)]"
            >
              {used > 0 && (
                <span
                  aria-hidden="true"
                  style={{ flex: Math.min(budget, used) }}
                  className="flex items-center justify-center border-r border-[var(--border-subtle)] bg-[var(--cta-bg)] font-mono text-xs font-semibold text-[var(--cta-ink)]"
                >
                  {budget <= 20 && <Check className="h-4 w-4" />}
                </span>
              )}
              {upcoming.map((task, index) => (
                <span
                  key={task.id}
                  aria-hidden="true"
                  style={{ flex: task.hours }}
                  title={`${task.title} · ${task.hours}h`}
                  className={`flex items-center justify-center border-r border-[var(--border-subtle)] font-mono text-xs last:border-r-0 ${
                    index === 0
                      ? "bg-[var(--accent)] font-semibold text-white"
                      : "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                  }`}
                >
                  {budget <= 20 && completed.length + index + 1}
                </span>
              ))}
              {open > 0 && (
                <span
                  aria-hidden="true"
                  style={{ flex: open }}
                  className="flex items-center justify-center bg-[var(--bg-canvas)] font-mono text-[11px] text-[var(--text-muted)]"
                />
              )}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
              <li className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--cta-bg)]" />
                {used}h logged
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[var(--accent)]" />
                {planned}h planned
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs border border-[var(--border-default)] bg-[var(--bg-canvas)]" />
                {open}h open
              </li>
            </ul>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            {next ? (
              <>
                <Badge variant="accent">Next Task · {next.hours}h</Badge>
                <h2 className="mt-2 text-lg font-semibold leading-snug text-[var(--text-primary)]">
                  {next.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {next.doneWhen}
                </p>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => onComplete(next.id, week)}
                >
                  <Check className="h-3.5 w-3.5" />
                  Mark task complete
                </Button>
              </>
            ) : (
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {remaining
                  ? "No available tasks this week"
                  : "Weekly study time logged"}
              </h2>
            )}
          </div>
        </CardContent>
      </Card>

      {notice && (
        <p role="status" className="text-xs font-medium text-[var(--accent-bright)]">
          {notice}
        </p>
      )}

      {showCheckIn && (
        <Card id="weekly-check-in" className="border-[var(--accent-border)] p-5">
          {!revision ? (
            <form
              className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]"
              onSubmit={(event) => {
                event.preventDefault();
                setNotice("");
                onReview(hours, load);
              }}
            >
              <h2 className="col-span-full text-base font-semibold text-[var(--text-primary)]">
                Weekly check-in
              </h2>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Available hours
                <input
                  className="mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
                  type="number"
                  min={2}
                  max={50}
                  required
                  value={Number.isNaN(hours) ? "" : hours}
                  onChange={(event) => setHours(event.target.valueAsNumber)}
                />
              </label>
              <label className="text-xs font-medium text-[var(--text-secondary)]">
                Exam load
                <select
                  className="mt-1 w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  value={load}
                  onChange={(event) => setLoad(event.target.value)}
                >
                  <option>Regular coursework</option>
                  <option>Exam preparation</option>
                  <option>Exam week</option>
                </select>
              </label>
              <Button ref={reviewButton} className="col-span-2 sm:col-span-1" type="submit">
                Review changes
              </Button>
            </form>
          ) : (
            <section
              ref={proposalRegion}
              tabIndex={-1}
              aria-label="Proposed weekly revision"
              className="space-y-4 outline-none"
            >
              <div>
                <Badge variant="warning">Pending Approval</Badge>
                <h2 className="mt-2 font-mono text-xl font-semibold tabular-nums text-[var(--text-primary)]">
                  {revision.previousWeeklyHours}h to {revision.newWeeklyHours}h this week
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {revision.newWeeklyHours < revision.previousWeeklyHours
                    ? "With less study time, later tasks move to a future week."
                    : "Upcoming tasks are scheduled around your updated study time."}{" "}
                  {revision.rationale}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Stays this week
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-secondary)]">
                    {completed.map((task) => (
                      <li key={task.id}>
                        {task.title}{" "}
                        <span className="text-[var(--status-success)]">· complete</span>
                      </li>
                    ))}
                    {kept.map((task) => (
                      <li key={task.id}>{task.title}</li>
                    ))}
                    {!completed.length && !kept.length && (
                      <li>No tasks stay this week</li>
                    )}
                  </ul>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <h3 className="text-xs font-semibold text-[var(--text-primary)]">
                    Moves out of this week
                  </h3>
                  <ul className="mt-1.5 space-y-1 text-xs text-[var(--text-secondary)]">
                    {deferred.map((task) => (
                      <li key={task.id}>{task.title}</li>
                    ))}
                    {!deferred.length && <li>No tasks move out</li>}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => {
                    onDecline();
                    setNotice(
                      `Current plan kept at ${revision.previousWeeklyHours}h per week.`
                    );
                    requestAnimationFrame(() => reviewButton.current?.focus());
                  }}
                >
                  Keep current plan
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onApprove();
                    setHours(revision.newWeeklyHours);
                    setNotice(
                      `Changes applied. Your plan is now ${revision.newWeeklyHours}h per week.`
                    );
                    requestAnimationFrame(() => reviewButton.current?.focus());
                  }}
                >
                  Apply changes
                </Button>
              </div>

              <details className="text-xs text-[var(--text-secondary)]">
                <summary className="cursor-pointer font-medium">
                  Milestone date changes
                </summary>
                <ul className="mt-2 space-y-1">
                  {revision.changesSummary.map((change) => (
                    <li key={change.milestoneId}>
                      {change.title} · {change.note}
                    </li>
                  ))}
                </ul>
              </details>
            </section>
          )}
        </Card>
      )}

      {tasks.length > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                Weekly checklist
              </h2>
              {next && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-bright)] hover:underline"
                  onClick={() => onRoadmap(next.milestoneId)}
                >
                  Roadmap milestone
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <ol className="mt-3 divide-y divide-[var(--border-subtle)]">
              {tasks.map((task, index) => (
                <li
                  key={task.id}
                  className="py-2.5"
                  aria-current={task.id === next?.id ? "step" : undefined}
                >
                  <label className="grid min-h-11 cursor-pointer grid-cols-[1.25rem_1.25rem_minmax(0,1fr)_auto] items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="pt-0.5 font-mono text-xs tabular-nums text-[var(--text-muted)]"
                    >
                      {index + 1}
                    </span>
                    <input
                      type="checkbox"
                      className="mt-1 size-4 accent-[var(--accent)]"
                      checked={Boolean(progress[task.id])}
                      onChange={() => onComplete(task.id, week)}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm font-medium ${
                          progress[task.id]
                            ? "text-[var(--text-muted)] line-through"
                            : "text-[var(--text-primary)]"
                        }`}
                      >
                        {task.title}
                      </span>
                      <span className="block text-xs leading-snug text-[var(--text-secondary)]">
                        {task.doneWhen}
                      </span>
                    </span>
                    <span className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                      {task.hours}h
                    </span>
                  </label>
                  {task.source && (
                    <a
                      className="ml-10 mt-1 inline-flex items-center gap-1 text-xs text-[var(--accent-bright)] underline underline-offset-4"
                      href={task.source}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Preparation resource
                      <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
