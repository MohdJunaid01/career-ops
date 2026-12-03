"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import type { PersistedWorkspaceState } from "@/lib/workspace-state";
import { getWeeklyTasks, studyWeek } from "@/lib/weekly-plan";

const weekDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function WeeklyPanel({ state, onComplete, onReview, onApprove, onDecline, onRoadmap }: {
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
  const proposedIds = revision && new Set(getWeeklyTasks(
    { ...state.roadmap, weeklyHours: revision.newWeeklyHours }, progress, week,
  ).map((task) => task.id));
  const deferred = proposedIds ? tasks.filter((task) => !progress[task.id] && !proposedIds.has(task.id)) : [];
  const kept = proposedIds ? tasks.filter((task) => !progress[task.id] && proposedIds.has(task.id)) : [];

  return (
    <section aria-labelledby="this-week" className="co-enter">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <p className="mb-2 text-xs text-white/65">Week of <time dateTime={week}>{weekDateFormatter.format(new Date(week))}</time></p>
          <h1 id="this-week" className="co-heading">This Week</h1>
        </div>
        <button aria-expanded={showCheckIn} aria-controls="weekly-check-in" type="button"
          className="co-quiet border border-white/25" onClick={() => setShowCheckIn(!showCheckIn)}>Check in</button>
      </header>

      <div className="co-week-sheet">
        <div className="co-week-budget">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-medium">Study hours</h2>
            <p role="status" className="text-sm tabular-nums text-white/80">{remaining}h remaining of {budget}h</p>
          </div>
          <div className="co-week-scale" aria-hidden="true">
            <span>0h</span><span>{budget}h</span>
          </div>
          <div
            role="img"
            aria-label={`${budget} hour budget. ${used} hours logged, ${planned} hours planned, ${open} hours open.`}
            className="co-week-track"
          >
            {used > 0 && <span aria-hidden="true" className="co-week-slot co-week-slot-logged" style={{ flex: Math.min(budget, used) }}>
              {budget <= 20 && <Check size={16} strokeWidth={1.5} />}
            </span>}
            {upcoming.map((task, index) => (
              <span key={task.id} aria-hidden="true" className="co-week-slot co-week-slot-task" data-next={index === 0}
                style={{ flex: task.hours }} title={`${task.title} · ${task.hours}h`}>{budget <= 20 && completed.length + index + 1}</span>
            ))}
            {open > 0 && <span aria-hidden="true" className="co-week-slot co-week-slot-open" style={{ flex: open }} />}
          </div>
          <ul className="co-week-key" aria-label="Hours breakdown">
            <li><span className="co-week-mark co-week-slot-logged" aria-hidden="true" />{used}h logged</li>
            <li><span className="co-week-mark co-week-slot-task" aria-hidden="true" />{planned}h planned</li>
            <li><span className="co-week-mark co-week-slot-open" aria-hidden="true" />{open}h open</li>
          </ul>
        </div>
        <div className="co-week-next">
          {next ? (
            <>
              <p className="text-sm text-white/65">Next task · {next.hours}h</p>
              <h2 className="mt-1 text-xl font-medium leading-tight sm:text-2xl">{next.title}</h2>
              <button type="button" className="co-primary mt-3" onClick={() => onComplete(next.id, week)}><Check size={16} strokeWidth={1.5} /> Mark task complete</button>
            </>
          ) : <h2 className="text-xl font-medium">{remaining ? "No available tasks this week" : "Weekly study time logged"}</h2>}
        </div>
      </div>
      {notice && <p role="status" className="mt-3 text-sm text-white/85">{notice}</p>}

      {showCheckIn && (
        <div id="weekly-check-in" className="co-enter mt-5 border-y border-white/15 py-4">
          {!revision ? (
            <form className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]" onSubmit={(event) => {
              event.preventDefault();
              setNotice("");
              onReview(hours, load);
            }}>
              <h2 className="col-span-full text-xl font-semibold">Weekly check-in</h2>
              <label className="text-sm">Available hours<input className="co-input mt-1" type="number" min={2} max={50} required value={Number.isNaN(hours) ? "" : hours} onChange={(event) => setHours(event.target.valueAsNumber)} /></label>
              <label className="text-sm">Exam load<select className="co-input mt-1" value={load} onChange={(event) => setLoad(event.target.value)}>
                <option>Regular coursework</option><option>Exam preparation</option><option>Exam week</option>
              </select></label>
              <button ref={reviewButton} className="co-primary col-span-2 sm:col-span-1" type="submit">Review changes</button>
            </form>
          ) : (
            <section ref={proposalRegion} tabIndex={-1} aria-label="Proposed weekly revision" className="outline-none">
              <h2 className="text-2xl font-medium tabular-nums">{revision.previousWeeklyHours}h to {revision.newWeeklyHours}h this week</h2>
              <p className="mt-1 text-sm text-white/75">
                {revision.newWeeklyHours < revision.previousWeeklyHours
                  ? "With less study time, later tasks move to a future week."
                  : "Upcoming tasks are scheduled around your updated study time."} {revision.rationale}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold">Stays this week</h3>
                  <ul className="mt-1 space-y-1 text-sm text-white/75">
                    {completed.map((task) => <li key={task.id}>{task.title} <span className="text-white/60">· complete</span></li>)}
                    {kept.map((task) => <li key={task.id}>{task.title}</li>)}
                    {!completed.length && !kept.length && <li>No tasks stay this week</li>}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Moves out of this week</h3>
                  <ul className="mt-1 space-y-1 text-sm text-white/75">
                    {deferred.map((task) => <li key={task.id}>{task.title}</li>)}
                    {!deferred.length && <li>No tasks move out</li>}
                  </ul>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:flex">
                <button type="button" className="co-quiet border border-white/35" onClick={() => {
                  onDecline();
                  setNotice(`Current plan kept at ${revision.previousWeeklyHours}h per week.`);
                  requestAnimationFrame(() => reviewButton.current?.focus());
                }}>Keep current plan</button>
                <button type="button" className="co-primary" onClick={() => {
                  onApprove();
                  setHours(revision.newWeeklyHours);
                  setNotice(`Changes applied. Your plan is now ${revision.newWeeklyHours}h per week.`);
                  requestAnimationFrame(() => reviewButton.current?.focus());
                }}>Apply changes</button>
              </div>
              <details className="mt-3 text-sm text-white/75">
                <summary className="cursor-pointer">Milestone date changes</summary>
                <ul className="mt-2 space-y-1">{revision.changesSummary.map((change) => <li key={change.milestoneId}>{change.title} · {change.note}</li>)}</ul>
              </details>
            </section>
          )}
        </div>
      )}

      {tasks.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold">Weekly checklist</h2>
          <ol className="mt-2 divide-y divide-white/12">
            {tasks.map((task, index) => (
              <li key={task.id} className="py-2" aria-current={task.id === next?.id ? "step" : undefined}>
                <label className="grid min-h-11 cursor-pointer grid-cols-[1rem_1rem_minmax(0,1fr)_auto] items-start gap-2">
                  <span aria-hidden="true" className="text-xs tabular-nums text-white/60">{index + 1}</span>
                  <input type="checkbox" className="mt-1 size-4" checked={Boolean(progress[task.id])} onChange={() => onComplete(task.id, week)} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{task.title}</span>
                    <span className="block text-sm leading-snug text-white/70">{task.doneWhen}</span>
                  </span>
                  <span className="text-sm tabular-nums text-white/70">{task.hours}h</span>
                </label>
                {task.source && <a className="ml-7 mt-1 inline-flex items-center gap-1 text-xs text-white/80 underline" href={task.source}>Preparation resource <ArrowUpRight size={13} /></a>}
              </li>
            ))}
          </ol>
          {next && <button type="button" className="co-quiet mt-2 px-0! text-white/75" onClick={() => onRoadmap(next.milestoneId)}>
            Roadmap milestone <ArrowUpRight size={15} />
          </button>}
        </div>
      )}
    </section>
  );
}
