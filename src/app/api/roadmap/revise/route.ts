import { NextResponse } from "next/server";
import { RevisionRequestSchema } from "@/lib/schemas";
import { routeRoadmapRevision } from "@/lib/server/ai-service";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(request, RevisionRequestSchema);
  if (!guarded.ok) return guarded.response;

  try {
    const proposal = await routeRoadmapRevision(
      guarded.data.profile,
      guarded.data.currentRoadmap,
      guarded.data.newWeeklyHours,
      guarded.data.reason
    );
    return NextResponse.json(proposal, {
      headers: { "X-RateLimit-Remaining": String(guarded.remaining) },
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
