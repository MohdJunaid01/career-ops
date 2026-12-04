"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Info, Sparkles } from "lucide-react";
import {
  ACADEMIC_STAGES,
  BUDGET_TIERS,
  DEMO_CLASS_10_PROFILE,
  DEMO_FIRST_YEAR_PRESETS,
  DOMAIN_CONTEXT_RULES,
  getDefaultGoalForContext,
  resolveProfileDomain,
  type AcademicStage,
  type BudgetTier,
  type CareerDomain,
  type StudentProfile,
} from "@/lib/domain-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const DRAFT_KEY = "careerops.onboarding.v1";

const STAGE_META: Record<AcademicStage, { title: string; detail: string }> = {
  "Class 10": { title: "Class 10", detail: "High school stream & subject planning" },
  "1st Year": { title: "1st Year Bachelor's", detail: "Foundations & early portfolio" },
  "2nd Year": { title: "2nd Year Bachelor's", detail: "Core projects & internship prep" },
  "3rd Year": { title: "3rd Year Bachelor's", detail: "Specialization & pre-placement" },
  "Final Year": { title: "Final Year Bachelor's", detail: "Full-time readiness & capstone" },
  "Recent Grad": { title: "Recent Graduate", detail: "Role transition & proof of work" },
};

const PATHWAY_OPTIONS = [
  {
    id: "Engineering" as const,
    label: "Engineering",
    streamLabel: "Science with Mathematics (PCM)",
    desc: "Software engineering, AI systems, developer tools, and computing.",
  },
  {
    id: "Medicine" as const,
    label: "Medicine",
    streamLabel: "Science with Biology (PCB)",
    desc: "Medical education prep, pre-clinical study systems, and biomedical research (no clinical advice).",
  },
  {
    id: "Commerce" as const,
    label: "Commerce",
    streamLabel: "Commerce & Economics",
    desc: "Financial accounting, corporate finance, economics, and business analytics.",
  },
];

type OnboardingStep = "stage" | "pathway" | "focus" | "schedule";

interface Draft {
  step: OnboardingStep;
  stage: AcademicStage | "";
  domain: CareerDomain | "";
  name: string;
  targetGoal: string;
  interests: string[];
  skills: string[];
  weeklyHours: number;
  horizonWeeks: number;
  budget: BudgetTier;
}

const EMPTY_DRAFT: Draft = {
  step: "stage",
  stage: "",
  domain: "",
  name: "",
  targetGoal: "",
  interests: [],
  skills: [],
  weeklyHours: 8,
  horizonWeeks: 12,
  budget: BUDGET_TIERS[0],
};

const STEPS: Array<{ id: OnboardingStep; label: string }> = [
  { id: "stage", label: "Academic Stage" },
  { id: "pathway", label: "Pathway" },
  { id: "focus", label: "Interests & Skills" },
  { id: "schedule", label: "Weekly Budget" },
];

