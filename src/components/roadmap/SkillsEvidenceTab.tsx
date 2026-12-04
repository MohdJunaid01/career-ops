"use client";

import { Check, CircleDashed, Clock } from "lucide-react";
import type {
  CertificateEvidence,
  ProjectSubmission,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/domain-config";
import { computeSkillsMatrix } from "@/lib/workspace-extras";

interface SkillsEvidenceTabProps {
  profile: StudentProfile;
  roadmap: RoadmapPlan | null;
  projects: ProjectSubmission[];
  certificates: CertificateEvidence[];
}

export function SkillsEvidenceTab({
  profile,
  roadmap,
  projects,
  certificates,
}: SkillsEvidenceTabProps) {
  const skills = computeSkillsMatrix(profile, roadmap, projects, certificates);
  const verified = skills.filter((s) => s.status === "verified").length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-default)] pt-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Required Skills &amp; Evidence Matrix
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Skills become Verified via onboarding baseline, completed milestones, rubric-passing projects, or confirmed certificates.
          </p>
        </div>
        <span className="rounded-xl border border-[var(--border-default)] bg-[var(--accent-subtle)] px-3 py-1 text-xs font-semibold tabular-nums text-[var(--text-primary)]">
          {verified} / {skills.length} Verified
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {skills.map((item) => (
          <article
            key={item.skill}
            className={`rounded-xl border p-4 transition duration-200 ${
              item.status === "verified"
                ? "co-surface-panel border-[var(--border-default)]"
                : item.status === "in_progress"
                  ? "border-[var(--border-default)] bg-[var(--bg-elevated)]/50"
                  : "border-dashed border-[var(--border-default)] bg-[var(--bg-surface)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">{item.skill}</h4>
              <span
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 text-[11px] font-semibold ${
                  item.status === "verified"
                    ? "border border-[var(--accent-border)] bg-[var(--cta-bg)] text-[var(--cta-ink)]"
                    : item.status === "in_progress"
                      ? "border border-[var(--border-default)] bg-[var(--accent-subtle)] text-[var(--text-primary)]"
                      : "border border-dashed border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                }`}
              >
                {item.status === "verified" ? (
                  <Check className="h-3 w-3" />
                ) : item.status === "in_progress" ? (
                  <Clock className="h-3 w-3" />
                ) : (
                  <CircleDashed className="h-3 w-3" />
                )}
                {item.status === "verified"
                  ? "Verified"
                  : item.status === "in_progress"
                    ? "In Progress"
                    : "Pending Evidence"}
              </span>
            </div>

            <ul className="mt-2.5 space-y-1 text-xs text-[var(--text-secondary)]">
              {item.sources.map((src, idx) => (
                <li key={idx}>• {src}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
