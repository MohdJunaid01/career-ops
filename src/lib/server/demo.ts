import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../schemas";

/**
 * Deterministic, clearly labeled synthetic Demo Mode responses across
 * Class 10 stream exploration, Engineering, Medicine (non-clinical education prep),
 * and Commerce. Never claims to be live Antigravity CLI (`agy`) or live Gemini API.
 */
export function generateDemoRecommendations(
  profile: StudentProfile
): RecommendationsResponse {
  const skillPreview = profile.skills.slice(0, 3).join(", ");
  const domain = profile.domain ?? "Engineering";

  if (profile.stage === "Class 10") {
    return {
      provider: "demo",
      model: "demo-sample-v1",
      generatedAt: new Date().toISOString(),
      studentSummary: `[Demo Mode Synthetic] Class 10 multi-stream exploration across Engineering, Medicine, and Commerce (${profile.weeklyHours} hrs/wk, ${profile.horizonWeeks} wks, ${profile.budget}).`,
      recommendations: [
        {
          id: "class10-engineering-pcm",
          title: "Engineering Stream — Science (PCM) + Computer Science",
          tagline:
            "Select Physics, Chemistry, Mathematics & CS in Class 11–12 for engineering, AI & software degrees.",
          fitScore: domain === "Engineering" ? 94 : 88,
          reasons: [
            "Keeps B.Tech, B.S. CS, Data Science, and Robotics pathways open after Class 12.",
            `Fits ${profile.weeklyHours} hrs/wk alongside Class 10 board exams using free docs (${profile.budget}).`,
            "Prepares you for CS50x and Hack Club maker projects without exam burnout.",
          ],
          prerequisites: [
            "Class 10 Mathematics (Algebra, Trigonometry, Geometry)",
            "Curiosity for logical coding and quantitative problem solving",
          ],
          gaps: [
            "Structured Python problem-solving & basic Git workflow",
            "Small self-built study tool or static web project",
          ],
          targetRoles: [
            "Class 11–12 PCM + CS",
            "CS50x / Hack Club Builder",
            "Future B.Tech / Engineering",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
        {
          id: "class10-medicine-pcb",
          title: "Medicine & Life Sciences — Science (PCB) Stream",
          tagline:
            "Select Physics, Chemistry & Biology in Class 11–12 for MBBS, Biomedical Sciences, or Public Health (education prep only).",
          fitScore: domain === "Medicine" ? 94 : 85,
          reasons: [
            "Required academic stream for medical entrance preparation, life sciences, and allied health degrees.",
            "Focuses strictly on conceptual Biology/Chemistry mastery and non-clinical scientific literacy.",
          ],
          prerequisites: [
            "Class 10 Science (Life Processes, Heredity, Chemical Reactions)",
            "Steady memory & conceptual note-taking discipline",
          ],
          gaps: [
            "Spaced-repetition study system for NCERT Biology & Chemistry",
            "Scientific reading literacy via Khan Academy Biology & OpenWHO",
          ],
          targetRoles: [
            "Class 11–12 PCB Stream",
            "Pre-Med / Life Sciences Explorer",
            "OpenWHO Public Health Learner",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
        {
          id: "class10-commerce-finance",
          title: "Commerce & Economics — Accountancy, Economics & Math",
          tagline:
            "Select Commerce with Mathematics/Applied Math for Finance, CA preparation, Economics & Analytics.",
          fitScore: domain === "Commerce" ? 94 : 84,
          reasons: [
            "Opens B.Com (Hons), Economics, Finance, and early preparation toward CA/CFA pathways.",
            "Keeping Mathematics in Class 11–12 preserves top Economics and FinTech university eligibility.",
          ],
          prerequisites: [
            "Class 10 Arithmetic, Percentages, Ratios & Linear Equations",
            "Interest in how businesses, banks, and markets operate",
          ],
          gaps: [
            "Introductory accounting logic (assets, liabilities, cash flows)",
            "Spreadsheet modeling & RBI/NCFE financial literacy",
          ],
          targetRoles: [
            "Class 11–12 Commerce + Math",
            "NCFE / RBI Financial Learner",
            "Future B.Com / Econ / CA Prep",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
      ],
    };
  }

  if (domain === "Medicine") {
    return {
      provider: "demo",
      model: "demo-sample-v1",
      generatedAt: new Date().toISOString(),
      studentSummary: `[Demo Mode Synthetic · Education & Career Prep Only, No Clinical Advice] Tailored for ${profile.stage} Medicine (${profile.weeklyHours} hrs/wk, ${profile.budget}) from ${skillPreview}.`,
      recommendations: [
        {
          id: "med-preclinical-study-systems",
          title: "Pre-Clinical Foundations & Evidence Study Systems",
          tagline:
            "Master 1st-year Anatomy, Physiology, and Biochemistry study workflows using free open educational tools.",
          fitScore: 93,
          reasons: [
            `Fits ${profile.weeklyHours} hrs/wk alongside heavy 1st-year medical coursework without extra cost (${profile.budget}).`,
            "Builds durable recall via active recall and spaced repetition—strictly educational preparation.",
          ],
          prerequisites: [
            "1st-year Biology & Biochemistry fundamentals",
            "Consistent weekly academic review schedule",
          ],
          gaps: [
            "Structured Anki/spaced-repetition deck hygiene for high-volume terminology",
            "Integrating concept diagrams across Physiology & Biochemistry",
          ],
          targetRoles: [
            "1st-Year Pre-Clinical Mastery",
            "Peer Study Coordinator",
            "Academic Honors Prep",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
        {
          id: "med-biomedical-research-prep",
          title: "Biomedical Research Literacy & STS Preparation",
          tagline:
            "Learn PubMed literature appraisal, ethics, and proposal writing for undergraduate research fellowships.",
          fitScore: 89,
          reasons: [
            "Prepares 1st-year students to approach faculty mentors for ethical, supervised undergraduate projects (e.g., ICMR STS where eligible).",
            "Distinguishes preparation (reading papers, biostatistics) from formal college-enrollment eligibility.",
          ],
          prerequisites: [
            "Academic reading fluency and basic Biology/Chemistry",
            "Introductory understanding of percentages and study designs",
          ],
          gaps: [
            "Reading structured IMRaD research papers & PubMed search filters",
            "Basic biostatistics (p-values, confidence intervals, sample size logic)",
          ],
          targetRoles: [
            "Undergraduate Research Prep",
            "ICMR STS Applicant (If Eligible)",
            "Journal Club Presenter",
          ],
          estimatedWeeksToReady: 10,
        },
        {
          id: "med-public-health-informatics",
          title: "Public Health, Epidemiology & Health Data Literacy",
          tagline:
            "Explore population health, WHO open courses, and non-clinical health data analysis.",
          fitScore: 84,
          reasons: [
            "Zero-cost OpenWHO and Khan Academy modules broaden medical career awareness beyond exams.",
            "Develops quantitative literacy valued in epidemiology and global health fellowships.",
          ],
          prerequisites: [
            "Interest in community health and scientific reasoning",
            "Basic spreadsheet or biostatistics curiosity",
          ],
          gaps: [
            "Epidemiological study design concepts (cohort vs case-control)",
            "Summarizing public health datasets accurately",
          ],
          targetRoles: [
            "OpenWHO Public Health Learner",
            "Epidemiology Prep Track",
            "Health Policy Student Fellow",
          ],
          estimatedWeeksToReady: 12,
        },
      ],
    };
  }

  if (domain === "Commerce") {
    return {
      provider: "demo",
      model: "demo-sample-v1",
      generatedAt: new Date().toISOString(),
      studentSummary: `[Demo Mode Synthetic] Tailored for ${profile.stage} Commerce & Finance (${profile.weeklyHours} hrs/wk, ${profile.budget}) from ${skillPreview}.`,
      recommendations: [
        {
          id: "comm-accounting-audit-prep",
          title: "Financial Accounting, Audit & CA Foundation Track",
          tagline:
            "Strengthen three-statement accounting, compliance fundamentals, and structured credential readiness.",
          fitScore: 92,
          reasons: [
            `Directly aligns with ${profile.stage} accounting and economics foundations at $0 study cost (${profile.budget}).`,
            "Builds verifiable portfolio workbooks valued by audit & accounting teams.",
          ],
          prerequisites: [
            "Basic double-entry accounting and business math",
            "Comfort with Excel / Google Sheets formulas",
          ],
          gaps: [
            "Connecting Income Statement, Balance Sheet & Cash Flow links",
            "Timed mock practice for ICAI/accounting fundamentals",
          ],
          targetRoles: [
            "Accounting & Audit Intern Prep",
            "CA Foundation / Intermediate Prep",
            "Finance Society Analyst",
          ],
          estimatedWeeksToReady: Math.min(profile.horizonWeeks, 12),
        },
        {
          id: "comm-corporate-finance-modeling",
          title: "Corporate Finance & Spreadsheet Valuation Modeling",
          tagline:
            "Learn ratio analysis, discounted cash flow basics, and MIT OCW Finance Theory using free tools.",
          fitScore: 88,
          reasons: [
            "Creates tangible Excel case-study models you can showcase for summer finance internships.",
            "Builds quantitative foundations well ahead of CFA Level I eligibility (within 23 months of graduation).",
          ],
          prerequisites: [
            "Introductory economics and spreadsheet arithmetic",
            "Understanding of revenue, margins, and time value of money",
          ],
          gaps: [
            "3-statement forecast model with sensitivity tables",
            "Executive 1-page equity/company research memo writing",
          ],
          targetRoles: [
            "Equity / Finance Research Intern Prep",
            "CFA Prep Track (Future Eligible)",
            "Corporate Finance Analyst Prep",
          ],
          estimatedWeeksToReady: 12,
        },
        {
          id: "comm-business-analytics-fintech",
          title: "Business Analytics, SQL & FinTech Operations",
          tagline:
            "Combine Commerce domain sense with SQL queries, financial data cleaning, and market modules.",
          fitScore: 85,
          reasons: [
            "Sets commerce undergraduates apart for modern FinTech, consulting, and FP&A internships.",
            "Uses free SQL sandboxes, RBI/NCFE data, and NISM study workbooks.",
          ],
          prerequisites: [
            "Spreadsheet pivot tables and basic SQL SELECT/GROUP BY",
            "Clear written communication of business metrics",
          ],
          gaps: [
            "Writing multi-table SQL joins for revenue & cohort analysis",
            "Building clean KPI summary decks from public financial filings",
          ],
          targetRoles: [
            "Business Analyst Intern",
            "FP&A / FinTech Operations Prep",
            "NISM Learner",
          ],
          estimatedWeeksToReady: 10,
        },
      ],
    };
  }

  // Engineering (default bachelor's track)
  const hasTs = profile.skills.some((s) => /typescript|react|js/i.test(s));
  const hasPython = profile.skills.some((s) => /python/i.test(s));

  return {
    provider: "demo",
    model: "demo-sample-v1",
    generatedAt: new Date().toISOString(),
    studentSummary: `[Demo Mode Synthetic] Tailored for ${profile.stage} Engineering (${profile.weeklyHours} hrs/wk, ${profile.horizonWeeks} wks, ${profile.budget}) from ${skillPreview}.`,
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
          "Zero-cost workflow using GitHub issues, CS50x, and automated tests.",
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
  const domain = profile.domain ?? "Engineering";

  if (profile.stage === "Class 10") {
    return {
      id: `demo-roadmap-${Date.now()}`,
      pathId: selectedPath.id,
      pathTitle: selectedPath.title,
      weeklyHours: profile.weeklyHours,
      horizonWeeks: profile.horizonWeeks,
      summary: `[Demo Mode Synthetic] Class 10 stream exploration roadmap across Engineering, Medicine & Commerce paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
      generatedAt: new Date().toISOString(),
      provider: "demo",
      model: "demo-sample-v1",
      milestones: [
        {
          id: "ms-1",
          phase: "Phase 1: Multi-Stream Exploration",
          weekRange: "Weeks 1–2",
          title: "Compare Class 11–12 Streams (PCM+CS vs PCB vs Commerce+Math)",
          description:
            "Map degree requirements across Engineering, Medicine (academic prep), and Commerce against your strongest Class 10 subjects.",
          estimatedHours: hrs(8),
          deliverable: "1-page 3-Stream Comparison Matrix with subject pros/cons",
          resourceTitle: "NCERT Textbooks, NCFE & Khan Academy Guides",
          resourceCost: freeLabel,
          skillsGained: ["Math", "Communication"],
          status: "todo",
        },
        {
          id: "ms-2",
          phase: "Phase 1: Multi-Stream Exploration",
          weekRange: "Weeks 3–4",
          title: "Run 2-Week Taster Sprints Across Quantitative & Life Science Basics",
          description:
            "Complete 1 intro Python/CS50x lesson, 1 Khan Academy Biology unit, and 1 NCFE financial literacy module to test genuine interest.",
          estimatedHours: hrs(12),
          deliverable: "3 brief reflection notes comparing which problems energized you",
          resourceTitle: "CS50x, Khan Academy Biology & NCFE Portal",
          resourceCost: freeLabel,
          skillsGained: ["Python", "Biology", "Economics"],
          status: "todo",
        },
        {
          id: "ms-3",
          phase: "Phase 2: Foundational Mini-Project",
          weekRange: "Weeks 5–7",
          title: `Build a Focused ${selectedPath.title} Study Artifact`,
          description:
            "Create a concrete beginner artifact—a small Python/web study tool, an annotated Biology concept atlas, or a personal budget spreadsheet.",
          estimatedHours: hrs(16),
          deliverable: "Completed project artifact with clear notes on what you built",
          resourceTitle: "Hack Club, OpenWHO & RBI Financial Education",
          resourceCost: freeLabel,
          skillsGained: ["Problem Solving", "Academic Writing"],
          status: "todo",
        },
        {
          id: "ms-4",
          phase: "Phase 2: Foundational Mini-Project",
          weekRange: "Weeks 8–9",
          title: "Strengthen Core Class 10 Mathematics & Analytical Accuracy",
          description:
            "Close gaps in Algebra, Ratios, and Data Interpretation—critical across Engineering, Medical entrance science, and Commerce.",
          estimatedHours: hrs(12),
          deliverable: "Scored self-check log across 3 timed practice sets",
          resourceTitle: "Khan Academy Class 10 Math & NCERT Exemplar",
          resourceCost: freeLabel,
          skillsGained: ["Math", "Problem Solving"],
          status: "todo",
        },
        {
          id: "ms-5",
          phase: "Phase 3: Peer Showcase & Stream Lock",
          weekRange: "Weeks 10–11",
          title: "Present Your Project in a School Club or Academic Showcase",
          description:
            "Share your artifact with teachers, parents, or peers to validate your chosen Class 11–12 stream.",
          estimatedHours: hrs(10),
          deliverable: "2-minute presentation outline + mentor/teacher feedback notes",
          resourceTitle: "Hack Club / School Academic Clubs",
          resourceCost: freeLabel,
          skillsGained: ["Communication"],
          status: "todo",
        },
        {
          id: "ms-6",
          phase: "Phase 3: Peer Showcase & Stream Lock",
          weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
          title: "Finalize Class 11 Subject Selection & Post-Exam Bridge Plan",
          description:
            "Confirm your Class 11 elective combination while keeping Class 10 board exam revision priority #1.",
          estimatedHours: hrs(8),
          deliverable: "Final Class 11 subject checklist + summer reading list",
          resourceTitle: "Official School & Board Curriculum Guides",
          resourceCost: freeLabel,
          skillsGained: ["Study Systems"],
          status: "todo",
        },
      ],
    };
  }

  if (domain === "Medicine") {
    return {
      id: `demo-roadmap-${Date.now()}`,
      pathId: selectedPath.id,
      pathTitle: selectedPath.title,
      weeklyHours: profile.weeklyHours,
      horizonWeeks: profile.horizonWeeks,
      summary: `[Demo Mode Synthetic · Non-Clinical Education Prep] 1st-Year Medicine roadmap paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
      generatedAt: new Date().toISOString(),
      provider: "demo",
      model: "demo-sample-v1",
      milestones: [
        {
          id: "ms-1",
          phase: "Phase 1: Pre-Clinical Study Systems",
          weekRange: "Weeks 1–2",
          title: "Build Spaced-Repetition Deck & Concept Map Workflow",
          description:
            "Set up an evidence-backed study cadence (active recall + spaced repetition) for 1st-year Anatomy, Physiology, and Biochemistry.",
          estimatedHours: hrs(10),
          deliverable: "Structured weekly study timetable + 120 self-authored flashcards",
          resourceTitle: "Khan Academy Biology & University Lecture Syllabi",
          resourceCost: freeLabel,
          skillsGained: ["Study Systems", "Biology"],
          status: "todo",
        },
        {
          id: "ms-2",
          phase: "Phase 1: Pre-Clinical Study Systems",
          weekRange: "Weeks 3–4",
          title: "Master Biochemical Pathways & Cellular Foundations",
          description:
            "Create visual cycle summaries connecting metabolism, enzyme kinetics, and molecular genetics for exam readiness.",
          estimatedHours: hrs(14),
          deliverable: "5 one-page visual pathway summary sheets",
          resourceTitle: "Khan Academy MCAT / Biochemistry (Free)",
          resourceCost: freeLabel,
          skillsGained: ["Chemistry", "Biology"],
          status: "todo",
        },
        {
          id: "ms-3",
          phase: "Phase 2: Research & Biostatistics Literacy",
          weekRange: "Weeks 5–7",
          title: "Complete PubMed Literature Appraisal & Biostatistics Primer",
          description:
            "Learn how to search PubMed, read IMRaD abstracts, and interpret p-values, confidence intervals, and study bias (no clinical advice).",
          estimatedHours: hrs(16),
          deliverable: "Written 1-page critical appraisal of 2 open-access papers",
          resourceTitle: "PubMed Tutorials & OpenWHO Epidemiology Basics",
          resourceCost: freeLabel,
          skillsGained: ["Biostatistics Basics", "Academic Writing"],
          status: "todo",
        },
        {
          id: "ms-4",
          phase: "Phase 2: Research & Biostatistics Literacy",
          weekRange: "Weeks 8–9",
          title: "Complete a Public Health & Research Ethics Module",
          description:
            "Study research ethics, informed consent concepts, and population-health data tracking through official WHO courses.",
          estimatedHours: hrs(12),
          deliverable: "OpenWHO completion record + ethics reflection summary",
          resourceTitle: "World Health Organization OpenWHO Portal",
          resourceCost: freeLabel,
          skillsGained: ["Research Ethics", "Academic Writing"],
          status: "todo",
        },
        {
          id: "ms-5",
          phase: "Phase 3: Undergraduate Research Prep",
          weekRange: "Weeks 10–11",
          title: "Draft a Mock Undergraduate Research Concept Note",
          description:
            "Practice formulating a non-clinical educational/epidemiological research question and methodology outline for faculty review (e.g., ICMR STS prep where eligible).",
          estimatedHours: hrs(14),
          deliverable: "2-page structured proposal draft + bibliography",
          resourceTitle: "ICMR STS Official Guidelines Portal",
          resourceCost: freeLabel,
          skillsGained: ["Academic Writing", "Biostatistics Basics"],
          status: "todo",
        },
        {
          id: "ms-6",
          phase: "Phase 3: Undergraduate Research Prep",
          weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
          title: "Organize Pre-Clinical Portfolio & Faculty Outreach Plan",
          description:
            "Consolidate academic summaries, OpenWHO certificates, and faculty office-hour questions ahead of block exams.",
          estimatedHours: hrs(8),
          deliverable: "1-page academic CV + 3 faculty mentorship outreach notes",
          resourceTitle: "Official University & ICMR Portal Guidelines",
          resourceCost: freeLabel,
          skillsGained: ["Study Systems", "Academic Writing"],
          status: "todo",
        },
      ],
    };
  }

  if (domain === "Commerce") {
    return {
      id: `demo-roadmap-${Date.now()}`,
      pathId: selectedPath.id,
      pathTitle: selectedPath.title,
      weeklyHours: profile.weeklyHours,
      horizonWeeks: profile.horizonWeeks,
      summary: `[Demo Mode Synthetic] 1st-Year Commerce & Finance roadmap paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
      generatedAt: new Date().toISOString(),
      provider: "demo",
      model: "demo-sample-v1",
      milestones: [
        {
          id: "ms-1",
          phase: "Phase 1: Accounting & Spreadsheet Foundations",
          weekRange: "Weeks 1–2",
          title: "Build a Clean 3-Statement Accounting Case Workbook",
          description:
            "Reconcile a sample company's Income Statement, Balance Sheet, and Cash Flow Statement using zero-error spreadsheet formulas.",
          estimatedHours: hrs(14),
          deliverable: "Annotated Excel / Google Sheets 3-statement workbook",
          resourceTitle: "ICAI Free Study PDFs & MIT OCW Finance Theory I",
          resourceCost: freeLabel,
          skillsGained: ["Financial Accounting", "Excel / Spreadsheets"],
          status: "todo",
        },
        {
          id: "ms-2",
          phase: "Phase 1: Accounting & Spreadsheet Foundations",
          weekRange: "Weeks 3–4",
          title: "Master Financial Ratios, Pivot Tables & Banking Literacy",
          description:
            "Analyze liquidity, profitability, and leverage ratios from a public annual report alongside RBI/NCFE financial primers.",
          estimatedHours: hrs(14),
          deliverable: "Ratio comparison sheet for 2 public companies",
          resourceTitle: "RBI Financial Education & NCFE Portal",
          resourceCost: freeLabel,
          skillsGained: ["Economics", "Excel / Spreadsheets"],
          status: "todo",
        },
        {
          id: "ms-3",
          phase: "Phase 2: Quantitative Modeling & SQL",
          weekRange: "Weeks 5–7",
          title: `Complete ${selectedPath.title} Valuation / Analytics Case Study`,
          description:
            "Build a 5-year revenue & sensitivity forecast model or SQL sales-cohort query workbook using public financial filings.",
          estimatedHours: hrs(20),
          deliverable: "Forecast model + 1-page executive investment/audit memo",
          resourceTitle: "MIT OCW 15.401 & NISM Free Workbooks",
          resourceCost: freeLabel,
          skillsGained: ["SQL", "Financial Accounting"],
          status: "todo",
        },
        {
          id: "ms-4",
          phase: "Phase 2: Quantitative Modeling & SQL",
          weekRange: "Weeks 8–9",
          title: "Study Capital Markets & Regulatory Fundamentals",
          description:
            "Review equity, fixed-income, and market-regulation basics using official SEBI/NISM educational materials.",
          estimatedHours: hrs(12),
          deliverable: "Concise market-structure flashcard notes + quiz score log",
          resourceTitle: "NISM Investor Education & Free Study Material",
          resourceCost: freeLabel,
          skillsGained: ["Economics", "Communication"],
          status: "todo",
        },
        {
          id: "ms-5",
          phase: "Phase 3: Portfolio & Internship Readiness",
          weekRange: "Weeks 10–11",
          title: "Present a Company Tear-Sheet & Case Deck",
          description:
            "Turn your ratio and forecast analysis into a crisp 6-slide presentation suitable for finance club or internship interviews.",
          estimatedHours: hrs(14),
          deliverable: "6-slide PDF deck + recorded 3-minute walkthrough notes",
          resourceTitle: "Corporate Finance & Accounting Club Prompts",
          resourceCost: freeLabel,
          skillsGained: ["Presentation", "Communication"],
          status: "todo",
        },
        {
          id: "ms-6",
          phase: "Phase 3: Portfolio & Internship Readiness",
          weekRange: `Week ${Math.max(11, profile.horizonWeeks)}`,
          title: "Prepare 1st-Year Finance Resume & Credential Timeline",
          description:
            "Package your spreadsheet models and verify exact official eligibility windows for CA / NISM / future CFA Level I.",
          estimatedHours: hrs(8),
          deliverable: "1-page resume + verified credential eligibility calendar",
          resourceTitle: "Official ICAI, NISM & CFA Institute Portals",
          resourceCost: freeLabel,
          skillsGained: ["Communication", "Financial Accounting"],
          status: "todo",
        },
      ],
    };
  }

  // Engineering (default)
  return {
    id: `demo-roadmap-${Date.now()}`,
    pathId: selectedPath.id,
    pathTitle: selectedPath.title,
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    summary: `[Demo Mode Synthetic] 1st-Year Engineering roadmap paced at ${profile.weeklyHours} hrs/wk (${profile.budget}).`,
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
        resourceTitle: "CS50x & Tech Interview Handbook (Free)",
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
          "Summarize your deployed project and PR impact for Google STEP, MLH Fellowship, and GSoC prep.",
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
    rationale: `[Demo Mode Synthetic] Re-paced ${upcoming.length} remaining milestone(s) for ${newWeeklyHours} hrs/wk${reason ? ` (${reason})` : ""}.`,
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
