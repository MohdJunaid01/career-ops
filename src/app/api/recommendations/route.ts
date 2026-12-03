import { NextResponse } from "next/server";
import { StudentProfileSchema } from "@/lib/schemas";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { generateCareerRecommendations } from "@/lib/server/gemini";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(request, StudentProfileSchema);
  if (!guarded.ok) return guarded.response;

  try {
    const result = await generateCareerRecommendations(guarded.data);
    return NextResponse.json(result, {
      headers: { "X-RateLimit-Remaining": String(guarded.remaining) },
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
