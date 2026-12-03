import { NextResponse } from "next/server";
import { OpportunityGroundingRequestSchema } from "@/lib/schemas";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { groundOpportunityDeadlines } from "@/lib/server/gemini";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(
    request,
    OpportunityGroundingRequestSchema
  );
  if (!guarded.ok) return guarded.response;

  try {
    const result = await groundOpportunityDeadlines(
      guarded.data.profile,
      guarded.data.opportunityIds
    );
    return NextResponse.json(result, {
      headers: { "X-RateLimit-Remaining": String(guarded.remaining) },
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
