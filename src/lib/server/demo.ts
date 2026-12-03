import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../schemas";

/**
 * Deterministic, clearly labeled public Demo Mode responses.
 * Never claims to be live Antigravity CLI (`agy`) or live Gemini API.
 */
export function generateDemoRecommendations(
  profile: StudentProfile
): RecommendationsResponse {
  const skillPreview = profile.skills.slice(0, 3).join(", ");
  const hasPython = profile.skills.some((s) => /python/i.test(s));
  const hasTs = profile.skills.some((s) => /typescript|react|js/i.test(s));

  if (profile.stage === "Class 10") {
    return {
      provider: "demo",
      model: "demo-sample-v1",
      generatedAt: new Date().toISOString(),
      studentSummary: `[Demo Mode Sample] Class 10 stream & subject guidance (${profile.weeklyHours} hrs/wk, ${profile.horizonWeeks} wks, ${profile.budget}) building from ${skillPreview}.`,
      recommendations: [
        {
          id: "class10-pcm-cs-stream",
          title: "Science (PCM) + Computer Science Stream",
          tagline:
            "Choose Physics, Chemistry, Mathematics & CS/Python in Class 11–12 for engineering & AI degrees.",
          fitScore: 93,
          reasons: [
            "Keeps B.Tech/B.S. CS, Data Science, and AI degree pathways open after Class 12.",
            `Fits ${profile.weeklyHours} hrs/wk alongside Class 10 board exams using free courses (${profile.budget}).`,
            "Builds directly on your curiosity in coding and problem solving without exam overload.",
          ],
          prerequisites: [
            "Class 10 Mathematics (Algebra, Trigonometry, Coordinate Geometry basics)",
            "Curiosity for logical problem solving and structured study habits",
          ],
          gaps: [
            "Core Python control flow & basic data structures",
            "Introductory GitHub portfolio for school & teen projects",
          ],
          targetRoles: [
            "Class 11–12 PCM + CS",
            "CS50x / Hack Club Builder",
            "Future B.Tech / B.S. CS",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
        {
          id: "class10-applied-math-data",
          title: "Commerce / Humanities + Applied Math & Informatics",
          tagline:
            "Pair Economics or Business Studies with Applied Math, SQL, and Python analytics.",
          fitScore: 84,
          reasons: [
            "Ideal if you enjoy real-world data, product strategy, or FinTech without Chemistry/Physics.",
            "Teaches practical spreadsheet modeling, SQL, and Python charts at zero cost.",
          ],
          prerequisites: [
            "Class 10 Arithmetic, Percentages, and Linear Equations",
            "Interest in business, economics, or data storytelling",
          ],
          gaps: [
            "Basic SQL queries and structured data tables",
            "Python notebooks for visual charts & school surveys",
          ],
          targetRoles: [
            "Class 11–12 Applied Math + IP",
            "Data & Product Explorer",
            "Future BBA / Econ + Data",
          ],
          estimatedWeeksToReady: 10,
        },
        {
          id: "class10-web-design-maker",
          title: "Web Maker & Creative Computing Foundations",
          tagline:
            "Learn HTML, CSS, JavaScript, and UI craft through teen maker clubs and science fairs.",
          fitScore: 82,
          reasons: [
            "Produces visible websites and interactive school projects within a few weekends.",
            "Zero-cost browser tools with welcoming teen communities like Hack Club.",
          ],
          prerequisites: [
            "Basic computer fluency and HTML/CSS curiosity",
            "Consistent weekly focus block around school homework",
          ],
          gaps: [
            "Responsive CSS layouts and interactive JavaScript DOM logic",
            "Deploying static sites free via GitHub Pages",
          ],
          targetRoles: [
            "Hack Club Teen Maker",
            "School Tech Club Lead",
            "Web Foundations Builder",
          ],
          estimatedWeeksToReady: 10,
        },
      ],
    };
  }

  return {
    provider: "demo",
    model: "demo-sample-v1",
    generatedAt: new Date().toISOString(),
    studentSummary: `[Demo Mode Sample] Tailored for ${profile.stage} (${profile.weeklyHours} hrs/wk, ${profile.horizonWeeks} wks, ${profile.budget}) building from ${skillPreview}.`,
    recommendations: [
      {
        id: "demo-fullstack-foundations",
        title: "Full-Stack Product & Web Foundations",
        tagline:
          "Turn first-year coursework into deployed TypeScript/React web apps and clean APIs.",
        fitScore: hasTs ? 92 : 87,
        reasons: [
          `Leverages your ${skillPreview} starting point with 100% free docs (${profile.budget}).`,
          `Fits ${profile.weeklyHours} hrs/wk alongside first-year semester classes over ${profile.horizonWeeks} weeks.`,
          "Builds portfolio proof required for Google STEP, MLH Fellowship, and early internships.",
        ],
        prerequisites: [
          "Basic programming syntax and Git version control",
          "HTML/CSS fundamentals and introductory HTTP concepts",
        ],
        gaps: [
          "TypeScript/React component state and REST API integration",
          "Automated unit tests and public deployment hygiene",
        ],
        targetRoles: [
          "Google STEP / First-Year Intern",
          "MLH Fellow",
          "Junior Web Builder",
        ],
        estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
      },
      {
        id: "demo-oss-beginner",
        title: "Open-Source & CS Fundamentals Track",
        tagline:
          "Pair Data Structures & Algorithms with first merged open-source PRs.",
        fitScore: 88,
        reasons: [
          "Ideal for 1st-year bachelor's students preparing early for GSoC and Campus Experts.",
          "Zero-cost workflow using GitHub issues, CS50/MIT OCW, and automated tests.",
        ],
        prerequisites: [
          "Comfortable writing small scripts in Python, C/C++, or TypeScript",
          "Basic Git branching and pull request workflow",
        ],
        gaps: [
          "Reading unfamiliar codebases and writing minimal reproduction tests",
          "Core arrays, hash maps, and recursion fundamentals",
        ],
        targetRoles: [
          "GSoC Beginner Contributor",
          "GitHub Campus Expert",
          "Open-Source Maintainer Helper",
        ],
        estimatedWeeksToReady: 12,
      },
      {
        id: "demo-python-ai-systems",
        title: "Python, SQL & Applied AI Systems",
        tagline:
          "Build clean Python backends, SQL schemas, and reproducible ML mini-projects.",
        fitScore: hasPython ? 86 : 79,
        reasons: [
          "Strengthens first-year Python and SQL skills with real end-to-end engineering habits.",
          "Runs cleanly on free local tools and free cloud sandboxes.",
        ],
        prerequisites: [
          "Python functions, lists/dicts, and virtual environments",
          "Introductory relational SQL queries",
        ],
        gaps: [
          "Structured JSON API validation and rate-limit safety",
          "Reproducible evaluation scripts and test coverage",
        ],
        targetRoles: [
          "Early Backend Intern",
          "AI Tooling Builder",
          "Research / Lab Assistant",
        ],
        estimatedWeeksToReady: 12,
      },
    ],
  };
}

export function generateDemoRoadmap(
  profile: StudentProfile,
  selectedPath: CareerRecommendation
): RoadmapPlan {
  const freeLabel = profile.budget === "$0 / Free only" ? "Free" : "Free / Low-cost";
  const scale = Math.max(0.6, Math.min(1.6, profile.weeklyHours / 10));
  const hrs = (base: number) => Math.max(4, Math.round(base * scale));

  if (profile.stage === "Class 10") {
    return {
      id: `demo-roadmap-${Date.now()}`,
      pathId: selectedPath.id,
      pathTitle: selectedPath.title,
      weeklyHours: profile.weeklyHours,
      horizonWeeks: profile.horizonWeeks,
      summary: `[Demo Mode Sample] Class 10 stream & foundation roadmap paced at ${profile.weeklyHours} hrs/wk (${profile.budget}) so school exams stay priority #1.`,
      generatedAt: new Date().toISOString(),
      provider: "demo",
      model: "demo-sample-v1",
      milestones: [
        {
          id: "ms-1",
          phase: "Phase 1: Stream & Subject Mapping",
          weekRange: "Weeks 1–2",
          title: "Compare Class 11–12 Subject Combinations & NCERT Prerequisites",
          description:
            "Map target university degrees to Class 11–12 subjects (e.g., PCM + CS vs Applied Math + IP) and review Class 10 Math/Science gaps.",
          estimatedHours: hrs(10),
          deliverable: "1-page Subject & Stream Decision Sheet with parent/teacher notes",
          resourceTitle: "NCERT Official Textbooks & CBSE/ICSE Syllabus Portal",
          resourceCost: freeLabel,
          skillsGained: ["Math", "Problem Solving"],
          status: "todo",
        },
        {
          id: "ms-2",
          phase: "Phase 1: Stream & Subject Mapping",
          weekRange: "Weeks 3–4",
          title: "Master Python / Logic Basics Without Screen Burnout",
          description:
            "Practice variables, loops, functions, and clean problem decomposition using short 45-minute study blocks.",
          estimatedHours: hrs(14),
          deliverable: "10 solved beginner logic exercises in a clean folder",
          resourceTitle: "CS50P / Harvard CS50x Intro Modules",
          resourceCost: freeLabel,
          skillsGained: ["Python", "Problem Solving"],
          status: "todo",
        },
        {
          id: "ms-3",
          phase: "Phase 2: Foundational Mini-Build",
          weekRange: "Weeks 5–7",
          title: `Build Your First ${selectedPath.title} Mini-Project`,
          description:
            "Create a helpful study tool (e.g., quiz flashcard app, math formula visualizer, or static study site) using free tools.",
          estimatedHours: hrs(18),
          deliverable: "Working project demo + short README explaining what you learned",
          resourceTitle: "Hack Club Jams & MDN Web Docs",
          resourceCost: freeLabel,
          skillsGained: ["HTML/CSS", "Python", "Git"],
          status: "todo",
        },
        {
          id: "ms-4",
          phase: "Phase 2: Foundational Mini-Build",
          weekRange: "Weeks 8–9",
          title: "Publish Clean Code on GitHub & Document Learnings",
          description:
            "Learn basic Git commits, push your project safely (no personal info), and write a concise walkthrough.",
          estimatedHours: hrs(10),
          deliverable: "Public GitHub repo with screenshots and setup instructions",
          resourceTitle: "GitHub Skills: Introduction to GitHub",
          resourceCost: freeLabel,
          skillsGained: ["Git", "Communication"],
          status: "todo",
        },
        {
          id: "ms-5",
          phase: "Phase 3: Teen Maker Proof & Exam Balance",
          weekRange: "Weeks 10–11",
          title: "Share in a School Tech Club, Science Fair, or Teen Hackathon",
          description:
            "Present your project to peers or enter a beginner-friendly high school showcase for feedback.",
          estimatedHours: hrs(12),
          deliverable: "2-minute project demo notes or showcase submission link",
          resourceTitle: "Hack Club & MIT OCW 6.0001 Practice Sets",
          resourceCost: freeLabel,
          skillsGained: ["Communication", "Problem Solving"],
          status: "todo",
        },
        {
          id: "ms-6",
          phase: "Phase 3: Teen Maker Proof & Exam Balance",
          weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
          title: "Finalize Class 11 Stream Choice & Summer Bridge Plan",
          description:
            "Review board exam readiness, confirm your Class 11 elective choice, and queue one light post-exam learning goal.",
          estimatedHours: hrs(8),
          deliverable: "Finalized Class 11 stream checklist + post-exam reading list",
          resourceTitle: "CS50x & NCERT Bridge Guides",
          resourceCost: freeLabel,
          skillsGained: ["Math", "Python"],
          status: "todo",
        },
      ],
    };
  }

  return {
    id: `demo-roadmap-${Date.now()}`,
    pathId: selectedPath.id,
    pathTitle: selectedPath.title,
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    summary: `[Demo Mode Sample] 1st-Year+ plan paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
    generatedAt: new Date().toISOString(),
    provider: "demo",
    model: "demo-sample-v1",
    milestones: [
      {
        id: "ms-1",
        phase: "Phase 1: First-Year Engineering Foundations",
        weekRange: "Weeks 1–2",
        title: "Set Up Git, Typed Code & Automated Unit Tests",
        description:
          "Initialize a clean GitHub repository with TypeScript/Python linting, schema validation, and automated tests.",
        estimatedHours: hrs(14),
        deliverable: "Public GitHub repo with passing CI test workflow",
        resourceTitle: "CS50x & TypeScript / Pytest Official Docs",
        resourceCost: freeLabel,
        skillsGained: ["Testing", "TypeScript", "Git"],
        status: "todo",
      },
      {
        id: "ms-2",
        phase: "Phase 1: First-Year Engineering Foundations",
        weekRange: "Weeks 3–4",
        title: "Build a Validated REST API & SQL Data Model",
        description:
          "Implement clean API routes with input validation, error handling, and relational SQL queries.",
        estimatedHours: hrs(16),
        deliverable: "Documented API endpoints + integration test suite",
        resourceTitle: "MDN HTTP & PostgreSQL Tutorial",
        resourceCost: freeLabel,
        skillsGained: ["APIs", "SQL", "Testing"],
        status: "todo",
      },
      {
        id: "ms-3",
        phase: "Phase 2: Portfolio Flagship Build",
        weekRange: "Weeks 5–7",
        title: `Ship ${selectedPath.title} Portfolio Project`,
        description:
          "Build and deploy a responsive end-to-end project solving a real campus or developer workflow.",
        estimatedHours: hrs(24),
        deliverable: "Live free-tier deployment URL + architecture README",
        resourceTitle: "Next.js Learn & Official Docs",
        resourceCost: freeLabel,
        skillsGained: ["React", "TypeScript", "HTML/CSS"],
        status: "todo",
      },
      {
        id: "ms-4",
        phase: "Phase 2: Portfolio Flagship Build",
        weekRange: "Weeks 8–9",
        title: "Harden Edge Cases, Failure States & DSA Practice",
        description:
          "Add input/network failure states to your app and solve 20 core array/hash-map/tree problems.",
        estimatedHours: hrs(14),
        deliverable: "Zero-warning build + 20 documented problem solutions",
        resourceTitle: "MIT OCW 6.0001 & Tech Interview Handbook (Free)",
        resourceCost: freeLabel,
        skillsGained: ["DSA", "Testing"],
        status: "todo",
      },
      {
        id: "ms-5",
        phase: "Phase 3: Open-Source & Fellowship Proof",
        weekRange: "Weeks 10–11",
        title: "Submit 2 Beginner Open-Source Pull Requests",
        description:
          "Pick two well-scoped issues in target open-source repositories and submit tested PRs.",
        estimatedHours: hrs(18),
        deliverable: "2 public PR links with test evidence",
        resourceTitle: "First Contributions & GitHub Docs",
        resourceCost: freeLabel,
        skillsGained: ["Open Source", "Git"],
        status: "todo",
      },
      {
        id: "ms-6",
        phase: "Phase 3: Open-Source & Fellowship Proof",
        weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
        title: "Prepare First-Year Resume & STEP / Fellowship Applications",
        description:
          "Summarize your deployed project and PR impact for Google STEP, MLH Fellowship, and Campus Experts.",
        estimatedHours: hrs(10),
        deliverable: "1-page technical resume + 2 tailored application drafts",
        resourceTitle: "Google Build Your Future & MLH Prep Guides",
        resourceCost: freeLabel,
        skillsGained: ["Communication", "Git"],
        status: "todo",
      },
    ],
  };
}

export function generateDemoRevision(
  currentRoadmap: RoadmapPlan,
  newWeeklyHours: number,
  reason: string
): ProposedRevision {
  const completed = currentRoadmap.milestones.filter((m) => m.status === "completed");
  const upcoming = currentRoadmap.milestones.filter((m) => m.status !== "completed");

  const remainingHours = upcoming.reduce((acc, m) => acc + m.estimatedHours, 0);
  const newWeeksNeeded = Math.max(4, Math.ceil(remainingHours / Math.max(2, newWeeklyHours)));
  const ratio = currentRoadmap.weeklyHours / Math.max(2, newWeeklyHours);

  let cursorWeek = 1;
  const updatedUpcomingMilestones = upcoming.map((m) => {
    const adjustedHours =
      ratio > 1.3
        ? Math.max(4, Math.round(m.estimatedHours * 0.85))
        : m.estimatedHours;
    const spanWeeks = Math.max(1, Math.ceil(adjustedHours / Math.max(2, newWeeklyHours)));
    const startW = cursorWeek;
    const endW = cursorWeek + spanWeeks - 1;
    cursorWeek = endW + 1;

    return {
      ...m,
      estimatedHours: adjustedHours,
      weekRange: startW === endW ? `Week ${startW}` : `Weeks ${startW}–${endW}`,
    };
  });

  return {
    id: `demo-rev-${Date.now()}`,
    previousWeeklyHours: currentRoadmap.weeklyHours,
    newWeeklyHours,
    newHorizonWeeks: Math.min(36, Math.max(4, newWeeksNeeded)),
    rationale: `[Demo Mode Sample] Re-paced ${upcoming.length} remaining milestone(s) for ${newWeeklyHours} hrs/wk${reason ? ` (${reason})` : ""}.`,
    timelineImpact: `Remaining ${remainingHours} hrs paced over ~${newWeeksNeeded} weeks at ${newWeeklyHours} hrs/wk.`,
    preservedCompletedIds: completed.map((m) => m.id),
    updatedUpcomingMilestones,
    changesSummary: updatedUpcomingMilestones.map((m) => ({
      milestoneId: m.id,
      title: m.title,
      changeType: ratio > 1.3 ? ("rescoped" as const) : ("re-paced" as const),
      note: `Updated schedule to ${m.weekRange} (${m.estimatedHours} hrs)`,
    })),
    createdAt: new Date().toISOString(),
    provider: "demo",
    model: "demo-sample-v1",
  };
}
