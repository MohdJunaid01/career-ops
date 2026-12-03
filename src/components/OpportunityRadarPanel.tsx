"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { evaluateOpportunities } from "@/lib/opportunities";
import type {
  CareerDomain,
  GroundedOpportunityUpdate,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/schemas";

interface OpportunityRadarPanelProps {
  profile: StudentProfile | null;
  roadmap: RoadmapPlan | null;
  geminiConfigured: boolean;
  onGoOnboarding: () => void;
}

type RadarFilter = "recommended" | "all" | Exclude<CareerDomain, "Exploring">;

export function OpportunityRadarPanel({
  profile,
  roadmap,
  geminiConfigured,
  onGoOnboarding,
}: OpportunityRadarPanelProps) {
  const [filter, setFilter] = useState<RadarFilter>("recommended");
  const [isCheckingLive, setIsCheckingLive] = useState(false);
  const [liveStatusNote, setLiveStatusNote] = useState<string | null>(null);
  const [groundedUpdates, setGroundedUpdates] = useState<
    Record<string, GroundedOpportunityUpdate>
  >({});

  if (!profile) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
        <Radar className="mx-auto h-9 w-9 text-slate-400" />
        <h2 className="mt-3 text-lg font-semibold text-slate-900">
          Opportunity Radar Needs Your Student Profile
        </h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          Complete onboarding first so we can compute official eligibility, preparation guidance, and readiness across Engineering, Medicine, and Commerce.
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

  const allOpportunities = evaluateOpportunities(profile, roadmap);
  const profileDomain = profile.domain ?? "Engineering";

  const opportunities = allOpportunities.filter((opp) => {
    if (filter === "all") return true;
    if (filter === "recommended") {
      return profileDomain === "Exploring" ? true : opp.domain === profileDomain;
    }
    return opp.domain === filter;
  });

  const handleCheckLiveDeadlines = async () => {
    setIsCheckingLive(true);
    setLiveStatusNote(null);
    try {
      const res = await fetch("/api/opportunities/ground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          opportunityIds: opportunities.slice(0, 4).map((o) => o.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLiveStatusNote(
          data?.error ||
            "Live grounding unavailable right now — showing Curated Official Directory."
        );
        return;
      }
      if (!data.grounded || !Array.isArray(data.updates) || data.updates.length === 0) {
        setLiveStatusNote(
          data?.message ||
            "Live search did not return verified current-cycle dates — continuing with Curated Official Directory."
        );
        return;
      }
      const nextMap: Record<string, GroundedOpportunityUpdate> = {};
      for (const u of data.updates as GroundedOpportunityUpdate[]) {
        nextMap[u.opportunityId] = u;
      }
      setGroundedUpdates(nextMap);
      setLiveStatusNote(
        `Verified live search grounding via ${data.model}. Only verified source citations are shown.`
      );
    } catch {
      setLiveStatusNote(
        "Network error during live grounding — showing Curated Official Directory."
      );
    } finally {
      setIsCheckingLive(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Opportunity Radar
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              Curated Official Sources (Eligibility vs. Preparation Clearly Separated)
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Official eligibility and preparation readiness for <strong>{profile.stage}</strong> ({profileDomain}). Medicine entries cover education & research prep only—no clinical advice.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCheckLiveDeadlines}
          disabled={isCheckingLive || !geminiConfigured}
          title={
            geminiConfigured
              ? "Check official portals via Gemini Google Search grounding"
              : "Live grounding requires server Gemini API configuration"
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCheckingLive ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Globe className="h-3.5 w-3.5 text-teal-700" />
          )}
          {geminiConfigured
            ? "Check Live Deadlines (Gemini Grounding)"
            : "Live Grounding Unavailable (Curated Mode)"}
        </button>
      </div>

      {/* Domain filter pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: "recommended",
              label:
                profileDomain === "Exploring"
                  ? "All Streams (Exploring)"
                  : `My Domain (${profileDomain})`,
            },
            { id: "all", label: "All Domains" },
            { id: "Engineering", label: "Engineering" },
            { id: "Medicine", label: "Medicine (Non-Clinical)" },
            { id: "Commerce", label: "Commerce" },
          ] as Array<{ id: RadarFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              filter === tab.id
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {liveStatusNote && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
          {liveStatusNote}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {opportunities.map((opp) => {
          const live = groundedUpdates[opp.id];
          return (
            <article
              key={opp.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                        {opp.domain} · {opp.category}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          opp.isStageEligible
                            ? "bg-emerald-50 text-emerald-800"
                            : opp.isPreparationTarget
                              ? "bg-amber-50 text-amber-900"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {opp.eligibilityBadge}
                      </span>
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 font-medium text-teal-800">
                        {opp.cost}
                      </span>
                    </div>
                    <h3 className="mt-2 text-base font-semibold text-slate-900">
                      {opp.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {opp.organization} · {opp.sourceLabel}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-lg font-bold text-slate-900">
                      {opp.readinessScore}%
                    </div>
                    <div className="text-[11px] font-medium text-slate-500">
                      {opp.readinessLabel}
                    </div>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${
                      opp.readinessScore >= 75
                        ? "bg-emerald-600"
                        : opp.readinessScore >= 45
                          ? "bg-teal-600"
                          : "bg-amber-500"
                    }`}
                    style={{ width: `${opp.readinessScore}%` }}
                  />
                </div>

                <div className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs">
                  <div>
                    <span className="font-semibold text-slate-800">
                      Official Eligibility:{" "}
                    </span>
                    <span className="text-slate-700">
                      {opp.officialEligibilityRule}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-teal-900">
                      Preparation Guidance:{" "}
                    </span>
                    <span className="text-slate-700">
                      {opp.preparationGuidance}
                    </span>
                  </div>
                  <div className="border-t border-slate-200/70 pt-2">
                    <span className="font-semibold text-slate-700">
                      Deadline Status:{" "}
                    </span>
                    <span className="text-slate-800">
                      {live ? live.verifiedDeadlineText : opp.deadlineStatus}
                    </span>
                    <span className="ml-2 text-slate-500">
                      ({opp.typicalCycle})
                    </span>
                  </div>
                  {live && live.citations.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {live.citations.slice(0, 2).map((c, idx) => (
                        <a
                          key={idx}
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-teal-700 underline"
                        >
                          Live source: {c.title}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-600">Matched:</span>
                    {opp.matchedSkills.length > 0 ? (
                      opp.matchedSkills.map((s) => (
                        <span
                          key={s}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-500">None yet</span>
                    )}
                  </div>

                  {opp.missingSkills.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-600">Missing:</span>
                      {opp.missingSkills.map((s) => (
                        <span
                          key={s}
                          className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="flex-1 text-xs text-slate-700">
                  <strong className="text-slate-900">Next Step: </strong>
                  {opp.nextPrepAction}
                </p>
                <a
                  href={opp.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                >
                  Official Portal
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
