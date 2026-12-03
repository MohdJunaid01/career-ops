import { NextResponse } from "next/server";
import { RoadmapRequestSchema } from "@/lib/schemas";
import { toSafeErrorResponse } from "@/lib/server/error-response";
import { generateCareerRoadmap } from "@/lib/server/gemini";
import { parseAndGuardAiRequest } from "@/lib/server/rate-limit";

export async function POST(request: Request) {
  const guarded = await parseAndGuardAiRequest(request, RoadmapRequestSchema);
  if (!guarded.ok) return guarded.response;

  try {
    const roadmap = await generateCareerRoadmap(
      guarded.data.profile,
      guarded.data.selectedPath
    );
    return NextResponse.json(roadmap, {
      headers: { "X-RateLimit-Remaining": String(guarded.remaining) },
    });
  } catch (err) {
    return toSafeErrorResponse(err);
  }
}
