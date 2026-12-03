import {
  GITHUB_REPO_URL_REGEX,
  type CareerDomain,
  type ProjectRubricCriterion,
  type ProjectSubmission,
} from "../schemas";
import { getRuntimeMode } from "./env";

interface EvaluateProjectInput {
  milestoneId: string;
  milestoneTitle: string;
  milestoneDeliverable: string;
  domain: CareerDomain;
  repoUrl: string;
  summary: string;
}

function scoreDeliverableSummary(
  summary: string,
  milestoneTitle: string
): ProjectRubricCriterion {
  const words = summary.trim().split(/\s+/).filter(Boolean).length;
  const titleTokens = milestoneTitle
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  const lowerSummary = summary.toLowerCase();
  const overlap = titleTokens.filter((t) => lowerSummary.includes(t)).length;

  let score = 10;
  if (words >= 15) score += 8;
  else if (words >= 8) score += 4;
  if (overlap >= 1) score += 7;

  score = Math.min(25, score);
  return {
    name: "Deliverable Summary & Clarity",
    score,
    maxScore: 25,
    feedback:
      score >= 20
        ? "Clear, specific summary aligned with the milestone deliverable."
        : "Expand your summary with concrete outcomes, tests, or findings tied to the milestone.",
  };
}

export function evaluateProjectSimulated(
  input: EvaluateProjectInput,
  noteOverride?: string
): ProjectSubmission {
  const match = input.repoUrl.match(GITHUB_REPO_URL_REGEX);
  const owner = match?.[1] ?? "owner";
  const repo = match?.[2] ?? "repo";

  const summaryCrit = scoreDeliverableSummary(input.summary, input.milestoneTitle);
  const repoTokens = `${owner} ${repo} ${input.summary}`.toLowerCase();
  const milestoneTokens = `${input.milestoneTitle} ${input.milestoneDeliverable}`
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4);
  const relHits = milestoneTokens.filter((t) => repoTokens.includes(t)).length;

  const criteria: ProjectRubricCriterion[] = [
    {
      name: "Repository Format & Structure",
      score: 20,
      maxScore: 25,
      feedback: `Simulated check: valid public GitHub URL (${owner}/${repo}). Live GitHub inspection is off in Hosted Demo Mode.`,
    },
    {
      name: "Domain & Milestone Alignment",
      score: relHits >= 2 ? 22 : relHits === 1 ? 18 : 14,
      maxScore: 25,
      feedback:
        relHits >= 1
          ? `Matches ${input.domain} milestone terminology.`
          : `Include clearer ${input.domain} & milestone context in your repo name/summary.`,
    },
    {
      name: "Evidence & Reproducibility",
      score: input.summary.length >= 40 ? 20 : 14,
      maxScore: 25,
      feedback:
        input.summary.length >= 40
          ? "Simulated check: sufficient project evidence description provided."
          : "Add setup instructions, test results, or artifact links in your summary.",
    },
    summaryCrit,
  ];

  const totalScore = criteria.reduce((acc, c) => acc + c.score, 0);
  const passed = totalScore >= 70;

  return {
    id: `proj-${Date.now()}`,
    milestoneId: input.milestoneId,
    milestoneTitle: input.milestoneTitle,
    repoUrl: input.repoUrl,
    summary: input.summary,
    evaluatedAt: new Date().toISOString(),
    evaluationMode: "demo-simulated",
    totalScore,
    passed,
    criteria,
    verdictNote:
      noteOverride ??
      (passed
        ? `Simulated Demo Rubric Passed (${totalScore}/100). Link alone did not pass—all 4 rubric criteria were scored.`
        : `Simulated Demo Rubric Needs Work (${totalScore}/100, need 70+). Strengthen your summary and milestone alignment.`),
  };
}

