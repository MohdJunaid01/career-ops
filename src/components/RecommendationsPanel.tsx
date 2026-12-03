"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import type { CareerRecommendation, RecommendationsResponse, StudentProfile } from "@/lib/domain-config";

export function RecommendationsPanel({
  profile, recommendations, selectedPathId, isGeneratingRecs, generatingPathId, errorMessage,
  onRetryRecommendations, onExplain, explanationStatus, onSelectPath, onGoOnboarding,
}: {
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
}) {
  return (
    <section className="co-enter">
      <header className="mb-5">
        <h1 className="co-heading">Compare career paths</h1>
        {profile && (
          <p className="mt-2 text-sm text-white/75">{profile.stage} · {profile.weeklyHours}h per week · {profile.budget}</p>
        )}
        {recommendations && (
          <p className="mt-2 max-w-2xl text-sm text-white/70">Fit reflects your answers and is a guide for comparing options.</p>
        )}
      </header>

      {!profile && <button type="button" className="co-primary" onClick={onGoOnboarding}>Set up your plan</button>}
      {isGeneratingRecs && <p role="status" className="text-sm text-white/80">Comparing paths…</p>}
      {errorMessage && <p role="alert" className="mb-2 text-sm">{errorMessage}</p>}
      {profile && !isGeneratingRecs && (errorMessage || !recommendations) && (
        <button type="button" className="co-quiet" onClick={onRetryRecommendations}><RefreshCw size={15} /> {errorMessage ? "Retry" : "Generate recommendations"}</button>
      )}
      {recommendations && (
        <>
          <table className="mb-5 w-full table-fixed text-left text-sm md:hidden">
            <caption className="mb-2 text-left text-white/70">All paths have free learning resources</caption>
            <thead className="border-b border-white/15 text-xs text-white/70"><tr>
              <th scope="col" className="py-2 font-medium">Path</th>
              <th scope="col" className="w-14 text-right font-medium">Weeks</th>
              <th scope="col" className="w-12 text-right font-medium">Fit</th>
            </tr></thead>
            <tbody className="divide-y divide-white/10">
              {recommendations.recommendations.map((rec) => (
                <tr key={rec.id}>
                  <th scope="row" className="py-2 pr-2 font-normal"><a className="underline decoration-white/35 underline-offset-4" href={`#path-${rec.id}`}>{rec.title}</a></th>
                  <td className="text-right tabular-nums">{rec.estimatedWeeksToReady}</td>
                  <td className="text-right tabular-nums">{rec.fitScore}/100</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="grid gap-x-6 gap-y-5 md:grid-cols-3">
            {recommendations.recommendations.map((rec) => (
              <article key={rec.id} id={`path-${rec.id}`} className="grid min-w-0 content-start gap-3 border-t border-white/10 pt-3 md:row-span-6 md:grid-rows-subgrid">
                <header>
                  <p className="text-sm font-medium text-white/75">{rec.fitScore}/100 fit{selectedPathId === rec.id ? " · Current path" : ""}</p>
                  <h2 className="mt-1 text-xl font-semibold leading-tight tracking-tight">{rec.title}</h2>
                  <p className="mt-1 text-sm text-white/70">{rec.tagline}</p>
                </header>
                <button type="button" className="co-primary w-full self-start" disabled={Boolean(generatingPathId)} onClick={() => onSelectPath(rec)}>
                  {generatingPathId === rec.id ? "Building roadmap…" : selectedPathId === rec.id ? "Open current plan" : "Choose Path & Build Roadmap"} <ArrowRight size={15} />
                </button>
                <div className="border-t border-white/12 pt-2">
                  <h3 className="text-sm font-semibold">Why it fits</h3>
                  <p className="mt-1 text-sm text-white/75">{rec.reasons[0]}</p>
                </div>
                <dl className="hidden grid-cols-2 gap-3 border-t border-white/10 pt-2 text-sm md:grid">
                  <div><dt className="font-semibold">Time</dt><dd className="mt-1 text-white/75">About {rec.estimatedWeeksToReady} weeks</dd></div>
                  <div><dt className="font-semibold">Cost</dt><dd className="mt-1 text-white/75">Free learning resources available</dd></div>
                </dl>
                <div className="border-t border-white/12 pt-2">
                  <h3 className="text-sm font-semibold">Prerequisites</h3>
                  <ul className="mt-1 space-y-1 text-sm text-white/75">
                    {rec.prerequisites.map((item, index) => <li key={index}>{item}</li>)}
                  </ul>
                </div>
                <div className="border-t border-white/12 pt-2">
                  <h3 className="text-sm font-semibold">Trade-offs and skills to build</h3>
                  <ul className="mt-1 space-y-1 text-sm text-white/75">{rec.gaps.map((gap, index) => <li key={index}>{gap}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
          {profile?.stage === "Class 10" && <a className="mt-4 inline-block text-sm underline" href="https://cbseacademic.nic.in/curriculum_2027.html">CBSE senior secondary curriculum</a>}
          <div className="mt-5 border-t border-white/15 pt-3">
            {recommendations.optionalExplanation ? (
              <p className="text-sm text-white/80"><strong>Optional Antigravity explanation</strong> · {recommendations.optionalExplanation.text}</p>
            ) : onExplain && (
              <>
                <button type="button" className="co-quiet" onClick={onExplain} disabled={explanationStatus === "loading"}>
                  {explanationStatus === "loading" ? "Getting Antigravity explanation…" : "Explain top match with Antigravity"}
                </button>
                {explanationStatus && <p role="status" className="text-sm text-white/75">{explanationStatus === "loading"
                  ? "You can choose a path while the explanation runs."
                  : "Antigravity explanation unavailable. Your curated paths are ready."}</p>}
              </>
            )}
            {!errorMessage && <button type="button" className="co-quiet text-white/70" onClick={onRetryRecommendations} disabled={isGeneratingRecs}>Refresh paths</button>}
          </div>
        </>
      )}
    </section>
  );
}
