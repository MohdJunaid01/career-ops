"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  ACADEMIC_STAGES, BUDGET_TIERS, DEMO_CLASS_10_PROFILE, DEMO_FIRST_YEAR_PRESETS,
  DOMAIN_CONTEXT_RULES, getDefaultGoalForContext, resolveProfileDomain,
  type AcademicStage, type BudgetTier, type CareerDomain, type StudentProfile,
} from "@/lib/domain-config";

const DRAFT_KEY = "careerops.onboarding.v1";
const stages: Record<AcademicStage, string> = {
  "Class 10": "Class 10",
  "1st Year": "First year of college",
  "2nd Year": "Second year of college",
  "3rd Year": "Third year of college",
  "Final Year": "Final year of college",
  "Recent Grad": "Recent graduate",
};
const tracks = [
  { id: "Engineering", description: "Build software and solve technical problems.", stream: "Science with Mathematics (PCM)" },
  { id: "Medicine", description: "Explore health sciences and medical education.", stream: "Science with Biology (PCB)" },
  { id: "Commerce", description: "Explore business, economics and finance.", stream: "Commerce" },
] as const;

type Step = "entry" | "stage" | "pathway" | "details" | "samples";
type Draft = Omit<StudentProfile, "stage" | "domain"> & {
  step: Step;
  stage: AcademicStage | "";
  domain: CareerDomain | "";
};
const empty: Draft = {
  step: "entry", stage: "", domain: "", name: "", targetGoal: "", interests: [],
  skills: [], weeklyHours: 6, horizonWeeks: 12, budget: BUDGET_TIERS[0],
};

