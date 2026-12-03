import type { AcademicStage, CareerDomain, RoadmapPlan, StudentProfile } from "./domain-config";

export interface CuratedOpportunity {
  id: string;
  domain: Exclude<CareerDomain, "Exploring">;
  title: string;
  organization: string;
  category:
    | "Foundational Course"
    | "Student Maker Program"
    | "Open Source Fellowship"
    | "Internship Program"
    | "Student Leadership"
    | "Research Fellowship"
    | "Professional Credential"
    | "Public Health Education";
  officialUrl: string;
  sourceLabel: "Curated Official Directory";
  eligibleStages: AcademicStage[];
  preparationStages: AcademicStage[];
  officialEligibilityRule: string;
  preparationGuidance: string;
  requiredSkills: string[];
  bonusSkills: string[];
  typicalCycle: string;
  deadlineStatus:
    | "Open / Self-Paced — Check Official Portal"
    | "Seasonal — Check Official Portal"
    | "Rolling / Cohort-Based — Check Official Portal";
  cost: string;
}

export const CURATED_OFFICIAL_OPPORTUNITIES: CuratedOpportunity[] = [
  // Engineering & CS
  {
    id: "hack-club",
    domain: "Engineering",
    title: "Hack Club (High School Maker Community)",
    organization: "Hack Club",
    category: "Student Maker Program",
    officialUrl: "https://hackclub.com/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: High-school teenagers (typically ages 13–18, including Class 10).",
    preparationGuidance:
      "Start with a small HTML/CSS or Python weekend build and join a school coding club.",
    requiredSkills: ["HTML/CSS", "Python"],
    bonusSkills: ["Git", "TypeScript"],
    typicalCycle: "Open year-round for high-school students",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "harvard-cs50x",
    domain: "Engineering",
    title: "CS50x: Introduction to Computer Science",
    organization: "Harvard University (CS50)",
    category: "Foundational Course",
    officialUrl: "https://cs50.harvard.edu/x/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10", "1st Year", "2nd Year"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: Open globally to all learners at no cost via CS50x.",
    preparationGuidance:
      "Complete Weeks 0–6 problem sets to establish core CS, C, Python, and web fundamentals.",
    requiredSkills: ["Python", "HTML/CSS"],
    bonusSkills: ["SQL", "Git"],
    typicalCycle: "Self-paced year-round; free completion certificate",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "google-step",
    domain: "Engineering",
    title: "Google STEP / Early-Career Software Internships",
    organization: "Google",
    category: "Internship Program",
    officialUrl: "https://buildyourfuture.withgoogle.com/programs/step",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Enrolled 1st- or 2nd-year undergraduate bachelor's student in CS or a related technical field.",
    preparationGuidance:
      "Preparation (not yet eligible in Class 10): build 2 clean coding projects and practice core data structures.",
    requiredSkills: ["Python", "Git"],
    bonusSkills: ["DSA", "TypeScript", "SQL"],
    typicalCycle: "Regional openings typically Aug–Nov for following summer",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Internship)",
  },
  {
    id: "gsoc",
    domain: "Engineering",
    title: "Google Summer of Code (GSoC)",
    organization: "Google Open Source",
    category: "Open Source Fellowship",
    officialUrl: "https://summerofcode.withgoogle.com/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: 18+ years old and eligible to work in country of residence; open to students & beginners.",
    preparationGuidance:
      "Preparation: learn Git pull requests and solve beginner issues in target open-source repositories.",
    requiredSkills: ["Git", "Python", "TypeScript"],
    bonusSkills: ["Testing", "Open Source"],
    typicalCycle: "Org announcements ~Feb, applications ~Mar–Apr",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Stipend)",
  },
  {
    id: "mlh-fellowship",
    domain: "Engineering",
    title: "MLH Fellowship (Software Engineering / Open Source)",
    organization: "Major League Hacking",
    category: "Open Source Fellowship",
    officialUrl: "https://fellowship.mlh.io/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Enrolled college/university students (or eligible teens 13+ with parental consent in select regions; check official FAQ).",
    preparationGuidance:
      "Preparation: ship one clean public GitHub project with tests and a concise code walkthrough.",
    requiredSkills: ["Git", "HTML/CSS", "Python"],
    bonusSkills: ["TypeScript", "React", "Testing"],
    typicalCycle: "Spring, Summer, and Fall cohorts",
    deadlineStatus: "Rolling / Cohort-Based — Check Official Portal",
    cost: "Free (Educational Stipend)",
  },

  // Medicine (Education & Career Preparation Only — NO Clinical Advice)
  {
    id: "khan-academy-biology",
    domain: "Medicine",
    title: "Khan Academy Biology & Pre-Med Science Foundations",
    organization: "Khan Academy",
    category: "Foundational Course",
    officialUrl: "https://www.khanacademy.org/science/biology",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10", "1st Year", "2nd Year"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: Free open educational resource available to all students worldwide.",
    preparationGuidance:
      "Use for academic study preparation in cell biology, genetics, and organic chemistry concepts (educational only).",
    requiredSkills: ["Biology", "Chemistry"],
    bonusSkills: ["Study Systems", "Academic Writing"],
    typicalCycle: "Open year-round",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "who-openwho",
    domain: "Medicine",
    title: "OpenWHO Public Health & Epidemiology Open Courses",
    organization: "World Health Organization (WHO)",
    category: "Public Health Education",
    officialUrl: "https://openwho.org/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10", "1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: Free public learning platform open to all students and health learners globally.",
    preparationGuidance:
      "Build population-health and epidemiology literacy through verified WHO educational modules (non-clinical).",
    requiredSkills: ["Biology", "Academic Writing"],
    bonusSkills: ["Biostatistics Basics", "Study Systems"],
    typicalCycle: "Self-paced year-round; free digital badges/certificates",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "icmr-sts",
    domain: "Medicine",
    title: "ICMR Short Term Studentship (STS)",
    organization: "Indian Council of Medical Research (ICMR)",
    category: "Research Fellowship",
    officialUrl: "https://www.icmr.gov.in/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Only 1st- and 2nd-Professional Year MBBS/BDS students enrolled at NMC/DCI-recognized Indian colleges with an eligible full-time faculty guide.",
    preparationGuidance:
      "Preparation (not eligible unless enrolled in recognized MBBS/BDS): practice PubMed literature summaries, research ethics, and biostatistics basics.",
    requiredSkills: ["Biology", "Academic Writing", "Biostatistics Basics"],
    bonusSkills: ["Chemistry", "Research Ethics"],
    typicalCycle: "Annual call on ICMR / DHR portal — check official announcements",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Research Stipend if Selected)",
  },

  // Commerce, Finance & Economics
  {
    id: "ncfe-financial-ed",
    domain: "Commerce",
    title: "NCFE Financial Literacy & Commerce Foundations",
    organization: "National Centre for Financial Education (India)",
    category: "Foundational Course",
    officialUrl: "https://www.ncfe.org.in/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10", "1st Year"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: Open educational portal for school and early college students.",
    preparationGuidance:
      "Build foundational budgeting, banking, taxation, and capital-market literacy alongside Class 10 or 1st-year coursework.",
    requiredSkills: ["Economics", "Communication"],
    bonusSkills: ["Excel / Spreadsheets", "Financial Accounting"],
    typicalCycle: "Open year-round",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "rbi-financial-education",
    domain: "Commerce",
    title: "RBI Financial Education Resources",
    organization: "Reserve Bank of India (RBI)",
    category: "Foundational Course",
    officialUrl: "https://www.rbi.org.in/financialeducation/Home.aspx",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["Class 10", "1st Year", "2nd Year"],
    preparationStages: [],
    officialEligibilityRule:
      "Official eligibility: Free public educational resources from the Reserve Bank of India.",
    preparationGuidance:
      "Use official RBI primers to understand macroeconomics, banking regulation, and personal/business finance basics.",
    requiredSkills: ["Economics"],
    bonusSkills: ["Financial Accounting", "Communication"],
    typicalCycle: "Open year-round",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
  {
    id: "nism-certifications",
    domain: "Commerce",
    title: "NISM Securities Markets & Financial Education Portal",
    organization: "National Institute of Securities Markets (SEBI)",
    category: "Professional Credential",
    officialUrl: "https://www.nism.ac.in/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Open to college learners & market entrants (check specific NISM module & PAN/ID rules on official portal; exam fees vary by module).",
    preparationGuidance:
      "Preparation: study free financial-market workbooks and spreadsheet ratio analysis before registering for any paid module.",
    requiredSkills: ["Economics", "Excel / Spreadsheets"],
    bonusSkills: ["Financial Accounting", "SQL"],
    typicalCycle: "On-demand registration windows on NISM portal",
    deadlineStatus: "Rolling / Cohort-Based — Check Official Portal",
    cost: "Free Study Guides / Paid Optional Exams",
  },
  {
    id: "icai-ca-foundation",
    domain: "Commerce",
    title: "ICAI Chartered Accountancy (CA Foundation Portal)",
    organization: "The Institute of Chartered Accountants of India (ICAI)",
    category: "Professional Credential",
    officialUrl: "https://www.icai.org/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Requires passing Class 12 (or equivalent) to appear for CA Foundation exam (provisional registration rules listed on ICAI portal).",
    preparationGuidance:
      "Preparation (Class 10 is NOT yet exam-eligible): focus on Class 10 Math accuracy, and pick Commerce + Accountancy/Math in Class 11–12 if targeting CA.",
    requiredSkills: ["Financial Accounting", "Economics"],
    bonusSkills: ["Excel / Spreadsheets", "Communication"],
    typicalCycle: "Multiple exam cycles annually — check ICAI Board of Studies",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Official ICAI Registration Fee (Free Study PDFs)",
  },
  {
    id: "cfa-institute-program",
    domain: "Commerce",
    title: "CFA Program (University Undergraduate Pathway)",
    organization: "CFA Institute",
    category: "Professional Credential",
    officialUrl: "https://www.cfainstitute.org/programs/cfa-program",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["3rd Year", "Final Year", "Recent Grad"],
    preparationStages: ["Class 10", "1st Year", "2nd Year"],
    officialEligibilityRule:
      "Official eligibility: Level I exam window must be within 23 months of bachelor's graduation (or hold a bachelor's degree). 1st-year & Class 10 students are NOT yet eligible to sit Level I.",
    preparationGuidance:
      "Preparation phase: build corporate finance, accounting, probability, and Excel/SQL modeling skills now so you are ready when within 23 months of graduation.",
    requiredSkills: ["Financial Accounting", "Excel / Spreadsheets", "Economics"],
    bonusSkills: ["SQL", "Presentation"],
    typicalCycle: "Quarterly Level I windows (check CFA Institute calendar & scholarships)",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Preparation Free / Paid Exam Registration",
  },
  {
    id: "mit-ocw-finance",
    domain: "Commerce",
    title: "MIT OCW 15.401: Finance Theory I",
    organization: "MIT OpenCourseWare (Sloan)",
    category: "Foundational Course",
    officialUrl: "https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    preparationStages: ["Class 10"],
    officialEligibilityRule:
      "Official eligibility: Free university-level open courseware available to all learners.",
    preparationGuidance:
      "Use lectures and problem sets to learn time value of money, bond pricing, and valuation rigor at $0 cost.",
    requiredSkills: ["Economics", "Excel / Spreadsheets"],
    bonusSkills: ["Financial Accounting", "Math"],
    typicalCycle: "Open year-round",
    deadlineStatus: "Open / Self-Paced — Check Official Portal",
    cost: "Free",
  },
];

