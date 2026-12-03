import {
  ALLOWED_CERT_MIME_TYPES,
  COURSEWORK_SCALE_NAME,
  DOMAIN_CONTEXT_RULES,
  GRADE_POINTS,
  MAX_CERT_FILE_BYTES,
  resolveProfileDomain,
  type ActivityEvent,
  type CareerDomain,
  type CertificateEvidence,
  type CourseEntry,
  type ProjectSubmission,
  type RoadmapPlan,
  type StudentProfile,
} from "./domain-config";

export interface LearningCertificationOption {
  id: string;
  domain: Exclude<CareerDomain, "Exploring">;
  title: string;
  provider: string;
  costTier: "Free" | "Paid";
  costDetail: string;
  linkedSkill: string;
  officialUrl: string;
  note: string;
}

export const CERTIFICATION_OPTIONS: LearningCertificationOption[] = [
  // Engineering
  {
    id: "cert-cs50x-free",
    domain: "Engineering",
    title: "CS50x Free Completion Certificate",
    provider: "Harvard CS50",
    costTier: "Free",
    costDetail: "Free (CS50 gradebook certificate)",
    linkedSkill: "Python",
    officialUrl: "https://cs50.harvard.edu/x/",
    note: "Complete problem sets and final project; attach your free CS50 certificate PDF/image.",
  },
  {
    id: "cert-fcc-ts",
    domain: "Engineering",
    title: "freeCodeCamp JavaScript / Web Certification",
    provider: "freeCodeCamp",
    costTier: "Free",
    costDetail: "Free",
    linkedSkill: "TypeScript",
    officialUrl: "https://www.freecodecamp.org/learn/",
    note: "Project-based verification covering web fundamentals and typed algorithms.",
  },
  {
    id: "cert-aws-cp-paid",
    domain: "Engineering",
    title: "AWS Certified Cloud Practitioner",
    provider: "Amazon Web Services",
    costTier: "Paid",
    costDetail: "Paid exam (~$100 USD; free AWS Skill Builder prep)",
    linkedSkill: "Cloud",
    officialUrl: "https://aws.amazon.com/certification/certified-cloud-practitioner/",
    note: "Optional paid credential; only pursue if budget allows after free portfolio projects.",
  },

  // Medicine (Education & Research Literacy Only — No Clinical Advice)
  {
    id: "cert-openwho-free",
    domain: "Medicine",
    title: "OpenWHO Epidemiology & Public Health Record of Achievement",
    provider: "World Health Organization (OpenWHO)",
    costTier: "Free",
    costDetail: "Free digital certificate",
    linkedSkill: "Biostatistics Basics",
    officialUrl: "https://openwho.org/",
    note: "Non-clinical public health and research literacy education certificate.",
  },
  {
    id: "cert-nih-ethics-free",
    domain: "Medicine",
    title: "TCPS 2 / Research Ethics Core Course",
    provider: "Panel on Research Ethics (Free Open Module)",
    costTier: "Free",
    costDetail: "Free",
    linkedSkill: "Research Ethics",
    officialUrl: "https://tcps2core.ca/",
    note: "Academic research ethics certificate useful before applying to undergraduate research fellowships.",
  },
  {
    id: "cert-biostats-paid",
    domain: "Medicine",
    title: "Coursera / University Biostatistics Verified Certificate",
    provider: "Coursera (Audit Free / Certificate Paid)",
    costTier: "Paid",
    costDetail: "Free to audit; paid verified certificate (~$49)",
    linkedSkill: "Academic Writing",
    officialUrl: "https://www.coursera.org/",
    note: "Auditing lectures is $0; attach certificate only if completing the paid verified track.",
  },

  // Commerce
  {
    id: "cert-ncfe-free",
    domain: "Commerce",
    title: "NCFE Financial Literacy Certification",
    provider: "National Centre for Financial Education",
    costTier: "Free",
    costDetail: "Free",
    linkedSkill: "Economics",
    officialUrl: "https://www.ncfe.org.in/",
    note: "Foundational personal, banking, and market finance literacy certificate.",
  },
  {
    id: "cert-nism-paid",
    domain: "Commerce",
    title: "NISM Series V-A / Capital Markets Certification",
    provider: "NISM (SEBI)",
    costTier: "Paid",
    costDetail: "Free workbooks / Paid proctored exam (₹1,500+)",
    linkedSkill: "Financial Accounting",
    officialUrl: "https://www.nism.ac.in/",
    note: "Study PDFs are free; attach NISM score report/certificate after passing exam.",
  },
  {
    id: "cert-excel-free",
    domain: "Commerce",
    title: "Corporate Finance & Spreadsheet Modeling Open Track",
    provider: "MIT OCW / Open Courseware",
    costTier: "Free",
    costDetail: "Free self-study + completed workbook log",
    linkedSkill: "Excel / Spreadsheets",
    officialUrl: "https://ocw.mit.edu/courses/15-401-finance-theory-i-fall-2008/",
    note: "Attach exported summary PDF of your completed financial modeling workbook.",
  },
];