export function OnboardingPanel({ initialProfile, isGenerating, onSaveAndAnalyze }: {
  initialProfile: StudentProfile | null;
  isGenerating: boolean;
  onSaveAndAnalyze: (profile: StudentProfile) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Draft>(initialProfile ? { ...initialProfile, step: "details" } : empty);
  const [ready, setReady] = useState(Boolean(initialProfile));
  const [message, setMessage] = useState("");
  const [typedCount, setTypedCount] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);
  const { step, stage, domain } = draft;
  const rules = stage && domain ? DOMAIN_CONTEXT_RULES[resolveProfileDomain(stage, domain)] : null;

  useEffect(() => {
    if (initialProfile) return;
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
      if (saved && ["entry", "stage", "pathway", "details", "samples"].includes(saved.step)
        && (saved.stage === "" || ACADEMIC_STAGES.includes(saved.stage))
        && (saved.domain === "" || ["Exploring", "Engineering", "Medicine", "Commerce"].includes(saved.domain))
        && Array.isArray(saved.interests) && Array.isArray(saved.skills)) setDraft({ ...empty, ...saved });
    } catch { /* Storage is optional. */ }
    setReady(true);
  }, [initialProfile]);

  useEffect(() => {
    if (!ready || initialProfile) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* Storage is optional. */ }
  }, [ready, initialProfile, draft]);

  useEffect(() => {
    if (shouldFocus.current) {
      shouldFocus.current = false;
      heading.current?.focus();
    }
  }, [step]);

  function update(fields: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...fields }));
  }

  function go(next: Step) {
    shouldFocus.current = true;
    setMessage("");
    update({ step: next });
  }

  function save(profile: StudentProfile) {
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* Storage is optional. */ }
    void onSaveAndAnalyze(profile);
  }

  const title = {
    entry: "Turn career goals into a realistic study week.",
    stage: "Where are you in your studies?",
    pathway: stage === "Class 10" ? "Which streams interest you?" : "Which pathway interests you?",
    details: "Set your study plan",
    samples: "Choose a sample plan",
  }[step];
  const stepNumber = step === "stage" ? 1 : step === "pathway" ? 2 : step === "details" ? 3 : null;
  const back = step === "details" ? "pathway" : step === "pathway" ? "stage" : "entry";
  const toggle = (field: "interests" | "skills", value: string) => {
    const values = draft[field];
    update({ [field]: values.includes(value) ? values.filter((item) => item !== value) : [...values, value].slice(0, field === "interests" ? 6 : 15) });
  };

  useEffect(() => {
    if (step !== "entry") return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedCount(title.length);
      return;
    }
    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((count) => {
        if (count >= title.length) {
          window.clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, 24);
    return () => window.clearInterval(timer);
  }, [step, title]);

  return (
    <section className={`co-enter w-full text-left ${step === "entry" ? "max-w-2xl py-8 md:py-16" : "mx-auto max-w-3xl py-3 sm:py-4"}`}>
      {step !== "entry" && (
        <div className="mb-4 flex min-h-10 items-center justify-between gap-3">
          <button type="button" className="co-quiet px-0!" onClick={() => go(back)}><ArrowLeft size={16} /> Back</button>
          {stepNumber && <p className="text-sm text-white/65">Step {stepNumber} of 3</p>}
        </div>
      )}
      <div className={step === "entry" ? "co-entry-sheet" : ""}>
        <div className="w-full text-left">
        <h1
          ref={heading}
          tabIndex={-1}
          aria-label={title}
          className={`outline-none ${step === "entry" ? "max-w-xl text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.08] font-medium tracking-[-0.03em]" : "co-heading"}`}
        >
          {step === "entry" ? (
            <>
              <span aria-hidden="true">{title.slice(0, typedCount)}</span>
              {typedCount < title.length && <span className="co-caret" aria-hidden="true" />}
            </>
          ) : (
            title
          )}
        </h1>
        {step === "entry" && (
          <>
            <p className="mt-4 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
              Choose your academic stage and stream, compare tailored career paths, and pace your roadmap around your weekly hours.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-start gap-2">
              <button type="button" className="co-primary" onClick={() => go("stage")}>Get Started <ArrowRight size={16} strokeWidth={1.5} /></button>
              <button type="button" className="co-quiet" onClick={() => go("samples")}>Try a sample plan</button>
            </div>
          </>
        )}
        </div>
        {step === "entry" && (
          <figure className="w-full max-w-md rounded-xl border border-white/10 bg-[#111112] p-4 sm:p-5">
            <figcaption className="flex justify-between gap-2 text-sm">
              <span className="font-medium">Sample study week</span><span className="text-white/65 tabular-nums">6h budget</span>
            </figcaption>
            <div className="co-week-scale" aria-hidden="true"><span>0h</span><span>6h</span></div>
            <div className="co-week-track" role="img" aria-label="Five one-hour tasks and one open hour">
              {[1, 2, 3, 4, 5].map((hour) => <span key={hour} aria-hidden="true" className="co-week-slot co-week-slot-task flex-1" data-next={hour === 1}>{hour}</span>)}
              <span aria-hidden="true" className="co-week-slot co-week-slot-open flex-1" />
            </div>
            <ol className="mt-3 divide-y divide-white/10 text-sm text-white/75">
              <li className="py-2">1 · Create a Python workspace</li>
              <li className="py-2">2 · Run a data validation test</li>
            </ol>
            <p className="mt-2 text-xs text-white/65">5h planned · 1h open</p>
          </figure>
        )}
      </div>
      {step === "stage" && (
        <>
          <fieldset className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <legend className="sr-only">Study stage</legend>
            {ACADEMIC_STAGES.map((value) => (
              <label key={value} className="co-choice">
                <input type="radio" name="stage" checked={stage === value} onChange={() => update({ stage: value, domain: stage === value ? domain : "" })} />
                {stages[value]}
              </label>
            ))}
          </fieldset>
          <button className="co-primary mt-5" disabled={!stage} onClick={() => go("pathway")}>Continue <ArrowRight size={16} /></button>
        </>
      )}
      {step === "pathway" && (
        <>
          <fieldset className="mt-5 grid gap-2">
            <legend className="sr-only">Pathway</legend>
            {tracks.map((track) => (
              <label key={track.id} className="co-choice">
                <input type="radio" name="pathway" checked={domain === track.id} onChange={() => update({ domain: track.id })} />
                <span><strong className="block">{stage === "Class 10" ? track.stream : track.id}</strong>
                  <small className="mt-0.5 hidden text-white/65 sm:block">{track.description}</small></span>
              </label>
            ))}
            {stage === "Class 10" && <label className="co-choice"><input type="radio" name="pathway" checked={domain === "Exploring"} onChange={() => update({ domain: "Exploring" })} /> Compare all streams</label>}
          </fieldset>
          <button className="co-primary mt-5" disabled={!domain} onClick={() => go("details")}>Continue <ArrowRight size={16} /></button>
        </>
      )}
      {step === "samples" && (
        <>
          <p className="mt-3 text-white/65">Use a fictional student profile to explore Career Ops.</p>
          <div className="mt-5 divide-y divide-white/15">
            {Object.entries(DEMO_FIRST_YEAR_PRESETS).map(([key, profile]) => (
              <button key={key} type="button" className="co-list-action" onClick={() => save(profile)} disabled={isGenerating}>
                <span><strong className="block">1st-Year {profile.domain}</strong><small className="text-white/65">{profile.weeklyHours} hours per week</small></span><ArrowRight size={18} />
              </button>
            ))}
            <button type="button" className="co-list-action" onClick={() => save(DEMO_CLASS_10_PROFILE)} disabled={isGenerating}>
              <span><strong className="block">Class 10 stream explorer</strong><small className="text-white/65">{DEMO_CLASS_10_PROFILE.weeklyHours} hours per week</small></span><ArrowRight size={18} />
            </button>
          </div>
        </>
      )}
      {step === "details" && stage && domain && rules && (
        <form className="mt-5 space-y-5" onSubmit={(event) => {
          event.preventDefault();
          if (!draft.interests.length) { setMessage("Choose at least one interest."); return; }
          const { step: _step, ...profile } = draft;
          save({ ...profile, stage, domain, targetGoal: draft.targetGoal.trim() || getDefaultGoalForContext(stage, domain),
            skills: draft.skills.length ? draft.skills : ["Beginner"] });
        }}>
          <p className="text-sm text-white/65">{stages[stage]} · {domain === "Exploring" ? "Stream exploration" : domain}</p>
          {(["interests", "skills"] as const).map((field) => (
            <fieldset key={field}>
              <legend className="mb-2 font-medium">{field === "interests" ? "What interests you?" : "What have you tried? (optional)"}</legend>
              <div className="flex flex-wrap gap-2">
                {[...new Set([...(field === "interests" ? rules.interestPresets : rules.skillPresets), ...draft[field]])].map((value) => (
                  <button key={value} type="button" aria-pressed={draft[field].includes(value)} className="co-chip" onClick={() => toggle(field, value)}>{value}</button>
                ))}
              </div>
              <label className="mt-3 block text-sm text-white/65">
                {field === "interests" ? "Add an interest" : "Add a skill"}
                <input className="co-input mt-1" maxLength={60} onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  const value = event.currentTarget.value.trim();
                  if (value && !draft[field].includes(value)) toggle(field, value);
                  event.currentTarget.value = "";
                }} placeholder="Type and press Enter" />
              </label>
            </fieldset>
          ))}
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Hours per week<input className="co-input mt-1" type="number" min={2} max={50} required value={Number.isNaN(draft.weeklyHours) ? "" : draft.weeklyHours} onChange={(event) => update({ weeklyHours: event.target.valueAsNumber })} /></label>
            <label className="text-sm">Budget<select className="co-input mt-1" value={draft.budget} onChange={(event) => update({ budget: event.target.value as BudgetTier })}>{BUDGET_TIERS.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer text-white/80">Name, goal and planning horizon</summary>
            <div className="mt-3 grid gap-3">
              <label>Name<input className="co-input mt-1" maxLength={60} value={draft.name} onChange={(event) => update({ name: event.target.value })} /></label>
              <label>Goal<input className="co-input mt-1" maxLength={180} value={draft.targetGoal} onChange={(event) => update({ targetGoal: event.target.value })} /></label>
              <label>Planning horizon in weeks<input className="co-input mt-1" type="number" min={4} max={24} required value={Number.isNaN(draft.horizonWeeks) ? "" : draft.horizonWeeks} onChange={(event) => update({ horizonWeeks: event.target.valueAsNumber })} /></label>
            </div>
          </details>
          {message && <p role="alert" className="text-sm">{message}</p>}
          <button type="submit" className="co-primary" disabled={isGenerating}>{isGenerating ? "Comparing paths…" : "See career paths"} <ArrowRight size={16} /></button>
        </form>
      )}
    </section>
  );
}
