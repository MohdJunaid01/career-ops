"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BookOpen,
  Check,
  Clock,
  Cog,
  Cross,
  GraduationCap,
  Loader2,
  Plus,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import {
  ACADEMIC_STAGES,
  ACADEMIC_STAGE_LABELS,
  BUDGET_TIERS,
  CAREER_DOMAIN_LABELS,
  DEMO_CLASS_10_PROFILE,
  DEMO_FIRST_YEAR_PRESETS,
  DOMAIN_CONTEXT_RULES,
  FOCUS_RING,
  getDefaultGoalForContext,
  resolveProfileDomain,
  type AcademicStage,
  type BudgetTier,
  type CareerDomain,
  type StudentProfile,
} from "@/lib/domain-config";

interface OnboardingPanelProps {
  initialProfile: StudentProfile | null;
  isGenerating: boolean;
  onSaveAndAnalyze: (profile: StudentProfile) => Promise<void>;
}

const PRESET_CARDS = [
  {
    key: "engineering",
    label: "1st-Year Engineering",
    sub: "Python, TypeScript, Git · 10h/wk",
  },
  {
    key: "medicine",
    label: "1st-Year Medicine",
    sub: "Pre-clinical prep (non-clinical) · 8h/wk",
  },
  {
    key: "commerce",
    label: "1st-Year Commerce",
    sub: "Accounting, Excel, Economics · 10h/wk",
  },
] as const;

const PATHWAY_CARDS = [
  {
    id: "class10",
    title: "Class 10",
    desc: "Build a strong foundation and explore Engineering, Medicine & Commerce streams.",
    icon: BookOpen,
  },
  {
    id: "engineering",
    title: "Engineering",
    desc: "Pursue a career in software engineering, AI systems, and computing.",
    icon: Cog,
  },
  {
    id: "medicine",
    title: "Medicine",
    desc: "Prepare for medical education, study systems, and biomedical research (no clinical advice).",
    icon: Cross,
  },
  {
    id: "commerce",
    title: "Commerce",
    desc: "Build a career in accounting, corporate finance, economics, and analytics.",
    icon: BarChart3,
  },
] as const;

interface TagSelectorProps {
  label: string;
  presets: string[];
  selected: string[];
  max: number;
  placeholder: string;
  inputAriaLabel: string;
  activeVariant: "light" | "navy";
  onToggle: (item: string) => void;
  onAddCustom: (value: string) => boolean;
}

function TagSelector({
  label,
  presets,
  selected,
  max,
  placeholder,
  inputAriaLabel,
  activeVariant,
  onToggle,
  onAddCustom,
}: TagSelectorProps) {
  const [draft, setDraft] = useState("");
  const customItems = selected.filter((item) => !presets.includes(item));

  const submitDraft = () => {
    if (onAddCustom(draft)) {
      setDraft("");
    }
  };

  const activeChipClass =
    activeVariant === "light"
      ? "border-white bg-white text-black"
      : "border-white/60 bg-[#0C2042] text-white";

  return (
    <div>
      <span className="text-xs font-semibold uppercase tracking-wider text-white/65">
        {label} ({selected.length}/{max})
      </span>
      <div className="mt-2 flex flex-wrap gap-2">
        {presets.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(item)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition duration-200 ${FOCUS_RING} ${
                active
                  ? activeChipClass
                  : "border-white/15 bg-black text-white/75 hover:border-white/35 hover:text-white"
              }`}
            >
              {item}
            </button>
          );
        })}
        {customItems.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={true}
            aria-label={`Remove ${item}`}
            onClick={() => onToggle(item)}
            className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-medium ${FOCUS_RING} ${activeChipClass}`}
          >
            {item}
            <X className="h-3 w-3" aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="mt-2.5 flex gap-2">
        <input
          type="text"
          value={draft}
          aria-label={inputAriaLabel}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submitDraft();
            }
          }}
          placeholder={placeholder}
          className={`w-full max-w-xs rounded-xl border border-white/15 bg-black px-3 py-1.5 text-xs text-white placeholder:text-white/35 ${FOCUS_RING}`}
        />
        <button
          type="button"
          onClick={submitDraft}
          className={`inline-flex items-center gap-1 rounded-xl border border-white/20 px-3 py-1.5 text-xs font-medium text-white hover:border-white/45 ${FOCUS_RING}`}
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Add
        </button>
      </div>
    </div>
  );
}

