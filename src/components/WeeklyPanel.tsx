"use client";

import { useEffect, useRef, useState } from "react";
import type { PersistedWorkspaceState } from "@/lib/workspace-state";
import { getWeeklyTasks, studyWeek } from "@/lib/weekly-plan";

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
  const reviewButton = useRef<HTMLButtonElement>(null);
  const proposalRegion = useRef<HTMLDivElement>(null);
  const revision = state.pendingRevision;
  useEffect(() => {
    if (revision) proposalRegion.current?.focus();
  }, [revision]);
  if (!state.roadmap) return null;
  const week = studyWeek(new Date());
  const progress = state.taskProgress ?? {};
  const tasks = getWeeklyTasks(state.roadmap, progress, week);
  const used = Object.values(progress).filter((date) => date === week).length;
  const remaining = Math.max(0, state.roadmap.weeklyHours - used);
  const proposedIds = revision && new Set(getWeeklyTasks(
    { ...state.roadmap, weeklyHours: revision.newWeeklyHours }, progress, week,
  ).map((task) => task.id));
  const deferred = proposedIds ? tasks.filter((task) => !progress[task.id] && !proposedIds.has(task.id)) : [];

  return (
    <section aria-labelledby="this-week" className="rounded-2xl border border-white/20 bg-[#071329] p-4 sm:p-7">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="text-xs text-white/75">Week of <time dateTime={week}>{week}</time></p>
          <h2 id="this-week" className="text-3xl font-semibold text-white">This Week</h2>
        </div>
        <p role="status" className="text-sm text-white">{remaining}h remaining of {state.roadmap.weeklyHours}h · {used}h logged</p>
      </header>
      {tasks.length ? (
        <ol className="mt-4 divide-y divide-white/15">
          {tasks.map((task) => (
            <li key={task.id} className="py-3">
              <label className="flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" className="mt-1 size-5 shrink-0" checked={Boolean(progress[task.id])}
                  onChange={() => onComplete(task.id, week)} />
                <span>
                  <span className="block font-semibold text-white">{task.title} · {task.hours}h</span>
                  <span className="block text-sm text-white/80">{task.doneWhen}</span>
                </span>
              </label>
              <div className="ml-8 flex flex-wrap gap-x-4 text-sm">
                <button type="button" className="text-white/80 underline" onClick={() => onRoadmap(task.milestoneId)}>{task.milestoneTitle}</button>
                {task.source && <a className="text-white underline" href={task.source}>Official preparation resource</a>}
              </div>
            </li>
          ))}
        </ol>
      ) : <p className="mt-4 text-white/80">{remaining ? "No eligible tasks remain." : "Your study time is logged for this week."}</p>}
      <form className="mt-4 grid gap-3 border-t border-white/20 pt-4 sm:grid-cols-3 sm:items-end"
        onSubmit={(event) => { event.preventDefault(); onReview(hours, load); }}>
        <h3 className="text-xl font-semibold text-white sm:col-span-3">Weekly check-in</h3>
        <label className="grid gap-1 text-sm text-white">Available hours
          <input className="min-h-11 rounded border border-white/30 bg-black px-3" type="number" min={2} max={50}
            required value={Number.isNaN(hours) ? "" : hours} onChange={(event) => setHours(event.target.valueAsNumber)} />
        </label>
        <label className="grid gap-1 text-sm text-white">Exam load
          <select className="min-h-11 rounded border border-white/30 bg-black px-3" value={load} onChange={(event) => setLoad(event.target.value)}>
            <option>Regular coursework</option><option>Exam preparation</option><option>Exam week</option>
          </select>
        </label>
        <button ref={reviewButton} className="min-h-11 rounded bg-white px-3 font-semibold text-black" type="submit">Review changes</button>
      </form>
      {revision && (
        <div ref={proposalRegion} tabIndex={-1} role="region" aria-label="Proposed weekly revision" className="mt-4 rounded border border-white/35 p-4 text-white">
          <h3 className="font-semibold">{revision.previousWeeklyHours}h → {revision.newWeeklyHours}h per week</h3>
          <p role="status" className="mt-1 text-sm">{revision.rationale} {revision.timelineImpact}</p>
          {deferred.length > 0 && <p className="mt-2 text-sm">Moves out of this week: {deferred.map((task) => task.title).join(", ")}.</p>}
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" className="min-h-11 rounded bg-white px-4 font-semibold text-black" onClick={() => {
              onApprove();
              reviewButton.current?.focus();
            }}>Approve revision</button>
            <button type="button" className="min-h-11 rounded border border-white/35 px-4" onClick={() => {
              onDecline();
              reviewButton.current?.focus();
            }}>Keep accepted plan</button>
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer">Milestone date changes</summary>
            <ul className="mt-2 space-y-2">
              {revision.changesSummary.map((change) => <li key={change.milestoneId}>{change.title} · {change.note}</li>)}
            </ul>
          </details>
        </div>
      )}
    </section>
  );
}