export interface EvaluatedOpportunity extends CuratedOpportunity {
  isStageEligible: boolean;
  isPreparationTarget: boolean;
  eligibilityBadge:
    | "Eligible (Official Criteria)"
    | "Preparation Target (Not Yet Eligible)"
    | "Future Stage / Reference";
  readinessScore: number;
  readinessLabel: "Strong Fit" | "Building Readiness" | "Early Stretch";
  matchedSkills: string[];
  missingSkills: string[];
  nextPrepAction: string;
}

function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase();
}

export function evaluateOpportunities(
  profile: StudentProfile,
  roadmap: RoadmapPlan | null
): EvaluatedOpportunity[] {
  const completedSkills = new Set<string>(profile.skills.map(normalizeSkill));

  if (roadmap) {
    for (const milestone of roadmap.milestones) {
      if (milestone.status === "completed") {
        for (const skill of milestone.skillsGained) {
          completedSkills.add(normalizeSkill(skill));
        }
      }
    }
  }

  const inProgressOrPlannedSkills = new Set<string>();
  if (roadmap) {
    for (const milestone of roadmap.milestones) {
      if (milestone.status !== "completed") {
        for (const skill of milestone.skillsGained) {
          inProgressOrPlannedSkills.add(normalizeSkill(skill));
        }
      }
    }
  }

  const hasMatchingSkill = (target: string, pool: Set<string>): boolean => {
    const t = normalizeSkill(target);
    for (const item of pool) {
      if (item === t || item.includes(t) || t.includes(item)) {
        return true;
      }
    }
    return false;
  };

  const selectedDomain = profile.domain ?? "Engineering";

  return CURATED_OFFICIAL_OPPORTUNITIES.map((opp) => {
    const isStageEligible = opp.eligibleStages.includes(profile.stage);
    const isPreparationTarget =
      !isStageEligible && opp.preparationStages.includes(profile.stage);

    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    for (const req of opp.requiredSkills) {
      if (hasMatchingSkill(req, completedSkills)) {
        matchedSkills.push(req);
      } else {
        missingSkills.push(req);
      }
    }

    let bonusMatches = 0;
    for (const bonus of opp.bonusSkills) {
      if (hasMatchingSkill(bonus, completedSkills)) {
        bonusMatches += 1;
        matchedSkills.push(bonus);
      }
    }

    const reqRatio =
      opp.requiredSkills.length > 0
        ? matchedSkills.filter((s) => opp.requiredSkills.includes(s)).length /
          opp.requiredSkills.length
        : 1;
    const bonusRatio =
      opp.bonusSkills.length > 0 ? Math.min(1, bonusMatches / 2) : 0;

    const plannedCoverage =
      missingSkills.filter((m) => hasMatchingSkill(m, inProgressOrPlannedSkills)).length;
    const roadmapBoost =
      missingSkills.length > 0 ? (plannedCoverage / missingSkills.length) * 10 : 0;

    const rawScore = Math.round(
      reqRatio * 70 + bonusRatio * 20 + (isStageEligible ? 10 : 0) + roadmapBoost
    );
    const readinessScore = Math.max(10, Math.min(100, rawScore));

    const readinessLabel: EvaluatedOpportunity["readinessLabel"] =
      readinessScore >= 75
        ? "Strong Fit"
        : readinessScore >= 45
          ? "Building Readiness"
          : "Early Stretch";

    const eligibilityBadge: EvaluatedOpportunity["eligibilityBadge"] = isStageEligible
      ? "Eligible (Official Criteria)"
      : isPreparationTarget
        ? "Preparation Target (Not Yet Eligible)"
        : "Future Stage / Reference";

    const nextPrepAction = !isStageEligible
      ? opp.preparationGuidance
      : missingSkills.length > 0
        ? `Close gap in ${missingSkills.slice(0, 2).join(" & ")} before applying (${opp.typicalCycle}).`
        : opp.preparationGuidance;

    return {
      ...opp,
      isStageEligible,
      isPreparationTarget,
      eligibilityBadge,
      readinessScore,
      readinessLabel,
      matchedSkills: Array.from(new Set(matchedSkills)),
      missingSkills,
      nextPrepAction,
    };
  }).sort((a, b) => {
    if (selectedDomain !== "Exploring") {
      const aMatch = a.domain === selectedDomain ? 1 : 0;
      const bMatch = b.domain === selectedDomain ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
    }
    if (a.isStageEligible !== b.isStageEligible) return a.isStageEligible ? -1 : 1;
    if (a.isPreparationTarget !== b.isPreparationTarget) {
      return a.isPreparationTarget ? -1 : 1;
    }
    return b.readinessScore - a.readinessScore;
  });
}

