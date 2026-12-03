"use client";

import { useState } from "react";
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Globe,
  Loader2,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { evaluateOpportunities, SAMPLE_EVENTS } from "@/lib/opportunities";
import type {
  CareerDomain,
  GroundedOpportunityUpdate,
  RoadmapPlan,
  StudentProfile,
} from "@/lib/schemas";

export type OpportunitiesView = "events" | "jobs";

interface OpportunityRadarPanelProps {
  profile: StudentProfile | null;
  roadmap: RoadmapPlan | null;
  activeView: OpportunitiesView;
  onViewChange: (view: OpportunitiesView) => void;
  geminiConfigured: boolean;
  onGoOnboarding: () => void;
}

type DomainFilter = "recommended" | "all" | Exclude<CareerDomain, "Exploring">;

export function OpportunityRadarPanel({
  profile,
  roadmap,
  activeView,
  onViewChange,
  geminiConfigured,
  onGoOnboarding,
}: OpportunityRadarPanelProps) {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("recommended");
  const [eventTypeFilter, setEventTypeFilter] = useState<
    "All" | "Hackathon" | "Ideathon" | "Case Challenge"
  >("All");
  const [eventStageFilter, setEventStageFilter] = useState<
    "All" | "Class 10" | "Bachelor's"
  >("All");

  const [isCheckingLive, setIsCheckingLive] = useState(false);
  const [liveStatusNote, setLiveStatusNote] = useState<string | null>(null);
  const [groundedUpdates, setGroundedUpdates] = useState<
    Record<string, GroundedOpportunityUpdate>
  >({});

  const profileDomain = profile?.domain ?? "Engineering";

  const filteredEvents = SAMPLE_EVENTS.filter((ev) => {
    if (domainFilter === "recommended") {
      if (profileDomain !== "Exploring" && ev.domain !== profileDomain) {
        return false;
      }
    } else if (domainFilter !== "all" && ev.domain !== domainFilter) {
      return false;
    }

    if (eventTypeFilter !== "All" && ev.eventType !== eventTypeFilter) {
      return false;
    }

    if (eventStageFilter === "Class 10") {
      return ev.eligibleStages.includes("Class 10");
    }
    if (eventStageFilter === "Bachelor's") {
      return ev.eligibleStages.some((s) => s !== "Class 10");
    }
    return true;
  });

  const allOpportunities = profile ? evaluateOpportunities(profile, roadmap) : [];
  const filteredJobs = allOpportunities.filter((opp) => {
    if (domainFilter === "all") return true;
    if (domainFilter === "recommended") {
      return profileDomain === "Exploring" ? true : opp.domain === profileDomain;
    }
    return opp.domain === domainFilter;
  });

  const handleCheckLiveDeadlines = async () => {
    if (!profile) return;
    setIsCheckingLive(true);
    setLiveStatusNote(null);
    try {
      const res = await fetch("/api/opportunities/ground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          opportunityIds: filteredJobs.slice(0, 4).map((o) => o.id),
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
      {/* Header + Exactly Two Views Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Radar className="h-5 w-5 text-teal-700" />
            <h2 className="text-lg font-semibold text-slate-900">
              Opportunities
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
              <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
              No Invented Deadlines
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Two focused views: <strong>Events</strong> (sample ideathons & hackathons) and <strong>Jobs & Internships</strong> (curated official portals with preparation vs. eligibility separated).
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Opportunities Views"
          className="flex shrink-0 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "events"}
            onClick={() => onViewChange("events")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeView === "events"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-700 hover:bg-white"
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Events
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "jobs"}
            onClick={() => onViewChange("jobs")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              activeView === "jobs"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-700 hover:bg-white"
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Jobs & Internships
          </button>
        </div>
      </div>

      {/* Shared Domain Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "recommended",
                label:
                  !profile || profileDomain === "Exploring"
                    ? "All Streams"
                    : `My Domain (${profileDomain})`,
              },
              { id: "all", label: "All Domains" },
              { id: "Engineering", label: "Engineering" },
              { id: "Medicine", label: "Medicine (Non-Clinical)" },
              { id: "Commerce", label: "Commerce" },
            ] as Array<{ id: DomainFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDomainFilter(tab.id)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                domainFilter === tab.id
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeView === "jobs" && profile && (
          <button
            type="button"
            onClick={handleCheckLiveDeadlines}
            disabled={isCheckingLive || !geminiConfigured}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCheckingLive ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5 text-teal-700" />
            )}
            {geminiConfigured
              ? "Check Live Deadlines (Gemini)"
              : "Curated Official Directory"}
          </button>
        )}
      </div>

      {/* VIEW 1: EVENTS (Preset Ideathons & Hackathons with Filters) */}
      {activeView === "events" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-slate-600">Type:</span>
              {(["All", "Hackathon", "Ideathon", "Case Challenge"] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEventTypeFilter(t)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                      eventTypeFilter === t
                        ? "border-teal-700 bg-teal-700 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-700"
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-slate-600">Stage:</span>
              {(["All", "Class 10", "Bachelor's"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setEventStageFilter(s)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    eventStageFilter === s
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center text-xs text-slate-600">
              No preset sample events match those filters. Try selecting <strong>All Domains</strong> or <strong>All</strong> types.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filteredEvents.map((ev) => (
                <article
                  key={ev.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-800">
                        {ev.domain} · {ev.eventType}
                      </span>
                      <span className="rounded-md bg-amber-50 px-2 py-0.5 font-semibold text-amber-900">
                        {ev.sourceLabel}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-slate-900">
                      {ev.title}
                    </h3>
                    <p className="text-xs font-medium text-slate-500">
                      {ev.format} · Stages: {ev.eligibleStages.join(", ")}
                    </p>
                    <p className="text-xs text-slate-700">{ev.description}</p>
                    <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      <strong className="text-slate-900">
                        Typical Deliverable:{" "}
                      </strong>
                      {ev.deliverableExample}
                    </div>
                  </div>

                  {ev.officialPortalUrl && (
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-[11px] text-slate-500">
                        Official portal for live dates:
                      </span>
                      <a
                        href={ev.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                      >
                        {ev.officialPortalName ?? "Official Portal"}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: JOBS & INTERNSHIPS (Curated Official Links) */}
      {activeView === "jobs" && !profile && (
        <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center shadow-sm">
          <Briefcase className="mx-auto h-9 w-9 text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            Complete Onboarding to Compute Eligibility & Readiness
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-600">
            Select your stage and domain first so we can score readiness and distinguish official eligibility from preparation targets.
          </p>
          <button
            type="button"
            onClick={onGoOnboarding}
            className="mt-4 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            Go to Onboarding
          </button>
        </div>
      )}

      {activeView === "jobs" && profile && (
        <>
          {liveStatusNote && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              {liveStatusNote}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            {filteredJobs.map((opp) => {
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
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-600">
                          Matched:
                        </span>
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
                          <span className="font-semibold text-slate-600">
                            Missing:
                          </span>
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
        </>
      )}
    </section>
  );
}
