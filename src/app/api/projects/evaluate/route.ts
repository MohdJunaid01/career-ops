import { NextResponse } from "next/server";
import { ProjectEvaluationRequestSchema } from "@/lib/schemas";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { evaluateProjectSubmission } from "@/lib/server/project-evaluator";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(
    request,
    ProjectEvaluationRequestSchema
  );
  if (!guarded.ok) return guarded.response;

  try {
    const result = await evaluateProjectSubmission(guarded.data);
    return NextResponse.json(result, {
      headers: { "X-RateLimit-Remaining": String(guarded.remaining) },
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
