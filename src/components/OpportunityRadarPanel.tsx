"use client";

import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { resolveProfileDomain, type CareerDomain, type GroundedOpportunityUpdate, type RoadmapPlan, type StudentProfile } from "@/lib/domain-config";
import { evaluateOpportunities, SAMPLE_EVENTS } from "@/lib/opportunities";

export type OpportunitiesView = "events" | "jobs";
type DomainFilter = "recommended" | "all" | Exclude<CareerDomain, "Exploring">;
const views = [{ id: "jobs", label: "Jobs & Internships" }, { id: "events", label: "Events" }] as const;

export function OpportunityRadarPanel({
  profile, roadmap, activeView, onViewChange, geminiConfigured, isCheckingLive, liveStatusNote,
  groundedUpdates, onCheckLiveDeadlines, onGoOnboarding,
}: {
  profile: StudentProfile | null;
  roadmap: RoadmapPlan | null;
  activeView: OpportunitiesView;
  onViewChange: (view: OpportunitiesView) => void;
  geminiConfigured: boolean;
  isCheckingLive: boolean;
  liveStatusNote: string | null;
  groundedUpdates: Record<string, GroundedOpportunityUpdate>;
  onCheckLiveDeadlines: (opportunityIds: string[]) => Promise<void>;
  onGoOnboarding: () => void;
}) {
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("recommended");
  const [eventType, setEventType] = useState("All");
  const [eventStage, setEventStage] = useState("All");
  const refs = useRef<Partial<Record<OpportunitiesView, HTMLButtonElement | null>>>({});
  const domain = profile ? resolveProfileDomain(profile.stage, profile.domain) : "Exploring";
  const matches = (value: CareerDomain) => domainFilter === "all"
    || (domainFilter === "recommended" ? domain === "Exploring" || domain === value : domainFilter === value);
  const jobs = profile ? evaluateOpportunities(profile, roadmap).filter((item) => matches(item.domain)) : [];
  const events = SAMPLE_EVENTS.filter((item) => matches(item.domain)
    && (eventType === "All" || item.eventType === eventType)
    && (eventStage === "All" || (eventStage === "Class 10"
      ? item.eligibleStages.includes("Class 10") : item.eligibleStages.some((stage) => stage !== "Class 10"))));

  return (
    <section className="co-enter">
      <h1 className="co-heading">Opportunities</h1>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-white/15">
        <div role="tablist" aria-label="Opportunity types" className="flex flex-wrap gap-4">
          {views.map(({ id, label }) => <button key={id} ref={(el) => { refs.current[id] = el; }} id={`opp-tab-${id}`}
            type="button" role="tab" aria-controls="opp-tabpanel" aria-selected={activeView === id} tabIndex={activeView === id ? 0 : -1}
            className={`min-h-11 border-b-2 text-sm font-semibold transition-colors duration-200 ${activeView === id ? "border-white text-white" : "border-transparent text-white/65"}`}
            onClick={() => onViewChange(id)} onKeyDown={(event) => {
              if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === "Home" ? "jobs" : event.key === "End" ? "events" : id === "jobs" ? "events" : "jobs";
              onViewChange(next);
              refs.current[next]?.focus();
            }}>{label}</button>)}
        </div>
        {activeView === "jobs" && geminiConfigured && jobs.length > 0 && (
          <button type="button" className="co-quiet" disabled={isCheckingLive} onClick={() => onCheckLiveDeadlines(jobs.slice(0, 4).map((item) => item.id))}>
            {isCheckingLive ? "Checking deadlines…" : "Check live deadlines"}
          </button>
        )}
      </div>
      <div id="opp-tabpanel" role="tabpanel" aria-labelledby={`opp-tab-${activeView}`}>
        <div className="my-4 flex flex-wrap gap-3">
          <label className="text-sm text-white/80">Domain
            <select className="co-input mt-1" value={domainFilter} onChange={(event) => setDomainFilter(event.target.value as DomainFilter)}>
              <option value="recommended">{domain === "Exploring" ? "My streams" : `My domain · ${domain}`}</option>
              <option value="all">All domains</option><option>Engineering</option><option>Medicine</option><option>Commerce</option>
            </select>
          </label>
          {activeView === "events" && <>
            <label className="text-sm text-white/80">Event type<select className="co-input mt-1" value={eventType} onChange={(event) => setEventType(event.target.value)}>
              <option>All</option><option>Hackathon</option><option>Ideathon</option><option>Case Challenge</option>
            </select></label>
            <label className="text-sm text-white/80">Stage<select className="co-input mt-1" value={eventStage} onChange={(event) => setEventStage(event.target.value)}>
              <option>All</option><option>Class 10</option><option>Bachelor&apos;s</option>
            </select></label>
          </>}
        </div>

        {liveStatusNote && activeView === "jobs" && <p role="status" className="mb-3 text-sm text-white/75">{liveStatusNote}</p>}
        {activeView === "events" ? (
          <ul className="divide-y divide-white/15">
            {events.map((item) => <li key={item.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto]">
              <div><p className="text-xs text-white/65">Sample event · {item.eventType} · {item.format}</p>
                <h2 className="mt-1 text-xl font-semibold tracking-tight">{item.title}</h2>
                <p className="mt-1 text-sm text-white/75">{item.eligibleStages.join(", ")}</p>
                <p className="mt-1 text-sm text-white/75">Practice deliverable: {item.deliverableExample}</p>
                <p className="mt-1 text-sm text-white/65">{item.description}</p>
              </div>
              {item.officialPortalUrl && <a className="co-quiet self-start justify-self-start" href={item.officialPortalUrl}>Related official portal <ArrowUpRight size={15} /></a>}
            </li>)}
            {!events.length && <li className="py-4 text-sm text-white/70">No sample events match these filters.</li>}
          </ul>
        ) : profile ? (
          <ul className="divide-y divide-white/15">
            {jobs.map((item) => {
              const live = groundedUpdates[item.id];
              return <li key={item.id} className="grid gap-2 py-4 sm:grid-cols-[1fr_auto]">
                <div><p className="text-xs font-medium text-white/65">{item.organization} · {item.category}</p>
                  <h2 className="mt-1 text-lg font-medium">{item.title}</h2>
                  <p className="mt-1 text-sm text-white/85">{item.eligibilityBadge}</p>
                  <p className="mt-2 text-sm text-white/85"><strong>Prepare</strong> · {item.preparationGuidance.replace(/^Preparation(?: \([^)]*\))?:\s*/i, "")}</p>
                  <p className="mt-1 text-sm text-white/70"><strong>Eligibility</strong> · {item.officialEligibilityRule.replace(/^Official eligibility:\s*/i, "")}</p>
                  <p className="mt-1 text-xs text-white/65">{live ? live.verifiedDeadlineText : item.deadlineStatus}</p>
                </div>
                <a className="co-quiet self-start justify-self-start" href={item.officialUrl}>Official portal <ArrowUpRight size={15} /></a>
              </li>;
            })}
            {!jobs.length && <li className="py-4 text-sm text-white/70">No opportunities match this domain.</li>}
          </ul>
        ) : <button type="button" className="co-primary" onClick={onGoOnboarding}>Set up your plan</button>}
      </div>
    </section>
  );
}
