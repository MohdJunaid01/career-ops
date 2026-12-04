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
      <div className="border-t border-[var(--border-default)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--text-primary)]">
              Free &amp; Paid Learning &amp; Certification Options
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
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
                    ? "border-[var(--accent-border)] bg-[var(--cta-bg)] text-[var(--cta-ink)]"
                    : "border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-default)]"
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
                  ? "co-focal-panel border-[var(--border-default)]"
                  : "border-[var(--border-default)] bg-[var(--bg-canvas)]"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={`rounded-xl px-2 py-0.5 font-bold ${
                      opt.costTier === "Free"
                        ? "border border-[var(--accent-border)] bg-[var(--cta-bg)] text-[var(--cta-ink)]"
                        : "border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                    }`}
                  >
                    {opt.costTier}
                  </span>
                  <span className="font-medium text-[var(--text-secondary)]">
                    Skill: {opt.linkedSkill}
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-[var(--text-primary)]">
                  {opt.title}
                </h4>
                <p className="text-xs font-medium text-[var(--text-secondary)]">
                  {opt.provider} · {opt.costDetail}
                </p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{opt.note}</p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 pt-2">
                <a
                  href={opt.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] underline hover:text-[var(--text-primary)] ${FOCUS_RING}`}
                >
                  Official Site
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  aria-pressed={selectedOption.id === opt.id}
                  onClick={() => setSelectedOptionId(opt.id)}
                  className={`rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--text-primary)] hover:border-[var(--border-default)] ${FOCUS_RING}`}
                >
                  {selectedOption.id === opt.id ? "Selected" : "Select"}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Local Attachment Dropbar */}
        <div className="mt-5 border-t border-[var(--border-default)] pt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-semibold text-[var(--text-primary)]">
                Attach Certificate Evidence (Local Prototype Storage Only)
              </div>
              <div className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Target: <strong>{selectedOption.title}</strong> → Linked skill:{" "}
                <strong>{selectedOption.linkedSkill}</strong> (PDF/PNG/JPG/WEBP, max 1 MB)
              </div>
            </div>

            <label
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-default)] bg-[var(--accent-subtle)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-default)] focus-within:outline-none focus-within:ring-2 focus-within:ring-white/80 focus-within:ring-offset-2 focus-within:ring-offset-[#050508]"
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
              className="mt-3 flex items-start gap-2 rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>
      </div>

      {/* Review & Confirm Queue */}
      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
          Attached Certificates &amp; Review Status ({certificates.length})
        </h4>
        {certificates.length === 0 ? (
          <p className="rounded-xl border border-dashed border-[var(--border-default)] bg-[var(--bg-surface)] p-5 text-xs text-[var(--text-secondary)]">
            No certificate evidence attached yet. Attach a local PDF or image above to begin review.
          </p>
        ) : (
          certificates.map((cert) => (
            <article
              key={cert.id}
              className={`rounded-xl border p-4 ${
                cert.status === "confirmed"
                  ? "co-focal-panel border-[var(--border-default)]"
                  : cert.status === "rejected"
                    ? "border-dashed border-[var(--border-default)] bg-[var(--bg-canvas)]"
                    : "border-[var(--border-default)] bg-[var(--bg-elevated)]/80"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 font-bold ${
                        cert.status === "confirmed"
                          ? "border border-[var(--accent-border)] bg-[var(--cta-bg)] text-[var(--cta-ink)]"
                          : cert.status === "rejected"
                            ? "border border-dashed border-[var(--border-default)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                            : "border border-[var(--border-default)] bg-[var(--accent-subtle)] text-[var(--text-primary)]"
                      }`}
                    >
                      <Award className="h-3 w-3" />
                      {cert.status === "confirmed"
                        ? "Confirmed · Skill Verified"
                        : cert.status === "rejected"
                          ? "Rejected · Not Credited"
                          : "Pending Review · Not Yet Verified"}
                    </span>
                    <span className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] px-2 py-0.5 font-medium text-[var(--text-secondary)]">
                      Linked Skill: {cert.linkedSkill}
                    </span>
                  </div>
                  <h5 className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {cert.title} ({cert.provider})
                  </h5>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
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
                      className={`inline-flex items-center gap-1 rounded-xl border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--border-default)] ${FOCUS_RING}`}
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => onReviewCertificate(cert.id, "confirmed")}
                      className={`inline-flex items-center gap-1 rounded-xl border border-[var(--accent-border)] bg-[var(--cta-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--cta-ink)] hover:bg-[var(--cta-bg)]/90 ${FOCUS_RING}`}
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
