import { NextResponse } from "next/server";
import { StudentProfileSchema } from "@/lib/schemas";
import { explainRecommendationWithAgy } from "@/lib/server/agy";
import { generateDemoRecommendations } from "@/lib/server/demo";
import { getRuntimeMode } from "@/lib/server/env";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  if (getRuntimeMode() !== "local-agy") {
    return NextResponse.json({ code: "AGY_ADAPTER_DISABLED" }, { status: 404 });
  }
  const guarded = await parseAndGuardAiRequest(request, StudentProfileSchema);
  if (!guarded.ok) return guarded.response;

  const profile = guarded.data;
  const { recommendations } = generateDemoRecommendations(profile);
  try {
    const explanation = await explainRecommendationWithAgy(profile, recommendations[0]);
    return NextResponse.json({ provider: "agy-cli", explanation });
  } catch (error) {
    return toSafeErrorResponse(error);
  }
}
