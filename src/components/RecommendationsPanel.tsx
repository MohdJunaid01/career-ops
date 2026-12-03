"use client";

import {
  ArrowRight,
  CheckCircle2,
  CircleDot,
  Compass,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  FOCUS_RING,
  resolveProfileDomain,
  type CareerRecommendation,
  type RecommendationsResponse,
  type StudentProfile,
} from "@/lib/domain-config";

interface RecommendationsPanelProps {
  profile: StudentProfile | null;
  recommendations: RecommendationsResponse | null;
  selectedPathId: string | null;
  isGeneratingRecs: boolean;
  generatingPathId: string | null;
  errorMessage: string | null;
  onRetryRecommendations: () => Promise<void>;
  onExplain?: () => Promise<void>;
  explanationStatus?: "loading" | "unavailable";
  onSelectPath: (path: CareerRecommendation) => Promise<void>;
  onGoOnboarding: () => void;
}

export function RecommendationsPanel({
  profile,
  recommendations,
  selectedPathId,
  isGeneratingRecs,
  generatingPathId,
  errorMessage,
  onRetryRecommendations,
  onExplain,
  explanationStatus,
  onSelectPath,
  onGoOnboarding,
}: RecommendationsPanelProps) {
  if (!profile) {
    return (
      <section className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
        <Compass className="mx-auto h-9 w-9 text-white/45" aria-hidden="true" />
        <h1 className="mt-3 text-lg font-semibold text-white">
          Complete Onboarding First
        </h1>
        <p className="mx-auto mt-1 max-w-md text-sm text-white/60">
          Set your stage, pathway, skills, weekly availability, and budget to compute tailored career paths.
        </p>
        <button
          type="button"
          onClick={onGoOnboarding}
          className={`mt-4 rounded-xl border border-white/30 bg-[#0C2042] px-4 py-2 text-sm font-semibold text-white hover:border-white/60 ${FOCUS_RING}`}
        >
          Go to Onboarding
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-white/12 bg-[#050508] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-semibold text-white">
              Career Path Recommendations
            </h1>
            {recommendations && (
              <span className="rounded-xl border border-white/25 bg-[#071329] px-2.5 py-0.5 text-xs font-medium text-white/85">
                {recommendations.provider === "agy-cli"
                  ? `Antigravity CLI (Local) · ${recommendations.model}`
                  : recommendations.provider === "demo"
                    ? "Curated guidance"
                    : `Live Gemini · ${recommendations.model}`}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-white/65">
            {recommendations
              ? recommendations.studentSummary
              : `Tailored for ${profile.stage} · ${resolveProfileDomain(profile.stage, profile.domain)} · ${profile.weeklyHours} hrs/wk · ${profile.budget}`}
          </p>
          {recommendations?.optionalExplanation && (
            <p className="mt-2 text-sm text-white/80">
              <strong>Optional Antigravity explanation</strong>{" "}
              {recommendations.optionalExplanation.text}
            </p>
          )}
          {recommendations && !recommendations.optionalExplanation && onExplain && (
            <div className="mt-3">
              <button
                type="button"
                className={`min-h-11 rounded-xl border border-white/30 px-3 text-sm text-white ${FOCUS_RING}`}
                onClick={onExplain}
                disabled={explanationStatus === "loading"}
              >
                {explanationStatus === "loading" ? "Getting Antigravity explanation…" : "Explain top match with Antigravity"}
              </button>
              {explanationStatus && (
                <p role="status" className="mt-2 text-sm text-white/80">
                  {explanationStatus === "loading"
                    ? "You can choose a path while the explanation runs."
                    : "Antigravity explanation unavailable. Your curated paths are ready."}
                </p>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onRetryRecommendations}
          disabled={isGeneratingRecs}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/25 bg-black px-3.5 py-2 text-xs font-semibold text-white transition duration-200 hover:border-white/50 disabled:opacity-50 ${FOCUS_RING}`}
        >
          {isGeneratingRecs ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          {recommendations ? "Regenerate Paths" : "Generate Recommendations"}
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-dashed border-white/45 bg-[#071329] p-5 text-white"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-white" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold">
                AI Request Failed (No Fallback Disguised as Live Output)
              </h3>
              <p className="mt-1 text-sm text-white/75">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetryRecommendations}
                disabled={isGeneratingRecs}
                className={`mt-3 inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-[#0C2042] px-3 py-1.5 text-xs font-semibold text-white hover:border-white/70 ${FOCUS_RING}`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Analysis
              </button>
            </div>
          </div>
        </div>
      )}

      {isGeneratingRecs && !recommendations && (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="animate-pulse rounded-xl border border-white/12 bg-[#050508] p-5"
            >
              <div className="h-5 w-2/3 rounded bg-white/10" />
              <div className="mt-2 h-4 w-full rounded bg-white/5" />
              <div className="mt-4 space-y-2">
                <div className="h-3 w-5/6 rounded bg-white/5" />
                <div className="h-3 w-4/6 rounded bg-white/5" />
                <div className="h-3 w-3/4 rounded bg-white/5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {recommendations && (
        <div className="grid gap-5 lg:grid-cols-3">
          {recommendations.recommendations.map((rec) => {
            const isSelected = selectedPathId === rec.id;
            const isBuildingThis = generatingPathId === rec.id;

            return (
              <article
                key={rec.id}
                className={`flex flex-col justify-between rounded-xl border p-5 transition duration-200 ${
                  isSelected
                    ? "co-focal-panel border-white/55"
                    : "co-surface-panel border-white/12 hover:border-white/30"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-white">
                        {rec.title}
                      </h3>
                      <p className="mt-1 text-xs text-white/65">{rec.tagline}</p>
                    </div>
                    <span className="shrink-0 rounded-xl border border-white/25 bg-black/70 px-2.5 py-1 text-xs font-bold tabular-nums text-white">
                      {rec.fitScore}/100 guidance fit
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {rec.targetRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded-xl border border-white/12 bg-black/60 px-2.5 py-0.5 text-[11px] font-medium text-white/80"
                      >
                        {role}
                      </span>
                    ))}
                    <span className="rounded-xl border border-white/20 bg-[#071329] px-2.5 py-0.5 text-[11px] font-medium text-white/85">
                      ~{rec.estimatedWeeksToReady} wks
                    </span>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Why It Fits You
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-white/80">
                      {rec.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Prerequisites
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-white/75">
                      {profile?.stage === "Class 10" && (
                        <li><a className="underline" href="https://cbseacademic.nic.in/curriculum_2027.html">CBSE senior secondary curriculum</a></li>
                      )}
                      {rec.prerequisites.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-[11px] font-semibold uppercase tracking-wider text-white/50">
                      Skills and trade-offs
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-white/80">
                      {rec.gaps.map((g, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CircleDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-white/60" />
                          <span>{g}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(generatingPathId)}
                  onClick={() => onSelectPath(rec)}
                  className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition duration-200 disabled:opacity-50 ${FOCUS_RING} ${
                    isSelected
                      ? "border-white bg-white text-black hover:bg-white/90"
                      : "border-white/30 bg-[#0C2042] text-white hover:border-white/65"
                  }`}
                >
                  {isBuildingThis ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Roadmap...
                    </>
                  ) : (
                    <>
                      {isSelected
                        ? "Regenerate Roadmap for Path"
                        : "Choose Path & Build Roadmap"}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
