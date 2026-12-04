"use client";

import { useState } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  Globe,
  Lock,
} from "lucide-react";
import {
  resolveProfileDomain,
  type CareerDomain,
  type GroundedOpportunityUpdate,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/domain-config";
import { evaluateOpportunities, SAMPLE_EVENTS } from "@/lib/opportunities";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { StateNotice } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type OpportunitiesView = "events" | "jobs";

type DomainFilter = "recommended" | "all" | Exclude<CareerDomain, "Exploring">;

function matchesDomainFilter(
  itemDomain: Exclude<CareerDomain, "Exploring">,
  domainFilter: DomainFilter,
  profileDomain: CareerDomain
): boolean {
  if (domainFilter === "all") return true;
  if (domainFilter === "recommended") {
    return profileDomain === "Exploring" ? true : itemDomain === profileDomain;
  }
  return itemDomain === domainFilter;
}

export function OpportunityRadarPanel({
  profile,
  roadmap,
  activeView,
  onViewChange,
  savedIds,
  onToggleSave,
  geminiConfigured,
  isCheckingLive,
  liveStatusNote,
  groundedUpdates,
  onCheckLiveDeadlines,
  onGoOnboarding,
}: {
  profile: StudentProfile | null;
  roadmap: RoadmapPlan | null;
  activeView: OpportunitiesView;
  onViewChange: (view: OpportunitiesView) => void;
  savedIds: string[];
  onToggleSave: (opportunityId: string) => void;
  geminiConfigured: boolean;
  isCheckingLive: boolean;
  liveStatusNote: string | null;
  groundedUpdates: Record<string, GroundedOpportunityUpdate>;
  onCheckLiveDeadlines: (opportunityIds: string[]) => Promise<void>;
  onGoOnboarding: () => void;
}) {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("recommended");
  const [savedOnly, setSavedOnly] = useState(false);
  const [eventTypeFilter, setEventTypeFilter] = useState<
    "All" | "Hackathon" | "Ideathon" | "Case Challenge"
  >("All");
  const [eventStageFilter, setEventStageFilter] = useState<
    "All" | "Class 10" | "Bachelor's"
  >("All");

  if (!profile) {
    return (
      <StateNotice
        title="Onboarding required"
        description="Set your academic stage and domain to unlock personalized eligibility checks and curated opportunities."
        action={
          <Button size="sm" onClick={onGoOnboarding}>
            Start Onboarding
          </Button>
        }
      />
    );
  }

  const profileDomain = resolveProfileDomain(profile.stage, profile.domain);
  const savedSet = new Set(savedIds);

  const filteredEvents = SAMPLE_EVENTS.filter((ev) => {
    if (!matchesDomainFilter(ev.domain, domainFilter, profileDomain)) return false;
    if (eventTypeFilter !== "All" && ev.eventType !== eventTypeFilter) return false;
    if (eventStageFilter === "Class 10") return ev.eligibleStages.includes("Class 10");
    if (eventStageFilter === "Bachelor's")
      return ev.eligibleStages.some((s) => s !== "Class 10");
    return true;
  });

  const allOpportunities = evaluateOpportunities(profile, roadmap);
  const filteredJobs = allOpportunities.filter((opp) => {
    if (!matchesDomainFilter(opp.domain, domainFilter, profileDomain)) return false;
    if (savedOnly && !savedSet.has(opp.id)) return false;
    return true;
  });

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">Opportunity Discovery</Badge>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {profile.stage} · {profileDomain} · {savedIds.length} saved
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Opportunities &amp; Events
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            Verified official programs and labeled sample events matched to your readiness, stage eligibility, and skill gaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["recommended", "all", "Engineering", "Medicine", "Commerce"] as const).map(
            (filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setDomainFilter(filter)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                  domainFilter === filter
                    ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {filter === "recommended"
                  ? "My Track"
                  : filter === "all"
                    ? "All Domains"
                    : filter}
              </button>
            )
          )}
        </div>
      </header>

      <Tabs
        value={activeView}
        onValueChange={(val) => onViewChange(val as OpportunitiesView)}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList aria-label="Opportunity views">
            <TabsTrigger value="jobs">
              Jobs &amp; Internships ({filteredJobs.length})
            </TabsTrigger>
            <TabsTrigger value="events">
              Events ({filteredEvents.length})
            </TabsTrigger>
          </TabsList>

          {activeView === "jobs" && (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant={savedOnly ? "accent" : "secondary"}
                onClick={() => setSavedOnly((v) => !v)}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Saved ({savedIds.length})
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={!geminiConfigured || filteredJobs.length === 0}
                loading={isCheckingLive}
                onClick={() =>
                  void onCheckLiveDeadlines(filteredJobs.slice(0, 4).map((j) => j.id))
                }
              >
                {!isCheckingLive && <Globe className="h-3.5 w-3.5" />}
                {geminiConfigured ? "Check Live Deadlines" : "Live Grounding (Requires Key)"}
              </Button>
            </div>
          )}
        </div>

        {liveStatusNote && <StateNotice className="mt-4" title={liveStatusNote} />}

        <TabsContent value="jobs" className="space-y-4">
          {filteredJobs.length === 0 ? (
            <StateNotice
              title={savedOnly ? "No saved opportunities match this filter" : "No listings match"}
              description="Try switching to All Domains or clearing the Saved filter."
            />
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filteredJobs.map((opp) => {
                const isSaved = savedSet.has(opp.id);
                const live = groundedUpdates[opp.id];
                return (
                  <Card key={opp.id} className="flex flex-col justify-between">
                    <div>
                      <CardHeader>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="accent">{opp.domain}</Badge>
                            <Badge
                              variant={
                                opp.isStageEligible
                                  ? "success"
                                  : opp.isPreparationTarget
                                    ? "warning"
                                    : "neutral"
                              }
                            >
                              {opp.isStageEligible ? (
                                <Check className="h-3 w-3" />
                              ) : !opp.isPreparationTarget ? (
                                <Lock className="h-3 w-3" />
                              ) : null}
                              {opp.isStageEligible
                                ? "Eligible Now"
                                : opp.isPreparationTarget
                                  ? "Prepare First"
                                  : "Future Stage"}
                            </Badge>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
                              {opp.readinessScore}% match
                            </span>
                            <button
                              type="button"
                              aria-label={isSaved ? "Remove saved opportunity" : "Save opportunity"}
                              aria-pressed={isSaved}
                              onClick={() => onToggleSave(opp.id)}
                              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                                isSaved
                                  ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                                  : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        <CardTitle className="mt-2 text-base">{opp.title}</CardTitle>
                        <CardDescription>
                          {opp.organization} · {opp.category}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="space-y-3 text-xs">
                        <p className="text-[var(--text-secondary)]">
                          <strong className="text-[var(--text-primary)]">
                            Eligibility:
                          </strong>{" "}
                          {opp.officialEligibilityRule}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {opp.matchedSkills.map((s) => (
                            <Badge key={s} variant="success">
                              ✓ {s}
                            </Badge>
                          ))}
                          {opp.missingSkills.map((s) => (
                            <Badge key={s} variant="neutral">
                              Gap: {s}
                            </Badge>
                          ))}
                        </div>

                        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
                          {live ? (
                            <span>
                              <strong className="text-[var(--status-success)]">
                                Live Grounded:
                              </strong>{" "}
                              {live.verifiedDeadlineText} ({live.sourceNote})
                            </span>
                          ) : (
                            <span>
                              <strong>Cycle:</strong> {opp.typicalCycle} ·{" "}
                              {opp.deadlineStatus}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3 text-xs">
                      <span className="text-[var(--text-muted)]">{opp.sourceLabel}</span>
                      <a
                        href={opp.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[var(--accent-bright)] hover:underline"
                      >
                        Official source
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {(["All", "Hackathon", "Ideathon", "Case Challenge"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEventTypeFilter(t)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  eventTypeFilter === t
                    ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {t}
              </button>
            ))}
            <span className="mx-1 text-[var(--border-strong)]">|</span>
            {(["All", "Class 10", "Bachelor's"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setEventStageFilter(st)}
                className={`rounded-md border px-2.5 py-1 text-xs font-medium ${
                  eventStageFilter === st
                    ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {filteredEvents.map((ev) => (
              <Card key={ev.id}>
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Badge variant="accent">{ev.domain}</Badge>
                      <Badge variant="neutral">{ev.eventType}</Badge>
                    </div>
                    <Badge variant="warning">Sample event</Badge>
                  </div>
                  <CardTitle className="mt-2 text-base">{ev.title}</CardTitle>
                  <CardDescription>
                    {ev.format}
                    {ev.officialPortalName ? ` · ${ev.officialPortalName}` : ""}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-[var(--text-secondary)]">
                  <p>{ev.description}</p>
                  <p className="text-[11px] text-[var(--text-primary)]">
                    <strong>Deliverable:</strong> {ev.deliverableExample}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--text-muted)]">
                    Eligible: {ev.eligibleStages.join(", ")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
