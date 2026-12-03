import { NextResponse } from "next/server";
import { OpportunityGroundingRequestSchema } from "@/lib/schemas";
import { getRuntimeMode } from "@/lib/server/env";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { groundOpportunityDeadlines } from "@/lib/server/gemini";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(
    request,
    OpportunityGroundingRequestSchema
  );
  if (!guarded.ok) return guarded.response;

  const mode = getRuntimeMode();
  if (mode !== "gemini-api") {
    return NextResponse.json({
      grounded: false,
      mode,
      model: mode === "local-agy" ? "agy-cli-no-tools" : "demo-sample-v1",
      updates: [],
      message:
        "Live search grounding is disabled in tool-sandboxed CLI / demo mode. Showing Curated Official Directory.",
    });
  }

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
