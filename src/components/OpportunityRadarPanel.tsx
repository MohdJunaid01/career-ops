"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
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

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-black";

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
    <section className="space-y-6">
      {/* Header matching bottom-right reference */}
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Opportunities
        </h2>
        <p className="mt-1 text-sm text-white/60">
          Discover relevant sample events, competitions, and curated official openings without invented live deadlines.
        </p>
      </div>

      {/* Two-Tab Segmented Bar: Events | Jobs & Internships */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Opportunities Views"
          className="inline-flex rounded-xl border border-white/15 bg-[#050508] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "events"}
            onClick={() => onViewChange("events")}
            className={`rounded-xl px-5 py-2 text-xs font-semibold transition duration-200 ${FOCUS_RING} ${
              activeView === "events"
                ? "border border-white/35 bg-[#0C2042] text-white"
                : "border border-transparent text-white/65 hover:text-white"
            }`}
          >
            Events
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeView === "jobs"}
            onClick={() => onViewChange("jobs")}
            className={`rounded-xl px-5 py-2 text-xs font-semibold transition duration-200 ${FOCUS_RING} ${
              activeView === "jobs"
                ? "border border-white/35 bg-[#0C2042] text-white"
                : "border border-transparent text-white/65 hover:text-white"
            }`}
          >
            Jobs &amp; Internships
          </button>
        </div>

        {activeView === "jobs" && profile && (
          <button
            type="button"
            onClick={handleCheckLiveDeadlines}
            disabled={isCheckingLive || !geminiConfigured}
            className={`inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#050508] px-3.5 py-2 text-xs font-semibold text-white/85 hover:border-white/45 disabled:cursor-not-allowed disabled:opacity-45 ${FOCUS_RING}`}
          >
            {isCheckingLive ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Globe className="h-3.5 w-3.5" />
            )}
            {geminiConfigured
              ? "Check Live Deadlines (Gemini)"
              : "Curated Official Directory"}
          </button>
        )}
      </div>

      {/* Domain Filter Row */}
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
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition duration-200 ${FOCUS_RING} ${
              domainFilter === tab.id
                ? "border-white bg-white text-black"
                : "border-white/15 bg-[#050508] text-white/75 hover:border-white/35 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* VIEW 1: EVENTS (Neat List Rows matching reference bottom-right) */}
      {activeView === "events" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/12 bg-[#050508] px-4 py-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-white/55">Type:</span>
              {(["All", "Hackathon", "Ideathon", "Case Challenge"] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEventTypeFilter(t)}
                    className={`rounded-xl border px-2.5 py-1 text-xs font-medium transition duration-200 ${FOCUS_RING} ${
                      eventTypeFilter === t
                        ? "border-white/50 bg-[#0C2042] text-white"
                        : "border-white/12 bg-black text-white/65 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-white/55">Stage:</span>
              {(["All", "Class 10", "Bachelor's"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setEventStageFilter(s)}
                  className={`rounded-xl border px-2.5 py-1 text-xs font-medium transition duration-200 ${FOCUS_RING} ${
                    eventStageFilter === s
                      ? "border-white/50 bg-[#0C2042] text-white"
                      : "border-white/12 bg-black text-white/65 hover:text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/25 bg-[#050508] p-6 text-center text-xs text-white/60">
              No preset sample events match those filters. Try selecting{" "}
              <strong className="text-white">All Domains</strong> or{" "}
              <strong className="text-white">All</strong> types.
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-white/15 bg-[#050508]">
              {/* Desktop Header Row */}
              <div className="hidden grid-cols-12 gap-3 border-b border-white/12 bg-[#071329]/50 px-5 py-3 text-xs font-semibold text-white/60 md:grid">
                <div className="col-span-5">Event</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-3">Stages &amp; Format</div>
                <div className="col-span-2 text-right">Official Portal</div>
              </div>

              <div className="divide-y divide-white/10">
                {filteredEvents.map((ev) => (
                  <article
                    key={ev.id}
                    className="grid gap-3 px-5 py-4 transition duration-200 hover:bg-[#071329]/35 md:grid-cols-12 md:items-center"
                  >
                    <div className="md:col-span-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">
                          {ev.title}
                        </h3>
                        <span className="rounded-xl border border-white/25 bg-black px-2 py-0.5 text-[10px] font-medium text-white/75">
                          Sample event
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-white/60">{ev.description}</p>
                      <p className="mt-1 text-[11px] text-white/45">
                        {ev.sourceLabel} · Deliverable: {ev.deliverableExample}
                      </p>
                    </div>

                    <div className="text-xs text-white/80 md:col-span-2">
                      <span className="font-medium text-white">{ev.eventType}</span>
                      <div className="text-[11px] text-white/50">{ev.domain}</div>
                    </div>

                    <div className="text-xs text-white/75 md:col-span-3">
                      <div>{ev.eligibleStages.join(", ")}</div>
                      <div className="text-[11px] text-white/50">{ev.format}</div>
                    </div>

                    <div className="flex md:col-span-2 md:justify-end">
                      {ev.officialPortalUrl ? (
                        <a
                          href={ev.officialPortalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-black/60 px-3 py-1.5 text-xs font-semibold text-white hover:border-white/55 ${FOCUS_RING}`}
                        >
                          Portal
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      ) : (
                        <span className="text-xs text-white/40">—</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* VIEW 2: JOBS & INTERNSHIPS */}
      {activeView === "jobs" && !profile && (
        <div className="rounded-xl border border-white/12 bg-[#050508] p-8 text-center">
          <h3 className="text-base font-semibold text-white">
            Complete Onboarding to Score Eligibility &amp; Readiness
          </h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-white/60">
            Select your stage and pathway first to separate official eligibility from preparation targets.
          </p>
          <button
            type="button"
            onClick={onGoOnboarding}
            className={`mt-4 rounded-xl border border-white/30 bg-[#0C2042] px-4 py-2 text-xs font-semibold text-white hover:border-white/60 ${FOCUS_RING}`}
          >
            Go to Onboarding
          </button>
        </div>
      )}

      {activeView === "jobs" && profile && (
        <>
          {liveStatusNote && (
            <div className="rounded-xl border border-white/20 bg-[#071329]/70 px-4 py-2.5 text-xs text-white/85">
              {liveStatusNote}
            </div>
          )}

          <div className="overflow-hidden rounded-xl border border-white/15 bg-[#050508]">
            <div className="divide-y divide-white/10">
              {filteredJobs.map((opp) => {
                const live = groundedUpdates[opp.id];
                return (
                  <article
                    key={opp.id}
                    className="space-y-3 p-5 transition duration-200 hover:bg-[#071329]/30"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="rounded-xl border border-white/20 bg-black px-2.5 py-0.5 font-semibold text-white/80">
                            {opp.domain} · {opp.category}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 font-semibold ${
                              opp.isStageEligible
                                ? "border border-white bg-white text-black"
                                : opp.isPreparationTarget
                                  ? "border border-dashed border-white/45 bg-[#071329] text-white"
                                  : "border border-dashed border-white/25 bg-black text-white/65"
                            }`}
                          >
                            {opp.isStageEligible ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Lock className="h-3 w-3" />
                            )}
                            {opp.eligibilityBadge}
                          </span>
                          <span className="rounded-xl border border-white/15 bg-[#071329] px-2.5 py-0.5 text-white/80">
                            {opp.cost}
                          </span>
                        </div>

                        <h3 className="mt-2 text-base font-semibold text-white">
                          {opp.title}
                        </h3>
                        <p className="text-xs text-white/55">
                          {opp.organization} · {opp.sourceLabel}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                        <div className="text-lg font-bold tabular-nums text-white">
                          {opp.readinessScore}%
                        </div>
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-white"
                            style={{ width: `${opp.readinessScore}%` }}
                          />
                        </div>
                        <div className="text-[11px] text-white/60">
                          {opp.readinessLabel}
                        </div>
                      </div>
                    </div>

                    <div className="grid gap-2.5 rounded-xl border border-white/10 bg-black/50 p-3.5 text-xs sm:grid-cols-2">
                      <div>
                        <span className="font-semibold text-white">
                          Official Eligibility:{" "}
                        </span>
                        <span className="text-white/75">
                          {opp.officialEligibilityRule}
                        </span>
                      </div>
                      <div>
                        <span className="font-semibold text-white">
                          Preparation Guidance:{" "}
                        </span>
                        <span className="text-white/75">
                          {opp.preparationGuidance}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-white/65">
                        <span>
                          <strong className="text-white/85">Deadline:</strong>{" "}
                          {live ? live.verifiedDeadlineText : opp.deadlineStatus} (
                          {opp.typicalCycle})
                        </span>
                        {opp.matchedSkills.length > 0 && (
                          <span className="text-white/55">
                            · Matched: {opp.matchedSkills.join(", ")}
                          </span>
                        )}
                      </div>

                      <a
                        href={opp.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/30 bg-[#0C2042] px-3.5 py-1.5 text-xs font-semibold text-white hover:border-white/65 ${FOCUS_RING}`}
                      >
                        Official Portal
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
