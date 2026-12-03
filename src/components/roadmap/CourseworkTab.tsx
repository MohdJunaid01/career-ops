"use client";

import { useState } from "react";
import { BookOpen, Clock, Plus, Sparkles, Trash2 } from "lucide-react";
import {
  GRADE_POINTS,
  type CourseEntry,
  type CourseLetterGrade,
  type RoadmapPlan,
  type StudentProfile,
} from "@/lib/schemas";
import {
  computeCourseworkSummary,
  getStarterCoursesForProfile,
} from "@/lib/workspace-extras";

interface CourseworkTabProps {
  profile: StudentProfile;
  roadmap: RoadmapPlan | null;
  courses: CourseEntry[];
  isProposingRevision: boolean;
  onUpdateCourses: (courses: CourseEntry[]) => void;
  onProposeRevisionFromCoursework: (hours: number, reason: string) => Promise<void>;
}

const GRADES = Object.keys(GRADE_POINTS) as CourseLetterGrade[];

export function CourseworkTab({
  profile,
  roadmap,
  courses,
  isProposingRevision,
  onUpdateCourses,
  onProposeRevisionFromCoursework,
}: CourseworkTabProps) {
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");
  const [credits, setCredits] = useState(3);
  const [grade, setGrade] = useState<CourseLetterGrade>("A-");
  const [weeklyHours, setWeeklyHours] = useState(4);
  const [weeklyStudyCap, setWeeklyStudyCap] = useState(28);

  const summary = computeCourseworkSummary(courses, weeklyStudyCap);

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const next: CourseEntry = {
      id: `course-${Date.now()}`,
      code: code.trim() || "SUBJ",
      title: title.trim(),
      credits: Math.max(0.5, Math.min(10, credits)),
      grade,
      weeklyHours: Math.max(0, Math.min(25, weeklyHours)),
    };
    onUpdateCourses([...courses, next]);
    setCode("");
    setTitle("");
  };

  const handleGradeChange = (id: string, nextGrade: CourseLetterGrade) => {
    onUpdateCourses(
      courses.map((c) => (c.id === id ? { ...c, grade: nextGrade } : c))
    );
  };

  const handleDeleteCourse = (id: string) => {
    onUpdateCourses(courses.filter((c) => c.id !== id));
  };

  const handleLoadStarterCourses = () => {
    onUpdateCourses(getStarterCoursesForProfile(profile));
  };

  return (
    <div className="space-y-6">
      {/* GPA & Weekly Capacity Banner */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            GPA ({summary.scaleName})
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {summary.courseCount > 0 ? `${summary.gpa.toFixed(2)} / 4.00` : "—"}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Total Credits
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {summary.totalCredits}
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Coursework Load
          </div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {summary.totalCourseworkHours} hrs/wk
          </div>
        </div>
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Suggested Career Ops Hrs
          </div>
          <div className="mt-1 text-2xl font-bold text-teal-700">
            {summary.suggestedCareerOpsHours} hrs/wk
          </div>
        </div>
      </div>

      {/* Adjust Weekly Hours through Existing Approval Flow */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Clock className="h-4 w-4 text-teal-700" />
              Sync Weekly Roadmap Availability from Coursework Load
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Total weekly study budget ({weeklyStudyCap} hrs/wk) minus coursework ({summary.totalCourseworkHours} hrs/wk) leaves{" "}
              <strong>{summary.suggestedCareerOpsHours} hrs/wk</strong> for Career Ops. Submitting routes through the approval gate—completed milestones stay locked.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <label className="text-xs font-medium text-slate-700">
              Study Cap: {weeklyStudyCap}h
              <input
                type="range"
                min={14}
                max={45}
                value={weeklyStudyCap}
                onChange={(e) => setWeeklyStudyCap(Number(e.target.value))}
                className="ml-2 w-24 accent-teal-700"
              />
            </label>
            <button
              type="button"
              disabled={
                !roadmap ||
                isProposingRevision ||
                summary.suggestedCareerOpsHours === roadmap?.weeklyHours
              }
              onClick={() =>
                onProposeRevisionFromCoursework(
                  summary.suggestedCareerOpsHours,
                  `Synced from coursework load (${summary.totalCourseworkHours}h/wk across ${courses.length} subjects)`
                )
              }
              className="rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isProposingRevision
                ? "Drafting..."
                : `Propose Revision (→ ${summary.suggestedCareerOpsHours} hrs/wk)`}
            </button>
          </div>
        </div>
      </div>

      {/* Course List + Add Form */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <BookOpen className="h-4 w-4 text-teal-700" />
            Subjects, Credits & Grades ({summary.scaleName})
          </h3>
          <button
            type="button"
            onClick={handleLoadStarterCourses}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Starter {profile.domain ?? "Engineering"} Courses
          </button>
        </div>

        <form onSubmit={handleAddCourse} className="mt-4 grid gap-3 sm:grid-cols-6">
          <input
            type="text"
            placeholder="Code (CS-101)"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <input
            type="text"
            placeholder="Subject title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs sm:col-span-2"
          />
          <input
            type="number"
            min={0.5}
            max={10}
            step={0.5}
            value={credits}
            onChange={(e) => setCredits(Number(e.target.value))}
            aria-label="Credits"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
          />
          <select
            value={grade}
            onChange={(e) => setGrade(e.target.value as CourseLetterGrade)}
            aria-label="Grade"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g} ({GRADE_POINTS[g].toFixed(1)})
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              type="number"
              min={0}
              max={25}
              value={weeklyHours}
              onChange={(e) => setWeeklyHours(Number(e.target.value))}
              aria-label="Weekly Hours"
              className="w-16 rounded-lg border border-slate-300 px-2 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>
        </form>

        {courses.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-xs text-slate-500">
            No courses added yet. Add your subjects above or load starter sample courses for {profile.domain ?? "Engineering"}.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Code</th>
                  <th className="py-2 pr-3">Subject</th>
                  <th className="py-2 pr-3">Credits</th>
                  <th className="py-2 pr-3">Grade ({summary.scaleName})</th>
                  <th className="py-2 pr-3">Hrs/Wk</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-semibold text-slate-700">
                      {c.code}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-900">
                      {c.title}
                      {c.isStarterSample && (
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          Starter Sample
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3">{c.credits}</td>
                    <td className="py-2.5 pr-3">
                      <select
                        value={c.grade}
                        onChange={(e) =>
                          handleGradeChange(c.id, e.target.value as CourseLetterGrade)
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                      >
                        {GRADES.map((g) => (
                          <option key={g} value={g}>
                            {g} ({GRADE_POINTS[g].toFixed(1)})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 pr-3">{c.weeklyHours}h</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCourse(c.id)}
                        aria-label={`Remove ${c.title}`}
                        className="rounded p-1 text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
