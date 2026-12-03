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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/12 bg-[#050508] p-5">
        <div>
          <h3 className="text-base font-semibold text-white">
            Required Skills &amp; Evidence Matrix
          </h3>
          <p className="mt-0.5 text-xs text-white/60">
            Skills become Verified via onboarding baseline, completed milestones, rubric-passing projects, or confirmed certificates.
          </p>
        </div>
        <span className="rounded-xl border border-white/30 bg-[#0C2042] px-3 py-1 text-xs font-semibold tabular-nums text-white">
          {verified} / {skills.length} Verified
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {skills.map((item) => (
          <article
            key={item.skill}
            className={`rounded-xl border p-4 transition duration-200 ${
              item.status === "verified"
                ? "co-surface-panel border-white/30"
                : item.status === "in_progress"
                  ? "border-white/20 bg-[#071329]/50"
                  : "border-dashed border-white/20 bg-[#050508]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">{item.skill}</h4>
              <span
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 text-[11px] font-semibold ${
                  item.status === "verified"
                    ? "border border-white bg-white text-black"
                    : item.status === "in_progress"
                      ? "border border-white/40 bg-[#0C2042] text-white"
                      : "border border-dashed border-white/30 bg-black text-white/65"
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

            <ul className="mt-2.5 space-y-1 text-xs text-white/70">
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
