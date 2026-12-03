"use client";

import { useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  ExternalLink,
  FolderGit2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import {
  FOCUS_RING,
  parseGitHubRepoUrl,
  resolveProfileDomain,
  type ProjectSubmission,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/domain-config";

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
  const inFlightRef = useRef(false);
  const lastSubmissionKeyRef = useRef<string | null>(null);

  if (!roadmap || milestones.length === 0) {
    return (
      <div className="rounded-xl border border-white/12 bg-[#050508] p-6 text-center text-sm text-white/65">
        Generate a roadmap first to link GitHub project submissions to milestones.
      </div>
    );
  }

  const selectedMilestone =
    milestones.find((m) => m.id === milestoneId) ?? milestones[0];

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inFlightRef.current) return;
    setErrorMsg(null);

    const normalizedUrl = repoUrl.trim().replace(/\/+$/, "");
    const trimmedSummary = summary.trim();
    if (!parseGitHubRepoUrl(normalizedUrl)) {
      setErrorMsg(
        "Enter a valid public GitHub repository URL like https://github.com/owner/repo. Link input alone never earns completion."
      );
      return;
    }
    if (trimmedSummary.length < 10) {
      setErrorMsg(
        "Write a brief deliverable summary (at least 10 characters) describing what you built and tested."
      );
      return;
    }

    const submissionKey = `${selectedMilestone.id}|${normalizedUrl}|${trimmedSummary}`;
    if (lastSubmissionKeyRef.current === submissionKey) {
      setErrorMsg(
        "This exact milestone, repository URL, and summary was just evaluated."
      );
      return;
    }

    inFlightRef.current = true;
    setIsEvaluating(true);
    try {
      const res = await fetch("/api/projects/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          milestoneId: selectedMilestone.id,
          milestoneTitle: selectedMilestone.title,
          milestoneDeliverable: selectedMilestone.deliverable,
          domain: resolveProfileDomain(profile.stage, profile.domain),
          repoUrl: normalizedUrl,
          summary: trimmedSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data?.error || "Could not evaluate project submission.");
        return;
      }
      lastSubmissionKeyRef.current = submissionKey;
      onProjectEvaluated(data as ProjectSubmission);
      setRepoUrl("");
      setSummary("");
    } catch {
      setErrorMsg("Network error while evaluating GitHub repository.");
    } finally {
      inFlightRef.current = false;
      setIsEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="co-surface-panel rounded-xl border border-white/12 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <FolderGit2 className="mt-0.5 h-5 w-5 shrink-0 text-white" />
          <div>
            <h3 className="text-base font-semibold text-white">
              Project Submission &amp; Rubric Evaluation
            </h3>
            <p className="mt-1 text-xs text-white/65">
              Submit a public GitHub repository URL linked to a milestone. Entering a link alone never earns completion—submissions are scored against a 4-criterion rubric (pass ≥ 70/100) using bounded public metadata only.
            </p>
          </div>
        </div>

        <form onSubmit={handleEvaluate} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-milestone"
                className="block text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                Linked Milestone
              </label>
              <select
                id="project-milestone"
                value={selectedMilestone.id}
                onChange={(e) => setMilestoneId(e.target.value)}
                className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white ${FOCUS_RING}`}
              >
                {milestones.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.weekRange}: {m.title}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-white/50">
                Expected deliverable: {selectedMilestone.deliverable}
              </p>
            </div>

            <div>
              <label
                htmlFor="project-repo-url"
                className="block text-xs font-semibold uppercase tracking-wider text-white/65"
              >
                Public GitHub Repository URL
              </label>
              <input
                id="project-repo-url"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 ${FOCUS_RING}`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="project-summary"
              className="block text-xs font-semibold uppercase tracking-wider text-white/65"
            >
              Deliverable Summary &amp; Verification Notes
            </label>
            <textarea
              id="project-summary"
              rows={3}
              maxLength={500}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Explain what you built, how it satisfies the milestone deliverable, and what tests/checks you ran..."
              className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-xs text-white placeholder:text-white/35 ${FOCUS_RING}`}
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-dashed border-white/45 bg-[#071329] px-4 py-2.5 text-xs text-white"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isEvaluating}
            className={`inline-flex items-center gap-2 rounded-xl border border-white/35 bg-[#0C2042] px-4 py-2 text-xs font-semibold text-white transition duration-200 hover:border-white/70 disabled:opacity-50 ${FOCUS_RING}`}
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
        <h4 className="text-sm font-semibold text-white">
          Evaluated Submissions ({projects.length})
        </h4>
        {projects.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/20 bg-[#050508] p-5 text-xs text-white/55">
            No project submissions yet. Submit a GitHub repository URL above to run the rubric evaluation.
          </p>
        ) : (
          projects.map((sub) => (
            <article
              key={sub.id}
              className={`rounded-xl border p-5 ${
                sub.passed
                  ? "co-focal-panel border-white/35"
                  : "border-dashed border-white/30 bg-[#050508]"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`rounded-xl px-2.5 py-0.5 font-bold tabular-nums ${
                        sub.passed
                          ? "border border-white bg-white text-black"
                          : "border border-dashed border-white/40 bg-black text-white"
                      }`}
                    >
                      {sub.passed ? "Rubric Passed" : "Needs Revision"} · {sub.totalScore}/100
                    </span>
                    <span className="rounded-xl border border-white/20 bg-black/60 px-2.5 py-0.5 font-medium text-white/80">
                      {sub.evaluationMode === "live-github"
                        ? "Live Public GitHub Metadata"
                        : "Demo Simulated Rubric"}
                    </span>
                  </div>
                  <h5 className="mt-2 text-sm font-semibold text-white">
                    {sub.milestoneTitle}
                  </h5>
                  <a
                    href={sub.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 text-xs font-medium text-white/80 underline hover:text-white ${FOCUS_RING}`}
                  >
                    {sub.repoUrl}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <span className="text-[11px] text-white/50">
                  {new Date(sub.evaluatedAt).toLocaleString()}
                </span>
              </div>

              <p className="mt-2 text-xs text-white/75">{sub.verdictNote}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {sub.criteria.map((c) => (
                  <div
                    key={c.name}
                    className="rounded-xl border border-white/12 bg-black/60 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-white">
                      <span>{c.name}</span>
                      <span className="tabular-nums">
                        {c.score}/{c.maxScore}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-white/60">{c.feedback}</p>
                  </div>
                ))}
              </div>
              {sub.passed && (
                <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                  <Check className="h-4 w-4" />
                  Linked milestone &amp; skills credited on Roadmap and Skills matrix.
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