export function getStarterCoursesForProfile(profile: StudentProfile): CourseEntry[] {
  const key =
    profile.stage === "Class 10"
      ? "Exploring"
      : resolveProfileDomain(profile.stage, profile.domain);
  return DOMAIN_CONTEXT_RULES[key].starterCourses.map((course, idx) => ({
    ...course,
    id: `c${idx + 1}`,
    isStarterSample: true,
  }));
}

export interface CourseworkSummary {
  scaleName: string;
  courseCount: number;
  totalCredits: number;
  gpa: number;
  totalCourseworkHours: number;
  suggestedCareerOpsHours: number;
}

export function computeCourseworkSummary(
  courses: CourseEntry[],
  weeklyStudyCap = 30
): CourseworkSummary {
  if (courses.length === 0) {
    return {
      scaleName: COURSEWORK_SCALE_NAME,
      courseCount: 0,
      totalCredits: 0,
      gpa: 0,
      totalCourseworkHours: 0,
      suggestedCareerOpsHours: 10,
    };
  }

  let totalCredits = 0;
  let weightedPoints = 0;
  let totalCourseworkHours = 0;

  for (const c of courses) {
    const credits = Math.max(0.5, c.credits);
    const pts = GRADE_POINTS[c.grade] ?? 0;
    totalCredits += credits;
    weightedPoints += credits * pts;
    totalCourseworkHours += Math.max(0, c.weeklyHours);
  }

  const gpa = totalCredits > 0 ? Number((weightedPoints / totalCredits).toFixed(2)) : 0;
  const suggestedCareerOpsHours = Math.max(
    4,
    Math.min(20, weeklyStudyCap - totalCourseworkHours)
  );

  return {
    scaleName: COURSEWORK_SCALE_NAME,
    courseCount: courses.length,
    totalCredits,
    gpa,
    totalCourseworkHours,
    suggestedCareerOpsHours,
  };
}

export function validateCertificateAttachment(file: {
  name: string;
  type: string;
  size: number;
}): { ok: true } | { ok: false; error: string } {
  const allowed = ALLOWED_CERT_MIME_TYPES as readonly string[];
  const extOk = /\.(pdf|png|jpe?g|webp)$/i.test(file.name);
  if (!allowed.includes(file.type) && !extOk) {
    return {
      ok: false,
      error: "Unsupported file type. Attach a PDF, PNG, JPG, or WEBP certificate.",
    };
  }
  if (file.size <= 0) {
    return { ok: false, error: "Selected file is empty." };
  }
  if (file.size > MAX_CERT_FILE_BYTES) {
    return {
      ok: false,
      error: "Certificate exceeds 1 MB local prototype limit. Compress or export a smaller PDF/image.",
    };
  }
  return { ok: true };
}

export interface SkillStatusItem {
  skill: string;
  status: "verified" | "in_progress" | "missing";
  sources: string[];
}