export function OnboardingPanel({
  initialProfile,
  isGenerating,
  onSaveAndAnalyze,
}: OnboardingPanelProps) {
  const [step, setStep] = useState<1 | 2 | 3>(2);
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [stage, setStage] = useState<AcademicStage>(
    initialProfile?.stage ?? "1st Year"
  );
  const [domain, setDomain] = useState<CareerDomain>(
    initialProfile
      ? resolveProfileDomain(initialProfile.stage, initialProfile.domain)
      : "Engineering"
  );
  const [targetGoal, setTargetGoal] = useState(
    initialProfile?.targetGoal ?? DEMO_FIRST_YEAR_PRESETS.engineering.targetGoal
  );
  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests ?? [...DEMO_FIRST_YEAR_PRESETS.engineering.interests]
  );
  const [skills, setSkills] = useState<string[]>(
    initialProfile?.skills ?? [...DEMO_FIRST_YEAR_PRESETS.engineering.skills]
  );
  const [weeklyHours, setWeeklyHours] = useState<number>(
    initialProfile?.weeklyHours ?? 10
  );
  const [horizonWeeks, setHorizonWeeks] = useState<number>(
    initialProfile?.horizonWeeks ?? 12
  );
  const [budget, setBudget] = useState<BudgetTier>(
    initialProfile?.budget ?? "$0 / Free only"
  );
  const [formError, setFormError] = useState<string | null>(null);

  const domainRule = DOMAIN_CONTEXT_RULES[domain];

  const toggleItem = (
    item: string,
    list: string[],
    setter: (next: string[]) => void,
    max: number
  ) => {
    if (list.includes(item)) {
      setter(list.filter((i) => i !== item));
    } else if (list.length < max) {
      setter([...list, item]);
    }
  };

  const addCustomItem = (
    value: string,
    list: string[],
    setter: (next: string[]) => void,
    max: number
  ): boolean => {
    const trimmed = value.trim();
    if (!trimmed || list.includes(trimmed) || list.length >= max) return false;
    setter([...list, trimmed]);
    return true;
  };

  const applyProfilePreset = (preset: StudentProfile) => {
    setName(preset.name ?? "");
    setStage(preset.stage);
    setDomain(preset.domain);
    setTargetGoal(preset.targetGoal);
    setInterests([...preset.interests]);
    setSkills([...preset.skills]);
    setWeeklyHours(preset.weeklyHours);
    setHorizonWeeks(preset.horizonWeeks);
    setBudget(preset.budget);
    setFormError(null);
  };

  const selectPathwayCard = (
    card: "class10" | "engineering" | "medicine" | "commerce"
  ) => {
    setFormError(null);
    if (card === "class10") {
      setStage("Class 10");
      setDomain("Exploring");
      if (!initialProfile) {
        const rule = DOMAIN_CONTEXT_RULES.Exploring;
        setTargetGoal(getDefaultGoalForContext("Class 10", "Exploring"));
        setInterests(rule.interestPresets.slice(0, 3));
        setSkills(rule.skillPresets.slice(0, 5));
        setWeeklyHours(rule.defaultWeeklyHours);
      }
      return;
    }
    const nextDomain: CareerDomain =
      card === "medicine"
        ? "Medicine"
        : card === "commerce"
          ? "Commerce"
          : "Engineering";
    if (stage === "Class 10") {
      setStage("1st Year");
    }
    setDomain(nextDomain);
    if (!initialProfile) {
      const rule = DOMAIN_CONTEXT_RULES[nextDomain];
      setTargetGoal(getDefaultGoalForContext("1st Year", nextDomain));
      setInterests(rule.interestPresets.slice(0, 3));
      setSkills(rule.skillPresets.slice(0, 5));
      setWeeklyHours(rule.defaultWeeklyHours);
    }
  };

  const handleStageChange = (nextStage: AcademicStage) => {
    setStage(nextStage);
    if (nextStage === "Class 10") {
      setDomain("Exploring");
      if (!initialProfile) {
        const rule = DOMAIN_CONTEXT_RULES.Exploring;
        setTargetGoal(getDefaultGoalForContext("Class 10", "Exploring"));
        setInterests(rule.interestPresets.slice(0, 3));
        setSkills(rule.skillPresets.slice(0, 4));
        setWeeklyHours(rule.defaultWeeklyHours);
      }
    } else if (domain === "Exploring") {
      setDomain("Engineering");
      if (!initialProfile) {
        setTargetGoal(getDefaultGoalForContext(nextStage, "Engineering"));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (targetGoal.trim().length < 3) {
      setFormError("Enter a concise goal (at least 3 characters).");
      setStep(3);
      return;
    }
    if (interests.length === 0) {
      setFormError("Select at least 1 interest.");
      setStep(3);
      return;
    }
    if (skills.length === 0) {
      setFormError("Select or add at least 1 current skill or subject strength.");
      setStep(3);
      return;
    }

    await onSaveAndAnalyze({
      name: name.trim(),
      stage,
      domain,
      targetGoal: targetGoal.trim(),
      interests,
      skills,
      weeklyHours,
      horizonWeeks,
      budget,
    });
  };

  const activePathwayCard =
    stage === "Class 10" && domain === "Exploring"
      ? "class10"
      : domain === "Medicine"
        ? "medicine"
        : domain === "Commerce"
          ? "commerce"
          : "engineering";

  return (
    <section className="space-y-6">
      {/* Top Stepper Header */}
      <div className="rounded-xl border border-white/12 bg-[#050508] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/60">
          <span className="font-semibold uppercase tracking-widest text-white/70">
            Onboarding
          </span>
          <span>Step {step} of 3</span>
        </div>

        <nav aria-label="Onboarding Steps" className="mt-5 grid grid-cols-3 gap-2">
          {(
            [
              { num: 1, label: "Your Profile" },
              { num: 2, label: "Choose Pathway" },
              { num: 3, label: "Set Your Goal" },
            ] as const
          ).map((s) => {
            const isCurrent = step === s.num;
            const isPast = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                onClick={() => setStep(s.num)}
                className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-2.5 text-center transition duration-200 ${FOCUS_RING} ${
                  isCurrent
                    ? "border-white/40 bg-[#0C2042]/70 text-white"
                    : "border-white/10 bg-black/40 text-white/60 hover:border-white/25 hover:text-white"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold ${
                    isPast
                      ? "border-white bg-white text-black"
                      : isCurrent
                        ? "border-white bg-[#0C2042] text-white"
                        : "border-white/30 text-white/60"
                  }`}
                >
                  {isPast ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : s.num}
                </span>
                <span className="text-xs font-medium">{s.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick 1st-Year Demo Preset Strip */}
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
              1st-Year Bachelor&apos;s Demo Presets &amp; Class 10 Starter
            </span>
            <button
              type="button"
              onClick={() => {
                applyProfilePreset(DEMO_CLASS_10_PROFILE);
                setStep(3);
              }}
              className={`rounded-xl border border-white/20 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white transition duration-200 hover:border-white/40 hover:bg-white/10 ${FOCUS_RING}`}
            >
              Load Class 10 Explorer
            </button>
          </div>

          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            {PRESET_CARDS.map((preset) => {
              const selected =
                stage === "1st Year" && domain.toLowerCase() === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    applyProfilePreset(DEMO_FIRST_YEAR_PRESETS[preset.key]);
                    setStep(3);
                  }}
                  className={`rounded-xl border px-3.5 py-2.5 text-left transition duration-200 ${FOCUS_RING} ${
                    selected
                      ? "border-white/50 bg-[#0C2042]/80 text-white"
                      : "border-white/12 bg-black/50 text-white/80 hover:border-white/30 hover:bg-[#071329]/60"
                  }`}
                >
                  <div className="text-xs font-semibold">{preset.label}</div>
                  <div className="mt-0.5 text-[11px] text-white/55">
                    {preset.sub}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Step Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-white/12 bg-[#050508] p-5 sm:p-7"
      >
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white">
                Tell us your academic stage
              </h1>
              <p className="mt-1 text-sm text-white/65">
                Start at Class 10 stream exploration or pick your bachelor&apos;s year. Saved profiles and progress are preserved locally.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="student-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-white/65"
                >
                  Name (Optional)
                </label>
                <input
                  id="student-name"
                  type="text"
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Aarav / Meera / Rohan"
                  className={`mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white placeholder:text-white/35 ${FOCUS_RING}`}
                />
              </div>

              <div>
                <label
                  htmlFor="academic-stage"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/65"
                >
                  <GraduationCap className="h-3.5 w-3.5 text-white/80" aria-hidden="true" />
                  Academic Stage
                </label>
                <select
                  id="academic-stage"
                  value={stage}
                  onChange={(e) =>
                    handleStageChange(e.target.value as AcademicStage)
                  }
                  className={`mt-2 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2.5 text-sm text-white ${FOCUS_RING}`}
                >
                  {ACADEMIC_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {ACADEMIC_STAGE_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`inline-flex items-center gap-2 rounded-xl border border-white/30 bg-[#0C2042] px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:border-white/60 hover:bg-[#0C2042]/90 ${FOCUS_RING}`}
              >
                Continue to Pathway
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Choose your pathway
              </h1>
              <p className="mt-1.5 text-sm text-white/65">
                Tell us where you are or what you want to pursue. We&apos;ll tailor your roadmap, skills, and opportunities.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {PATHWAY_CARDS.map((card) => {
                const Icon = card.icon;
                const isSelected = activePathwayCard === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectPathwayCard(card.id)}
                    className={`flex items-start justify-between gap-4 rounded-xl border p-5 text-left transition duration-200 ${FOCUS_RING} ${
                      isSelected
                        ? "co-focal-panel border-white/60 text-white"
                        : "border-white/15 bg-black/70 text-white/85 hover:border-white/35 hover:bg-[#071329]/60"
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-black/60 text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <div className="text-base font-semibold text-white">
                          {card.title}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-white/75">
                          {card.desc}
                        </p>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                        isSelected ? "border-white" : "border-white/35"
                      }`}
                    >
                      {isSelected && (
                        <span className="h-2.5 w-2.5 rounded-full bg-white" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-white/80 hover:border-white/35 hover:text-white ${FOCUS_RING}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Stage ({stage})
              </button>

              <button
                type="button"
                onClick={() => setStep(3)}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/35 bg-[#0C2042] px-5 py-3 text-sm font-semibold text-white transition duration-200 hover:border-white/65 sm:flex-initial sm:min-w-[220px] ${FOCUS_RING}`}
              >
                Continue
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-white">
                  Set your goal &amp; constraints
                </h1>
                <p className="mt-1 text-sm text-white/65">
                  Active context: <strong>{stage}</strong> ·{" "}
                  <strong>{CAREER_DOMAIN_LABELS[domain]}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStep(2)}
                className={`inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-medium text-white/75 hover:border-white/35 hover:text-white ${FOCUS_RING}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Change Pathway
              </button>
            </div>

            {domain === "Medicine" && (
              <div className="rounded-xl border border-white/20 bg-[#071329]/80 px-4 py-3 text-xs text-white/85">
                <strong>Medical Education &amp; Career Prep Only:</strong> Guidance covers pre-clinical study systems, research literacy, and official eligibility criteria—never clinical, diagnostic, or patient-care advice.
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="stage-step3"
                  className="block text-xs font-semibold uppercase tracking-wider text-white/65"
                >
                  Academic Stage
                </label>
                <select
                  id="stage-step3"
                  value={stage}
                  onChange={(e) =>
                    handleStageChange(e.target.value as AcademicStage)
                  }
                  className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2 text-sm text-white ${FOCUS_RING}`}
                >
                  {ACADEMIC_STAGES.map((s) => (
                    <option key={s} value={s}>
                      {ACADEMIC_STAGE_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="target-goal"
                  className="block text-xs font-semibold uppercase tracking-wider text-white/65"
                >
                  Primary Goal
                </label>
                <input
                  id="target-goal"
                  type="text"
                  maxLength={180}
                  value={targetGoal}
                  onChange={(e) => setTargetGoal(e.target.value)}
                  className={`mt-1.5 w-full rounded-xl border border-white/15 bg-black px-3.5 py-2 text-sm text-white ${FOCUS_RING}`}
                />
              </div>
            </div>

            <TagSelector
              label="Interests"
              presets={domainRule.interestPresets}
              selected={interests}
              max={6}
              placeholder="Add custom interest..."
              inputAriaLabel="Add custom interest"
              activeVariant="light"
              onToggle={(item) => toggleItem(item, interests, setInterests, 6)}
              onAddCustom={(val) => addCustomItem(val, interests, setInterests, 6)}
            />

            <TagSelector
              label="Current Skills & Subject Strengths"
              presets={domainRule.skillPresets}
              selected={skills}
              max={15}
              placeholder="Add custom skill or subject..."
              inputAriaLabel="Add custom skill or subject"
              activeVariant="navy"
              onToggle={(item) => toggleItem(item, skills, setSkills, 15)}
              onAddCustom={(val) => addCustomItem(val, skills, setSkills, 15)}
            />

            <div className="grid gap-5 rounded-xl border border-white/12 bg-black/60 p-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="weekly-hours"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/75"
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  Weekly Time: {weeklyHours} hrs/wk
                </label>
                <input
                  id="weekly-hours"
                  type="range"
                  min={2}
                  max={40}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(Number(e.target.value))}
                  className={`mt-3 w-full accent-white ${FOCUS_RING}`}
                />
                <div className="mt-1 flex justify-between text-[11px] text-white/45">
                  <span>2h</span>
                  <span>10h</span>
                  <span>40h</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="horizon-weeks"
                  className="block text-xs font-semibold uppercase tracking-wider text-white/75"
                >
                  Horizon: {horizonWeeks} weeks
                </label>
                <input
                  id="horizon-weeks"
                  type="range"
                  min={4}
                  max={24}
                  value={horizonWeeks}
                  onChange={(e) => setHorizonWeeks(Number(e.target.value))}
                  className={`mt-3 w-full accent-white ${FOCUS_RING}`}
                />
                <div className="mt-1 flex justify-between text-[11px] text-white/45">
                  <span>4 wks</span>
                  <span>12 wks</span>
                  <span>24 wks</span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="budget-tier"
                  className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/75"
                >
                  <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  Budget
                </label>
                <select
                  id="budget-tier"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value as BudgetTier)}
                  className={`mt-2 w-full rounded-xl border border-white/15 bg-black px-3 py-2 text-sm text-white ${FOCUS_RING}`}
                >
                  {BUDGET_TIERS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-dashed border-white/45 bg-[#071329] px-4 py-2.5 text-sm text-white"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-white/50">
                Saved locally in your browser. Paths generate via the active server runtime.
              </p>
              <button
                type="submit"
                disabled={isGenerating}
                className={`inline-flex items-center gap-2 rounded-xl border border-white/40 bg-[#0C2042] px-5 py-2.5 text-sm font-semibold text-white transition duration-200 hover:border-white/75 disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analyzing Paths...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    Save Profile &amp; Launch Dashboard
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>
    </section>
  );
}