export async function evaluateProjectSubmission(
  input: EvaluateProjectInput
): Promise<ProjectSubmission> {
  const mode = getRuntimeMode();
  if (mode === "demo") {
    return evaluateProjectSimulated(input);
  }

  const match = input.repoUrl.match(GITHUB_REPO_URL_REGEX);
  if (!match) {
    return evaluateProjectSimulated(input);
  }

  const [, owner, repo] = match;
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "CareerOps-Local-Evaluator",
  };

  try {
    const repoRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
      { headers, signal: AbortSignal.timeout(6000) }
    );

    if (repoRes.status === 404) {
      const summaryCrit = scoreDeliverableSummary(input.summary, input.milestoneTitle);
      const criteria: ProjectRubricCriterion[] = [
        {
          name: "Public Repo Accessibility & README",
          score: 0,
          maxScore: 25,
          feedback: `GitHub returned 404 for ${owner}/${repo}. Repository must be public and accessible.`,
        },
        {
          name: "Domain & Milestone Relevance",
          score: 5,
          maxScore: 25,
          feedback: "Cannot verify repository contents because the repository was not found.",
        },
        {
          name: "Craft & Maintenance Signals",
          score: 0,
          maxScore: 25,
          feedback: "No public metadata available.",
        },
        summaryCrit,
      ];
      const totalScore = criteria.reduce((acc, c) => acc + c.score, 0);
      return {
        id: `proj-${Date.now()}`,
        milestoneId: input.milestoneId,
        milestoneTitle: input.milestoneTitle,
        repoUrl: input.repoUrl,
        summary: input.summary,
        evaluatedAt: new Date().toISOString(),
        evaluationMode: "live-github",
        totalScore,
        passed: false,
        criteria,
        verdictNote: `Rubric Failed (${totalScore}/100): Repository ${owner}/${repo} was not found publicly on GitHub.`,
      };
    }

    if (!repoRes.ok) {
      return evaluateProjectSimulated(
        input,
        `GitHub API returned ${repoRes.status}; scored using clearly labeled Simulated Rubric.`
      );
    }

    const repoData = (await repoRes.json()) as {
      full_name?: string;
      description?: string | null;
      stargazers_count?: number;
      default_branch?: string;
      language?: string | null;
      size?: number;
      topics?: string[];
      license?: { spdx_id?: string } | null;
      private?: boolean;
    };

    const readmeRes = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/readme`,
      { headers, signal: AbortSignal.timeout(5000) }
    ).catch(() => null);

    const hasReadme = Boolean(readmeRes && readmeRes.ok);
    const desc = (repoData.description ?? "").trim();
    const topics = Array.isArray(repoData.topics) ? repoData.topics : [];
    const corpus = `${repoData.full_name ?? ""} ${desc} ${repoData.language ?? ""} ${topics.join(" ")} ${input.summary}`.toLowerCase();

    const targetKeywords = `${input.milestoneTitle} ${input.milestoneDeliverable} ${input.domain}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    const hits = targetKeywords.filter((k) => corpus.includes(k)).length;

    const accessScore = hasReadme ? 25 : 15;
    const relevanceScore = Math.min(25, 10 + hits * 5);
    const craftScore = Math.min(
      25,
      (desc.length >= 10 ? 10 : 4) +
        ((repoData.size ?? 0) > 0 ? 8 : 0) +
        (repoData.license || topics.length > 0 ? 7 : 3)
    );
    const summaryCrit = scoreDeliverableSummary(input.summary, input.milestoneTitle);

    const criteria: ProjectRubricCriterion[] = [
      {
        name: "Public Repo Accessibility & README",
        score: accessScore,
        maxScore: 25,
        feedback: hasReadme
          ? `Verified public repo ${repoData.full_name} with README.`
          : `Public repo ${repoData.full_name} is reachable, but add a README.md.`,
      },
      {
        name: "Domain & Milestone Relevance",
        score: relevanceScore,
        maxScore: 25,
        feedback:
          hits >= 2
            ? `Strong keyword/topic alignment (${hits} matches) with ${input.domain} milestone.`
            : "Add milestone keywords/topics in your repository description and README.",
      },
      {
        name: "Craft & Maintenance Signals",
        score: craftScore,
        maxScore: 25,
        feedback: `Language: ${repoData.language ?? "N/A"}, size: ${repoData.size ?? 0} KB${repoData.license?.spdx_id ? `, license: ${repoData.license.spdx_id}` : ""}.`,
      },
      summaryCrit,
    ];

    const totalScore = criteria.reduce((acc, c) => acc + c.score, 0);
    const passed = totalScore >= 70;

    return {
      id: `proj-${Date.now()}`,
      milestoneId: input.milestoneId,
      milestoneTitle: input.milestoneTitle,
      repoUrl: input.repoUrl,
      summary: input.summary,
      evaluatedAt: new Date().toISOString(),
      evaluationMode: "live-github",
      totalScore,
      passed,
      repoMetadata: {
        fullName: repoData.full_name ?? `${owner}/${repo}`,
        description: desc,
        stars: repoData.stargazers_count ?? 0,
        defaultBranch: repoData.default_branch ?? "main",
        language: repoData.language ?? null,
        hasReadme,
      },
      criteria,
      verdictNote: passed
        ? `Live GitHub Rubric Passed (${totalScore}/100) using bounded public metadata only.`
        : `Live GitHub Rubric Needs Work (${totalScore}/100, pass >= 70). Add a README, description, and clearer milestone summary.`,
    };
  } catch {
    return evaluateProjectSimulated(
      input,
      "Live GitHub metadata lookup timed out; scored using clearly labeled Simulated Rubric."
    );
  }
}
