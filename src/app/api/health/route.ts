import { NextResponse } from "next/server";
import {
  getConfiguredModel,
  getRuntimeMode,
  isGeminiConfigured,
  isLocalAgyExplicitlyEnabled,
  isServerlessRuntime,
  resolveLocalAgyExecutable,
} from "@/lib/server/env";

export async function GET() {
  const mode = getRuntimeMode();
  const agyExecutableFound =
    !isServerlessRuntime() && isLocalAgyExplicitlyEnabled()
      ? Boolean(resolveLocalAgyExecutable())
      : false;

  return NextResponse.json({
    ok: true,
    mode,
    aiAvailable:
      mode === "local-agy"
        ? agyExecutableFound
        : mode === "gemini-api"
          ? isGeminiConfigured()
          : true,
    demoMode: mode === "demo",
    localAgyEnabled: isLocalAgyExplicitlyEnabled() && !isServerlessRuntime(),
    agyExecutableFound,
    geminiConfigured: isGeminiConfigured(),
    model: getConfiguredModel(),
    timestamp: new Date().toISOString(),
  });
}
