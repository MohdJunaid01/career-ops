"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Clock3 } from "lucide-react";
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
  const next = tasks.find((task) => !progress[task.id]);
  const used = Object.values(progress).filter((date) => date === week).length;
  const remaining = Math.max(0, state.roadmap.weeklyHours - used);
  const proposedIds = revision && new Set(getWeeklyTasks(
    { ...state.roadmap, weeklyHours: revision.newWeeklyHours }, progress, week,
  ).map((task) => task.id));
  const deferred = proposedIds ? tasks.filter((task) => !progress[task.id] && !proposedIds.has(task.id)) : [];
  const kept = proposedIds ? tasks.filter((task) => !progress[task.id] && proposedIds.has(task.id)) : [];

  return (
    <section aria-labelledby="this-week" className="co-enter">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <p className="mb-2 text-xs text-white/65">Week of <time dateTime={week}>{new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(week))}</time></p>
          <h1 id="this-week" className="co-heading">This Week</h1>
        </div>
        <button aria-expanded={showCheckIn} aria-controls="weekly-check-in" type="button"
          className="co-quiet border border-white/25" onClick={() => setShowCheckIn(!showCheckIn)}>Check in</button>
      </header>

      <div className="co-focal-panel rounded-2xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/85">
          <p role="status" className="flex items-center gap-2 font-medium"><Clock3 size={16} aria-hidden="true" /> {remaining}h remaining of {state.roadmap.weeklyHours}h</p>
          {used > 0 && <span>{used}h logged</span>}
        </div>
        {next ? (
          <>
            <h2 className="mt-3 text-[clamp(1.5rem,4vw,2.6rem)] font-semibold leading-tight tracking-tight">{next.title}</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/80">{next.hours}h · {next.doneWhen}</p>
            <button type="button" className="co-primary mt-4" onClick={() => onComplete(next.id, week)}><Check size={16} /> Mark task complete</button>
          </>
        ) : <h2 className="mt-3 text-xl font-semibold">{remaining ? "No available tasks this week" : "Weekly study time logged"}</h2>}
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
              <h2 className="text-2xl font-semibold tracking-tight">{revision.previousWeeklyHours}h to {revision.newWeeklyHours}h this week</h2>
              <p className="mt-1 text-sm text-white/75">
                {revision.newWeeklyHours < revision.previousWeeklyHours
                  ? "With less study time, later tasks move to a future week."
                  : "Upcoming tasks are scheduled around your updated study time."} {revision.rationale}
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <h3 className="text-sm font-semibold">Stays this week</h3>
                  <p className="mt-1 text-sm text-white/75">{used}h already logged stays complete. {kept.length ? kept.map((task) => task.title).join("; ") + "." : "No remaining tasks fit this week."}</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Moves out of this week</h3>
                  <p className="mt-1 text-sm text-white/75">{deferred.length ? deferred.map((task) => task.title).join("; ") + "." : "No tasks move out."}</p>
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
            {tasks.map((task) => (
              <li key={task.id} className="py-2.5">
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 shrink-0" checked={Boolean(progress[task.id])} onChange={() => onComplete(task.id, week)} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{task.title}</span>
                    <span className="block text-sm leading-snug text-white/70">{task.doneWhen}</span>
                  </span>
                  <span className="shrink-0 text-sm text-white/70">{task.hours}h</span>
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