export function computeSkillsMatrix(
  profile: StudentProfile | null,
  roadmap: RoadmapPlan | null,
  projects: ProjectSubmission[],
  certificates: CertificateEvidence[]
): SkillStatusItem[] {
  const map = new Map<
    string,
    { display: string; status: SkillStatusItem["status"]; sources: Set<string> }
  >();

  const touch = (rawSkill: string, status: SkillStatusItem["status"], source: string) => {
    const skill = rawSkill.trim();
    if (!skill) return;
    const key = skill.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { display: skill, status, sources: new Set([source]) });
      return;
    }
    existing.sources.add(source);
    if (status === "verified") {
      existing.status = "verified";
    } else if (status === "in_progress" && existing.status === "missing") {
      existing.status = "in_progress";
    }
  };

  if (profile) {
    for (const s of profile.skills) {
      touch(s, "verified", "Onboarding Baseline");
    }
  }

  if (roadmap) {
    for (const m of roadmap.milestones) {
      const mStatus: SkillStatusItem["status"] =
        m.status === "completed"
          ? "verified"
          : m.status === "in_progress"
            ? "in_progress"
            : "missing";
      const label =
        m.status === "completed"
          ? `Milestone Completed: ${m.title}`
          : m.status === "in_progress"
            ? `In Progress: ${m.title}`
            : `Planned: ${m.title}`;
      for (const s of m.skillsGained) {
        touch(s, mStatus, label);
      }
    }
  }

  for (const p of projects) {
    if (p.passed && roadmap) {
      const linked = roadmap.milestones.find((m) => m.id === p.milestoneId);
      if (linked) {
        for (const s of linked.skillsGained) {
          touch(s, "verified", `Project Rubric Passed (${p.totalScore}/100)`);
        }
      }
    }
  }

  for (const c of certificates) {
    if (c.status === "confirmed") {
      touch(c.linkedSkill, "verified", `Certificate Confirmed: ${c.title}`);
    } else if (c.status === "pending_review") {
      touch(c.linkedSkill, "in_progress", `Certificate Pending Review: ${c.title}`);
    }
  }

  return Array.from(map.values()).map((data) => ({
    skill: data.display,
    status: data.status,
    sources: Array.from(data.sources),
  }));
}

export interface ActivityBucket {
  date: string;
  label: string;
  events: number;
  hours: number;
  hasStarterDemo: boolean;
}

export function buildActivitySeries(
  activityLog: ActivityEvent[],
  days = 7,
  anchorDateIso = new Date().toISOString().slice(0, 10)
): ActivityBucket[] {
  const buckets = new Map<string, ActivityBucket>();
  const anchor = new Date(`${anchorDateIso}T00:00:00Z`);

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(anchor);
    d.setUTCDate(d.getUTCDate() - i);
    const iso = d.toISOString().slice(0, 10);
    buckets.set(iso, {
      date: iso,
      label: iso.slice(5),
      events: 0,
      hours: 0,
      hasStarterDemo: false,
    });
  }

  for (const ev of activityLog) {
    const b = buckets.get(ev.date);
    if (!b) continue;
    b.events += 1;
    b.hours += Math.max(0, ev.hoursDelta);
    if (ev.isStarterDemo) b.hasStarterDemo = true;
  }

  return Array.from(buckets.values());
}

export function createStarterDemoActivity(
  domain: CareerDomain,
  anchorDateIso = new Date().toISOString().slice(0, 10)
): ActivityEvent[] {
  const dayOffset = (minusDays: number) => {
    const d = new Date(`${anchorDateIso}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - minusDays);
    return d.toISOString().slice(0, 10);
  };

  const [label1, label2] = DOMAIN_CONTEXT_RULES[domain].starterActivityLabels;

  return [
    {
      id: "starter-act-1",
      date: dayOffset(5),
      type: "onboarding",
      label: "Starter Demo Record: Initialized student profile",
      hoursDelta: 1,
      isStarterDemo: true,
    },
    {
      id: "starter-act-2",
      date: dayOffset(3),
      type: "milestone",
      label: label1,
      hoursDelta: 3,
      isStarterDemo: true,
    },
    {
      id: "starter-act-3",
      date: dayOffset(1),
      type: "coursework",
      label: label2,
      hoursDelta: 2,
      isStarterDemo: true,
    },
  ];
}
