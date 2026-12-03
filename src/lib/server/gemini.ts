import { GoogleGenAI, Type } from "@google/genai";
import { z } from "zod";
import { CURATED_OFFICIAL_OPPORTUNITIES } from "../opportunities";
import {
  type CareerRecommendation,
  type GroundedOpportunityUpdate,
  type ProposedRevision,
  RecommendationsPayloadSchema,
  type RecommendationsResponse,
  RevisionGenerationPayloadSchema,
  RoadmapGenerationPayloadSchema,
  type RoadmapPlan,
  type StudentProfile,
} from "../schemas";
import { getGeminiConfig } from "./env";
import { GeminiUpstreamError } from "./error-response";

const GEMINI_TIMEOUT_MS = 28_000;

async function callGeminiJson<T>(
  prompt: string,
  responseSchema: Record<string, unknown>,
  zodSchema: z.ZodType<T>
): Promise<{ data: T; model: string }> {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(
        new GeminiUpstreamError("Gemini request timed out. Please retry.", {
          code: "GEMINI_TIMEOUT",
          retryable: true,
          status: 504,
        })
      );
    }, GEMINI_TIMEOUT_MS);
  });

  let responseText: string | undefined;
  try {
    const result = await Promise.race([
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.35,
          responseMimeType: "application/json",
          responseSchema,
        },
      }),
      timeoutPromise,
    ]);
    responseText = result.text;
  } catch (err) {
    if (err instanceof GeminiUpstreamError) throw err;
    const msg = err instanceof Error ? err.message : "";
    if (/429|quota|rate/i.test(msg)) {
      throw new GeminiUpstreamError(
        "Gemini API quota or rate limit exceeded. Please wait briefly and try again.",
        { code: "GEMINI_RATE_LIMIT", retryable: true, status: 429 }
      );
    }
    if (/401|403|api key|permission|unauthenticated/i.test(msg)) {
      throw new GeminiUpstreamError(
        "Gemini API authentication failed. Verify the server GEMINI_API_KEY configuration.",
        { code: "GEMINI_AUTH_ERROR", retryable: false, status: 502 }
      );
    }
    throw new GeminiUpstreamError(
      "Gemini could not complete the request right now. Please retry.",
      { code: "GEMINI_REQUEST_FAILED", retryable: true, status: 502 }
    );
  }

  if (!responseText) {
    throw new GeminiUpstreamError("Gemini returned an empty response.", {
      code: "GEMINI_EMPTY_RESPONSE",
      retryable: true,
      status: 502,
    });
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(responseText);
  } catch {
    throw new GeminiUpstreamError("Gemini returned malformed JSON.", {
      code: "GEMINI_INVALID_JSON",
      retryable: true,
      status: 502,
    });
  }

  const validated = zodSchema.safeParse(parsedJson);
  if (!validated.success) {
    throw new GeminiUpstreamError(
      "Gemini response did not match the required structured schema.",
      { code: "GEMINI_SCHEMA_MISMATCH", retryable: true, status: 502 }
    );
  }

  return { data: validated.data, model };
}

export async function generateCareerRecommendations(
  profile: StudentProfile
): Promise<RecommendationsResponse> {
  const domain = profile.domain ?? "Engineering";
  const prompt = [
    "You are Career Ops, a practical student career & education advisor.",
    `Analyze the student profile below (explicit domain: ${domain}) and recommend 3 distinct, realistic tracks tailored to their stage, domain, interests, skills, weekly hours, horizon, and budget.`,
    "Rules:",
    "- Respect the explicit domain: if Medicine, focus strictly on medical education, study systems, and research/career prep with ZERO clinical advice. If Commerce, focus on accounting/finance/economics/analytics. Do not default to software engineering unless domain is Engineering.",
    "- Be concrete and honest about prerequisites and skill gaps relative to their current skills.",
    "- If budget is '$0 / Free only', make sure every recommendation is achievable with free resources.",
    "- If stage is 'Class 10', provide age-appropriate Class 11-12 stream & subject selection guidance across Engineering (PCM+CS), Medicine (PCB), and Commerce (+Math), keep pace board-exam safe, and avoid college-only jobs.",
    "- Do NOT invent fake job listings or fake deadlines.",
    "",
    `Student Profile JSON: ${JSON.stringify(profile)}`,
  ].join("\n");

  const schema = {
    type: Type.OBJECT,
    required: ["studentSummary", "recommendations"],
    properties: {
      studentSummary: { type: Type.STRING },
      recommendations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: [
            "id",
            "title",
            "tagline",
            "fitScore",
            "reasons",
            "prerequisites",
            "gaps",
            "targetRoles",
            "estimatedWeeksToReady",
          ],
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            tagline: { type: Type.STRING },
            fitScore: { type: Type.INTEGER },
            reasons: { type: Type.ARRAY, items: { type: Type.STRING } },
            prerequisites: { type: Type.ARRAY, items: { type: Type.STRING } },
            gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
            targetRoles: { type: Type.ARRAY, items: { type: Type.STRING } },
            estimatedWeeksToReady: { type: Type.INTEGER },
          },
        },
      },
    },
  };

  const { data, model } = await callGeminiJson(
    prompt,
    schema,
    RecommendationsPayloadSchema
  );

  return {
    ...data,
    provider: "gemini",
    model,
    generatedAt: new Date().toISOString(),
  };
}

