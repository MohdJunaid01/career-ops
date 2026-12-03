import type { AcademicStage, RoadmapPlan, StudentProfile } from "./schemas";

export interface CuratedOpportunity {
  id: string;
  title: string;
  organization: string;
  category: "Open Source Fellowship" | "Internship Program" | "Student Leadership";
  officialUrl: string;
  sourceLabel: "Curated Official Directory";
  eligibleStages: AcademicStage[];
  eligibilitySummary: string;
  requiredSkills: string[];
  bonusSkills: string[];
  typicalCycle: string;
  deadlineStatus: "Seasonal — Check Official Portal" | "Rolling / Cohort-Based — Check Official Portal";
  cost: string;
}

export const CURATED_OFFICIAL_OPPORTUNITIES: CuratedOpportunity[] = [
  {
    id: "gsoc",
    title: "Google Summer of Code (GSoC)",
    organization: "Google Open Source",
    category: "Open Source Fellowship",
    officialUrl: "https://summerofcode.withgoogle.com/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    eligibilitySummary:
      "Open to university students (18+) and open-source beginners; strong fit for 2nd-year contributors.",
    requiredSkills: ["Git", "Python", "TypeScript"],
    bonusSkills: ["Testing", "Docker", "APIs", "Open Source"],
    typicalCycle: "Org announcements ~Feb, applications ~Mar–Apr",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Stipend)",
  },
  {
    id: "mlh-fellowship",
    title: "MLH Fellowship (Software Engineering / Open Source)",
    organization: "Major League Hacking",
    category: "Open Source Fellowship",
    officialUrl: "https://fellowship.mlh.io/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year"],
    eligibilitySummary:
      "Remote 12-week internship alternative for enrolled students with at least one portfolio code sample.",
    requiredSkills: ["Git", "TypeScript", "React"],
    bonusSkills: ["Node.js", "Python", "APIs", "Testing"],
    typicalCycle: "Spring, Summer, and Fall cohorts",
    deadlineStatus: "Rolling / Cohort-Based — Check Official Portal",
    cost: "Free (Educational Stipend)",
  },
  {
    id: "google-step",
    title: "Google STEP / Early-Career Software Internships",
    organization: "Google",
    category: "Internship Program",
    officialUrl: "https://buildyourfuture.withgoogle.com/programs/step",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year"],
    eligibilitySummary:
      "Designed specifically for 1st- and 2nd-year undergraduate students studying CS or related technical fields.",
    requiredSkills: ["Python", "DSA", "Git"],
    bonusSkills: ["Java", "C++", "TypeScript", "SQL"],
    typicalCycle: "Regional openings typically Aug–Nov for following summer",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Internship)",
  },
  {
    id: "lfx-mentorship",
    title: "LFX Mentorship Program",
    organization: "The Linux Foundation",
    category: "Open Source Fellowship",
    officialUrl: "https://mentorship.lfx.linuxfoundation.org/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    eligibilitySummary:
      "Mentored open-source terms across CNCF, Linux, and cloud-native projects; prior PRs boost acceptance.",
    requiredSkills: ["Git", "Linux", "APIs"],
    bonusSkills: ["Go", "Docker", "Kubernetes", "Python", "TypeScript"],
    typicalCycle: "Spring, Summer, and Fall terms",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Stipend)",
  },
  {
    id: "outreachy",
    title: "Outreachy Open Source Internships",
    organization: "Software Freedom Conservancy",
    category: "Open Source Fellowship",
    officialUrl: "https://www.outreachy.org/",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year", "Final Year", "Recent Grad"],
    eligibilitySummary:
      "Paid remote internships supporting individuals from underrepresented groups in tech; requires contribution period.",
    requiredSkills: ["Git", "Python", "HTML/CSS"],
    bonusSkills: ["TypeScript", "React", "Documentation", "Testing"],
    typicalCycle: "May–Aug and Dec–Mar cohorts",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free (Paid Stipend)",
  },
  {
    id: "github-campus-experts",
    title: "GitHub Campus Experts",
    organization: "GitHub Education",
    category: "Student Leadership",
    officialUrl: "https://education.github.com/experts",
    sourceLabel: "Curated Official Directory",
    eligibleStages: ["1st Year", "2nd Year", "3rd Year"],
    eligibilitySummary:
      "For verified university students (18+) with at least 1 year remaining before graduation who want to build tech communities.",
    requiredSkills: ["Git", "Communication"],
    bonusSkills: ["Markdown", "GitHub Actions", "Public Speaking"],
    typicalCycle: "Applications open twice per year (Feb & Aug)",
    deadlineStatus: "Seasonal — Check Official Portal",
    cost: "Free",
  },
];

export interface EvaluatedOpportunity extends CuratedOpportunity {
  isStageEligible: boolean;
  eligibilityBadge: "Eligible" | "Check Cycle / Stage";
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

  // Include skills from completed roadmap milestones as verified progress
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

  return CURATED_OFFICIAL_OPPORTUNITIES.map((opp) => {
    const isStageEligible = opp.eligibleStages.includes(profile.stage);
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

    // Slight readiness boost if roadmap covers remaining missing skills
    const plannedCoverage =
      missingSkills.filter((m) => hasMatchingSkill(m, inProgressOrPlannedSkills)).length;
    const roadmapBoost = missingSkills.length > 0 ? (plannedCoverage / missingSkills.length) * 10 : 0;

    const rawScore = Math.round(reqRatio * 70 + bonusRatio * 20 + (isStageEligible ? 10 : 0) + roadmapBoost);
    const readinessScore = Math.max(10, Math.min(100, rawScore));

    const readinessLabel: EvaluatedOpportunity["readinessLabel"] =
      readinessScore >= 75
        ? "Strong Fit"
        : readinessScore >= 45
          ? "Building Readiness"
          : "Early Stretch";

    const nextPrepAction =
      missingSkills.length > 0
        ? `Close gap in ${missingSkills.slice(0, 2).join(" & ")} before opening cycle (${opp.typicalCycle}).`
        : `Prepare 1–2 public PRs or project demos and verify current dates on ${opp.organization}'s official portal.`;

    const eligibilityBadge: EvaluatedOpportunity["eligibilityBadge"] = isStageEligible
      ? "Eligible"
      : "Check Cycle / Stage";

    return {
      ...opp,
      isStageEligible,
      eligibilityBadge,
      readinessScore,
      readinessLabel,
      matchedSkills: Array.from(new Set(matchedSkills)),
      missingSkills,
      nextPrepAction,
    };
  }).sort((a, b) => {
    if (a.isStageEligible !== b.isStageEligible) return a.isStageEligible ? -1 : 1;
    return b.readinessScore - a.readinessScore;
  });
}
