import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../domain-config";
import { generateDemoRecommendations, generateDemoRevision, generateDemoRoadmap } from "./demo";

export async function routeRecommendations(
  profile: StudentProfile,
): Promise<RecommendationsResponse> {
  return generateDemoRecommendations(profile);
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
