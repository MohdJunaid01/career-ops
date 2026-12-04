"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  CalendarClock,
  Check,
  Compass,
  GitBranch,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  DEMO_CLASS_10_PROFILE,
  DEMO_FIRST_YEAR_PRESETS,
  type StudentProfile,
} from "@/lib/domain-config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DemoTrack {
  id: "engineering" | "medicine" | "commerce";
  label: string;
  stage: string;
  hours: number;
  examHours: number;
  readiness: number;
  tasks: Array<{ title: string; hours: number; done?: boolean }>;
  nextAction: string;
}

const DEMO_TRACKS: DemoTrack[] = [
  {
    id: "engineering",
    label: "Engineering",
    stage: "1st Year · $0 / Free",
    hours: 6,
    examHours: 3,
    readiness: 72,
    tasks: [
      { title: "Create a Python workspace", hours: 1, done: true },
      { title: "Run a data validation test", hours: 1 },
      { title: "Prepare for an open-source programme", hours: 1 },
      { title: "Load data into SQLite", hours: 1 },
      { title: "Query the dataset", hours: 1 },
    ],
    nextAction: "Build a tested Python & SQLite data workspace",
  },
  {
    id: "medicine",
    label: "Medicine",
    stage: "1st Year · Non-Clinical Prep",
    hours: 8,
    examHours: 4,
    readiness: 64,
    tasks: [
      { title: "Audit anatomy spaced-repetition deck", hours: 1, done: true },
      { title: "Summarize PubMed study design brief", hours: 1 },
      { title: "Map biochemistry pathway flashcards", hours: 1 },
      { title: "Review NExT / NEET-PG syllabus milestones", hours: 1 },
    ],
    nextAction: "Complete Pre-Clinical Study Systems Audit",
  },
  {
    id: "commerce",
    label: "Commerce",
    stage: "1st Year · Finance & Audit",
    hours: 10,
    examHours: 5,
    readiness: 78,
    tasks: [
      { title: "Reconcile 3-statement Excel template", hours: 1, done: true },
      { title: "Practice journal-to-ledger entries", hours: 1 },
      { title: "Analyze quarterly cash-flow ratios", hours: 1 },
      { title: "Review SEBI investor education module", hours: 1 },
    ],
    nextAction: "Deliver Financial Statement Modeling Workbook",
  },
];

const HERO_HEADLINE = "Career intelligence that fits your study week.";

