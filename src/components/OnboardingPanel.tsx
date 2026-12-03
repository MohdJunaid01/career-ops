"use client";

import { useState } from "react";
import {
  Briefcase,
  Clock,
  Code2,
  Compass,
  GraduationCap,
  Loader2,
  Plus,
  Sparkles,
  Stethoscope,
  Wallet,
  X,
} from "lucide-react";
import {
  ACADEMIC_STAGES,
  ACADEMIC_STAGE_LABELS,
  BUDGET_TIERS,
  CAREER_DOMAINS,
  CAREER_DOMAIN_LABELS,
  DEMO_FIRST_YEAR_PRESETS,
  type AcademicStage,
  type BudgetTier,
  type CareerDomain,
  type StudentProfile,
} from "@/lib/schemas";

const INTEREST_PRESETS_BY_DOMAIN: Record<CareerDomain, string[]> = {
  Exploring: [
    "Computer Science & Math",
    "Human Biology & Pre-Med",
    "Economics & Financial Markets",
    "AI/ML Systems",
    "Public Health Education",
    "Business Analytics",
  ],
  Engineering: [
    "Full-Stack Engineering",
    "AI/ML Systems",
    "Backend & Distributed Systems",
    "Developer Tools",
    "Cloud & DevOps",
    "Cybersecurity",
  ],
  Medicine: [
    "Anatomy & Physiology Foundations",
    "Biomedical Research Literacy",
    "Public Health & Epidemiology",
    "Biochemistry & Genetics",
    "Medical Ethics & Communication",
  ],
  Commerce: [
    "Financial Accounting & Audit",
    "Corporate Finance & Valuation",
    "Business Analytics & FinTech",
    "Macroeconomics & Policy",
    "CA / CFA Exam Preparation",
  ],
};

const SKILL_PRESETS_BY_DOMAIN: Record<CareerDomain, string[]> = {
  Exploring: [
    "Math",
    "Python",
    "Biology",
    "Chemistry",
    "Economics",
    "HTML/CSS",
    "Excel / Spreadsheets",
    "Problem Solving",
    "Academic Writing",
  ],
  Engineering: [
    "Python",
    "TypeScript",
    "React",
    "Git",
    "SQL",
    "HTML/CSS",
    "C++",
    "Java",
    "DSA",
  ],
  Medicine: [
    "Biology",
    "Chemistry",
    "Academic Writing",
    "Biostatistics Basics",
    "Study Systems",
    "Research Ethics",
    "Excel / Spreadsheets",
  ],
  Commerce: [
    "Financial Accounting",
    "Excel / Spreadsheets",
    "Economics",
    "SQL",
    "Communication",
    "Presentation",
    "Math",
  ],
};

const DEFAULT_GOAL_BY_CONTEXT = (
  stage: AcademicStage,
  domain: CareerDomain
): string => {
  if (stage === "Class 10") {
    return "Explore Class 11–12 streams across Engineering, Medicine & Commerce and build strong foundations";
  }
  if (domain === "Medicine") {
    return DEMO_FIRST_YEAR_PRESETS.medicine.targetGoal;
  }
  if (domain === "Commerce") {
    return DEMO_FIRST_YEAR_PRESETS.commerce.targetGoal;
  }
  return DEMO_FIRST_YEAR_PRESETS.engineering.targetGoal;
};

interface OnboardingPanelProps {
  initialProfile: StudentProfile | null;
  isGenerating: boolean;
  onSaveAndAnalyze: (profile: StudentProfile) => Promise<void>;
}