export async function generateCareerRoadmap(
  profile: StudentProfile,
  selectedPath: CareerRecommendation
): Promise<RoadmapPlan> {
  const totalBudgetHours = profile.weeklyHours * profile.horizonWeeks;
  const prompt = [
    "You are Career Ops. Build an actionable, week-paced learning & portfolio roadmap for the chosen career path.",
    `Student context: ${JSON.stringify(profile)}`,
    `Chosen Career Path: ${JSON.stringify(selectedPath)}`,
    `Total available study capacity: ~${totalBudgetHours} hours across ${profile.horizonWeeks} weeks (${profile.weeklyHours} hrs/week).`,
    "Rules:",
    "- Generate 6 to 8 concrete milestones grouped into clear phases (e.g., Phase 1: Foundations, Phase 2: Core Build, Phase 3: Proof & Applications).",
    "- Sum of milestone estimatedHours should realistically fit ~85-105% of total available hours.",
    "- Every milestone MUST have a tangible deliverable (repo, PR, deployed demo, technical writeup, etc.).",
    "- Strictly honor the student's budget: if '$0 / Free only', set resourceCost to 'Free' and recommend only genuine free official docs / free courses (e.g., MDN, freeCodeCamp, MIT OCW, official framework docs, Kaggle, Roadmap.sh).",
    "- Use stable slug IDs like 'ms-1', 'ms-2', etc.",
  ].join("\n");

  const schema = {
    type: Type.OBJECT,
    required: ["summary", "milestones"],
    properties: {
      summary: { type: Type.STRING },
      milestones: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: [
            "id",
            "phase",
            "weekRange",
            "title",
            "description",
            "estimatedHours",
            "deliverable",
            "resourceTitle",
            "resourceCost",
            "skillsGained",
          ],
          properties: {
            id: { type: Type.STRING },
            phase: { type: Type.STRING },
            weekRange: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            estimatedHours: { type: Type.INTEGER },
            deliverable: { type: Type.STRING },
            resourceTitle: { type: Type.STRING },
            resourceCost: { type: Type.STRING },
            skillsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
    },
  };

  const { data, model } = await callGeminiJson(
    prompt,
    schema,
    RoadmapGenerationPayloadSchema
  );

  return {
    id: `roadmap-${Date.now()}`,
    pathId: selectedPath.id,
    pathTitle: selectedPath.title,
    weeklyHours: profile.weeklyHours,
    horizonWeeks: profile.horizonWeeks,
    summary: data.summary,
    generatedAt: new Date().toISOString(),
    provider: "gemini",
    model,
    milestones: data.milestones.map((m, idx) => ({
      ...m,
      id: m.id || `ms-${idx + 1}`,
      status: "todo" as const,
    })),
  };
}

export async function proposeRoadmapRevision(
  profile: StudentProfile,
  currentRoadmap: RoadmapPlan,
  newWeeklyHours: number,
  reason: string
): Promise<ProposedRevision> {
  const completedMilestones = currentRoadmap.milestones.filter(
    (m) => m.status === "completed"
  );
  const upcomingMilestones = currentRoadmap.milestones.filter(
    (m) => m.status !== "completed"
  );

  if (upcomingMilestones.length === 0) {
    throw new GeminiUpstreamError(
      "All milestones are already completed; there are no remaining milestones to revise.",
      { code: "NO_UPCOMING_MILESTONES", retryable: false, status: 400 }
    );
  }

  const prompt = [
    "You are Career Ops. The student changed their weekly availability and requested a proposed roadmap revision.",
    `Student stage & budget: ${profile.stage}, ${profile.budget}`,
    `Path: ${currentRoadmap.pathTitle}`,
    `Previous weekly hours: ${currentRoadmap.weeklyHours} hrs/week`,
    `New weekly hours: ${newWeeklyHours} hrs/week`,
    reason ? `Student note for change: ${reason}` : "",
    "",
    `LOCKED COMPLETED MILESTONES (DO NOT include, alter, or repeat these in updatedUpcomingMilestones):`,
    JSON.stringify(
      completedMilestones.map((m) => ({
        id: m.id,
        title: m.title,
        estimatedHours: m.estimatedHours,
      }))
    ),
    "",
    `UPCOMING MILESTONES TO RE-PACE OR RESCOPE FOR ${newWeeklyHours} HRS/WEEK:`,
    JSON.stringify(upcomingMilestones),
    "",
    "Rules:",
    "- Preserve existing IDs for upcoming milestones when re-pacing/rescoping them so in_progress continuity stays clear.",
    "- Adjust weekRange, estimatedHours, or scope realistically to match the new weekly hours without burning out the student.",
    "- Keep resourceCost aligned with the student's budget.",
    "- Provide a clear changesSummary explaining each adjustment.",
  ].join("\n");

  const schema = {
    type: Type.OBJECT,
    required: [
      "newHorizonWeeks",
      "rationale",
      "timelineImpact",
      "updatedUpcomingMilestones",
      "changesSummary",
    ],
    properties: {
      newHorizonWeeks: { type: Type.INTEGER },
      rationale: { type: Type.STRING },
      timelineImpact: { type: Type.STRING },
      updatedUpcomingMilestones: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: [
            "id",
            "phase",
            "weekRange",
            "title",
            "description",
            "estimatedHours",
            "deliverable",
            "resourceTitle",
            "resourceCost",
            "skillsGained",
            "status",
          ],
          properties: {
            id: { type: Type.STRING },
            phase: { type: Type.STRING },
            weekRange: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            estimatedHours: { type: Type.INTEGER },
            deliverable: { type: Type.STRING },
            resourceTitle: { type: Type.STRING },
            resourceCost: { type: Type.STRING },
            skillsGained: { type: Type.ARRAY, items: { type: Type.STRING } },
            status: { type: Type.STRING },
          },
        },
      },
      changesSummary: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          required: ["milestoneId", "title", "changeType", "note"],
          properties: {
            milestoneId: { type: Type.STRING },
            title: { type: Type.STRING },
            changeType: { type: Type.STRING },
            note: { type: Type.STRING },
          },
        },
      },
    },
  };

  const { data, model } = await callGeminiJson(
    prompt,
    schema,
    RevisionGenerationPayloadSchema
  );

  const completedIdSet = new Set(completedMilestones.map((m) => m.id));
  const inProgressSet = new Set(
    upcomingMilestones.filter((m) => m.status === "in_progress").map((m) => m.id)
  );

  const filteredUpcoming = data.updatedUpcomingMilestones
    .filter((m) => !completedIdSet.has(m.id))
    .map((m) => ({
      ...m,
      status: inProgressSet.has(m.id) ? ("in_progress" as const) : ("todo" as const),
    }));

  return {
    id: `rev-${Date.now()}`,
    previousWeeklyHours: currentRoadmap.weeklyHours,
    newWeeklyHours,
    newHorizonWeeks: data.newHorizonWeeks,
    rationale: data.rationale,
    timelineImpact: data.timelineImpact,
    preservedCompletedIds: completedMilestones.map((m) => m.id),
    updatedUpcomingMilestones: filteredUpcoming,
    changesSummary: data.changesSummary,
    createdAt: new Date().toISOString(),
    provider: "gemini",
    model,
  };
}

