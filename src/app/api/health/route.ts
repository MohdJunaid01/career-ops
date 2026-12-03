import { NextResponse } from "next/server";
import { getConfiguredModel, isGeminiConfigured } from "@/lib/server/env";

export async function GET() {
  return NextResponse.json({
    ok: true,
    geminiConfigured: isGeminiConfigured(),
    model: getConfiguredModel(),
    timestamp: new Date().toISOString(),
  });
}
