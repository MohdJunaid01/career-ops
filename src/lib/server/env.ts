import fs from "fs";
import os from "os";
import path from "path";
import type { RuntimeMode } from "../schemas";

export class GeminiConfigError extends Error {
  readonly code = "GEMINI_NOT_CONFIGURED";
  constructor(message = "Server GEMINI_API_KEY is not configured.") {
    super(message);
    this.name = "GeminiConfigError";
  }
}

export class AgyConfigError extends Error {
  readonly code: string;
  constructor(
    message = "Local Antigravity CLI (agy) adapter is disabled or unavailable.",
    code = "AGY_NOT_AVAILABLE"
  ) {
    super(message);
    this.name = "AgyConfigError";
    this.code = code;
  }
}

export function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL ||
      process.env.NETLIFY ||
      process.env.AWS_LAMBDA_FUNCTION_NAME ||
      process.env.CF_PAGES
  );
}

export function isLocalAgyExplicitlyEnabled(): boolean {
  const flag = process.env.CAREER_OPS_ENABLE_LOCAL_AGY?.trim().toLowerCase();
  return flag === "1" || flag === "true";
}

/**
 * Resolves a fixed local executable path for `agy` without relying on shell PATH resolution.
 */
export function resolveLocalAgyExecutable(): string | null {
  const candidates: string[] = [];

  const explicit = process.env.AGY_EXECUTABLE_PATH?.trim();
  if (explicit) {
    // Require an absolute path to a fixed executable so no shell/PATH injection is possible.
    if (!path.isAbsolute(explicit)) return null;
    candidates.push(explicit);
  } else {
    const agentApiExe = process.env.ANTIGRAVITY_AGENTAPI_EXE?.trim();
    if (agentApiExe && path.isAbsolute(agentApiExe)) {
      candidates.push(agentApiExe);
    }

    const home = os.homedir();
    if (process.platform === "win32") {
      candidates.push(path.join(home, ".gemini", "bin", "agy.exe"));
    } else {
      candidates.push(
        path.join(home, ".gemini", "bin", "agy"),
        "/usr/local/bin/agy",
        "/usr/bin/agy"
      );
    }
  }

  for (const candidate of candidates) {
    try {
      const stat = fs.statSync(candidate);
      if (stat.isFile()) {
        return candidate;
      }
    } catch {
      // Continue checking fixed candidates
    }
  }

  return null;
}

export function getRuntimeMode(): RuntimeMode {
  if (!isServerlessRuntime() && isLocalAgyExplicitlyEnabled()) {
    return "local-agy";
  }
  if (process.env.GEMINI_API_KEY?.trim()) {
    return "gemini-api";
  }
  return "demo";
}

export function getLocalAgyModel(): string {
  return process.env.CAREER_OPS_AGY_MODEL?.trim() || "agy-local-default";
}

export function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";

  if (!apiKey) {
    throw new GeminiConfigError(
      "GEMINI_API_KEY is missing on the server."
    );
  }

  return { apiKey, model };
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

export function getConfiguredModel(): string {
  const mode = getRuntimeMode();
  if (mode === "local-agy") return getLocalAgyModel();
  if (mode === "gemini-api") return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  return "demo-sample-v1";
}

export function getAllowedOrigins(): string[] {
  const raw = process.env.ALLOWED_ORIGINS?.trim() ?? "";
  if (!raw) return [];
  return raw
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean);
}
