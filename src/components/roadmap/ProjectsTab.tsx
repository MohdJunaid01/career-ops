"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  FolderGit2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  GITHUB_REPO_URL_REGEX,
  type ProjectSubmission,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/schemas";

interface ProjectsTabProps {
  profile: StudentProfile;
  roadmap: RoadmapPlan | null;
  projects: ProjectSubmission[];
  onProjectEvaluated: (submission: ProjectSubmission) => void;
}

export function ProjectsTab({
  profile,
  roadmap,
  projects,
  onProjectEvaluated,
}: ProjectsTabProps) {
  const milestones = roadmap?.milestones ?? [];
  const [milestoneId, setMilestoneId] = useState<string>(
    milestones.find((m) => m.status !== "completed")?.id ?? milestones[0]?.id ?? ""
  );
  const [repoUrl, setRepoUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!roadmap || milestones.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
        Generate a roadmap first to link GitHub project submissions to milestones.
      </div>
    );
  }

  const selectedMilestone =
    milestones.find((m) => m.id === milestoneId) ?? milestones[0];

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedUrl = repoUrl.trim();
    if (!GITHUB_REPO_URL_REGEX.test(trimmedUrl)) {
      setErrorMsg(
        "Enter a valid public GitHub repository URL like https://github.com/owner/repo. Typing a link alone never earns completion."
      );
      return;
    }
    if (summary.trim().length < 10) {
      setErrorMsg(
        "Write a brief deliverable summary (at least 10 characters) describing what you built and tested."
      );
      return;
    }

    setIsEvaluating(true);
    try {
      const res = await fetch("/api/projects/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          milestoneId: selectedMilestone.id,
          milestoneTitle: selectedMilestone.title,
          milestoneDeliverable: selectedMilestone.deliverable,
          domain: profile.domain ?? "Engineering",
          repoUrl: trimmedUrl,
          summary: summary.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Could not evaluate project submission.");
        return;
      }
      onProjectEvaluated(data as ProjectSubmission);
      setRepoUrl("");
      setSummary("");
    } catch {
      setErrorMsg("Network error while evaluating GitHub repository.");
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <FolderGit2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Project Submission & Rubric Evaluation
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Submit a public GitHub repository URL linked to a milestone. Entering a link alone never earns completion—every submission is scored against a 4-criterion rubric (pass ≥ 70/100) using bounded public metadata only (no repository code execution or agent tools).
            </p>
          </div>
        </div>

        <form onSubmit={handleEvaluate} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-milestone"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Linked Milestone
              </label>
              <select
                id="project-milestone"
                value={selectedMilestone.id}
                onChange={(e) => setMilestoneId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.weekRange}: {m.title}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500">
                Expected deliverable: {selectedMilestone.deliverable}
              </p>
            </div>

            <div>
              <label
                htmlFor="project-repo-url"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
              >
                Public GitHub Repository URL
              </label>
              <input
                id="project-repo-url"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="project-summary"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Deliverable Summary & Verification Notes
            </label>
            <textarea
              id="project-summary"
              rows={3}
              maxLength={500}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain what you built, how it satisfies the milestone deliverable, and what tests/checks you ran..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isEvaluating}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {isEvaluating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Evaluating Rubric...
              </>
            ) : (
              <>
                <ShieldCheck className="h-3.5 w-3.5" />
                Evaluate Project Against Rubric
              </>
            )}
          </button>
        </form>
      </div>

      {/* Evaluated Submissions */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900">
          Evaluated Submissions ({projects.length})
        </h4>
        {projects.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-xs text-slate-500">
            No project submissions yet. Submit a GitHub repository URL above to run the rubric evaluation.
          </p>
        ) : (
          projects.map((sub) => (
            <article
              key={sub.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                sub.passed
                  ? "border-emerald-200 bg-emerald-50/30"
                  : "border-amber-200 bg-amber-50/30"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-bold ${
                        sub.passed
                          ? "bg-emerald-100 text-emerald-900"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {sub.passed ? "Rubric Passed" : "Needs Revision"} · {sub.totalScore}/100
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                      {sub.evaluationMode === "live-github"
                        ? "Live Public GitHub Metadata"
                        : "Demo Simulated Rubric"}
                    </span>
                  </div>
                  <h5 className="mt-2 text-sm font-semibold text-slate-900">
                    {sub.milestoneTitle}
                  </h5>
                  <a
                    href={sub.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 underline"
                  >
                    {sub.repoUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <span className="text-[11px] text-slate-500">
                  {new Date(sub.evaluatedAt).toLocaleString()}
                </span>
              </div>

              <p className="mt-2 text-xs text-slate-700">{sub.verdictNote}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {sub.criteria.map((c) => (
                  <div
                    key={c.name}
                    className="rounded-xl border border-slate-200 bg-white p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-900">
                      <span>{c.name}</span>
                      <span>
                        {c.score}/{c.maxScore}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-600">{c.feedback}</p>
                  </div>
                ))}
              </div>
              {sub.passed && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Linked milestone & skills credited on Roadmap and Skills matrix.
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
