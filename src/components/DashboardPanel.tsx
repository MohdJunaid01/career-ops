import { computeRoadmapProgress, type PersistedWorkspaceState } from "@/lib/workspace-state";
import { computeCourseworkSummary } from "@/lib/workspace-extras";

export function DashboardPanel({ state }: { state: PersistedWorkspaceState }) {
  const progress = computeRoadmapProgress(state.roadmap);
  const coursework = computeCourseworkSummary(state.courses);
  const entries = state.activityLog.filter((entry) => !entry.isStarterDemo).slice(0, 4);
  const sampleEntries = state.activityLog.filter((entry) => entry.isStarterDemo).slice(0, 4);
  const completedTasks = Object.keys(state.taskProgress ?? {}).length;
  if (!completedTasks && !progress.completedMilestones && !coursework.courseCount && !entries.length && !sampleEntries.length) return null;

  return (
    <section aria-labelledby="progress-title" className="border-t border-white/15 pt-5">
      <h2 id="progress-title" className="text-xl font-semibold">Progress</h2>
      <div className="mt-3 flex flex-wrap gap-x-10 gap-y-4">
        {completedTasks > 0 && <div><strong className="block text-lg">{completedTasks}</strong><span className="text-sm text-white/70">Tasks completed on this path</span></div>}
        {progress.completedMilestones > 0 && (
          <div>
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 40 40" className="size-11 -rotate-90" aria-hidden="true">
                <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
                <circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="3" pathLength="100" strokeDasharray={`${progress.percentComplete} 100`} />
              </svg>
              <div><strong className="block text-lg">{progress.percentComplete}%</strong><span className="text-sm text-white/70">{progress.completedMilestones} of {progress.totalMilestones} milestones</span></div>
            </div>
          </div>
        )}
        {coursework.courseCount > 0 && <div><strong className="block text-lg">{coursework.gpa.toFixed(2)} / 4.00</strong><span className="text-sm text-white/70">Coursework GPA</span></div>}
      </div>
      {entries.length + sampleEntries.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold">Recent activity</h3>
          <ul className="mt-1 divide-y divide-white/10 text-sm text-white/75">
            {[...entries, ...sampleEntries].map((entry) => <li key={entry.id} className="py-2">{entry.isStarterDemo && <strong>Sample · </strong>}{entry.label}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
