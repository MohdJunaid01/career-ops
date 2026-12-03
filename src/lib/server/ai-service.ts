import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../domain-config";
import { explainRecommendationWithAgy } from "./agy";
import { generateDemoRecommendations, generateDemoRevision, generateDemoRoadmap } from "./demo";
import { getRuntimeMode } from "./env";

export async function routeRecommendations(
  profile: StudentProfile,
): Promise<RecommendationsResponse> {
  const curated = generateDemoRecommendations(profile);
  if (getRuntimeMode() !== "local-agy") return curated;
  try {
    const explanation = await explainRecommendationWithAgy(profile, curated.recommendations[0]);
    return {
      ...curated,
      optionalExplanation: explanation,
    };
  } catch {
    return curated;
  }
}

export async function routeRoadmap(
  profile: StudentProfile,
  selectedPath: CareerRecommendation,
): Promise<RoadmapPlan> {
  return generateDemoRoadmap(profile, selectedPath);
}

export async function routeRoadmapRevision(
  _profile: StudentProfile,
  currentRoadmap: RoadmapPlan,
  newWeeklyHours: number,
  reason: string,
): Promise<ProposedRevision> {
  return generateDemoRevision(currentRoadmap, newWeeklyHours, reason);
}
