"use client";

import { useState } from "react";
import {
  AlertCircle,
  Award,
  Check,
  ExternalLink,
  FileCheck2,
  Upload,
  X,
} from "lucide-react";
import type { CertificateEvidence, StudentProfile } from "@/lib/schemas";
import {
  CERTIFICATION_OPTIONS,
  validateCertificateAttachment,
} from "@/lib/workspace-extras";

interface CertificationsTabProps {
  profile: StudentProfile;
  certificates: CertificateEvidence[];
  onAttachCertificate: (cert: CertificateEvidence) => void;
  onReviewCertificate: (
    certId: string,
    decision: "confirmed" | "rejected",
    note?: string
  ) => void;
}

export function CertificationsTab({
  profile,
  certificates,
  onAttachCertificate,
  onReviewCertificate,
}: CertificationsTabProps) {
  const profileDomain = profile.domain ?? "Engineering";
  const relevantOptions = CERTIFICATION_OPTIONS.filter(
    (opt) => profileDomain === "Exploring" || opt.domain === profileDomain
  );
  const displayOptions =
    relevantOptions.length > 0 ? relevantOptions : CERTIFICATION_OPTIONS;

  const [selectedOptionId, setSelectedOptionId] = useState<string>(
    displayOptions[0]?.id ?? CERTIFICATION_OPTIONS[0].id
  );
  const [costFilter, setCostFilter] = useState<"All" | "Free" | "Paid">("All");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedOption =
    CERTIFICATION_OPTIONS.find((o) => o.id === selectedOptionId) ??
    displayOptions[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const check = validateCertificateAttachment({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (!check.ok) {
      setErrorMsg(check.error);
      e.target.value = "";
      return;
    }

    onAttachCertificate({
      id: `cert-${Date.now()}`,
      optionId: selectedOption.id,
      title: selectedOption.title,
      provider: selectedOption.provider,
      costTier: selectedOption.costTier,
      linkedSkill: selectedOption.linkedSkill,
      fileName: file.name,
      fileType: file.type || "application/octet-stream",
      fileSizeBytes: file.size,
      status: "pending_review",
      attachedAt: new Date().toISOString(),
    });
    e.target.value = "";
  };

  const filteredOptions = displayOptions.filter(
    (o) => costFilter === "All" || o.costTier === costFilter
  );

  return (
    <div className="space-y-6">
      {/* Learning & Certification Options */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Free & Paid Learning & Certification Options
            </h3>
            <p className="mt-0.5 text-xs text-slate-600">
              Attach a local certificate file (PDF, PNG, JPG, WEBP ≤ 1 MB), then review and explicitly confirm before marking the linked skill verified.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["All", "Free", "Paid"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setCostFilter(tier)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  costFilter === tier
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {filteredOptions.map((opt) => (
            <article
              key={opt.id}
              className={`flex flex-col justify-between rounded-xl border p-4 ${
                selectedOption.id === opt.id
                  ? "border-teal-600 bg-teal-50/40"
                  : "border-slate-200 bg-slate-50/50"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`rounded-full px-2 py-0.5 font-bold ${
                      opt.costTier === "Free"
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {opt.costTier}
                  </span>
                  <span className="font-medium text-slate-600">
                    Skill: {opt.linkedSkill}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900">
                  {opt.title}
                </h4>
                <p className="text-xs font-medium text-slate-500">
                  {opt.provider} · {opt.costDetail}
                </p>
                <p className="mt-2 text-xs text-slate-600">{opt.note}</p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                <a
                  href={opt.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 underline"
                >
                  Official Site
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => setSelectedOptionId(opt.id)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-800 hover:bg-slate-50"
                >
                  Select for Upload
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Local Certificate Attachment */}
        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold text-slate-900">
                Attach Certificate Evidence (Local Prototype Storage Only)
              </div>
              <div className="mt-0.5 text-xs text-slate-600">
                Target: <strong>{selectedOption.title}</strong> → Linked skill:{" "}
                <strong>{selectedOption.linkedSkill}</strong> (PDF/PNG/JPG/WEBP, max 1 MB)
              </div>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
              <Upload className="h-3.5 w-3.5" />
              Attach Certificate File
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Review & Confirm Queue */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-slate-900">
          Attached Certificates & Review Status ({certificates.length})
        </h4>
        {certificates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-200 bg-white p-5 text-xs text-slate-500">
            No certificate evidence attached yet. Attach a local PDF or image above to begin review.
          </p>
        ) : (
          certificates.map((cert) => (
            <article
              key={cert.id}
              className={`rounded-2xl border p-4 shadow-sm ${
                cert.status === "confirmed"
                  ? "border-emerald-200 bg-emerald-50/40"
                  : cert.status === "rejected"
                    ? "border-rose-200 bg-rose-50/30"
                    : "border-amber-300 bg-amber-50/50"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${
                        cert.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-900"
                          : cert.status === "rejected"
                            ? "bg-rose-100 text-rose-900"
                            : "bg-amber-200 text-amber-950"
                      }`}
                    >
                      <Award className="h-3 w-3" />
                      {cert.status === "confirmed"
                        ? "Confirmed · Skill Verified"
                        : cert.status === "rejected"
                          ? "Rejected · Skill Not Credited"
                          : "Pending Review · Skill Not Yet Verified"}
                    </span>
                    <span className="rounded bg-white px-2 py-0.5 font-medium text-slate-700">
                      Linked Skill: {cert.linkedSkill}
                    </span>
                  </div>
                  <h5 className="mt-1.5 text-sm font-semibold text-slate-900">
                    {cert.title} ({cert.provider})
                  </h5>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-600">
                    <FileCheck2 className="h-3.5 w-3.5 text-slate-500" />
                    {cert.fileName} · {Math.max(1, Math.round(cert.fileSizeBytes / 1024))} KB · stored locally
                  </p>
                </div>

                {cert.status === "pending_review" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => onReviewCertificate(cert.id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewCertificate(cert.id, "confirmed")}
                      className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Confirm Evidence & Verify Skill
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  );
}