export async function groundOpportunityDeadlines(
  profile: StudentProfile,
  opportunityIds: string[]
): Promise<{
  grounded: boolean;
  model: string;
  updates: GroundedOpportunityUpdate[];
}> {
  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });

  const targets = CURATED_OFFICIAL_OPPORTUNITIES.filter((o) =>
    opportunityIds.includes(o.id)
  );
  if (targets.length === 0) {
    return { grounded: false, model, updates: [] };
  }

  const prompt = [
    `Today's date is ${new Date().toISOString().slice(0, 10)}.`,
    `Check the official websites for the following programs for a ${profile.stage} student:`,
    ...targets.map((t) => `- ${t.id}: ${t.title} (${t.officialUrl})`),
    "Return JSON array under key 'updates' with: opportunityId, verifiedDeadlineText (if an official cycle date is currently published, state it concisely; otherwise say 'Not published yet — check official portal'), sourceNote.",
    "Never guess or invent dates.",
  ].join("\n");

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => {
      reject(
        new GeminiUpstreamError("Live grounding timed out.", {
          code: "GEMINI_GROUNDING_TIMEOUT",
          retryable: true,
          status: 504,
        })
      );
    }, GEMINI_TIMEOUT_MS);
  });

  try {
    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.1,
          tools: [{ googleSearch: {} }],
        },
      }),
      timeoutPromise,
    ]);

    const candidate = response.candidates?.[0];
    const chunks = candidate?.groundingMetadata?.groundingChunks ?? [];
    const citations = chunks
      .map((c) => c.web)
      .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri))
      .map((w) => ({
        title: w.title?.trim() || "Official Grounding Source",
        url: w.uri,
      }))
      .slice(0, 8);

    const text = response.text ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { grounded: false, model, updates: [] };
    }

    const parsed = z
      .object({
        updates: z.array(
          z.object({
            opportunityId: z.string(),
            verifiedDeadlineText: z.string(),
            sourceNote: z.string(),
          })
        ),
      })
      .safeParse(JSON.parse(jsonMatch[0]));

    if (!parsed.success || citations.length === 0) {
      return { grounded: false, model, updates: [] };
    }

    const now = new Date().toISOString();
    return {
      grounded: true,
      model,
      updates: parsed.data.updates.map((u) => ({
        opportunityId: u.opportunityId,
        verifiedDeadlineText: u.verifiedDeadlineText,
        sourceNote: u.sourceNote,
        citations,
        checkedAt: now,
      })),
    };
  } catch (err) {
    if (err instanceof GeminiUpstreamError) throw err;
    throw new GeminiUpstreamError(
      "Live Google Search grounding could not be completed. Showing Curated Official Directory.",
      { code: "GROUNDING_UNAVAILABLE", retryable: true, status: 502 }
    );
  }
}
