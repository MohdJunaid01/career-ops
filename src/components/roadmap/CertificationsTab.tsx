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
import {
  FOCUS_RING,
  resolveProfileDomain,
  type CertificateEvidence,
  type StudentProfile,
} from "@/lib/domain-config";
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
  const profileDomain = resolveProfileDomain(profile.stage, profile.domain);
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
      <div className="co-surface-panel rounded-xl border border-white/12 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white">
              Free &amp; Paid Learning &amp; Certification Options
            </h3>
            <p className="mt-0.5 text-xs text-white/65">
              Attach a local certificate file (PDF, PNG, JPG, WEBP ≤ 1 MB), then review and explicitly confirm before marking the linked skill verified.
            </p>
          </div>
          <div className="flex gap-1.5">
            {(["All", "Free", "Paid"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                aria-pressed={costFilter === tier}
                onClick={() => setCostFilter(tier)}
                className={`rounded-xl border px-3 py-1 text-xs font-semibold transition duration-200 ${FOCUS_RING} ${
                  costFilter === tier
                    ? "border-white bg-white text-black"
                    : "border-white/15 bg-black text-white/75 hover:border-white/35"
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
              className={`flex flex-col justify-between rounded-xl border p-4 transition duration-200 ${
                selectedOption.id === opt.id
                  ? "co-focal-panel border-white/50"
                  : "border-white/12 bg-black/60"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`rounded-xl px-2 py-0.5 font-bold ${
                      opt.costTier === "Free"
                        ? "border border-white bg-white text-black"
                        : "border border-white/35 bg-[#071329] text-white"
                    }`}
                  >
                    {opt.costTier}
                  </span>
                  <span className="font-medium text-white/65">
                    Skill: {opt.linkedSkill}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-white">
                  {opt.title}
                </h4>
                <p className="text-xs font-medium text-white/55">
                  {opt.provider} · {opt.costDetail}
                </p>
                <p className="mt-2 text-xs text-white/70">{opt.note}</p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                <a
                  href={opt.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-xs font-semibold text-white/85 underline hover:text-white ${FOCUS_RING}`}
                >
                  Official Site
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  aria-pressed={selectedOption.id === opt.id}
                  onClick={() => setSelectedOptionId(opt.id)}
                  className={`rounded-xl border border-white/25 bg-black/70 px-2.5 py-1 text-[11px] font-semibold text-white hover:border-white/55 ${FOCUS_RING}`}
                >
                  {selectedOption.id === opt.id ? "Selected" : "Select"}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Local Attachment Dropbar */}
        <div className="mt-5 rounded-xl border border-white/15 bg-black/70 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold text-white">
                Attach Certificate Evidence (Local Prototype Storage Only)
              </div>
              <div className="mt-0.5 text-xs text-white/65">
                Target: <strong>{selectedOption.title}</strong> → Linked skill:{" "}
                <strong>{selectedOption.linkedSkill}</strong> (PDF/PNG/JPG/WEBP, max 1 MB)
              </div>
            </div>

            <label
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/35 bg-[#0C2042] px-4 py-2 text-xs font-semibold text-white hover:border-white/70 focus-within:outline-none focus-within:ring-2 focus-within:ring-white/80 focus-within:ring-offset-2 focus-within:ring-offset-[#050508]"
            >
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
              className="mt-3 flex items-start gap-2 rounded-xl border border-dashed border-white/45 bg-[#071329] px-3 py-2 text-xs text-white"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Review & Confirm Queue */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-white">
          Attached Certificates &amp; Review Status ({certificates.length})
        </h4>
        {certificates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/20 bg-[#050508] p-5 text-xs text-white/55">
            No certificate evidence attached yet. Attach a local PDF or image above to begin review.
          </p>
        ) : (
          certificates.map((cert) => (
            <article
              key={cert.id}
              className={`rounded-xl border p-4 ${
                cert.status === "confirmed"
                  ? "co-focal-panel border-white/40"
                  : cert.status === "rejected"
                    ? "border-dashed border-white/25 bg-black/70"
                    : "border-white/35 bg-[#071329]/80"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 font-bold ${
                        cert.status === "confirmed"
                          ? "border border-white bg-white text-black"
                          : cert.status === "rejected"
                            ? "border border-dashed border-white/35 bg-black text-white/65"
                            : "border border-white/45 bg-[#0C2042] text-white"
                      }`}
                    >
                      <Award className="h-3 w-3" />
                      {cert.status === "confirmed"
                        ? "Confirmed · Skill Verified"
                        : cert.status === "rejected"
                          ? "Rejected · Not Credited"
                          : "Pending Review · Not Yet Verified"}
                    </span>
                    <span className="rounded-xl border border-white/15 bg-black/60 px-2 py-0.5 font-medium text-white/80">
                      Linked Skill: {cert.linkedSkill}
                    </span>
                  </div>
                  <h5 className="mt-1.5 text-sm font-semibold text-white">
                    {cert.title} ({cert.provider})
                  </h5>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/60">
                    <FileCheck2 className="h-3.5 w-3.5" />
                    {cert.fileName} ·{" "}
                    {Math.max(1, Math.round(cert.fileSizeBytes / 1024))} KB ·
                    stored locally
                  </p>
                </div>

                {cert.status === "pending_review" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => onReviewCertificate(cert.id, "rejected")}
                      className={`inline-flex items-center gap-1 rounded-xl border border-white/25 bg-black px-3 py-1.5 text-xs font-semibold text-white hover:border-white/55 ${FOCUS_RING}`}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewCertificate(cert.id, "confirmed")}
                      className={`inline-flex items-center gap-1 rounded-xl border border-white bg-white px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-white/90 ${FOCUS_RING}`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Confirm Evidence &amp; Verify Skill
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