export function LandingPage({
  onGetStarted,
  onSelectPreset,
  isGenerating,
}: {
  onGetStarted: () => void;
  onSelectPreset: (profile: StudentProfile) => Promise<void>;
  isGenerating: boolean;
}) {
  const [typedCount, setTypedCount] = useState(0);
  const [activeTrackId, setActiveTrackId] = useState<DemoTrack["id"]>("engineering");
  const [simulateExamWeek, setSimulateExamWeek] = useState(false);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTypedCount(HERO_HEADLINE.length);
      return;
    }
    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= HERO_HEADLINE.length) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 20);
    return () => window.clearInterval(timer);
  }, []);

  const track = DEMO_TRACKS.find((t) => t.id === activeTrackId) ?? DEMO_TRACKS[0];
  const budget = simulateExamWeek ? track.examHours : track.hours;
  const visibleTasks = track.tasks.slice(0, budget);
  const deferredTasks = track.tasks.slice(budget);
  const completedCount = visibleTasks.filter((t) => t.done).length;
  const openHours = Math.max(0, budget - visibleTasks.length);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-16 py-6 sm:py-12">
      {/* Editorial Hero + Interactive Product Demo */}
      <section className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6 text-left"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-1 text-xs text-[var(--text-secondary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-bright)]" />
            <span>Career Operating System · Class 10 through Bachelor&apos;s</span>
          </div>

          <h1
            aria-label={HERO_HEADLINE}
            className="max-w-xl text-[clamp(2.25rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.035em] text-[var(--text-primary)]"
          >
            <span aria-hidden="true">{HERO_HEADLINE.slice(0, typedCount)}</span>
            {typedCount < HERO_HEADLINE.length && (
              <span className="co-caret" aria-hidden="true" />
            )}
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
            Career Ops understands your academic stage, ranks realistic pathways, builds a
            prerequisite-gated roadmap, and adapts your weekly schedule without losing completed work.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button size="lg" onClick={onGetStarted}>
              Get Started
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="lg"
              variant="secondary"
              disabled={isGenerating}
              onClick={() => void onSelectPreset(DEMO_FIRST_YEAR_PRESETS.engineering)}
            >
              Launch 1st-Year Demo
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs text-[var(--text-muted)]">
            <span>Or explore another track:</span>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void onSelectPreset(DEMO_FIRST_YEAR_PRESETS.medicine)}
              className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              Medicine (Non-Clinical)
            </button>
            <span>·</span>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void onSelectPreset(DEMO_FIRST_YEAR_PRESETS.commerce)}
              className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              Commerce
            </button>
            <span>·</span>
            <button
              type="button"
              disabled={isGenerating}
              onClick={() => void onSelectPreset(DEMO_CLASS_10_PROFILE)}
              className="underline decoration-[var(--border-strong)] underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
            >
              Class 10 Explorer
            </button>
          </div>
        </motion.div>

        {/* Interactive Product Demonstration */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="co-grid-bg rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-panel)] sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-1.5">
              {DEMO_TRACKS.map((item) => {
                const active = item.id === activeTrackId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTrackId(item.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "bg-[var(--accent-subtle)] text-[var(--accent-bright)] border border-[var(--accent-border)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <Badge variant={simulateExamWeek ? "warning" : "neutral"}>
              {simulateExamWeek ? "Exam Revision Preview" : track.stage}
            </Badge>
          </div>

          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Interactive Schedule Preview
                </p>
                <h2 className="mt-0.5 text-base font-semibold text-[var(--text-primary)]">
                  {track.nextAction}
                </h2>
              </div>
              <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                {budget}h / week
              </span>
            </div>

            {/* Interactive Hour Slots */}
            <div>
              <div className="flex h-9 overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)]">
                {visibleTasks.map((task, idx) => (
                  <div
                    key={task.title}
                    title={`${task.title} (${task.hours}h)`}
                    className={`flex flex-1 items-center justify-center border-r border-[var(--border-subtle)] font-mono text-xs last:border-r-0 ${
                      task.done
                        ? "bg-[var(--cta-bg)] font-semibold text-[var(--cta-ink)]"
                        : idx === completedCount
                          ? "bg-[var(--accent)] font-semibold text-white"
                          : "bg-[var(--bg-elevated)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {task.done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </div>
                ))}
                {openHours > 0 && (
                  <div
                    style={{ flex: openHours }}
                    className="flex items-center justify-center bg-[var(--bg-canvas)] font-mono text-[11px] text-[var(--text-muted)]"
                  >
                    +{openHours}h open
                  </div>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  {completedCount}h completed · {visibleTasks.length - completedCount}h planned
                </span>
                <span>Readiness {track.readiness}%</span>
              </div>
            </div>

            <ul className="divide-y divide-[var(--border-subtle)] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3">
              {visibleTasks.map((task) => (
                <li
                  key={task.title}
                  className="flex items-center justify-between gap-2 py-2 text-xs"
                >
                  <span
                    className={
                      task.done
                        ? "text-[var(--text-muted)] line-through"
                        : "text-[var(--text-primary)]"
                    }
                  >
                    {task.title}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {task.hours}h
                  </span>
                </li>
              ))}
              {deferredTasks.length > 0 && (
                <li className="flex items-center justify-between gap-2 py-2 text-xs text-[var(--status-warning)]">
                  <span>
                    {deferredTasks.length} task{deferredTasks.length === 1 ? "" : "s"} safely deferred to next week
                  </span>
                  <span className="font-mono text-[11px]">Preserved</span>
                </li>
              )}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSimulateExamWeek((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-border)]"
              >
                <CalendarClock className="h-3.5 w-3.5 text-[var(--accent-bright)]" />
                {simulateExamWeek
                  ? `Restore ${track.hours}h regular week`
                  : `Simulate exam week (${track.hours}h → ${track.examHours}h)`}
              </button>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Approval-gated · Zero data loss
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Four OS Pillars */}
      <section aria-label="Operating system capabilities" className="border-t border-[var(--border-subtle)] pt-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Compass,
              title: "Understands Stage",
              desc: "Adapts from Class 10 stream exploration to Bachelor's specialization across Engineering, Medicine, and Commerce.",
            },
            {
              icon: GitBranch,
              title: "Interactive Roadmaps",
              desc: "Connected prerequisite milestones, deliverables, GitHub project rubrics, certifications, and GPA tracking.",
            },
            {
              icon: Layers,
              title: "Digital Twin",
              desc: "Visualizes your evolving skill coverage, verified evidence, gaps, and weekly execution momentum.",
            },
            {
              icon: ShieldCheck,
              title: "Honest & Approval-Gated",
              desc: "Schedule revisions require your explicit approval. Curated official opportunities never fabricate deadlines.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--border-default)]"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h2 className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contextual AI Note */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-4 w-4 shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
          <p className="text-xs text-[var(--text-secondary)]">
            <strong className="font-semibold text-[var(--text-primary)]">Built for real constraints:</strong>{" "}
            Works offline/locally in Public Demo Mode or with your local Antigravity CLI (`agy`)—no API keys leaked to the browser.
          </p>
        </div>
        <Button size="sm" variant="secondary" onClick={onGetStarted}>
          Start Onboarding
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </section>
    </div>
  );
}
