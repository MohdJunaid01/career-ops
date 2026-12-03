import type {
  CareerRecommendation,
  ProposedRevision,
  RecommendationsResponse,
  RoadmapPlan,
  StudentProfile,
} from "../schemas";
import {
  generateRecommendationsWithAgy,
  generateRoadmapWithAgy,
  proposeRevisionWithAgy,
} from "./agy";
import {
  generateDemoRecommendations,
  generateDemoRevision,
  generateDemoRoadmap,
} from "./demo";
import { getRuntimeMode } from "./env";
import {
  generateCareerRecommendations,
  generateCareerRoadmap,
  proposeRoadmapRevision,
} from "./gemini";

export async function routeRecommendations(
  profile: StudentProfile
): Promise<RecommendationsResponse> {
  const mode = getRuntimeMode();
  if (mode === "local-agy") {
    return generateRecommendationsWithAgy(profile);
  }
  if (mode === "gemini-api") {
    return generateCareerRecommendations(profile);
  }
  return generateDemoRecommendations(profile);
}

export async function routeRoadmap(
  profile: StudentProfile,
  selectedPath: CareerRecommendation
): Promise<RoadmapPlan> {
  const mode = getRuntimeMode();
  if (mode === "local-agy") {
    return generateRoadmapWithAgy(profile, selectedPath);
  }
  if (mode === "gemini-api") {
    return generateCareerRoadmap(profile, selectedPath);
  }
  return generateDemoRoadmap(profile, selectedPath);
}

export async function routeRoadmapRevision(
  profile: StudentProfile,
  currentRoadmap: RoadmapPlan,
  newWeeklyHours: number,
  reason: string
): Promise<ProposedRevision> {
  const mode = getRuntimeMode();
  if (mode === "local-agy") {
    return proposeRevisionWithAgy(profile, currentRoadmap, newWeeklyHours, reason);
  }
  if (mode === "gemini-api") {
    return proposeRoadmapRevision(profile, currentRoadmap, newWeeklyHours, reason);
  }
  return generateDemoRevision(currentRoadmap, newWeeklyHours, reason);
}
