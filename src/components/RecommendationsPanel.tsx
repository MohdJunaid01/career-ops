"use client";

import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Loader2,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import type {
  CareerRecommendation,
  RecommendationsResponse,
  StudentProfile,
} from "@/lib/schemas";

interface RecommendationsPanelProps {
  profile: StudentProfile | null;
  recommendations: RecommendationsResponse | null;
  selectedPathId: string | null;
  isGeneratingRecs: boolean;
  generatingPathId: string | null;
  errorMessage: string | null;
  onRetryRecommendations: () => Promise<void>;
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
  onSelectPath,
  onGoOnboarding,
}: RecommendationsPanelProps) {
  if (!profile) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <Compass className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          Complete Onboarding First
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Gemini needs your stage, interests, skills, weekly availability, and budget to compute personalized career tracks.
        </p>
        <button
          type="button"
          onClick={onGoOnboarding}
          className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Go to Onboarding
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Career Path Recommendations
            </h2>
            {recommendations && (
              <span
                className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                  recommendations.provider === "demo"
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-emerald-200 bg-emerald-50 text-emerald-800"
                }`}
              >
                {recommendations.provider === "agy-cli"
                  ? `Antigravity CLI (Local) · ${recommendations.model}`
                  : recommendations.provider === "demo"
                    ? "Demo Mode Sample (Not Live AI)"
                    : `Live Gemini · ${recommendations.model}`}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            {recommendations
              ? recommendations.studentSummary
              : `Tailored for ${profile.stage} · ${profile.weeklyHours} hrs/wk · ${profile.budget}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onRetryRecommendations}
          disabled={isGeneratingRecs}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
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
          className="rounded-2xl border border-rose-200 bg-rose-50 p-5 text-rose-900"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold">
                AI Request Failed (No Fallback Disguised as Live Output)
              </h3>
              <p className="mt-1 text-sm text-rose-800">{errorMessage}</p>
              <button
                type="button"
                onClick={onRetryRecommendations}
                disabled={isGeneratingRecs}
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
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
              className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="h-5 w-2/3 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-full rounded bg-slate-100" />
              <div className="mt-4 space-y-2">
                <div className="h-3 w-5/6 rounded bg-slate-100" />
                <div className="h-3 w-4/6 rounded bg-slate-100" />
                <div className="h-3 w-3/4 rounded bg-slate-100" />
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
                className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition ${
                  isSelected
                    ? "border-teal-600 ring-2 ring-teal-600/20"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {rec.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">{rec.tagline}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-800">
                      {rec.fitScore}% Fit
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {rec.targetRoles.map((role) => (
                      <span
                        key={role}
                        className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                      >
                        {role}
                      </span>
                    ))}
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                      ~{rec.estimatedWeeksToReady} wks to ready
                    </span>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Why It Fits You
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                      {rec.reasons.map((r, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" />
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Prerequisites
                    </h4>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700">
                      {rec.prerequisites.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-rose-700">
                      Gaps to Close
                    </h4>
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700">
                      {rec.gaps.map((g, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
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
                  className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-60 ${
                    isSelected
                      ? "bg-teal-700 text-white hover:bg-teal-800"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {isBuildingThis ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating Roadmap...
                    </>
                  ) : (
                    <>
                      {isSelected ? "Regenerate Roadmap for Path" : "Choose Path & Build Roadmap"}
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