export interface SampleEventItem {
  id: string;
  title: string;
  eventType: "Hackathon" | "Ideathon" | "Case Challenge";
  domain: Exclude<CareerDomain, "Exploring">;
  eligibleStages: AcademicStage[];
  format: string;
  sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)";
  officialPortalUrl?: string;
  officialPortalName?: string;
  description: string;
  deliverableExample: string;
}

export const SAMPLE_EVENTS: SampleEventItem[] = [
  {
    id: "evt-teen-web-jam",
    title: "High School Maker Jam & Static Web Sprint",
    eventType: "Hackathon",
    domain: "Engineering",
    eligibleStages: ["Class 10"],
    format: "48-Hour Weekend Build · Beginner Friendly",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://hackclub.com/",
    officialPortalName: "Hack Club Community",
    description:
      "Design and deploy a helpful study timer, flashcard app, or school utility using HTML/CSS/Python.",
    deliverableExample: "Public GitHub repo + 2-minute demo walkthrough",
  },
  {
    id: "evt-firstyear-oss-sprint",
    title: "Campus Open-Source & Developer Tools Hackathon",
    eventType: "Hackathon",
    domain: "Engineering",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year"],
    format: "36-Hour Team Build · Free Entry",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://mlh.io/",
    officialPortalName: "Major League Hacking (Official Seasons)",
    description:
      "Ship a working TypeScript/Python developer tool or web prototype with automated tests and clean README.",
    deliverableExample: "Live URL + passing test run + architecture notes",
  },
  {
    id: "evt-health-ed-ideathon",
    title: "Pre-Clinical Study Tools & Public Health Literacy Ideathon",
    eventType: "Ideathon",
    domain: "Medicine",
    eligibleStages: ["Class 10", "1st Year", "2nd Year"],
    format: "Concept Pitch & Literature Synthesis · Non-Clinical",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://openwho.org/",
    officialPortalName: "OpenWHO Learning Portal",
    description:
      "Propose educational aids, public-health awareness campaigns, or study-workflow tools (strictly non-clinical, zero medical advice).",
    deliverableExample: "5-slide pitch deck citing WHO/NCBI open educational sources",
  },
  {
    id: "evt-biomed-journal-challenge",
    title: "Undergraduate Biomedical Research & Ethics Ideathon",
    eventType: "Ideathon",
    domain: "Medicine",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year"],
    format: "2-Week Literature Proposal Challenge · Non-Clinical",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://www.icmr.gov.in/",
    officialPortalName: "ICMR Official Portal",
    description:
      "Draft an ethics-compliant undergraduate study proposal with biostatistics justification and PubMed citations.",
    deliverableExample: "2-page structured proposal + sample size rationale",
  },
  {
    id: "evt-fintech-case-ideathon",
    title: "Financial Literacy & Campus FinTech Ideathon",
    eventType: "Ideathon",
    domain: "Commerce",
    eligibleStages: ["Class 10", "1st Year", "2nd Year"],
    format: "1-Week Team Ideathon · Free Entry",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://www.ncfe.org.in/",
    officialPortalName: "NCFE Financial Education",
    description:
      "Design a student budgeting model or micro-savings literacy campaign backed by spreadsheet projections.",
    deliverableExample: "Budgeting spreadsheet + 4-slide policy/product summary",
  },
  {
    id: "evt-equity-valuation-case",
    title: "Undergraduate Corporate Valuation & Audit Case Challenge",
    eventType: "Case Challenge",
    domain: "Commerce",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year"],
    format: "7-Day Financial Modeling Case · Free Entry",
    sourceLabel: "Sample Event (Illustrative — No Invented Live Deadline)",
    officialPortalUrl: "https://www.nism.ac.in/",
    officialPortalName: "NISM Official Portal",
    description:
      "Analyze a public company's 3-statement filings, compute key ratios, and present a balanced risk memo.",
    deliverableExample: "Excel 3-statement workbook + 1-page executive memo",
  },
];

