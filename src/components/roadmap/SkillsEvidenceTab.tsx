"use client";

import { CheckCircle2, Clock, CircleDashed } from "lucide-react";
import type {
  CertificateEvidence,
  ProjectSubmission,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/schemas";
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
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Required Skills & Evidence Matrix
          </h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Skills become <strong>Verified</strong> via onboarding baseline, completed milestones, rubric-passing GitHub projects, or confirmed certificates.
          </p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          {verified} / {skills.length} Verified
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {skills.map((item) => (
          <article
            key={item.skill}
            className={`rounded-2xl border p-4 ${
              item.status === "verified"
                ? "border-emerald-200 bg-emerald-50/40"
                : item.status === "in_progress"
                  ? "border-teal-200 bg-white"
                  : "border-slate-200 bg-white"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-slate-900">
                {item.skill}
              </h4>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  item.status === "verified"
                    ? "bg-emerald-100 text-emerald-900"
                    : item.status === "in_progress"
                      ? "bg-teal-100 text-teal-900"
                      : "bg-slate-100 text-slate-700"
                }`}
              >
                {item.status === "verified" ? (
                  <CheckCircle2 className="h-3 w-3" />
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

            <ul className="mt-2 space-y-1 text-xs text-slate-600">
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