export function OnboardingPanel({
  initialProfile,
  isGenerating,
  onSaveAndAnalyze,
}: OnboardingPanelProps) {
  const [name, setName] = useState(initialProfile?.name ?? "");
  const [stage, setStage] = useState<AcademicStage>(
    initialProfile?.stage ?? "1st Year"
  );
  const [domain, setDomain] = useState<CareerDomain>(
    initialProfile?.domain ??
      (initialProfile?.stage === "Class 10" ? "Exploring" : "Engineering")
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

  const [customInterest, setCustomInterest] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const interestPresets = INTEREST_PRESETS_BY_DOMAIN[domain];
  const skillPresets = SKILL_PRESETS_BY_DOMAIN[domain];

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
    clear: (v: string) => void,
    list: string[],
    setter: (next: string[]) => void,
    max: number
  ) => {
    const trimmed = value.trim();
    if (!trimmed || list.includes(trimmed) || list.length >= max) return;
    setter([...list, trimmed]);
    clear("");
  };

  const loadPreset = (key: "engineering" | "medicine" | "commerce") => {
    const preset = DEMO_FIRST_YEAR_PRESETS[key];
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

  const loadClass10Explorer = () => {
    setName("Diya (Demo · Class 10)");
    setStage("Class 10");
    setDomain("Exploring");
    setTargetGoal(
      "Compare Class 11–12 streams across Engineering, Medicine & Commerce and build foundations"
    );
    setInterests([
      "Computer Science & Math",
      "Human Biology & Pre-Med",
      "Economics & Financial Markets",
    ]);
    setSkills(["Math", "Python", "Biology", "Economics", "Problem Solving"]);
    setWeeklyHours(6);
    setHorizonWeeks(12);
    setBudget("$0 / Free only");
    setFormError(null);
  };

  const handleStageChange = (nextStage: AcademicStage) => {
    setStage(nextStage);
    if (nextStage === "Class 10") {
      setDomain("Exploring");
      setTargetGoal(DEFAULT_GOAL_BY_CONTEXT("Class 10", "Exploring"));
      if (!initialProfile) {
        setInterests([
          "Computer Science & Math",
          "Human Biology & Pre-Med",
          "Economics & Financial Markets",
        ]);
        setSkills(["Math", "Python", "Biology", "Economics"]);
        setWeeklyHours(6);
      }
    } else if (domain === "Exploring") {
      setDomain("Engineering");
      setTargetGoal(DEFAULT_GOAL_BY_CONTEXT(nextStage, "Engineering"));
    }
  };

  const handleDomainChange = (nextDomain: CareerDomain) => {
    setDomain(nextDomain);
    if (!initialProfile) {
      setTargetGoal(DEFAULT_GOAL_BY_CONTEXT(stage, nextDomain));
      setInterests(INTEREST_PRESETS_BY_DOMAIN[nextDomain].slice(0, 3));
      setSkills(SKILL_PRESETS_BY_DOMAIN[nextDomain].slice(0, 4));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (targetGoal.trim().length < 3) {
      setFormError("Please enter a concise goal (at least 3 characters).");
      return;
    }
    if (interests.length === 0) {
      setFormError("Select at least 1 interest.");
      return;
    }
    if (skills.length === 0) {
      setFormError("Select or add at least 1 current skill or subject strength.");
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

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="border-b border-slate-100 pb-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Student Onboarding & Constraints
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Start at Class 10 stream exploration or pick a 1st-year bachelor&apos;s demo preset across Engineering, Medicine, or Commerce.
            </p>
          </div>
          <button
            type="button"
            onClick={loadClass10Explorer}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-100"
          >
            <Compass className="h-3.5 w-3.5 text-teal-700" />
            Try Class 10 Stream Explorer
          </button>
        </div>

        {/* Equally prominent 1st-year bachelor's demo presets */}
        <div className="mt-4">
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            1st-Year Bachelor&apos;s Demo Presets (Select Any Domain)
          </div>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => loadPreset("engineering")}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                stage === "1st Year" && domain === "Engineering"
                  ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600/30"
                  : "border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/40"
              }`}
            >
              <Code2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  1st-Year Engineering
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Python, TypeScript, Git · CS foundations & STEP/OSS
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => loadPreset("medicine")}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                stage === "1st Year" && domain === "Medicine"
                  ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600/30"
                  : "border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/40"
              }`}
            >
              <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  1st-Year Medicine
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Pre-clinical study systems & research prep (non-clinical)
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => loadPreset("commerce")}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${
                stage === "1st Year" && domain === "Commerce"
                  ? "border-teal-600 bg-teal-50/70 ring-1 ring-teal-600/30"
                  : "border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-teal-50/40"
              }`}
            >
              <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div>
                <div className="text-xs font-semibold text-slate-900">
                  1st-Year Commerce
                </div>
                <div className="mt-0.5 text-[11px] text-slate-600">
                  Accounting, Excel, Economics · CA/Finance/Analytics
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="student-name"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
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
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label
              htmlFor="academic-stage"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              <GraduationCap className="h-3.5 w-3.5 text-teal-700" />
              Academic Stage
            </label>
            <select
              id="academic-stage"
              value={stage}
              onChange={(e) => handleStageChange(e.target.value as AcademicStage)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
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
              htmlFor="career-domain"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
            >
              Domain / Stream Focus
            </label>
            <select
              id="career-domain"
              value={domain}
              onChange={(e) => handleDomainChange(e.target.value as CareerDomain)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            >
              {CAREER_DOMAINS.map((d) => (
                <option key={d} value={d}>
                  {CAREER_DOMAIN_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
        </div>

        {stage === "Class 10" && (
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-950">
            <strong>Class 10 Multi-Stream Mode:</strong> Career Ops compares Class 11–12 streams across <strong>Engineering (PCM+CS)</strong>, <strong>Medicine (PCB, non-clinical study prep)</strong>, and <strong>Commerce (+Math/Accountancy)</strong> with board-exam-safe pacing.
          </div>
        )}

        {domain === "Medicine" && (
          <div className="rounded-xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-sky-950">
            <strong>Medical Education & Career Prep Only:</strong> Guidance covers pre-clinical study systems, research literacy, and official eligibility criteria—never clinical, diagnostic, or patient-care advice.
          </div>
        )}

        <div>
          <label
            htmlFor="target-goal"
            className="block text-xs font-semibold uppercase tracking-wide text-slate-600"
          >
            Primary Goal
          </label>
          <input
            id="target-goal"
            type="text"
            maxLength={180}
            value={targetGoal}
            onChange={(e) => setTargetGoal(e.target.value)}
            placeholder="Describe your study or career preparation goal..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Interests ({interests.length}/6)
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {interestPresets.map((item) => {
              const active = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, interests, setInterests, 6)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-teal-700 bg-teal-700 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {item}
                </button>
              );
            })}
            {interests
              .filter((i) => !interestPresets.includes(i))
              .map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, interests, setInterests, 6)}
                  className="inline-flex items-center gap-1 rounded-full border border-teal-700 bg-teal-700 px-3 py-1 text-xs font-medium text-white"
                >
                  {item}
                  <X className="h-3 w-3" />
                </button>
              ))}
          </div>
          <div className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={customInterest}
              onChange={(e) => setCustomInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomItem(
                    customInterest,
                    setCustomInterest,
                    interests,
                    setInterests,
                    6
                  );
                }
              }}
              placeholder="Add custom interest..."
              className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addCustomItem(
                  customInterest,
                  setCustomInterest,
                  interests,
                  setInterests,
                  6
                )
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
              Current Skills & Subject Strengths ({skills.length}/15)
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {skillPresets.map((item) => {
              const active = skills.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, skills, setSkills, 15)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {item}
                </button>
              );
            })}
            {skills
              .filter((s) => !skillPresets.includes(s))
              .map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, skills, setSkills, 15)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-900 bg-slate-900 px-3 py-1 text-xs font-medium text-white"
                >
                  {item}
                  <X className="h-3 w-3" />
                </button>
              ))}
          </div>
          <div className="mt-2.5 flex gap-2">
            <input
              type="text"
              value={customSkill}
              onChange={(e) => setCustomSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomItem(customSkill, setCustomSkill, skills, setSkills, 15);
                }
              }}
              placeholder="Add custom skill or subject..."
              className="w-full max-w-xs rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={() =>
                addCustomItem(customSkill, setCustomSkill, skills, setSkills, 15)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </div>

        <div className="grid gap-5 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="weekly-hours"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              <Clock className="h-3.5 w-3.5 text-teal-700" />
              Weekly Time: {weeklyHours} hrs/wk
            </label>
            <input
              id="weekly-hours"
              type="range"
              min={2}
              max={40}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              className="mt-3 w-full accent-teal-700"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>2h (Busy)</span>
              <span>10h (Balanced)</span>
              <span>40h</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="horizon-weeks"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              Planning Horizon: {horizonWeeks} weeks
            </label>
            <input
              id="horizon-weeks"
              type="range"
              min={4}
              max={24}
              value={horizonWeeks}
              onChange={(e) => setHorizonWeeks(Number(e.target.value))}
              className="mt-3 w-full accent-teal-700"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-500">
              <span>4 wks</span>
              <span>12 wks</span>
              <span>24 wks</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="budget-tier"
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-700"
            >
              <Wallet className="h-3.5 w-3.5 text-teal-700" />
              Resource Budget
            </label>
            <select
              id="budget-tier"
              value={budget}
              onChange={(e) => setBudget(e.target.value as BudgetTier)}
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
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
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
            {formError}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-500">
            Saved locally in your browser. Paths are generated on the server using the active runtime mode.
          </p>
          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Paths...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Save Profile & Get Path Recommendations
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
