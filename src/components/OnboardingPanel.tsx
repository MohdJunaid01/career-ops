"use client";

import { useState } from "react";
import { Sparkles, Clock, Wallet, GraduationCap, Plus, X, Loader2 } from "lucide-react";
import {
  ACADEMIC_STAGES,
  ACADEMIC_STAGE_LABELS,
  BUDGET_TIERS,
  DEMO_FIRST_YEAR_PROFILE,
  type AcademicStage,
  type BudgetTier,
  type StudentProfile,
} from "@/lib/schemas";

const INTEREST_PRESETS = [
  "Full-Stack Engineering",
  "AI/ML Systems",
  "Computer Science & Math",
  "Backend & Distributed Systems",
  "Developer Tools",
  "Cloud & DevOps",
  "Cybersecurity",
  "Data & Analytics",
];

const SKILL_PRESETS = [
  "Python",
  "TypeScript",
  "React",
  "Git",
  "SQL",
  "HTML/CSS",
  "Math",
  "Problem Solving",
  "C++",
  "Java",
  "DSA",
];

const DEFAULT_GOAL_BY_STAGE: Record<AcademicStage, string> = {
  "Class 10":
    "Choose the right Class 11–12 stream & subjects and build beginner coding foundations",
  "1st Year": DEMO_FIRST_YEAR_PROFILE.targetGoal,
  "2nd Year":
    "Land an open-source fellowship or summer software engineering internship",
  "3rd Year":
    "Secure a pre-final year internship and ship production portfolio projects",
  "Final Year":
    "Convert capstone & interview prep into a strong new-grad engineering offer",
  "Recent Grad":
    "Bridge portfolio gaps and land an entry-level software or AI engineering role",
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
  const [stage, setStage] = useState<AcademicStage>(initialProfile?.stage ?? "1st Year");
  const [targetGoal, setTargetGoal] = useState(
    initialProfile?.targetGoal ?? DEMO_FIRST_YEAR_PROFILE.targetGoal
  );
  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests ?? ["Full-Stack Engineering", "AI/ML Systems"]
  );
  const [skills, setSkills] = useState<string[]>(
    initialProfile?.skills ?? ["Python", "TypeScript", "Git"]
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

  const loadDemoPreset = () => {
    setName(DEMO_FIRST_YEAR_PROFILE.name ?? "");
    setStage(DEMO_FIRST_YEAR_PROFILE.stage);
    setTargetGoal(DEMO_FIRST_YEAR_PROFILE.targetGoal);
    setInterests([...DEMO_FIRST_YEAR_PROFILE.interests]);
    setSkills([...DEMO_FIRST_YEAR_PROFILE.skills]);
    setWeeklyHours(DEMO_FIRST_YEAR_PROFILE.weeklyHours);
    setHorizonWeeks(DEMO_FIRST_YEAR_PROFILE.horizonWeeks);
    setBudget(DEMO_FIRST_YEAR_PROFILE.budget);
    setFormError(null);
  };

  const handleStageChange = (nextStage: AcademicStage) => {
    const prevDefault = DEFAULT_GOAL_BY_STAGE[stage];
    setStage(nextStage);
    if (!targetGoal.trim() || targetGoal === prevDefault) {
      setTargetGoal(DEFAULT_GOAL_BY_STAGE[nextStage]);
    }
    if (nextStage === "Class 10" && !initialProfile) {
      setInterests(["Computer Science & Math", "AI/ML Systems"]);
      setSkills(["Python", "HTML/CSS", "Math", "Problem Solving"]);
      setWeeklyHours(6);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (targetGoal.trim().length < 3) {
      setFormError("Please enter a concise career target goal (at least 3 characters).");
      return;
    }
    if (interests.length === 0) {
      setFormError("Select at least 1 technical interest.");
      return;
    }
    if (skills.length === 0) {
      setFormError("Select or add at least 1 current skill.");
      return;
    }

    await onSaveAndAnalyze({
      name: name.trim(),
      stage,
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
      <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Student Onboarding & Constraints
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tell Career Ops your current stage, skills, weekly availability, and budget to generate realistic career paths.
          </p>
        </div>
        <button
          type="button"
          onClick={loadDemoPreset}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800 transition hover:bg-teal-100"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Load 1st-Year Demo Preset
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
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
              placeholder="e.g., Aarav"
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
        </div>

        {stage === "Class 10" && (
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-3 text-xs text-teal-950">
            <strong>Class 10 Mode:</strong> Career Ops will prioritize Class 11–12 stream and subject selection (e.g., Science PCM + CS, Applied Math/Informatics, or Web Foundations), board-exam-safe pacing, and teen-eligible programs like Hack Club and CS50x.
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
            placeholder="e.g., Land a 2027 open-source fellowship or software engineering internship"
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
            {INTEREST_PRESETS.map((item) => {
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
              .filter((i) => !INTEREST_PRESETS.includes(i))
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
              Current Skills ({skills.length}/15)
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {SKILL_PRESETS.map((item) => {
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
              .filter((s) => !SKILL_PRESETS.includes(s))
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
              placeholder="Add custom skill (e.g. FastAPI, Rust)..."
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
                Save Profile & Get Career Recommendations
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