export function OnboardingPanel({
  initialProfile,
  isGenerating,
  onSaveAndAnalyze,
  onBackToLanding,
}: {
  initialProfile: StudentProfile | null;
  isGenerating: boolean;
  onSaveAndAnalyze: (profile: StudentProfile) => Promise<void>;
  onBackToLanding?: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(
    initialProfile
      ? { ...initialProfile, step: "focus" }
      : EMPTY_DRAFT
  );
  const [ready, setReady] = useState(Boolean(initialProfile));
  const [errorMsg, setErrorMsg] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocusRef = useRef(false);

  const { step, stage, domain } = draft;
  const effectiveDomain =
    stage && domain ? resolveProfileDomain(stage, domain) : null;
  const rules = effectiveDomain ? DOMAIN_CONTEXT_RULES[effectiveDomain] : null;

  useEffect(() => {
    if (initialProfile) return;
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
      if (
        saved &&
        ["stage", "pathway", "focus", "schedule"].includes(saved.step) &&
        (saved.stage === "" || ACADEMIC_STAGES.includes(saved.stage)) &&
        (saved.domain === "" ||
          ["Exploring", "Engineering", "Medicine", "Commerce"].includes(saved.domain)) &&
        Array.isArray(saved.interests) &&
        Array.isArray(saved.skills)
      ) {
        setDraft({ ...EMPTY_DRAFT, ...saved });
      }
    } catch {
      // Storage optional
    }
    setReady(true);
  }, [initialProfile]);

  useEffect(() => {
    if (!ready || initialProfile) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // Storage optional
    }
  }, [ready, initialProfile, draft]);

  useEffect(() => {
    if (shouldFocusRef.current) {
      shouldFocusRef.current = false;
      headingRef.current?.focus();
    }
  }, [step]);

  const update = (fields: Partial<Draft>) =>
    setDraft((prev) => ({ ...prev, ...fields }));

  const go = (next: OnboardingStep) => {
    shouldFocusRef.current = true;
    setErrorMsg("");
    update({ step: next });
  };

  const toggleItem = (field: "interests" | "skills", value: string) => {
    const current = draft[field];
    const max = field === "interests" ? 6 : 15;
    update({
      [field]: current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value].slice(0, max),
    });
  };

  const submitProfile = (profile: StudentProfile) => {
    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Storage optional
    }
    void onSaveAndAnalyze(profile);
  };

  const currentIdx = STEPS.findIndex((s) => s.id === step);

  const stepHeading = {
    stage: "Where are you in your academic journey?",
    pathway:
      stage === "Class 10"
        ? "Which Class 11–12 stream do you want to explore?"
        : "Which career pathway are you building toward?",
    focus: "What topics interest you, and what have you tried?",
    schedule: "How many hours per week can you commit?",
  }[step];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 py-4 sm:py-8">
      {/* Top Bar + Progress Stepper */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (step === "stage") {
              onBackToLanding?.();
            } else {
              go(STEPS[Math.max(0, currentIdx - 1)].id);
            }
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          {step === "stage" ? "Home" : "Back"}
        </button>

        <ol className="flex items-center gap-1.5" aria-label="Onboarding progress">
          {STEPS.map((s, idx) => {
            const done = idx < currentIdx;
            const active = idx === currentIdx;
            const canJump =
              s.id === "stage" ||
              (s.id === "pathway" && Boolean(stage)) ||
              ((s.id === "focus" || s.id === "schedule") && Boolean(stage && domain));
            return (
              <li key={s.id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && go(s.id)}
                  className={`inline-flex h-6 items-center gap-1 rounded-md border px-2 font-mono text-[11px] transition-colors disabled:pointer-events-none ${
                    active
                      ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] font-semibold text-[var(--accent-bright)]"
                      : done || canJump
                        ? "border-[var(--border-default)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-[var(--accent-border)]"
                        : "border-[var(--border-subtle)] text-[var(--text-muted)]"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" /> : `0${idx + 1}`}
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Main Conversational Card */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-panel)] sm:p-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent-bright)]">
                Step {currentIdx + 1} of {STEPS.length}
              </p>
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)] outline-none sm:text-3xl"
              >
                {stepHeading}
              </h1>
            </div>

            {step === "stage" && (
              <>
                <fieldset className="grid gap-2.5 sm:grid-cols-2">
                  <legend className="sr-only">Academic Stage</legend>
                  {ACADEMIC_STAGES.map((value) => {
                    const selected = stage === value;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                          selected
                            ? "border-[var(--accent-border)] bg-[var(--accent-subtle)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-default)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="stage"
                          checked={selected}
                          onChange={() =>
                            update({
                              stage: value,
                              domain: stage === value ? domain : "",
                            })
                          }
                          className="mt-1 accent-[var(--accent)]"
                        />
                        <span>
                          <span className="block text-sm font-medium text-[var(--text-primary)]">
                            {STAGE_META[value].title}
                          </span>
                          <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                            {STAGE_META[value].detail}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </fieldset>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
                  <Button
                    type="button"
                    disabled={!stage}
                    onClick={() => go("pathway")}
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                    <span>Quick presets:</span>
                    {(["engineering", "medicine", "commerce"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        disabled={isGenerating}
                        onClick={() => submitProfile(DEMO_FIRST_YEAR_PRESETS[k])}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
                      >
                        1st-Yr {DEMO_FIRST_YEAR_PRESETS[k].domain}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => submitProfile(DEMO_CLASS_10_PROFILE)}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
                    >
                      Class 10
                    </button>
                  </div>
                </div>
              </>
            )}

            {step === "pathway" && (
              <>
                <fieldset className="grid gap-2.5">
                  <legend className="sr-only">Pathway</legend>
                  {PATHWAY_OPTIONS.map((track) => {
                    const selected = domain === track.id;
                    return (
                      <label
                        key={track.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                          selected
                            ? "border-[var(--accent-border)] bg-[var(--accent-subtle)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-default)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name="pathway"
                          checked={selected}
                          onChange={() => update({ domain: track.id })}
                          className="mt-1 accent-[var(--accent)]"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-[var(--text-primary)]">
                            {stage === "Class 10" ? track.streamLabel : track.label}
                          </span>
                          <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                            {track.desc}
                          </span>
                        </span>
                      </label>
                    );
                  })}

                  {stage === "Class 10" && (
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        domain === "Exploring"
                          ? "border-[var(--accent-border)] bg-[var(--accent-subtle)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-default)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="pathway"
                        checked={domain === "Exploring"}
                        onChange={() => update({ domain: "Exploring" })}
                        className="mt-1 accent-[var(--accent)]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-[var(--text-primary)]">
                          Compare All Streams (Engineering, Medicine &amp; Commerce)
                        </span>
                        <span className="mt-0.5 block text-xs text-[var(--text-secondary)]">
                          See side-by-side Class 11–12 subject combinations and CBSE guidance.
                        </span>
                      </span>
                    </label>
                  )}
                </fieldset>

                {domain === "Medicine" && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3.5 text-xs text-[var(--text-secondary)]">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-bright)]" />
                    <div>
                      <strong className="font-semibold text-[var(--text-primary)]">
                        Medical Education &amp; Career Prep Only:
                      </strong>{" "}
                      Career Ops builds pre-clinical study systems and official exam preparation roadmaps. It never provides clinical or medical advice.
                    </div>
                  </div>
                )}

                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <Button
                    type="button"
                    disabled={!domain}
                    onClick={() => go("focus")}
                  >
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </>
            )}

            {step === "focus" && stage && domain && rules && (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{STAGE_META[stage].title}</Badge>
                  <Badge variant="neutral">
                    {domain === "Exploring" ? "Stream Exploration" : domain}
                  </Badge>
                </div>

                {(["interests", "skills"] as const).map((field) => {
                  const presets =
                    field === "interests" ? rules.interestPresets : rules.skillPresets;
                  const allItems = [...new Set([...presets, ...draft[field]])];
                  return (
                    <fieldset key={field} className="space-y-2.5">
                      <legend className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                        {field === "interests"
                          ? "Interests (choose 1–6)"
                          : "Current Skills / Experience (optional)"}
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {allItems.map((item) => {
                          const pressed = draft[field].includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              aria-pressed={pressed}
                              onClick={() => toggleItem(field, item)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                                pressed
                                  ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              {item}
                            </button>
                          );
                        })}
                      </div>
                      <input
                        type="text"
                        maxLength={60}
                        aria-label={
                          field === "interests" ? "Add custom interest" : "Add custom skill"
                        }
                        placeholder={
                          field === "interests"
                            ? "Add another interest and press Enter"
                            : "Add another skill and press Enter"
                        }
                        onKeyDown={(e) => {
                          if (e.key !== "Enter") return;
                          e.preventDefault();
                          const val = e.currentTarget.value.trim();
                          if (val && !draft[field].includes(val)) {
                            toggleItem(field, val);
                          }
                          e.currentTarget.value = "";
                        }}
                        className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                      />
                    </fieldset>
                  );
                })}

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[var(--status-danger)]">
                    {errorMsg}
                  </p>
                )}

                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <Button
                    type="button"
                    onClick={() => {
                      if (!draft.interests.length) {
                        setErrorMsg("Select at least one interest to personalize career paths.");
                        return;
                      }
                      go("schedule");
                    }}
                  >
                    Continue to Schedule
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </>
            )}

            {step === "schedule" && stage && domain && (
              <form
                className="space-y-5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.interests.length) {
                    setErrorMsg("Choose at least one interest first.");
                    return;
                  }
                  submitProfile({
                    name: draft.name.trim(),
                    stage,
                    domain,
                    targetGoal:
                      draft.targetGoal.trim() || getDefaultGoalForContext(stage, domain),
                    interests: draft.interests,
                    skills: draft.skills.length ? draft.skills : ["Beginner"],
                    weeklyHours:
                      Number.isFinite(draft.weeklyHours) && draft.weeklyHours >= 2
                        ? Math.min(50, Math.round(draft.weeklyHours))
                        : 8,
                    horizonWeeks:
                      Number.isFinite(draft.horizonWeeks) && draft.horizonWeeks >= 4
                        ? Math.min(24, Math.round(draft.horizonWeeks))
                        : 12,
                    budget: draft.budget,
                  });
                }}
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Weekly study hours ({draft.weeklyHours}h/wk)</span>
                    <input
                      type="number"
                      min={2}
                      max={50}
                      required
                      value={Number.isNaN(draft.weeklyHours) ? "" : draft.weeklyHours}
                      onChange={(e) => update({ weeklyHours: e.target.valueAsNumber })}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Learning budget</span>
                    <select
                      value={draft.budget}
                      onChange={(e) => update({ budget: e.target.value as BudgetTier })}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    >
                      {BUDGET_TIERS.map((tier) => (
                        <option key={tier} value={tier}>
                          {tier}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Your name (optional)</span>
                    <input
                      type="text"
                      maxLength={60}
                      placeholder="e.g., Aarav"
                      value={draft.name}
                      onChange={(e) => update({ name: e.target.value })}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                    />
                  </label>

                  <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                    <span>Planning horizon (weeks)</span>
                    <input
                      type="number"
                      min={4}
                      max={24}
                      required
                      value={Number.isNaN(draft.horizonWeeks) ? "" : draft.horizonWeeks}
                      onChange={(e) => update({ horizonWeeks: e.target.valueAsNumber })}
                      className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-sm text-[var(--text-primary)]"
                    />
                  </label>
                </div>

                <label className="block space-y-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  <span>Primary goal (optional)</span>
                  <input
                    type="text"
                    maxLength={180}
                    placeholder={getDefaultGoalForContext(stage, domain)}
                    value={draft.targetGoal}
                    onChange={(e) => update({ targetGoal: e.target.value })}
                    className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                </label>

                <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs text-[var(--text-secondary)]">
                  <span>
                    Estimated capacity:{" "}
                    <strong className="font-mono text-[var(--text-primary)]">
                      {(Number.isFinite(draft.weeklyHours) ? draft.weeklyHours : 8) *
                        (Number.isFinite(draft.horizonWeeks) ? draft.horizonWeeks : 12)}
                      h
                    </strong>{" "}
                    total study hours over {draft.horizonWeeks || 12} weeks
                  </span>
                  <Sparkles className="h-4 w-4 text-[var(--accent-bright)]" />
                </div>

                <div className="border-t border-[var(--border-subtle)] pt-4">
                  <Button type="submit" size="lg" loading={isGenerating}>
                    {isGenerating ? "Analyzing Career Paths..." : "Analyze & Compare Paths"}
                    {!isGenerating && <ArrowRight className="h-4 w-4" />}
                  </Button>
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
